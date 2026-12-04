// POST { placementId, approvedBy, language? } -> { placement, briefing }
// language: optional override, e.g. the language the live call was held in; defaults to the household's.
// The coordinator approves a proposed placement: the room is booked (simulated external
// booking, FAKE) and a Briefing is queued for t5-briefings to voice and render.
import { arrivalScript, scriptLang, serve } from '../_shared/haven.ts'

serve(async (sb, body) => {
  const { placementId, approvedBy, language } = body as { placementId: string; approvedBy: string; language?: string }
  const { data: placement, error } = await sb.from('placements')
    .update({ status: 'approved', approved_by: approvedBy ?? 'coordinator' })
    .eq('id', placementId).eq('status', 'proposed').select().single()
  if (error || !placement) throw new Error('placement not found or not proposed')

  const { data: room } = await sb.from('rooms').update({ status: 'booked' })
    .eq('id', placement.room_id).eq('held_by', placement.household_id).select('*, providers(name)').single()
  if (!room) throw new Error('room hold was lost; re-plan this household')

  const { data: hh } = await sb.from('households').select('id, language, resident_ids').eq('id', placement.household_id).single()
  const { data: lead } = await sb.from('residents').select('name').eq('id', hh!.resident_ids[0]).single()
  const lang = scriptLang(language ?? hh!.language)
  const script = arrivalScript({
    name: lead!.name.split(' ')[0], destination: room.providers.name, transport: placement.transport, checkin: room.checkin, language: lang,
  })
  const { data: briefing } = await sb.from('briefings').insert({
    placement_id: placement.id, household_id: hh!.id, language: lang, script, status: 'queued',
  }).select().single()
  // Start the voice + video render in the background ; approval returns at once.
  const render = fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/render_briefing`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}` },
    body: JSON.stringify({ briefingId: briefing!.id }),
  }).catch((e) => console.error('render_briefing', e))
  // deno-lint-ignore no-explicit-any
  ;(globalThis as any).EdgeRuntime?.waitUntil(render)
  return { placement, briefing }
})
