#!/usr/bin/env node
// Connects Aftershock to your own Supabase, ElevenLabs and (optionally) VEED accounts.
//   npm run setup               asks for anything not already in the environment
//   npm run setup -- --dry-run  prints the steps; changes nothing
// Safe to re-run: it updates the voice agent recorded in .env.local instead of making a new one.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const envFile = join(root, '.env.local')
const dry = process.argv.includes('--dry-run')

const readEnv = () => (existsSync(envFile) ? readFileSync(envFile, 'utf8') : '')
const saved = (name) => readEnv().match(new RegExp(`^${name}=(.+)$`, 'm'))?.[1].trim()

let hidden = false
const out = new Writable({ write(chunk, _, done) { if (!hidden) process.stdout.write(chunk); done() } })

async function ask(name, label, { secret = false, optional = false, fallback = '', valid } = {}) {
  if (process.env[name]) return process.env[name].trim()
  if (dry) return fallback || `<${name}>`
  if (!process.stdin.isTTY) {
    if (optional || fallback) return fallback
    throw new Error(`Set ${name} in the environment, or run this in a terminal.`)
  }
  for (;;) {
    const rl = createInterface({ input: process.stdin, output: out, terminal: true })
    process.stdout.write(`${label}${fallback ? ` [${secret ? 'saved' : fallback}]` : optional ? ' (optional, Enter to skip)' : ''}: `)
    hidden = secret
    const answer = (await rl.question('')).trim() || fallback
    rl.close()
    hidden = false
    if (secret) process.stdout.write('\n')
    if (!answer && optional) return ''
    if (answer && (!valid || valid(answer))) return answer
    console.log('That value does not look right, try again.')
  }
}

function run(cmd, args, { env = {}, capture = false } = {}) {
  console.log(`> ${cmd === process.execPath ? 'node' : cmd} ${args.join(' ')}`)
  if (dry) return ''
  const r = spawnSync(cmd, args, {
    cwd: root, env: { ...process.env, ...env }, encoding: 'utf8',
    stdio: capture ? ['inherit', 'pipe', 'inherit'] : 'inherit',
    shell: process.platform === 'win32' && cmd === 'npx',
  })
  if (capture) process.stdout.write(r.stdout ?? '')
  if (r.status !== 0) throw new Error(`Step failed: ${args.join(' ')}`)
  return r.stdout ?? ''
}
const supabase = (args, opts) => run('npx', ['--yes', 'supabase@2', ...args], opts)

console.log(`Aftershock setup${dry ? ' (dry run)' : ''}\nUse a new, empty Supabase project: the demo data replaces what is in these tables.\n`)

const ref = await ask('SUPABASE_PROJECT_REF', 'Supabase project ref (20 letters, from the project URL)', { valid: (v) => /^[a-z]{20}$/.test(v) })
const dbPassword = await ask('SUPABASE_DB_PASSWORD', 'Supabase database password', { secret: true })
const publishable = await ask('SUPABASE_PUBLISHABLE_KEY', 'Supabase publishable (or anon) key', {
  fallback: saved('VITE_SUPABASE_ANON_KEY'), valid: (v) => !v.startsWith('sb_secret_'),
})
const elevenKey = await ask('ELEVENLABS_API_KEY', 'ElevenLabs API key', { secret: true })
const warden = await ask('WARDEN_NAME', "Building warden's first name", { fallback: saved('VITE_WARDEN_NAME') || 'Sam' })
let voiceId = await ask('WARDEN_VOICE_ID', 'ElevenLabs voice id for the warden', { optional: true, fallback: saved('VITE_ELEVENLABS_WARDEN_VOICE_ID') })
const sample = voiceId ? '' : await ask('WARDEN_VOICE_SAMPLE', "Path to a recording to clone (only with that person's written consent)", { optional: true })
const veedKey = await ask('VEED_API_KEY', 'VEED API key', { secret: true, optional: true })
const photo = veedKey ? await ask('WARDEN_PHOTO_URL', "URL of the warden's photo, for video", { optional: true }) : ''
console.log(`
The server functions have no sign-in yet. If you switch them on, anyone who learns your project URL
can change the data and spend your ElevenLabs and VEED credits. See SECURITY.md.`)
const allow = (await ask('ALLOW_UNAUTHENTICATED_DEMO', 'Type "yes" to switch them on for a demo', { optional: true })).toLowerCase()
const open = allow === 'yes' || allow === 'true'

console.log('\n1/6 Sign in to Supabase and link the project')
if (!process.env.SUPABASE_ACCESS_TOKEN) supabase(['login'])
const db = { env: { SUPABASE_DB_PASSWORD: dbPassword } }
supabase(['link', '--project-ref', ref], db)

console.log('\n2/6 Create the database and load the demo data')
supabase(['db', 'push', '--include-seed', '--yes'], db)

console.log('\n3/6 Create the voice agent')
const previous = saved('VITE_ELEVENLABS_AGENT_ID')
const agentOut = run(process.execPath, [
  'agent/setup.mjs', '--warden', warden,
  ...(voiceId ? ['--voice-id', voiceId] : []),
  ...(sample ? ['--voice-sample', sample] : []),
  ...(previous ? ['--update', previous] : []),
], { env: { ELEVENLABS_API_KEY: elevenKey }, capture: true })
const agentId = dry ? '<agent id>' : agentOut.match(/^agent id: (\S+)/m)?.[1]
if (!agentId) throw new Error('The agent script did not report an agent id.')
voiceId ||= agentOut.match(/^voice id: (\S+)/m)?.[1] ?? ''

const settings = {
  VITE_SUPABASE_URL: `https://${ref}.supabase.co`,
  VITE_SUPABASE_ANON_KEY: publishable,
  VITE_ELEVENLABS_AGENT_ID: agentId,
  VITE_ELEVENLABS_WARDEN_VOICE_ID: voiceId,
  VITE_WARDEN_NAME: warden,
}
// Written now, so a re-run after a later failure reuses this agent. Other lines are kept.
if (!dry) {
  const kept = readEnv().split('\n').filter((l) => l && !(l.split('=')[0] in settings))
  writeFileSync(envFile, [...kept, ...Object.entries(settings).map(([k, v]) => `${k}=${v}`)].join('\n') + '\n', { mode: 0o600 })
}

console.log('\n4/6 Store the server secrets')
const secrets = {
  ELEVENLABS_API_KEY: elevenKey, VEED_API_KEY: veedKey, WARDEN_VOICE_ID: voiceId,
  WARDEN_PHOTO_URL: photo, ALLOW_UNAUTHENTICATED_DEMO: String(open),
}
const dir = mkdtempSync(join(tmpdir(), 'aftershock-'))
try {
  const file = join(dir, 'secrets.env')
  writeFileSync(file, Object.entries(secrets).filter(([, v]) => v).map(([k, v]) => `${k}=${v}`).join('\n') + '\n', { mode: 0o600 })
  supabase(['secrets', 'set', '--env-file', file, '--project-ref', ref])
} finally {
  rmSync(dir, { recursive: true, force: true })
}

console.log('\n5/6 Deploy the server functions')
supabase(['functions', 'deploy', '--no-verify-jwt', '--project-ref', ref])

console.log('\n6/6 Generate the sound effects')
const sounds = {
  quake: ['Deep earthquake rumble with rattling windows', 4],
  tick: ['Single short soft interface tick', 0.5],
  chime: ['Gentle two-note confirmation chime', 1.5],
}
if (!dry) mkdirSync(join(root, 'public/sfx'), { recursive: true })
for (const [name, [text, seconds]] of Object.entries(sounds)) {
  const file = join(root, `public/sfx/${name}.mp3`)
  if (dry || existsSync(file)) { console.log(`${name}: ${dry ? 'would generate' : 'already there'}`); continue }
  const res = await fetch('https://api.elevenlabs.io/v1/sound-generation', {
    method: 'POST', headers: { 'xi-api-key': elevenKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, duration_seconds: seconds, prompt_influence: 0.5 }),
  })
  if (res.ok) { writeFileSync(file, Buffer.from(await res.arrayBuffer())); console.log(`${name}: done`) }
  else console.log(`${name}: skipped (ElevenLabs ${res.status}). The app works without sound.`)
}

console.log(dry ? '\nDry run complete: nothing was changed.' : `\nDone. Run: npm run dev${open ? '' : '\nServer functions are switched off, so live actions will be refused. Re-run setup to change that.'}`)
