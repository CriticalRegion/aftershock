// POST FindPersonArgs -> FindPersonResult  (contracts/types.ts)
// Called by the agent's client tool find_person on a relative call.
// Writes a pending reunion for a coordinator. The response must never carry a name, flat, building
// or state: the caller learns nothing about anyone until a coordinator confirms.
import { serve } from '../_shared/haven.ts'
import { matchPeople } from '../_shared/match.ts'

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

serve(async (sb, a) => {
  const name = text(a.name, 100)
  if (!name) throw new Error('name required')
  const relativeName = text(a.relativeName, 100)

  const [residents, buildings, messages] = await Promise.all([
    sb.from('residents').select('id,name,flat,building_id'),
    sb.from('buildings').select('id,name'),
    sb.from('family_messages').select('resident_id,contact_name'),
  ])
  const failed = residents.error ?? buildings.error ?? messages.error
  if (failed) throw new Error(failed.message)

  const buildingName = new Map(buildings.data!.map((b) => [b.id, b.name as string]))
  const byId = new Map(residents.data!.map((r) => [r.id as string, r]))
  const matches = matchPeople(
    { name, building: text(a.building, 100), relativeName },
    residents.data!.map((r) => ({
      id: r.id, name: r.name, buildingName: buildingName.get(r.building_id) ?? '',
      contacts: messages.data!.filter((m) => m.resident_id === r.id).map((m) => m.contact_name),
    })),
  )
  if (!matches.length) return { ok: true, found: false, reunionId: null }

  const latest = await sb.from('latest_statuses').select('resident_id,state').in('resident_id', matches.map((m) => m.id))
  if (latest.error) throw new Error(latest.error.message)
  const state = new Map(latest.data.map((s) => [s.resident_id, s.state]))

  const candidates = matches.map((m) => {
    const r = byId.get(m.id)!
    return {
      residentId: m.id, name: r.name, flat: r.flat, buildingName: buildingName.get(r.building_id),
      score: m.score, reasons: m.reasons, latestStatus: state.get(m.id) ?? 'unknown',
    }
  })
  const { data, error } = await sb.from('reunions').insert({
    resident_id: matches[0].id, relative_name: relativeName || text(a.relationship, 50),
    relative_language: text(a.relativeLanguage, 8) || 'en', candidates, status: 'pending',
  }).select('id').single()
  if (error) throw new Error(error.message)

  return { ok: true, found: true, reunionId: data.id }
})
