// POST { briefingId } -> { briefing }
// script -> ElevenLabs TTS (warden voice) -> Storage mp3 -> VEED Fabric 1.0 (480p, async)
// -> poll -> Storage mp4 -> briefings row ready. Secrets: ELEVENLABS_API_KEY, VEED_API_KEY,
// optional WARDEN_VOICE_ID (cloned voice) and WARDEN_PHOTO_URL (no photo = audio-only fallback).
// Safe to call again: it resumes polling when a VEED job id is already stored.
import { serve } from '../_shared/haven.ts'
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2'

const BUCKET = 'briefings'
// FAKE: stock ElevenLabs voice until the warden's consented clone id is set as WARDEN_VOICE_ID.
const STOCK_VOICE = '21m00Tcm4TlvDq8ikWAM'

async function store(sb: SupabaseClient, path: string, bytes: Uint8Array, type: string) {
  const { error } = await sb.storage.from(BUCKET).upload(path, bytes, { contentType: type, upsert: true })
  if (error) throw new Error(`storage: ${error.message}`)
  return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}

// Voice model per language, checked by transcribing the output: multilingual v2 where it speaks the
// language, v4 for Burmese and Amharic (wrong on v3), v3 for the rest.
const V4 = ['my', 'am']
const MULTILINGUAL_V2 = ['en', 'ar', 'es', 'pt', 'fr', 'zh', 'ja', 'hi', 'id', 'fil', 'ms', 'ta', 'tr', 'pl']

async function tts(text: string, language: string): Promise<Uint8Array> {
  const voice = Deno.env.get('WARDEN_VOICE_ID') ?? STOCK_VOICE
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': Deno.env.get('ELEVENLABS_API_KEY')!, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, model_id: V4.includes(language) ? 'eleven_v4' : MULTILINGUAL_V2.includes(language) ? 'eleven_multilingual_v2' : 'eleven_v3' }),
  })
  if (!res.ok) throw new Error(`elevenlabs ${res.status}: ${await res.text()}`)
  return new Uint8Array(await res.arrayBuffer())
}

const veed = (path: string, init?: RequestInit) =>
  fetch(`https://api.veed.io${path}`, { ...init, headers: { Authorization: `Bearer ${Deno.env.get('VEED_API_KEY')}`, 'Content-Type': 'application/json' } })

serve(async (sb, body) => {
  const { briefingId } = body as { briefingId: string }
  const { data: b, error } = await sb.from('briefings').select('*').eq('id', briefingId).single()
  if (error || !b) throw new Error('briefing not found')
  if (b.status === 'ready') return { briefing: b }
  const set = async (patch: Record<string, unknown>) =>
    (await sb.from('briefings').update(patch).eq('id', briefingId).select().single()).data

  try {
    await set({ status: 'rendering' })
    let audioUrl: string | null = b.audio_url
    if (!audioUrl) audioUrl = await store(sb, `${b.id}.mp3`, await tts(b.script, b.language), 'audio/mpeg')
    await set({ audio_url: audioUrl })

    const photo = Deno.env.get('WARDEN_PHOTO_URL')
    // Audio-only fallback (also the path for residents without a smartphone).
    if (!photo) return { briefing: await set({ status: 'ready' }) }

    let jobId: string | null = b.veed_job_id
    if (!jobId) {
      const r = await veed('/v1/fabric-1.0', { method: 'POST', body: JSON.stringify({ image_url: photo, audio_url: audioUrl, resolution: '480p' }) })
      if (!r.ok) throw new Error(`veed submit ${r.status}: ${await r.text()}`)
      jobId = (await r.json()).data.job_id as string
      await set({ veed_job_id: jobId })
    }

    // Poll up to ~110s; Edge Functions time out near 150s. Call again to keep polling.
    for (let i = 0; i < 36; i++) {
      const j = (await (await veed(`/v1/fabric-1.0/${jobId}`)).json()).data
      if (j.status === 'COMPLETED') {
        const mp4 = new Uint8Array(await (await fetch(j.result.video.url)).arrayBuffer())
        return { briefing: await set({ status: 'ready', video_url: await store(sb, `${b.id}.mp4`, mp4, 'video/mp4') }) }
      }
      if (j.status === 'FAILED' || j.status === 'CANCELLED') throw new Error(`veed ${j.status}: ${j.error?.message ?? ''}`)
      await new Promise((r) => setTimeout(r, 3000))
    }
    return { briefing: await set({ status: 'rendering' }), note: 'still rendering; call again to resume polling' }
  } catch (e) {
    // The written briefing and audio (if any) are still usable; the UI shows "did not render".
    await set({ status: 'failed' })
    throw e
  }
})
