import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Building, Resident, StatusState, SimEvent } from '@contracts/types'
import buildingsJson from '@contracts/fixtures/buildings.json'
import residentsJson from '@contracts/fixtures/residents.json'
import simJson from '@contracts/fixtures/sim.json'
import scenario from '@contracts/fixtures/scenario.json'
import { supabase } from '@/lib/supabase'
import { fn, useTables } from '@/lib/live'

export const buildings = buildingsJson as Building[]
export const residents = residentsJson as Resident[]
const sim = simJson as SimEvent[]
const SPEED = 2 // FAKE: replayed sim calls play 2x so the roll call fits the demo

// Offline only: enough to rebuild the roll call after a refresh. The sim replay is deterministic.
const KEY = 'aftershock:rollcall'
type Saved = { start: number; acts: Record<string, Partial<QueueItem>>; live: { at: number; status: SimEvent['status'] }[] }
const loadSaved = (): Saved | null => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Saved | null
    return v && typeof v.start === 'number' && v.acts && Array.isArray(v.live) ? v : null
  } catch { return null }
}
const store = (v: Saved) => { try { localStorage.setItem(KEY, JSON.stringify(v)) } catch { /* storage unavailable */ } }
export const clearRollCall = () => { try { localStorage.removeItem(KEY) } catch { /* storage unavailable */ } }

export type Shown = StatusState
export interface FeedRow { id: string; at: string; residentId: string; state: StatusState; source: 'Simulated' | 'Live' }
export interface QueueItem { id: string; residentId: string; people: number; at: string; sent: boolean; dismissed: boolean }

const hhmm = (ms: number) => new Date(ms).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
const clock = () => hhmm(Date.now())

// Local-first roll call: FAKE: statuses come from the sim fixture, not Supabase realtime.
// shortcut: single-user in-memory state, swap the setStatus calls for a supabase realtime
// subscription on `statuses` once the agent spike writes real rows.
function useLocalRollCall() {
  const [quakeAt, setQuakeAt] = useState<string | null>(null)
  const [status, setStatus] = useState<Record<string, Shown>>({})
  const [feed, setFeed] = useState<FeedRow[]>([])
  const [queue, setQueue] = useState<QueueItem[]>([])
  const timers = useRef<number[]>([])

  const apply = useCallback((e: SimEvent['status'], source: FeedRow['source'], when = Date.now()) => {
    const at = hhmm(when)
    const acts = loadSaved()?.acts ?? {}
    setStatus(s => ({ ...s, [e.residentId]: e.state }))
    setFeed(f => [{ id: `${e.residentId}-${when}-${f.length}`, at, residentId: e.residentId, state: e.state, source }, ...f].slice(0, 6))
    if (e.state === 'trapped') {
      const id = `q-${e.residentId}`
      setQueue(q => q.some(x => x.residentId === e.residentId) ? q
        : [...q, { id, residentId: e.residentId, people: Math.max(1, e.trappedCount), at, sent: false, dismissed: false, ...acts[id] }])
    }
  }, [])

  // Applies what has already happened since `saved.start` and schedules the rest.
  const replay = useCallback((saved: Saved) => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setQuakeAt(hhmm(saved.start))
    setStatus({}); setFeed([]); setQueue([])
    const now = Date.now()
    const all = [
      ...sim.map(ev => ({ at: saved.start + (ev.t * 1000) / SPEED, status: ev.status, source: 'Simulated' as const })),
      ...saved.live.map(ev => ({ ...ev, source: 'Live' as const })),
    ].sort((x, y) => x.at - y.at)
    all.forEach(ev => {
      if (ev.at <= now) apply(ev.status, ev.source, ev.at)
      else timers.current.push(window.setTimeout(() => apply(ev.status, ev.source), ev.at - now))
    })
  }, [apply])

  useEffect(() => {
    const saved = loadSaved()
    if (saved) replay(saved)
    return () => timers.current.forEach(clearTimeout)
  }, [replay])

  const quake = useCallback(() => {
    const saved: Saved = { start: Date.now(), acts: {}, live: [] }
    store(saved)
    replay(saved)
  }, [replay])

  // Other code (the live agent call, t2b) reports a real status through this event.
  useEffect(() => {
    const h = (ev: Event) => {
      const detail = (ev as CustomEvent<SimEvent['status']>).detail
      const saved = loadSaved()
      if (saved) store({ ...saved, live: [...saved.live, { at: Date.now(), status: detail }] })
      apply(detail, 'Live')
    }
    window.addEventListener('aftershock:status', h)
    return () => window.removeEventListener('aftershock:status', h)
  }, [apply])

  const counts = useMemo(() => {
    const c: Record<StatusState, number> = { safe: 0, injured: 0, trapped: 0, unreachable: 0, unknown: 0 }
    residents.forEach(r => { c[status[r.id] ?? 'unknown']++ })
    return c
  }, [status])

  const damaged = quakeAt ? new Set(scenario.damagedBuildingIds) : new Set<string>()
  const act = (id: string, patch: Partial<QueueItem>) => {
    const saved = loadSaved()
    if (saved) store({ ...saved, acts: { ...saved.acts, [id]: { ...saved.acts[id], ...patch } } })
    setQueue(q => q.map(x => x.id === id ? { ...x, ...patch } : x))
  }
  return { quakeAt, status, feed, queue, counts, damaged, quake, act }
}

// Live mode (Supabase configured): statuses come from the shared table, so the agent's calls,
// the sim replay and other screens all show up through realtime. The sim replay still runs from
// this browser: it inserts source='sim' rows (the anon key may insert only those).
function useLiveRollCall() {
  const t = useTables()
  const [quakeAt, setQuakeAt] = useState<string | null>(null)
  const [acts, setActs] = useState<Record<string, Partial<QueueItem>>>({})
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const loadedAt = useRef(clock())

  const latest = new Map<string, (typeof t.statuses)[number]>()
  t.statuses.forEach(r => latest.set(r.resident_id, r))
  const status: Record<string, Shown> = {}
  latest.forEach((r, id) => { status[id] = r.state as Shown })
  const counts = { safe: 0, injured: 0, trapped: 0, unreachable: 0, unknown: 0 } as Record<StatusState, number>
  residents.forEach(r => { counts[status[r.id] ?? 'unknown']++ })
  const hhmm = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  const feed: FeedRow[] = t.statuses.slice(-6).reverse().map(r => ({ id: r.id, at: hhmm(r.at), residentId: r.resident_id, state: r.state as StatusState, source: r.source === 'sim' ? 'Simulated' : 'Live' }))
  const queue: QueueItem[] = [...latest.values()].filter(r => r.state === 'trapped').map(r => ({
    id: `q-${r.resident_id}`, residentId: r.resident_id, people: Math.max(1, r.trapped_count), at: hhmm(r.at), sent: false, dismissed: false, ...acts[`q-${r.resident_id}`],
  }))
  const damaged = new Set(t.damaged)

  const quake = useCallback(async () => {
    setQuakeAt(clock())
    try {
      await fn('quake', { damagedBuildingIds: scenario.damagedBuildingIds, displacedHouseholdIds: scenario.displacedHouseholdIds })
    } catch {
      setQuakeAt(null) // fn() has already shown the reason; give the button back
      return
    }
    sim.forEach(ev => timers.current.push(window.setTimeout(() => {
      supabase!.from('statuses').insert({ resident_id: ev.status.residentId, state: ev.status.state, with_people: ev.status.withPeople, trapped_count: ev.status.trappedCount, note: ev.status.note, source: 'sim' }).then()
    }, (ev.t * 1000) / SPEED)))
  }, [])
  const act = (id: string, patch: Partial<QueueItem>) => setActs(a => ({ ...a, [id]: { ...a[id], ...patch } }))
  return { quakeAt: quakeAt ?? (damaged.size ? loadedAt.current : null), status, feed, queue, counts, damaged, quake, act }
}

export const useRollCall = supabase ? useLiveRollCall : useLocalRollCall
