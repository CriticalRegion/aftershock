// Shared I/O for the Haven Edge Functions (Deno). Loads rows, runs the pure engine,
// holds rooms atomically and writes proposed placements.
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2'
import { allocate, type AHousehold, type ARoom } from './allocate.ts'

export const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
}

// Wraps a handler with CORS preflight, JSON parsing and error reporting.
export function serve(handler: (sb: SupabaseClient, body: Record<string, unknown>) => Promise<unknown>) {
  Deno.serve(async (req) => {
    if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
    // These functions have no sign-in yet: anyone who has the URL could change data or spend your
    // ElevenLabs and VEED credits. They stay off until you accept that for a private demo.
    if (Deno.env.get('ALLOW_UNAUTHENTICATED_DEMO') !== 'true') {
      return json({ error: 'Disabled. See SECURITY.md before setting ALLOW_UNAUTHENTICATED_DEMO=true.' }, 403)
    }
    try {
      const body = req.headers.get('content-type')?.includes('json') ? await req.json() : {}
      const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
      return json(await handler(sb, body))
    } catch (e) {
      console.error(e)
      return json({ error: e instanceof Error ? e.message : String(e) }, 500)
    }
  })
}

function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message)
  return res.data as T
}

// Proposes placements for displaced households. With householdIds, plans only those
// (the re-plan path); otherwise plans every displaced household without an active placement.
export async function plan(sb: SupabaseClient, householdIds?: string[]) {
  const active = must(await sb.from('placements').select('household_id').in('status', ['proposed', 'approved'])) as { household_id: string }[]
  const placed = new Set(active.map((p) => p.household_id))
  let q = sb.from('households').select('*').eq('displaced', true)
  if (householdIds?.length) q = q.in('id', householdIds)
  const households = (must(await q) as Record<string, any>[]).filter((h) => !placed.has(h.id))
  if (households.length === 0) return { placements: [], unplaced: [] }

  const buildings = must(await sb.from('buildings').select('id,lat,lng')) as { id: string; lat: number; lng: number }[]
  const providers = must(await sb.from('providers').select('*')) as { id: string; lat: number; lng: number; kind: ARoom['providerKind'] }[]
  const residentIds = households.flatMap((h) => h.resident_ids as string[])
  const mobility = must(await sb.from('needs').select('resident_id').eq('kind', 'mobility').in('resident_id', residentIds)) as { resident_id: string }[]
  const needsMobility = new Set(mobility.map((n) => n.resident_id))
  const nowIso = new Date().toISOString()
  const freeRooms = must(await sb.from('rooms').select('*').or(`status.eq.free,and(status.eq.held,hold_expires_at.lt.${nowIso})`)) as Record<string, any>[]

  const b = new Map(buildings.map((x) => [x.id, x]))
  const p = new Map(providers.map((x) => [x.id, x]))
  const hs: AHousehold[] = households.map((h) => ({
    id: h.id, size: h.size, accessibility: h.accessibility, pets: h.pets, hasTransport: h.has_transport,
    lat: b.get(h.building_id)!.lat, lng: b.get(h.building_id)!.lng,
    needsMobility: (h.resident_ids as string[]).some((id) => needsMobility.has(id)),
  }))
  let rooms: ARoom[] = freeRooms.map((r) => ({
    id: r.id, providerId: r.provider_id, capacity: r.capacity, accessible: r.accessible, petsOk: r.pets_ok,
    lat: p.get(r.provider_id)!.lat, lng: p.get(r.provider_id)!.lng, providerKind: p.get(r.provider_id)!.kind,
  }))

  // Hold each chosen room atomically. If another request won a room first, drop it
  // and re-plan whoever lost it (at most 3 rounds).
  const made: Record<string, unknown>[] = []
  let pending = hs
  let unplaced: string[] = []
  for (let round = 0; round < 3 && pending.length; round++) {
    const result = allocate(pending, rooms)
    unplaced = result.unplaced
    const lost: AHousehold[] = []
    for (const a of result.assignments) {
      const won = must(await sb.rpc('hold_room', { p_room_id: a.roomId, p_household_id: a.householdId })) as unknown[]
      if (won.length === 0) {
        lost.push(pending.find((h) => h.id === a.householdId)!)
        continue
      }
      made.push(must(await sb.from('placements').insert({
        household_id: a.householdId, room_id: a.roomId, status: 'proposed', transport: a.transport,
      }).select().single()) as Record<string, unknown>)
    }
    const usedOrLost = new Set(result.assignments.map((a) => a.roomId))
    rooms = rooms.filter((r) => !usedOrLost.has(r.id))
    pending = lost
  }
  return { placements: made, unplaced: [...unplaced, ...pending.map((h) => h.id)] }
}

// The arrival script lives in ./script.ts (pure, so node tests can load it).
export { arrivalScript, scriptLang } from './script.ts'
