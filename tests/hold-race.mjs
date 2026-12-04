// Live test against the real Supabase project: two households race for one room at
// the same moment. Exactly one must win. Needs the schema and seed applied.
// Run: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node tests/hold-race.mjs
import { createClient } from '@supabase/supabase-js'

const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
const ROOM = 'p1-r1'
await sb.from('rooms').update({ status: 'free', held_by: null, hold_expires_at: null }).eq('id', ROOM)

const [a, b] = await Promise.all([
  sb.rpc('hold_room', { p_room_id: ROOM, p_household_id: 'h003' }),
  sb.rpc('hold_room', { p_room_id: ROOM, p_household_id: 'h005' }),
])
if (a.error || b.error) throw new Error((a.error ?? b.error).message)
const winners = [a.data, b.data].filter((rows) => rows.length === 1)
await sb.from('rooms').update({ status: 'free', held_by: null, hold_expires_at: null }).eq('id', ROOM)

if (winners.length !== 1) {
  console.error(`FAIL: ${winners.length} holds succeeded on one room`)
  process.exit(1)
}
console.log(`PASS: exactly one hold won (${winners[0][0].held_by})`)
