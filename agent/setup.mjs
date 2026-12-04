#!/usr/bin/env node
// Creates (or updates) the Aftershock roll-call agent on ElevenLabs. No dependencies; Node 18+.
//
//   ELEVENLABS_API_KEY=... node agent/setup.mjs [options]
//
// Options:
//   --voice-sample <file>   clone the warden's voice from a consented recording (repeatable; 30 s+ of clean speech)
//   --voice-id <id>         use an existing voice instead of cloning (on --update without
//                           a voice option the agent keeps its current voice)
//   --warden "<name>"       warden name used in the default first message (default "Sam")
//   --llm <id>              LLM for the agent (default gemini-2.5-flash)
//   --tts-model <id>        default eleven_v4_turbo (covers every language here; flash v2.5 has no Bengali or Somali)
//   --update <agent_id>     update an existing agent instead of creating one (re-creates the tools)
//
// Prints the agent id and voice id. Put the agent id in .env.local as VITE_ELEVENLABS_AGENT_ID.
import { readFile } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const API = 'https://api.elevenlabs.io'
const key = process.env.ELEVENLABS_API_KEY
if (!key) { console.error('Set ELEVENLABS_API_KEY first.'); process.exit(1) }

const args = process.argv.slice(2)
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined }
const all = (name) => args.flatMap((a, i) => (a === name ? [args[i + 1]] : []))

async function call(method, path, body, isForm = false) {
  const res = await fetch(API + path, {
    method,
    headers: { 'xi-api-key': key, ...(isForm ? {} : { 'Content-Type': 'application/json' }) },
    body: isForm ? body : JSON.stringify(body),
  })
  const text = await res.text()
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status}: ${text}`)
  return text ? JSON.parse(text) : {}
}

const warden = opt('--warden') ?? 'Sam'
let voiceId = opt('--voice-id')

const samples = all('--voice-sample')
// With --update and no voice option, the agent keeps the voice it already has.
if (!voiceId && samples.length) {
  const form = new FormData()
  form.append('name', `Aftershock warden: ${warden}`)
  form.append('description', 'Consented building warden voice for Aftershock.')
  for (const f of samples) form.append('files', new Blob([await readFile(f)]), basename(f))
  voiceId = (await call('POST', '/v1/voices/add', form, true)).voice_id
  console.log('cloned warden voice:', voiceId)
}

const prompt = await readFile(join(here, 'prompt.md'), 'utf8')
const toolDefs = JSON.parse(await readFile(join(here, 'tools.json'), 'utf8'))
const toolIds = []
for (const tool of toolDefs) {
  const { id } = await call('POST', '/v1/convai/tools', { tool_config: tool })
  console.log(`tool ${tool.name}:`, id)
  toolIds.push(id)
}

const body = {
  name: 'Aftershock roll call',
  conversation_config: {
    // The extra languages a call can be switched to (keys match Lang in contracts/types.ts).
    language_presets: Object.fromEntries(['bn', 'tr', 'pl', 'so', 'es', 'ar', 'pt', 'fr', 'zh', 'ja', 'hi', 'ur', 'ne', 'id', 'fil', 'vi', 'th', 'my', 'ms', 'ta', 'fa', 'ps', 'sw', 'am'].map((l) => [l, { overrides: { agent: {} } }])),
    agent: {
      first_message: `Hello {{resident_name}}, this is an automated call on behalf of {{warden_name}}, your building warden, after the earthquake. Are you safe?`,
      language: 'en',
      dynamic_variables: {
        dynamic_variable_placeholders: {
          resident_id: 'r007', resident_name: 'there', flat: 'your flat',
          building_name: 'your building', warden_name: warden,
          call_mode: 'roll_call', placement_id: 'none', destination: 'none', transport: 'none', checkin: 'none',
        },
      },
      prompt: {
        prompt, llm: opt('--llm') ?? 'gemini-2.5-flash', tool_ids: toolIds,
        // Lets the agent hang up when the call is done.
        built_in_tools: { end_call: { type: 'system', name: 'end_call', params: { system_tool_type: 'end_call' } } },
      },
    },
    // Fast turn-taking: answer as soon as the caller seems done, start generating during the silence.
    turn: { turn_eagerness: 'eager', turn_timeout: 5, speculative_turn: true }, // turn_timeout: 1-30 s
    tts: {
      expressive_mode: false, // plain delivery: no [happy]-style tags on a disaster call
      similarity_boost: 0.9, // stay close to the warden's own voice
      stability: 0.5,
      ...(voiceId ? { voice_id: voiceId } : {}),
      model_id: opt('--tts-model') ?? 'eleven_v4_turbo',
    },
  },
  platform_settings: {
    // The browser sets the language and first message per resident, so these overrides must be allowed.
    overrides: {
      conversation_config_override: {
        agent: { first_message: true, language: true },
        tts: { voice_id: true },
      },
    },
  },
}

const update = opt('--update')
const agentId = update
  ? (await call('PATCH', `/v1/convai/agents/${update}`, body), update)
  : (await call('POST', '/v1/convai/agents/create', body)).agent_id

console.log('\nagent id:', agentId)
if (voiceId) console.log('voice id:', voiceId, '\nbriefing videos use it too: npx supabase secrets set WARDEN_VOICE_ID=' + voiceId)
console.log('\nNext: put VITE_ELEVENLABS_AGENT_ID=' + agentId + ' in .env.local')
