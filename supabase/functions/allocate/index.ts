// POST { householdIds?: string[] } -> { placements, unplaced }
import { plan, serve } from '../_shared/haven.ts'

serve((sb, body) => plan(sb, body.householdIds as string[] | undefined))
