import { useEffect, useRef, useState } from 'react'
import { useConversationControls } from '@elevenlabs/react'
import { startWithMic } from '@/lib/mic'
import scenario from '@contracts/fixtures/scenario.json'
import { LANG_NAME as LANG } from '@/lib/agent/languages'
import { useRollCall as useCall, WARDEN_NAME } from '@/lib/agent/RollCall'
import { residents } from '@/lib/rollcall'
import type { Lang, StatusState } from '@contracts/types'
import { Heading } from '@/components/Heading'
import { CallCue, useCue } from '@/components/CallCue'

const judge = residents.find(r => r.id === scenario.judgeResidentId)!
const LANGS = (Object.keys(LANG) as Lang[]).sort((a, b) => LANG[a].localeCompare(LANG[b]))
const clock = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

export function LiveCallCard() {
  const call = useCall()
  const { sendUserMessage } = useConversationControls()
  const [typed, setTyped] = useState('')
  const cue = useCue(call.status, call.isSpeaking)
  const [err, setErr] = useState<string | null>(null)
  const q = new URLSearchParams(location.search).get('lang') as Lang | null
  const [lang, setLang] = useState<Lang>(q && LANGS.includes(q) ? q : 'en')
  const seen = useRef(0)
  const live = call.status === 'connected'
  // Without Supabase the agent only answers "saved"; mirror its tool results onto the local map.
  useEffect(() => {
    call.events.slice(seen.current).forEach(e => {
      if (e.tool === 'record_status' && e.ok && call.resident)
        window.dispatchEvent(new CustomEvent('aftershock:status', { detail: { residentId: call.resident.id, state: e.detail as StatusState, withPeople: [], trappedCount: 0, note: '' } }))
    })
    seen.current = call.events.length
  }, [call.events, call.resident])
  const need = call.events.filter(e => e.tool === 'record_needs' && e.ok).at(-1)
  const start = async () => {
    setErr(null)
    if (!call.configured) { setErr('Voice calls are not set up yet. To switch them on, run npm run setup (see the README).'); return }
    // Ask for the microphone first so a refusal shows a clear message instead of a stuck "Connecting".
    try { await startWithMic(() => call.start({ ...judge, language: lang })) }
    catch (e) { setErr(e instanceof Error && e.message === 'insecure' ? 'The microphone needs a secure (https) link.' : e instanceof DOMException ? 'The call did not connect. Check the microphone, then Start live call again.' : e instanceof Error ? e.message : String(e)) }
  }
  // Safety net: a call that never connects is ended and reported.
  useEffect(() => {
    if (call.status !== 'connecting') return
    const t = window.setTimeout(() => { call.end(); setErr('The call did not connect. Check the microphone, then Start live call again.') }, 15000)
    return () => clearTimeout(t)
  }, [call.status]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="p-6 border-b border-rule">
      <Heading title="Live call"><span className="tag">Live</span></Heading>
      {call.status === 'disconnected' && <p className="text-row text-ink-muted mt-3">Call {judge.name}, {judge.flat}, in {LANG[lang]} in {WARDEN_NAME}'s voice. This call says it is automated.</p>}
      {call.status === 'disconnected' && <label className="flex items-center gap-3 mt-3 text-row">Call language
        <select value={lang} onChange={e => setLang(e.target.value as Lang)} className="border border-ink rounded-[4px] bg-surface px-3 py-2">{LANGS.map(l => <option key={l} value={l}>{LANG[l]}</option>)}</select>
      </label>}
      {call.status === 'connecting' && <p className="text-row mt-3">Connecting the call</p>}
      {live && <p className="text-row mt-3">{call.resident ? `Live call with ${call.resident.name}.` : 'Relative calling.'} Speaking {LANG[lang]} in {WARDEN_NAME}'s voice. This call says it is automated.</p>}
      <CallCue cue={cue} who={WARDEN_NAME} />
      {need && <p className="text-row font-semibold mt-3">Need logged: {need.detail}, {clock()}</p>}
      {err && <p className="text-row text-trapped mt-3" role="alert">{err}</p>}
      {call.transcript.length > 0 && <p dir="auto" className="text-meta text-ink-muted mt-2 line-clamp-2">{call.transcript.at(-1)!.text}</p>}
      {live && (
        <form className="flex gap-2 mt-3" onSubmit={e => { e.preventDefault(); if (typed.trim()) { sendUserMessage(typed.trim()); setTyped('') } }}>
          <input value={typed} onChange={e => setTyped(e.target.value)} placeholder="Or type your answer here" aria-label="Type your answer instead of speaking"
            className="flex-1 min-w-0 border border-ink rounded-[4px] bg-surface px-3 py-2 text-row" />
          <button type="submit" className="btn btn-outline">Send</button>
        </form>
      )}
      {live
        ? <button className="btn btn-outline mt-4" onClick={call.end}>End call</button>
        : <button disabled={call.status === 'connecting'} className="btn btn-outline mt-4" onClick={start}>Start live call</button>}
    </section>
  )
}
