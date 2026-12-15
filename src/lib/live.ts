import { SUPABASE_URL } from '@/config'
import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '@/lib/supabase'

// Rows as Postgres returns them (snake_case). Only the columns the UI reads.
export interface StatusRow { id: string; resident_id: string; state: string; trapped_count: number; source: string; at: string }
export interface PlacementRow { id: string; household_id: string; room_id: string; status: string; transport: string; at: string; acknowledged_at?: string | null }
export interface RoomRow { id: string; status: string }
export interface BriefingRow { id: string; household_id: string; placement_id: string; status: string; at: string; video_url: string | null; audio_url: string | null }
export interface Tables { statuses: StatusRow[]; placements: PlacementRow[]; rooms: RoomRow[]; briefings: BriefingRow[]; damaged: string[]; mobility: string[] }
const EMPTY: Tables = { statuses: [], placements: [], rooms: [], briefings: [], damaged: [], mobility: [] }

// Calls an Edge Function; throws with the function's own error text.
export async function fn<T = unknown>(name: string, body: unknown): Promise<T> {
  try {
    const r = await fetch(`${SUPABASE_URL}/functions/v1/${name}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    })
    const j = await r.json().catch(() => ({}))
    if (!r.ok) throw new Error((j as { error?: string }).error ?? `${name} failed (${r.status})`)
    return j as T
  } catch (e) {
    // Shown by the console (App.tsx), so a failed button press never looks like nothing happened.
    const msg = e instanceof Error ? e.message : String(e)
    window.dispatchEvent(new CustomEvent('aftershock:error', {
      detail: msg.startsWith('Disabled.')
        ? 'The server functions are switched off. Read SECURITY.md, then run npm run setup again and type "yes" when it asks to switch them on.'
        : `Could not reach the server (${name}): ${msg}`,
    }))
    throw e
  }
}

// Loads the live tables and refetches (debounced) on any change, via Supabase realtime.
// shortcut: refetches whole tables; fine for ~340 statuses, move to row deltas if it lags.
export function useTables(): Tables {
  const [t, setT] = useState<Tables>(EMPTY)
  const timer = useRef<number>(0)
  const load = useCallback(async () => {
    if (!supabase) return
    const [s, p, r, b, bl, n] = await Promise.all([
      supabase.from('statuses').select('id,resident_id,state,trapped_count,source,at').order('at', { ascending: true }),
      supabase.from('placements').select('*').order('at', { ascending: true }),
      supabase.from('rooms').select('id,status'),
      supabase.from('briefings').select('id,household_id,placement_id,status,at,video_url,audio_url'),
      supabase.from('buildings').select('id').eq('damaged', true),
      supabase.from('needs').select('resident_id').eq('kind', 'mobility'),
    ])
    setT({ statuses: s.data ?? [], placements: p.data ?? [], rooms: r.data ?? [], briefings: b.data ?? [], damaged: (bl.data ?? []).map(x => x.id), mobility: (n.data ?? []).map(x => x.resident_id) })
  }, [])
  useEffect(() => {
    if (!supabase) return
    load()
    const ch = supabase.channel(`aftershock-ui-${Math.random().toString(36).slice(2)}`)
    for (const table of ['statuses', 'placements', 'rooms', 'briefings', 'buildings', 'needs'])
      ch.on('postgres_changes', { event: '*', schema: 'public', table }, () => { clearTimeout(timer.current); timer.current = window.setTimeout(load, 150) })
    ch.subscribe()
    return () => { clearTimeout(timer.current); supabase!.removeChannel(ch) }
  }, [load])
  return t
}

export interface ReunionRow { id: string; resident_id: string; relative_name: string; relative_language: string; candidates: unknown; status: 'pending' | 'confirmed' | 'declined'; at: string }
export interface ReunionVideoRow { id: string; reunion_id: string | null; status: string; video_url: string | null; audio_url: string | null }
export interface FamilyMessageRow { id: string; resident_id: string; contact_name: string; relationship: string; message: string; language: string; at: string }

// Reunion tables, live. If the migration is not applied yet the selects fail and both lists stay empty.
export function useReunions() {
  const [data, setData] = useState<{ reunions: ReunionRow[]; messages: FamilyMessageRow[]; videos: ReunionVideoRow[] }>({ reunions: [], messages: [], videos: [] })
  const timer = useRef<number>(0)
  const load = useCallback(async () => {
    if (!supabase) return
    const [r, m, v] = await Promise.all([
      supabase.from('reunions').select('*').order('at', { ascending: false }),
      supabase.from('family_messages').select('*').order('at', { ascending: false }),
      supabase.from('briefings').select('id,reunion_id,status,video_url,audio_url').not('reunion_id', 'is', null),
    ])
    setData({ reunions: (r.data ?? []) as ReunionRow[], messages: (m.data ?? []) as FamilyMessageRow[], videos: (v.data ?? []) as ReunionVideoRow[] })
  }, [])
  useEffect(() => {
    if (!supabase) return
    load()
    const ch = supabase.channel(`aftershock-reunion-${Math.random().toString(36).slice(2)}`)
    for (const table of ['reunions', 'family_messages', 'briefings'])
      ch.on('postgres_changes', { event: '*', schema: 'public', table }, () => { clearTimeout(timer.current); timer.current = window.setTimeout(load, 150) })
    ch.subscribe()
    return () => { clearTimeout(timer.current); supabase!.removeChannel(ch) }
  }, [load])
  return { ...data, reload: load }
}
