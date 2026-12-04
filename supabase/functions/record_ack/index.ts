// POST RecordAckArgs -> { ok: true, placement: Placement }  (contracts/types.ts)
// Called by the roll-call agent's client tool record_ack in the browser.
// acknowledged_at is set only when the household understood AND can get there; any other answer
// clears it and says why in ack_note. A withdrawn or unapproved placement can't be acknowledged.
import { serve } from '../_shared/haven.ts'

serve(async (sb, a) => {
  const placementId = typeof a.placementId === 'string' ? a.placementId.trim() : ''
  if (!placementId) throw new Error('placementId required')
  if (typeof a.understood !== 'boolean' || typeof a.canGetThere !== 'boolean') {
    throw new Error('understood and canGetThere must be true or false')
  }

  const ok = a.understood && a.canGetThere
  const problem = [!a.understood && 'did not understand', !a.canGetThere && 'cannot get there'].filter(Boolean).join(', ')
  const said = typeof a.note === 'string' ? a.note.trim().slice(0, 500) : ''
  const note = [problem && `Not confirmed: ${problem}.`, said].filter(Boolean).join(' ')

  const { data, error } = await sb.from('placements')
    .update({ acknowledged_at: ok ? new Date().toISOString() : null, ack_note: note || null })
    .eq('id', placementId).eq('status', 'approved').select().maybeSingle()
  if (error) throw new Error(error.message)
  if (!data) throw new Error('placement not found or no longer approved')

  return {
    ok: true,
    placement: {
      id: data.id, householdId: data.household_id, roomId: data.room_id, status: data.status,
      transport: data.transport, approvedBy: data.approved_by, at: data.at,
      acknowledgedAt: data.acknowledged_at, ackNote: data.ack_note,
    },
  }
})
