// Live roll-call call in the browser (ElevenLabs Agents, @elevenlabs/react 1.24).
//
// Usage:
//   <RollCallProvider> ...app... </RollCallProvider>            once, near the root
//   const call = useRollCall()
//   call.start(resident)        // resident: Resident from fixtures (judge: r007)
//   call.startAck(household, placement, room)  // after approval + briefing: read the placement, confirm it
//   call.startRelative(lang)    // a relative looking for someone: collects details, runs find_person
//   call.end()
//   call.status                 // 'disconnected' | 'connecting' | 'connected' | ...
//   call.isSpeaking             // agent talking: animate the warden
//   call.resident               // who is on the line (null on a relative call)
//   call.transcript             // [{ role: 'agent' | 'user', text, at }]
//   call.events                 // tool results: [{ tool, ok, detail, at }] for a "saved to map" ticker
//
// The agent's client tools record_status / record_needs / record_ack POST to the Edge Functions of the same
// name, in the background: the tool answers "Saved." at once and the ToolEvent (ok or failed) follows. Resident and placement ids always come from the active call, never from the model, so a
// misheard id can't write to the wrong flat. Without Supabase configured, only the
// local events update, so the call still works for a dry run.
//
// record_family_message saves what the resident wants a contact to hear. find_person (relative calls only,
// blocking) answers the agent with found / not found and nothing about anyone.
//
// Window event: 'aftershock:ack' fires after a saved record_ack, detail: RecordAckArgs.
// Map updates for record_status come from the UI reading call.events (components/LiveCallCard).
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  ConversationProvider,
  useConversationControls,
  useConversationMode,
  useConversationStatus,
} from '@elevenlabs/react'
import type { FindPersonArgs, Household, Lang, Placement, RecordAckArgs, RecordFamilyMessageArgs, RecordNeedsArgs, RecordStatusArgs, Resident, Room } from '@contracts/types'
import { supabase } from '@/lib/supabase'
import { ELEVENLABS_AGENT_ID as AGENT_ID, WARDEN_NAME, WARDEN_VOICE_ID } from '@/config'
import buildingsJson from '@contracts/fixtures/buildings.json'
import residentsJson from '@contracts/fixtures/residents.json'
import providersJson from '@contracts/fixtures/providers.json'
import { ackFirstMessage, firstMessage, relativeFirstMessage } from './languages'

export { WARDEN_NAME }

const buildingName = (id: string) =>
  (buildingsJson as { id: string; name: string }[]).find((b) => b.id === id)?.name ?? 'your building'

// English on purpose: the agent translates these into the caller's language.
const TRANSPORT: Record<Placement['transport'], string> = {
  none: 'No transport is arranged. Walk there, or go with someone you trust.',
  provider_pickup: 'A car from the provider will collect you from outside your building.',
  volunteer_lift: 'A volunteer driver will collect you from outside your building.',
}

export interface TranscriptLine { role: 'agent' | 'user'; text: string; at: string }
export interface ToolEvent { tool: 'record_status' | 'record_needs' | 'record_ack' | 'record_family_message' | 'find_person'; ok: boolean; detail: string; at: string }

interface Shared {
  resident: Resident | null
  setResident: (r: Resident | null) => void
  transcript: TranscriptLine[]
  pushLine: (l: TranscriptLine) => void
  events: ToolEvent[]
  pushEvent: (e: ToolEvent) => void
  reset: () => void
  callId: { readonly current: number } // bumps on every new call
}
const Ctx = createContext<Shared | null>(null)

export function RollCallProvider({ children }: { children: ReactNode }) {
  const [resident, setResident] = useState<Resident | null>(null)
  const [transcript, setTranscript] = useState<TranscriptLine[]>([])
  const [events, setEvents] = useState<ToolEvent[]>([])
  const pushLine = useCallback((l: TranscriptLine) => setTranscript((t) => [...t, l]), [])
  const pushEvent = useCallback((e: ToolEvent) => setEvents((x) => [...x, e]), [])
  const callId = useRef(0)
  const reset = useCallback(() => { callId.current++; setTranscript([]); setEvents([]) }, [])
  const shared = useMemo(
    () => ({ resident, setResident, transcript, pushLine, events, pushEvent, reset, callId }),
    [resident, transcript, events, pushLine, pushEvent, reset],
  )
  return (
    <Ctx.Provider value={shared}>
      <ConversationProvider
        // Agent lines carry voice tags such as [happy] or [slow]: spoken style, not text to show.
        onMessage={({ role, message }: { role: 'agent' | 'user'; message: string }) => pushLine({ role, text: role === 'agent' ? message.replace(/\[[a-z ]{2,24}\]\s*/gi, '') : message, at: new Date().toISOString() })}
        onError={(message: string) => console.error('[roll-call agent]', message)}
      >
        {children}
      </ConversationProvider>
    </Ctx.Provider>
  )
}

type ToolArgs = RecordStatusArgs | RecordNeedsArgs | RecordAckArgs | RecordFamilyMessageArgs | FindPersonArgs

async function invoke(fn: ToolEvent['tool'], body: ToolArgs): Promise<{ ok: boolean; error?: string; found?: boolean }> {
  if (!supabase) return { ok: true } // dry run without a backend
  const { data, error } = await supabase.functions.invoke(fn, { body })
  if (error) return { ok: false, error: error.message }
  return data?.ok ? { ok: true, found: data.found } : { ok: false, error: data?.error ?? 'unknown error' }
}

const NOT_A_RESIDENT = 'This is a relative call. Nothing was saved.'

// Non-blocking tools save after the agent has moved on (or hung up). One queue per tool keeps
// a corrected status from landing before the one it corrects.
const queues: Partial<Record<ToolEvent['tool'], Promise<unknown>>> = {}
function saveInBackground(fn: ToolEvent['tool'], body: Parameters<typeof invoke>[1], done: (r: Awaited<ReturnType<typeof invoke>>) => void) {
  queues[fn] = (queues[fn] ?? Promise.resolve())
    .then(() => invoke(fn, body))
    .catch((e: unknown) => ({ ok: false, error: e instanceof Error ? e.message : String(e) }))
    .then((r) => {
      if (!r.ok) console.error(`[roll-call agent] ${fn} not saved:`, r.error, body)
      done(r)
    })
    .catch((e: unknown) => console.error(`[roll-call agent] ${fn}`, e))
}

// The language a household was last called in, so their briefing and follow-up call match it.
const langKey = (householdId: string) => `aftershock:lang:${householdId}`
export const calledLanguage = (householdId: string) => (sessionStorage.getItem(langKey(householdId)) as Lang | null) ?? undefined

export function useRollCall() {
  const shared = useContext(Ctx)
  if (!shared) throw new Error('useRollCall must be used inside <RollCallProvider>')
  const { startSession, endSession } = useConversationControls()
  const { status } = useConversationStatus()
  const { isSpeaking } = useConversationMode()

  // One session setup for every call mode. resident is null on a relative call; placementId is set only on an ack call.
  const begin = useCallback((resident: Resident | null, language: Lang, opening: string, placementId: string | null, vars: Record<string, string>) => {
    if (!AGENT_ID) throw new Error('Voice calls are not set up yet. To switch them on, run npm run setup (see the README).')
    shared.setResident(resident)
    shared.reset()
    const thisCall = shared.callId.current
    // A save that finishes after the next call started must not show up in (or move the map for) that call.
    const save = (tool: ToolEvent['tool'], args: Parameters<typeof invoke>[1], detail: string, onSaved?: () => void) =>
      saveInBackground(tool, args, (r) => {
        if (r.ok) onSaved?.()
        if (shared.callId.current !== thisCall) return
        shared.pushEvent({ tool, ok: r.ok, detail: r.ok ? detail : r.error ?? 'unknown error', at: new Date().toISOString() })
      })

    startSession({
      agentId: AGENT_ID,
      connectionType: 'webrtc',
      // Every variable the prompt names is sent on every call.
      dynamicVariables: {
        resident_id: resident?.id ?? 'none',
        resident_name: resident?.name.split(' ')[0] ?? 'there',
        flat: resident?.flat ?? 'none',
        building_name: resident ? buildingName(resident.buildingId) : 'the neighbourhood',
        warden_name: WARDEN_NAME,
        call_mode: 'roll_call',
        placement_id: 'none',
        destination: 'none',
        transport: 'none',
        checkin: 'none',
        ...vars,
      },
      overrides: {
        // The SDK's type lags the API: every Lang is accepted as an agent language preset.
        agent: { language: language as 'en', firstMessage: opening },
        ...(WARDEN_VOICE_ID ? { tts: { voiceId: WARDEN_VOICE_ID } } : {}),
      },
      // Non-blocking (agent/tools.json): answer at once, save in the background.
      clientTools: {
        record_status: (p: Record<string, unknown>) => {
          if (!resident) return NOT_A_RESIDENT
          const args = { ...(p as Partial<RecordStatusArgs>), residentId: resident.id } as RecordStatusArgs
          save('record_status', args, args.state)
          return 'Saved.'
        },
        record_needs: (p: Record<string, unknown>) => {
          if (!resident) return NOT_A_RESIDENT
          const args = { ...(p as Partial<RecordNeedsArgs>), residentId: resident.id } as RecordNeedsArgs
          save('record_needs', args, (args.needs ?? []).map((n) => `${n.kind}: ${n.detail}`).join(', '))
          return 'Saved.'
        },
        record_family_message: (p: Record<string, unknown>) => {
          if (!resident) return NOT_A_RESIDENT
          const args = { ...(p as Partial<RecordFamilyMessageArgs>), residentId: resident.id, language } as RecordFamilyMessageArgs
          save('record_family_message', args, `message for ${args.contactName || 'family'}`)
          return 'Saved.'
        },
        record_ack: (p: Record<string, unknown>) => {
          if (!placementId) return 'This is not an acknowledgement call. Nothing was saved.'
          const args = { ...(p as Partial<RecordAckArgs>), placementId } as RecordAckArgs
          const detail = args.understood === true && args.canGetThere === true ? 'confirmed' : 'not confirmed'
          save('record_ack', args, detail, () => window.dispatchEvent(new CustomEvent('aftershock:ack', { detail: args })))
          return 'Saved.'
        },
        // Blocking: the agent needs the answer. Only found / not found ever reaches it.
        find_person: async (p: Record<string, unknown>) => {
          if (resident) return 'This is not a relative call. Nothing was searched.'
          const args = { ...(p as Partial<FindPersonArgs>), relativeLanguage: language } as FindPersonArgs
          const r = await invoke('find_person', args)
          const found = r.found !== false // a dry run has no register: treat as found
          if (!r.ok) console.error('[roll-call agent] find_person failed:', r.error)
          if (shared.callId.current === thisCall) {
            shared.pushEvent({ tool: 'find_person', ok: r.ok, detail: r.ok ? (found ? 'sent to a coordinator' : 'no match') : r.error ?? 'unknown error', at: new Date().toISOString() })
          }
          if (!r.ok) return 'The search failed. Say you could not take the request and ask them to contact the warden.'
          return found
            ? 'found: true. A coordinator will check and confirm. Give no details about anyone.'
            : 'found: false. No match yet. Nothing was passed on.'
        },
      },
    })
  }, [shared, startSession])

  const start = useCallback((resident: Resident) => {
    sessionStorage.setItem(langKey(resident.householdId), resident.language)
    begin(resident, resident.language, firstMessage(resident.language, resident.name.split(' ')[0], WARDEN_NAME), null, {})
  }, [begin])

  // Calls the household's first resident about an approved placement.
  const startAck = useCallback((household: Household, placement: Placement, room: Room) => {
    const resident = (residentsJson as Resident[]).find((r) => r.id === household.residentIds[0])
    if (!resident) throw new Error(`no resident for household ${household.id}`)
    if (!placement.id || placement.status !== 'approved') throw new Error('startAck needs an approved placement')
    if (room.id !== placement.roomId) throw new Error('room does not match the placement')
    const destination = (providersJson as { id: string; name: string }[]).find((p) => p.id === room.providerId)?.name
    if (!destination) throw new Error(`no provider for room ${room.id}`)
    const language = calledLanguage(household.id) ?? household.language
    begin(resident, language, ackFirstMessage(language, resident.name.split(' ')[0], WARDEN_NAME), placement.id, {
      call_mode: 'ack',
      placement_id: placement.id,
      destination,
      transport: TRANSPORT[placement.transport],
      checkin: room.checkin,
    })
  }, [begin])

  // A relative looking for someone. Nothing about any resident is sent to the agent.
  const startRelative = useCallback((language: Lang) => {
    begin(null, language, relativeFirstMessage(language, WARDEN_NAME), null, { call_mode: 'relative' })
  }, [begin])

  const end = useCallback(() => { endSession() }, [endSession])

  return {
    start, startAck, startRelative, end, status, isSpeaking,
    resident: shared.resident, transcript: shared.transcript, events: shared.events,
    configured: Boolean(AGENT_ID),
  }
}
