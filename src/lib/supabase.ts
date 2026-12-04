import { createClient } from '@supabase/supabase-js'
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '@/config'

// Live mode only when a URL and key are set in .env.local; otherwise offline on the fixtures.
// VITE_OFFLINE=1 forces offline even when they are set.
const offline = import.meta.env.VITE_OFFLINE === '1'
export const supabase = !offline && SUPABASE_URL && SUPABASE_ANON_KEY ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null
