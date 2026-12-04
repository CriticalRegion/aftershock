// POST {} -> { ok }. Puts the database back to the pre-quake state for the next run.
import { serve } from '../_shared/haven.ts'

serve(async (sb) => {
  const { error } = await sb.rpc('reset_demo')
  if (error) throw new Error(error.message)
  return { ok: true }
})
