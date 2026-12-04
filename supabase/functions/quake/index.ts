// POST { damagedBuildingIds, displacedHouseholdIds } -> { ok }
// Fires the (simulated) quake. The UI passes the ids from contracts/fixtures/scenario.json.
import { serve } from '../_shared/haven.ts'

serve(async (sb, body) => {
  const { damagedBuildingIds, displacedHouseholdIds } = body as { damagedBuildingIds: string[]; displacedHouseholdIds: string[] }
  const a = await sb.from('buildings').update({ damaged: true }).in('id', damagedBuildingIds)
  const b = await sb.from('households').update({ displaced: true }).in('id', displacedHouseholdIds)
  if (a.error || b.error) throw new Error((a.error ?? b.error)!.message)
  return { ok: true }
})
