// POST { roomId } -> { invalidated, proposed, unplaced }
// A provider withdraws a room (demo: a button). Placements on it are invalidated and
// only those households are re-planned; every other placement stays as it is.
import { plan, serve } from '../_shared/haven.ts'

serve(async (sb, body) => {
  const { roomId } = body as { roomId: string }
  const { error } = await sb.from('rooms').update({ status: 'withdrawn', held_by: null, hold_expires_at: null }).eq('id', roomId)
  if (error) throw new Error(error.message)
  const { data: invalidated } = await sb.from('placements').update({ status: 'invalidated' })
    .eq('room_id', roomId).in('status', ['proposed', 'approved']).select()
  const ids = (invalidated ?? []).map((p) => p.household_id as string)
  const result = ids.length ? await plan(sb, ids) : { placements: [], unplaced: [] }
  return { invalidated: invalidated ?? [], proposed: result.placements, unplaced: result.unplaced }
})
