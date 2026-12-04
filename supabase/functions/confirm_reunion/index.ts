// POST ConfirmReunionArgs -> ConfirmReunionResult  (contracts/types.ts)
// The coordinator's decision on a pending reunion, taken once.
// Like approve, this has no coordinator login yet (demo only).
import { serve } from '../_shared/haven.ts'
import { reunionSentence } from '../_shared/match.ts'
import { reunionScript, scriptLang } from '../_shared/script.ts'

serve(async (sb, a) => {
  const reunionId = typeof a.reunionId === 'string' ? a.reunionId.trim() : ''
  if (!reunionId) throw new Error('reunionId required')
  if (a.decision !== 'confirm' && a.decision !== 'decline') throw new Error('decision must be confirm or decline')

  const found = await sb.from('reunions').select('resident_id').eq('id', reunionId).eq('status', 'pending').maybeSingle()
  if (found.error) throw new Error(found.error.message)
  if (!found.data) throw new Error('reunion not found or already decided')

  // Read everything first, so a failed read leaves the reunion pending and retryable.
  let status: string | null = null
  let destination: string | null = null
  let message: string | null = null
  let name = ''
  if (a.decision === 'confirm') {
    const residentId = found.data.resident_id
    const [resident, latest, said] = await Promise.all([
      sb.from('residents').select('name,household_id').eq('id', residentId).single(),
      sb.from('latest_statuses').select('state').eq('resident_id', residentId).maybeSingle(),
      sb.from('family_messages').select('message').eq('resident_id', residentId).order('at', { ascending: false }).limit(1).maybeSingle(),
    ])
    const failed = resident.error ?? latest.error ?? said.error
    if (failed) throw new Error(failed.message)
    name = resident.data!.name
    status = latest.data?.state ?? 'unknown'
    message = said.data?.message ?? null

    const placed = await sb.from('placements').select('room_id')
      .eq('household_id', resident.data!.household_id).eq('status', 'approved').limit(1).maybeSingle()
    if (placed.error) throw new Error(placed.error.message)
    if (placed.data) {
      const room = await sb.from('rooms').select('provider_id').eq('id', placed.data.room_id).single()
      if (room.error) throw new Error(room.error.message)
      const provider = await sb.from('providers').select('name').eq('id', room.data.provider_id).single()
      if (provider.error) throw new Error(provider.error.message)
      destination = provider.data.name
    }
  }

  // Atomic: only a still-pending row changes, so two decisions can't both win.
  const { data, error } = await sb.from('reunions')
    .update({ status: a.decision === 'confirm' ? 'confirmed' : 'declined' })
    .eq('id', reunionId).eq('status', 'pending').select().maybeSingle()
  if (error) throw new Error(error.message)
  if (!data) throw new Error('reunion not found or already decided')

  const sentence = reunionSentence(name, status, message)
  // t12: queue the reunion video (warden face and voice, in the relative's language), only
  // when the resident is safe. The render runs in the background like an arrival briefing.
  let briefingId: string | null = null
  if (sentence) {
    const language = scriptLang(data.relative_language)
    const hh = await sb.from('residents').select('household_id').eq('id', data.resident_id).single()
    const ins = await sb.from('briefings').insert({
      reunion_id: data.id, placement_id: null, household_id: hh.data!.household_id, language, status: 'queued',
      script: reunionScript({ name: name.split(' ')[0], destination, message, language }),
    }).select('id').single()
    if (ins.error) console.error('reunion briefing', ins.error.message)
    else {
      briefingId = ins.data.id
      const render = fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/render_briefing`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}` },
        body: JSON.stringify({ briefingId }),
      }).catch((e) => console.error('render_briefing', e))
      // deno-lint-ignore no-explicit-any
      ;(globalThis as any).EdgeRuntime?.waitUntil(render)
    }
  }

  return {
    ok: true,
    reunion: {
      id: data.id, residentId: data.resident_id, relativeName: data.relative_name,
      relativeLanguage: data.relative_language, candidates: data.candidates, status: data.status, at: data.at,
    },
    status, destination, message, sentence, briefingId,
  }
})
