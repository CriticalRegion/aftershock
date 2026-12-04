// Dev panel for the agent and language tests. Not the demo UI.
// Mount anywhere inside <RollCallProvider>: <AgentDevPanel />.
import { useState } from 'react'
import type { Lang, Resident } from '@contracts/types'
import residentsJson from '@contracts/fixtures/residents.json'
import scenario from '@contracts/fixtures/scenario.json'
import { useRollCall } from './RollCall'
import { LANG_NAME } from './languages'

const residents = residentsJson as Resident[]
const judge = residents.find((r) => r.id === scenario.judgeResidentId)!

export function AgentDevPanel() {
  const call = useRollCall()
  const [lang, setLang] = useState<Lang>(judge.language)
  const live = call.status === 'connected' || call.status === 'connecting'

  return (
    <div className="fixed bottom-4 right-4 z-[1000] w-96 max-h-[70vh] overflow-auto rounded-lg border bg-background p-3 text-sm shadow-lg space-y-2">
      <div className="font-semibold">Roll-call agent (dev)</div>
      {!call.configured && <div className="text-red-600">Set VITE_ELEVENLABS_AGENT_ID in .env.local</div>}
      <div className="flex gap-2 items-center">
        <span>{judge.name}, {judge.flat}</span>
        <select value={lang} onChange={(e) => setLang(e.target.value as Lang)} className="border rounded px-1">
          {(Object.keys(LANG_NAME) as Lang[]).map((l) => <option key={l} value={l}>{LANG_NAME[l]}</option>)}
        </select>
      </div>
      <button
        className="w-full rounded bg-foreground text-background py-1 disabled:opacity-50"
        disabled={!call.configured}
        onClick={() => (live ? call.end() : call.start({ ...judge, language: lang }))}
      >
        {live ? 'End call' : 'Start call'}
      </button>
      <button
        className="w-full rounded border py-1 disabled:opacity-50"
        disabled={!call.configured || live}
        onClick={() => call.startRelative(lang)}
      >
        Relative call
      </button>
      <div>status: {call.status}{call.isSpeaking ? ' · speaking' : ''}</div>
      {call.events.map((e, i) => (
        <div key={i} className={e.ok ? 'text-green-700' : 'text-red-600'}>{e.tool}: {e.detail}</div>
      ))}
      {call.transcript.map((l, i) => (
        <div key={i} className={l.role === 'agent' ? 'text-muted-foreground' : ''}><b>{l.role}:</b> {l.text}</div>
      ))}
    </div>
  )
}
