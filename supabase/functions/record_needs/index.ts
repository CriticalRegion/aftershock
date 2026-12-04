// POST RecordNeedsArgs -> { ok: true, needs: Need[] }  (contracts/types.ts)
// Called by the roll-call agent's client tool record_needs in the browser.
// Side effect so the live call changes the family's placement: a pet mentioned on the call sets
// households.pets >= 1, and a transport need sets households.has_transport = false. (Mobility needs
// are already read by the allocation engine from the needs table.)
// The demo plans rooms before the live call, so a household whose placement is still only
// proposed, and no longer fits what they just said, is re-planned here.
import { plan, serve } from '../_shared/haven.ts'
import { feasible, transportFor, type AHousehold, type ARoom } from '../_shared/allocate.ts'
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2'

const KINDS = ['water', 'food', 'medicine', 'shelter', 'mobility', 'transport', 'other']
const PET = /\b(dog|dogs|cat|cats|pet|pets|puppy|kitten|rabbit|bird)\b/i

// Approved placements are left alone: that is the coordinator's decision.
async function replanIfUnfit(sb: SupabaseClient, householdId: string) {
  const { data: placed } = await sb.from('placements').select('id,room_id,transport')
    .eq('household_id', householdId).eq('status', 'proposed').maybeSingle()
  if (!placed) return false // nothing proposed yet: the next plan reads these needs
  const { data: h } = await sb.from('households').select('*').eq('id', householdId).single()
  const { data: r } = await sb.from('rooms').select('*').eq('id', placed.room_id).single()
  const { data: b } = await sb.from('buildings').select('lat,lng').eq('id', h!.building_id).single()
  const { data: p } = await sb.from('providers').select('lat,lng,kind').eq('id', r!.provider_id).single()
  const { data: mob } = await sb.from('needs').select('resident_id').eq('kind', 'mobility').in('resident_id', h!.resident_ids)
  const who: AHousehold = {
    id: h!.id, size: h!.size, accessibility: h!.accessibility, pets: h!.pets, hasTransport: h!.has_transport,
    lat: b!.lat, lng: b!.lng, needsMobility: (mob?.length ?? 0) > 0,
  }
  const room: ARoom = {
    id: r!.id, providerId: r!.provider_id, capacity: r!.capacity, accessible: r!.accessible, petsOk: r!.pets_ok,
    lat: p!.lat, lng: p!.lng, providerKind: p!.kind,
  }
  if (feasible(who, room) && transportFor(who, room) === placed.transport) return false

  // Only the request that supersedes the row goes on to free the room and re-plan.
  const { data: won } = await sb.from('placements').update({ status: 'superseded' })
    .eq('id', placed.id).eq('status', 'proposed').select('id')
  if (!won?.length) return false
  await sb.from('rooms').update({ status: 'free', held_by: null, hold_expires_at: null })
    .eq('id', placed.room_id).eq('held_by', householdId).eq('status', 'held')
  await plan(sb, [householdId])
  return true
}

serve(async (sb, a) => {
  const residentId = typeof a.residentId === 'string' ? a.residentId.trim() : ''
  if (!residentId) throw new Error('residentId required')
  if (!Array.isArray(a.needs) || a.needs.length === 0) throw new Error('needs must be a non-empty array')

  const rows = (a.needs as Record<string, unknown>[]).slice(0, 10).map((n) => {
    const kind = typeof n?.kind === 'string' ? n.kind.toLowerCase().trim() : 'other'
    const u = Math.round(Number(n?.urgency ?? 2))
    return {
      resident_id: residentId,
      kind: KINDS.includes(kind) ? kind : 'other',
      detail: typeof n?.detail === 'string' ? n.detail.slice(0, 200) : '',
      urgency: Number.isFinite(u) ? Math.max(1, Math.min(3, u)) : 2,
    }
  })

  const { data, error } = await sb.from('needs').insert(rows).select()
  if (error) throw new Error(error.message)

  const hasPet = rows.some((r) => PET.test(r.detail))
  const needsTransport = rows.some((r) => r.kind === 'transport')
  const needsMobility = rows.some((r) => r.kind === 'mobility')
  if (hasPet || needsTransport || needsMobility) {
    const { data: res } = await sb.from('residents').select('household_id').eq('id', residentId).single()
    if (res) {
      const { data: hh } = await sb.from('households').select('pets').eq('id', res.household_id).single()
      const patch: Record<string, unknown> = {}
      if (hasPet && hh && hh.pets < 1) patch.pets = 1
      if (needsTransport) patch.has_transport = false
      if (Object.keys(patch).length) await sb.from('households').update(patch).eq('id', res.household_id)
      // The needs are saved either way; a failed re-plan must not make the call report a failure.
      try { await replanIfUnfit(sb, res.household_id) } catch (e) { console.error('re-plan after needs', e) }
    }
  }

  return {
    ok: true,
    needs: data.map((d) => ({ id: d.id, residentId: d.resident_id, kind: d.kind, detail: d.detail, urgency: d.urgency, at: d.at })),
  }
})
