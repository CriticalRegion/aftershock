import { calledLanguage } from '@/lib/agent/RollCall'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Household, Provider, Resident, Room } from '@contracts/types'
import householdsJson from '@contracts/fixtures/households.json'
import providersJson from '@contracts/fixtures/providers.json'
import roomsJson from '@contracts/fixtures/rooms.json'
import scenario from '@contracts/fixtures/scenario.json'
import { allocate, cost, distanceKm, feasible, needsAccessible, transportFor, type AHousehold, type ARoom } from '../../supabase/functions/_shared/allocate'
import { buildings, residents } from '@/lib/rollcall'
import { supabase } from '@/lib/supabase'
import { fn, useTables } from '@/lib/live'

const households = householdsJson as Household[]
const providers = providersJson as Provider[]
const roomsFx = roomsJson as Room[]
export const hhName = (id: string) => (residents.find(r => r.householdId === id) as Resident).name
const hhPlace = (h: Household) => `${h.flat}, ${buildings.find(b => b.id === h.buildingId)!.name}`
export const roomLabel = (r: Room) => `${providers.find(p => p.id === r.providerId)!.name}, room ${r.id.split('-r')[1]}`

// FAKE: the judge says "needs wheelchair access" on the live call, so their household needs a step-free room.
const MOBILITY = new Set<string>([scenario.judgeHouseholdId])

export type Step = 'proposed' | 'approved' | 'sent' | 'onway' | 'arrived'
export interface Reasons { mustHave: { label: string; ok: boolean }[]; preferences: { label: string; ok: boolean }[]; rejected: { room: string; why: string }[] }
export interface Item {
  placementId: string; householdId: string; roomId: string; transport: string; step: Step
  state: 'active' | 'needs_new' | 'replaced'; reasons: Reasons; version: number; at: string
}
export interface Plan {
  version: number; updatedAt: string; rooms: Record<string, 'free' | 'held' | 'booked' | 'withdrawn'>
  items: Item[]; unplaced: string[]; briefing: Record<string, { state: 'rendering' | 'ready' | 'failed'; elapsed: number }>
  notice: string | null
}
const KEY = 'aftershock:plan'
const clock = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
const empty = (): Plan => ({ version: 0, updatedAt: '', rooms: Object.fromEntries(roomsFx.map(r => [r.id, 'free'])), items: [], unplaced: [], briefing: {}, notice: null })
export const loadPlan = (): Plan => { try { return JSON.parse(localStorage.getItem(KEY) ?? '') as Plan } catch { return empty() } }

const ah = (h: Household, mobility = MOBILITY): AHousehold => {
  const b = buildings.find(x => x.id === h.buildingId)!
  return { id: h.id, size: h.size, accessibility: h.accessibility, pets: h.pets, hasTransport: h.hasTransport, lat: b.lat, lng: b.lng, needsMobility: mobility.has(h.id) }
}
const ar = (r: Room): ARoom => {
  const p = providers.find(x => x.id === r.providerId)!
  return { id: r.id, providerId: p.id, capacity: r.capacity, accessible: r.accessible, petsOk: r.petsOk, lat: p.lat, lng: p.lng, providerKind: p.kind }
}

export function reasonsFor(h: Household, room: Room, plan: Plan, items: Item[], mobility = MOBILITY): Reasons {
  const a = ah(h, mobility), r = ar(room), t = transportFor(a, r)
  const km = distanceKm(a.lat, a.lng, r.lat, r.lng)
  const mustHave = [{ label: `Room for ${h.size} (sleeps ${room.capacity})`, ok: true }]
  if (needsAccessible(a)) mustHave.push({ label: `Step-free, needed for ${a.needsMobility ? 'wheelchair access (logged on the call)' : h.accessibility.replace('_', ' ')}`, ok: room.accessible })
  if (h.pets) mustHave.push({ label: `Pets accepted (${h.pets})`, ok: room.petsOk })
  if (!h.hasTransport) mustHave.push({ label: t === 'none' ? 'Walkable, no transport needed' : `${t === 'provider_pickup' ? 'Pickup' : 'Volunteer lift'} arranged, no car at home`, ok: true })
  const heldBy = (id: string) => items.find(i => i.roomId === id && i.state === 'active' && i.householdId !== h.id)
  const rejected = roomsFx.filter(x => x.id !== room.id && feasible(a, ar(x))).sort((p, q) => cost(a, ar(p)) - cost(a, ar(q))).slice(0, 2).map(x => {
    const o = heldBy(x.id), d = distanceKm(a.lat, a.lng, ar(x).lat, ar(x).lng)
    return { room: roomLabel(x), why: plan.rooms[x.id] === 'withdrawn' ? 'withdrawn by the provider' : o ? `held for ${hhName(o.householdId)}, ${hhPlace(households.find(y => y.id === o.householdId)!)}` : `${d.toFixed(1)} km, ${transportFor(a, ar(x)) === 'none' ? 'walkable' : 'needs a lift'}` }
  })
  return { mustHave, preferences: [{ label: `${km.toFixed(1)} km from ${hhPlace(h)}`, ok: km <= 0.6 }, { label: `${h.language === 'en' ? 'English' : 'Household language'} at the desk: not confirmed`, ok: false }], rejected }
}

// Plans only `ids`, treating other active placements as taken. Bumps the plan version.
function replan(prev: Plan, ids: string[], notice: string | null): Plan {
  const taken = new Set(prev.items.filter(i => i.state === 'active' && !ids.includes(i.householdId)).map(i => i.roomId))
  const free = roomsFx.filter(r => prev.rooms[r.id] !== 'withdrawn' && !taken.has(r.id))
  const res = allocate(ids.map(id => ah(households.find(h => h.id === id)!)), free.map(ar))
  const version = prev.version + 1, at = clock()
  const kept = prev.items.map(i => ids.includes(i.householdId) && i.state === 'needs_new' ? { ...i, state: 'replaced' as const } : i)
  const rooms = { ...prev.rooms }
  Object.keys(rooms).forEach(k => { if (rooms[k] !== 'withdrawn') rooms[k] = 'free' })
  const next: Plan = { ...prev, version, updatedAt: at, rooms, items: kept, unplaced: res.unplaced, notice, briefing: { ...prev.briefing } }
  res.assignments.forEach(a => {
    const h = households.find(x => x.id === a.householdId)!
    delete next.briefing[h.id]
    next.items = [...next.items, { placementId: `local-${h.id}-${version}`, householdId: h.id, roomId: a.roomId, transport: a.transport, step: 'proposed', state: 'active', reasons: undefined as unknown as Reasons, version, at }]
  })
  next.items.filter(i => i.state === 'active').forEach(i => {
    rooms[i.roomId] = i.step === 'proposed' ? 'held' : 'booked'
    if (!i.reasons || i.version === version) i.reasons = reasonsFor(households.find(h => h.id === i.householdId)!, roomsFx.find(r => r.id === i.roomId)!, next, next.items)
  })
  return next
}

function useLocalPlacements(quakeAt: string | null) {
  const [plan, setPlan] = useState<Plan>(loadPlan)
  const ran = useRef(false)
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(plan)) }, [plan])

  // Displaced households appear 12s after the quake, once the roll call is under way (FAKE timing).
  useEffect(() => {
    if (!quakeAt || ran.current || plan.version) return
    ran.current = true
    const t = window.setTimeout(() => setPlan(p => replan(p, scenario.displacedHouseholdIds, null)), 12000)
    return () => clearTimeout(t)
  }, [quakeAt, plan.version])

  // Render ticker. FAKE: a real VEED render takes ~60s; the demo shows a 10s render here.
  useEffect(() => {
    const t = window.setInterval(() => setPlan(p => {
      const live = Object.entries(p.briefing).filter(([, b]) => b.state === 'rendering')
      if (!live.length) return p
      const briefing = { ...p.briefing }, items = [...p.items]
      live.forEach(([id, b]) => {
        if (b.elapsed + 1 >= 10) {
          briefing[id] = { state: 'ready', elapsed: b.elapsed + 1 }
          const i = items.findIndex(x => x.householdId === id && x.state === 'active' && x.step === 'approved')
          if (i >= 0) items[i] = { ...items[i], step: 'sent' }
        } else briefing[id] = { state: 'rendering', elapsed: b.elapsed + 1 }
      })
      return { ...p, briefing, items }
    }), 1000)
    return () => clearInterval(t)
  }, [])
  // The household page (/h/:id) updates the same stored plan in another tab or route.
  useEffect(() => {
    const h = (e: StorageEvent) => { if (e.key === KEY) setPlan(loadPlan()) }
    window.addEventListener('storage', h); return () => window.removeEventListener('storage', h)
  }, [])

  // The agent's acknowledgement call (record_ack) reports through this window event.
  useEffect(() => {
    const h = (e: Event) => {
      const id = (e as CustomEvent<{ placementId?: string }>).detail?.placementId
      setPlan(p => ({ ...p, items: p.items.map(i => i.placementId === id && i.step !== 'arrived' ? { ...i, step: 'onway' as const } : i) }))
    }
    window.addEventListener('aftershock:ack', h); return () => window.removeEventListener('aftershock:ack', h)
  }, [])

  const approve = useCallback((hid: string) => setPlan(p => ({
    ...p, notice: `Placement approved. Briefing video queued for ${hhName(hid)}.`,
    items: p.items.map(i => i.householdId === hid && i.state === 'active' && i.step === 'proposed' ? { ...i, step: 'approved' as const } : i),
    rooms: { ...p.rooms, ...Object.fromEntries(p.items.filter(i => i.householdId === hid && i.state === 'active').map(i => [i.roomId, 'booked' as const])) },
    briefing: { ...p.briefing, [hid]: { state: 'rendering' as const, elapsed: 0 } },
  })), [])
  // Demo control: the room of the judge's household (or the first active placement) disappears.
  const withdraw = useCallback(() => setPlan(p => {
    const target = p.items.find(i => i.householdId === scenario.judgeHouseholdId && i.state === 'active') ?? p.items.find(i => i.state === 'active')
    if (!target) return p
    const moved = p.items.filter(i => i.roomId === target.roomId && i.state === 'active').map(i => i.householdId)
    const flagged: Plan = { ...p, rooms: { ...p.rooms, [target.roomId]: 'withdrawn' }, items: p.items.map(i => moved.includes(i.householdId) && i.state === 'active' ? { ...i, state: 'needs_new' as const } : i) }
    const room = roomsFx.find(r => r.id === target.roomId)!
    return replan(flagged, moved, `Room withdrawn: ${roomLabel(room)}. ${moved.map(hhName).join(', ')} needs a new place.`)
  }), [])
  const reset = useCallback(async () => { localStorage.removeItem(KEY); ran.current = false; setPlan(empty()) }, [])
  return { plan, approve, withdraw, reset }
}
export const flat = (hid: string) => hhPlace(households.find(h => h.id === hid)!)
export const hhSize = (hid: string) => households.find(h => h.id === hid)!.size
export const roomById = (id: string) => roomsFx.find(r => r.id === id)!

// Live mode (Supabase configured): the plan is derived from the shared tables; actions call the
// Edge Functions (allocate, approve, withdraw_room). Reasons are recomputed here from the same
// pure engine functions, so they match what the allocator weighed.
function useLivePlacements(quakeAt: string | null) {
  const t = useTables()
  const [notice, setNotice] = useState<string | null>(null)
  const [unplaced, setUnplaced] = useState<string[]>([])
  const ran = useRef(false)
  const run = useCallback(async (name: string, body: unknown, ok: string | null) => {
    try { const r = await fn<{ unplaced?: string[] }>(name, body); if (r.unplaced) setUnplaced(r.unplaced); setNotice(ok) }
    catch (e) { setNotice(`Could not save: ${e instanceof Error ? e.message : e}. Try again.`) }
  }, [])

  // Displaced households appear 12s after the quake (same pacing as local mode), then the engine plans them.
  useEffect(() => {
    if (!quakeAt || ran.current || t.placements.length) return
    ran.current = true
    const id = window.setTimeout(() => run('allocate', {}, null), 12000)
    return () => clearTimeout(id)
  }, [quakeAt, t.placements.length, run])

  const rows = t.placements
  const hhmm = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  // A briefing belongs to one placement; a re-planned household starts with no briefing.
  const briefingFor = (placementId: string) => t.briefings.filter(b => b.placement_id === placementId).at(-1)
  const rooms = Object.fromEntries(t.rooms.map(r => [r.id, r.status])) as Plan['rooms']
  const plan: Plan = { version: rows.length ? 1 + rows.filter(r => r.status === 'invalidated').length : 0, updatedAt: rows.length ? hhmm(rows[rows.length - 1].at) : '', rooms, items: [], unplaced, notice, briefing: {} }
  plan.items = rows.map(r => {
    const b = briefingFor(r.id)
    const step: Step = r.status === 'proposed' ? 'proposed' : r.acknowledged_at ? 'onway' : b?.status === 'ready' ? 'sent' : 'approved'
    return { placementId: r.id, householdId: r.household_id, roomId: r.room_id, transport: r.transport, step,
      state: r.status === 'invalidated' ? 'needs_new' : r.status === 'superseded' ? 'replaced' : 'active', reasons: undefined as unknown as Reasons, version: 1, at: hhmm(r.at) } as Item
  })
  // Live mode shows a mobility need only once a call has actually logged it.
  const logged = new Set(t.mobility.map(id => residents.find(r => r.id === id)!.householdId))
  plan.items.forEach(i => { i.reasons = reasonsFor(households.find(h => h.id === i.householdId)!, roomsFx.find(r => r.id === i.roomId)!, plan, plan.items, logged) })
  rows.filter(r => r.status === 'proposed' || r.status === 'approved').forEach(r => {
    const b = briefingFor(r.id)
    if (b) plan.briefing[r.household_id] = { state: b.status === 'ready' ? 'ready' : b.status === 'failed' ? 'failed' : 'rendering', elapsed: Math.max(0, Math.round((Date.now() - new Date(b.at).getTime()) / 1000)) }
  })

  const approve = useCallback((hid: string) => {
    const row = rows.filter(r => r.household_id === hid && r.status === 'proposed').at(-1)
    if (row) run('approve', { placementId: row.id, approvedBy: 'coordinator', language: calledLanguage(hid) }, `Placement approved. Briefing video queued for ${hhName(hid)}.`)
  }, [rows, run])
  const withdraw = useCallback(() => {
    const live = rows.filter(r => r.status === 'proposed' || r.status === 'approved')
    const target = live.find(r => r.household_id === scenario.judgeHouseholdId) ?? live[0]
    if (target) run('withdraw_room', { roomId: target.room_id }, `Room withdrawn: ${roomLabel(roomById(target.room_id))}. Re-planning the affected households.`)
  }, [rows, run])
  const reset = useCallback(async () => { await run('reset_demo', {}, null); ran.current = false }, [run])
  return { plan, approve, withdraw, reset }
}

export const usePlacements = supabase ? useLivePlacements : useLocalPlacements
// Read-only plan for the household page (no allocate trigger).
function useLocalPlanRead() {
  const [plan, setPlan] = useState<Plan>(loadPlan)
  useEffect(() => { const t = window.setInterval(() => setPlan(loadPlan()), 1000); return () => clearInterval(t) }, [])
  return plan
}
export const usePlanRead = supabase ? () => useLivePlacements(null).plan : useLocalPlanRead
