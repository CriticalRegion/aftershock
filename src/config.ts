// Public config, read from .env.local (see .env.example). With no Supabase values the app runs
// offline on the demo data in contracts/fixtures.
// Everything here ships in the browser bundle: never put a secret in it (no service-role or
// sb_secret_ keys, no ElevenLabs or VEED keys).
const env = import.meta.env

export const SUPABASE_URL = (env.VITE_SUPABASE_URL as string | undefined) || ''
export const SUPABASE_ANON_KEY = (env.VITE_SUPABASE_ANON_KEY as string | undefined) || ''
export const ELEVENLABS_AGENT_ID = (env.VITE_ELEVENLABS_AGENT_ID as string | undefined) || ''
// The building warden whose voice makes the calls. Only clone a voice with that person's consent.
export const WARDEN_NAME = (env.VITE_WARDEN_NAME as string | undefined) || 'Sam'
export const WARDEN_VOICE_ID = (env.VITE_ELEVENLABS_WARDEN_VOICE_ID as string | undefined) || ''
