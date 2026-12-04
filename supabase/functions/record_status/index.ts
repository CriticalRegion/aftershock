// POST RecordStatusArgs -> { ok: true, status: Status }  (contracts/types.ts)
// Called by the roll-call agent's client tool record_status in the browser.
import { serve } from '../_shared/haven.ts'

const STATES = ['safe', 'injured', 'trapped', 'unreachable']

serve(async (sb, a) => {
  const residentId = typeof a.residentId === 'string' ? a.residentId.trim() : ''
  const state = typeof a.state === 'string' ? a.state.toLowerCase().trim() : ''
  if (!residentId) throw new Error('residentId required')
  if (!STATES.includes(state)) throw new Error(`state must be one of ${STATES.join(', ')}`)

  const withPeople = Array.isArray(a.withPeople) ? a.withPeople.filter((p) => typeof p === 'string').slice(0, 20) : []
  const t = Math.round(Number(a.trappedCount ?? 0))
  const trappedCount = Number.isFinite(t) ? Math.max(0, Math.min(50, t)) : 0
  const note = typeof a.note === 'string' ? a.note.slice(0, 500) : ''

  const { data, error } = await sb.from('statuses')
    .insert({ resident_id: residentId, state, with_people: withPeople, trapped_count: trappedCount, note, source: 'agent' })
    .select().single()
  if (error) throw new Error(error.message)

  return {
    ok: true,
    status: {
      id: data.id, residentId: data.resident_id, state: data.state, withPeople: data.with_people,
      trappedCount: data.trapped_count, note: data.note, source: data.source, at: data.at,
    },
  }
})
