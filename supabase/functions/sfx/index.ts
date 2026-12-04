// POST { name, prompt, seconds } -> { url }
// Generates a sound effect once with ElevenLabs and keeps it in the public briefings bucket
// (sfx/<name>.mp3). Later calls with the same name return the stored file without regenerating.
import { serve } from '../_shared/haven.ts'

serve(async (sb, body) => {
  const { name, prompt, seconds } = body as { name: string; prompt: string; seconds?: number }
  if (!/^[a-z0-9-]{1,40}$/.test(name ?? '')) throw new Error('name must be lowercase letters, digits or dashes')
  const path = `sfx/${name}.mp3`
  const url = sb.storage.from('briefings').getPublicUrl(path).data.publicUrl
  if ((await fetch(url, { method: 'HEAD' })).ok) return { url, cached: true }

  const res = await fetch('https://api.elevenlabs.io/v1/sound-generation', {
    method: 'POST',
    headers: { 'xi-api-key': Deno.env.get('ELEVENLABS_API_KEY')!, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: prompt, duration_seconds: seconds ?? 4, prompt_influence: 0.5 }),
  })
  if (!res.ok) throw new Error(`elevenlabs ${res.status}: ${(await res.text()).slice(0, 300)}`)
  const bytes = new Uint8Array(await res.arrayBuffer())
  const { error } = await sb.storage.from('briefings').upload(path, bytes, { contentType: 'audio/mpeg', upsert: true })
  if (error) throw new Error(`storage: ${error.message}`)
  return { url, cached: false }
})
