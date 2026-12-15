// Resident check-in (/r/:residentId): for people who cannot take the voice call.
import { SOS } from '@/components/SOS'
import { NearbySupport } from '@/components/NearbySupport'
import { FamilyLocator } from '@/components/FamilyLocator'
import { SUPABASE_URL } from '@/config'
import { useBriefingMedia, CaptionedVideo } from '@/pages/h/BriefingPage'
import { Activity, Construction, HeartPulse, ShieldCheck, Headset, Map as MapIcon, House, ClipboardCheck, Users, Play, type LucideIcon } from 'lucide-react'
import { QuakeAlert } from '@/components/QuakeAlert'
import { useEffect, useState } from 'react'
import type { Lang, RecordNeedsArgs, RecordStatusArgs, Resident } from '@contracts/types'
import residents from '@contracts/fixtures/residents.json'
import { LANG_NAME } from '@/lib/agent/languages'
import { STATE } from '@/lib/states'
import { supabase } from '@/lib/supabase'
import { useConversationControls } from '@elevenlabs/react'
import { startWithMic } from '@/lib/mic'
import { useRollCall as useCall, WARDEN_NAME } from '@/lib/agent/RollCall'
import { CallCue, useCue } from '@/components/CallCue'
import { COPY, NATIVE_NAME, type Copy } from './copy'

type Choice = 'safe' | 'injured' | 'trapped'
type NeedKey = 'wheelchair' | 'medicine' | 'pets' | 'transport' | 'water'
type Phase = 'sending' | 'saved' | 'failed'

const CHOICES: { state: Choice; label: 'safe' | 'hurt' | 'trapped'; text: string; icon: LucideIcon }[] = [
  { state: 'trapped', label: 'trapped', text: 'text-trapped', icon: Construction },
  { state: 'injured', label: 'hurt', text: 'text-injured', icon: HeartPulse },
  { state: 'safe', label: 'safe', text: 'text-safe', icon: ShieldCheck },
]

// Details stay in English: record_needs matches the word "pet".
const NEEDS: Record<NeedKey, RecordNeedsArgs['needs'][number]> = {
  wheelchair: { kind: 'mobility', detail: 'wheelchair user', urgency: 2 },
  medicine: { kind: 'medicine', detail: 'needs medicine', urgency: 3 },
  pets: { kind: 'other', detail: 'has a pet', urgency: 1 },
  transport: { kind: 'transport', detail: 'no transport', urgency: 2 },
  water: { kind: 'water', detail: 'needs water', urgency: 2 },
}
const NEED_KEYS = Object.keys(NEEDS) as NeedKey[]

// Overrides the fixed height and nowrap of `btn`, so long translations wrap.
const BIG = 'btn h-auto! min-h-14 whitespace-normal! py-3 text-body!'

const isLang = (v: string | null): v is Lang => !!v && Object.hasOwn(LANG_NAME, v)

// True when the function saved the row. Offline there is no backend, so it counts as saved.
async function send(name: 'record_status' | 'record_needs', body: RecordStatusArgs | RecordNeedsArgs): Promise<boolean> {
  if (!supabase) {
    if (name === 'record_status') window.dispatchEvent(new CustomEvent('aftershock:status', { detail: body }))
    return true
  }
  let timer = 0
  try {
    // A hung request must end in "failed" with the 999 line, not stay on "sending".
    const { data, error } = await Promise.race([
      supabase.functions.invoke(name, { body }),
      new Promise<never>((_, reject) => { timer = window.setTimeout(() => reject(new Error('timeout')), 15000) }),
    ])
    return !error && data?.ok === true
  } catch {
    return false
  } finally {
    clearTimeout(timer)
  }
}

function useApprovedPlacement(householdId: string | undefined) {
  const [approved, setApproved] = useState(false)
  useEffect(() => {
    if (!supabase || !householdId) return
    const sb = supabase
    let stop = false
    const load = async () => {
      const { data, error } = await sb.from('placements').select('id').eq('household_id', householdId).eq('status', 'approved').limit(1)
      if (!stop && !error) setApproved(!!data?.length)
    }
    load()
    const t = setInterval(load, 5000)
    return () => { stop = true; clearInterval(t) }
  }, [householdId])
  return approved
}

export function ResidentPage({ residentId }: { residentId: string }) {
  const resident = (residents as Resident[]).find(r => r.id === residentId)
  const [lang, setLang] = useState<Lang>(() => {
    const q = new URLSearchParams(location.search).get('lang')
    return isLang(q) ? q : resident?.language ?? 'en'
  })
  const t = COPY[lang]
  const rtl = ['ar', 'ur', 'fa', 'ps'].includes(lang)

  return (
    <main lang={lang} dir={rtl ? 'rtl' : 'ltr'} className="client min-h-screen text-ink wrap-break-word">
      <header className="border-b border-rule bg-surface">
        <div className="max-w-md mx-auto h-14 flex items-center justify-between gap-2 px-4">
          <span className="text-rail font-bold tracking-wide flex items-center gap-2 text-[#0F766E]" dir="ltr"><Activity size={24} strokeWidth={2.25} aria-hidden /><span className="text-ink">AFTERSHOCK</span><span className="hidden min-[400px]:inline text-meta font-medium tracking-normal text-ink-muted border-s border-rule ps-2">Emergency check-in</span></span>
          <label className="flex items-center gap-2 text-meta text-ink-muted">
            <span className="sr-only">{t.language}</span>
            <select value={lang} onChange={e => setLang(e.target.value as Lang)}
              className="h-10 max-w-32 rounded-[4px] border border-ink bg-surface px-2 text-row text-ink">
              {(Object.keys(LANG_NAME) as Lang[]).map(l => <option key={l} value={l} lang={l}>{NATIVE_NAME[l]}</option>)}
            </select>
          </label>
        </div>
      </header>
      <div className="max-w-md mx-auto px-4 pt-3 pb-28">
        {!supabase && resident && <div role="note" className="mb-3 rounded-[12px] border border-trapped bg-trapped-tint p-3 text-row">
          <p className="font-semibold">{t.demo}</p>
          <a href="tel:999" className="inline-block mt-1 font-semibold underline underline-offset-4">{t.emergency}</a>
        </div>}
        {resident
          ? <CheckIn key={resident.id} resident={resident} lang={lang} t={t} />
          : <div role="alert" className="text-body">
              <p className="font-semibold">{t.unknownLink}</p>
              <p className="mt-3">{t.emergency}</p>
              <a href="tel:999" dir="ltr" className={`${BIG} btn-primary mt-6 w-full`}>999</a>
            </div>}
      </div>
      <QuakeAlert />
    </main>
  )
}

function CheckIn({ resident, lang, t }: { resident: Resident; lang: Lang; t: Copy }) {
  const approved = useApprovedPlacement(resident.householdId)
  const [status, setStatus] = useState<{ state: Choice; count: number; phase: Phase | 'counting' } | null>(null)
  const [picked, setPicked] = useState<NeedKey[]>([])
  const [needs, setNeeds] = useState<{ keys: NeedKey[]; phase: Phase } | null>(null)
  const [count, setCount] = useState(1)
  const busy = status?.phase === 'sending' || needs?.phase === 'sending'

  // The briefing and follow-up call use this language (same key as RollCall.tsx).
  const remember = () => sessionStorage.setItem(`aftershock:lang:${resident.householdId}`, lang)

  const sendStatus = async (state: Choice, n: number) => {
    setStatus({ state, count: n, phase: 'sending' })
    const ok = await send('record_status', { residentId: resident.id, state, withPeople: [], trappedCount: state === 'trapped' ? n : 0, note: 'self check-in' })
    if (ok) remember()
    setStatus({ state, count: n, phase: ok ? 'saved' : 'failed' })
  }
  const sendNeeds = async (keys: NeedKey[]) => {
    setNeeds({ keys, phase: 'sending' })
    const ok = await send('record_needs', { residentId: resident.id, needs: keys.map(k => NEEDS[k]) })
    if (ok) { remember(); setPicked([]) }
    setNeeds({ keys, phase: ok ? 'saved' : 'failed' })
  }
  const toggle = (k: NeedKey) => {
    setNeeds(null)
    setPicked(p => p.includes(k) ? p.filter(x => x !== k) : [...p, k])
  }
  const choice = status && CHOICES.find(c => c.state === status.state)!

  const [tab, setTab] = useState<'home' | 'talk' | 'map' | 'family'>('home')
  const media = useBriefingMedia(resident.householdId)
  const hasVideo = !!(media?.video || media?.audio)
  const navBtn = (id: typeof tab, label: string, Icon: LucideIcon) => (
    <button type="button" onClick={() => setTab(id)} aria-current={tab === id ? 'page' : undefined}
      className={`flex-1 min-w-0 h-full flex flex-col items-center justify-center gap-0.5 text-[11px] leading-tight font-semibold whitespace-nowrap ${tab === id ? 'text-[#0F766E]' : 'text-ink-muted'}`}>
      <Icon size={22} strokeWidth={tab === id ? 2.4 : 1.9} aria-hidden />{label}
    </button>
  )
  return (
    <>
    <nav className="fixed inset-x-0 bottom-0 z-[1500] bg-white/95 backdrop-blur border-t border-rule pb-[env(safe-area-inset-bottom)]" aria-label="Sections">
      <div className="max-w-md mx-auto h-16 flex items-center px-1">
        <div className="h-full flex w-[calc(50%-38px)]">
          {navBtn('home', 'Check in', ClipboardCheck)}
          {navBtn('talk', 'Talk', Headset)}
        </div>
        <div className="w-[76px] flex justify-center"><SOS lang={lang} variant="nav" /></div>
        <div className="h-full flex w-[calc(50%-38px)]">
          {navBtn('map', 'Map', MapIcon)}
          <div className="relative flex-1 h-full flex">
            {navBtn('family', 'Family', Users)}
            {hasVideo && tab !== 'family' && <span className="absolute top-2 right-[calc(50%-18px)] w-3 h-3 rounded-full bg-[#C62828] ring-2 ring-white" aria-label="New message" />}
          </div>
        </div>
      </div>
    </nav>
    {tab === 'talk' && <TalkToWarden resident={resident} lang={lang} t={t} />}
    {tab === 'map' && <NearbySupport buildingId={resident.buildingId} />}
    {tab === 'family' && <div className="grid gap-3">
      {approved
        ? <div className="card card-accent py-3!" role="status"><p className="text-body font-semibold flex items-center gap-2"><House size={20} aria-hidden />{t.placeReady}</p>
            <a href={`/h/${resident.householdId}`} className={`${BIG} btn-primary mt-2 w-full`}>{t.seePlace}</a></div>
        : <div className="card card-accent py-3!" role="status"><p className="text-rail font-semibold flex items-center gap-2"><House size={20} aria-hidden />Your place tonight</p>
            <p className="text-body mt-1">We are finding you a room. Stay where you are safe. This updates by itself.</p></div>}
      <section className="card p-3!" aria-label="Message from your building warden">
        <p className="text-row font-semibold px-1 pb-2 flex items-center gap-2"><Play size={16} aria-hidden />Message from your building warden</p>
        {media?.video
          ? <CaptionedVideo src={media.video} script={media.script} lang={media.language} className="w-full max-h-[52vh] aspect-[9/16] object-cover bg-wash rounded-[12px]" />
          : media?.audio ? <audio src={media.audio} controls className="w-full" />
          : <p className="text-row text-ink-muted px-1">{approved ? 'Your warden is recording your message. It appears here in about a minute.' : 'When your place is ready, your warden sends you a video here with where to go and how to get there.'}</p>}
      </section>
      <FamilyLocator me={resident} />
      <FamilyMessage resident={resident} lang={lang} />
    </div>}
    {tab === 'home' && <div className="grid gap-3">
      {hasVideo
        ? <button type="button" onClick={() => setTab('family')} role="status"
            className="card py-3! flex items-center gap-3 text-start bg-[#0F766E]! text-white border-[#0F766E]!">
            <span className="w-10 h-10 rounded-full bg-white/20 grid place-items-center shrink-0"><Play size={20} aria-hidden /></span>
            <span><span className="block text-body font-semibold">New video message from your warden</span><span className="block text-meta opacity-90">Where to go and how to get there. Tap to watch.</span></span>
          </button>
        : approved && <div className="card card-accent py-3!" role="status">
            <button type="button" onClick={() => setTab('family')} className="text-body font-semibold underline underline-offset-4">{t.placeReady}</button>
          </div>}

      <section className="card py-4!">
      <p className="text-row text-ink-muted"><bdi>{resident.name}</bdi>, <bdi>{t.flat.replace('{n}', resident.flat.replace(/^Flat\s+/, ''))}</bdi></p>
      <h1 className="text-title font-semibold leading-tight mt-1">{t.question}</h1>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {CHOICES.map(c => {
          const on = status?.state === c.state
          return <button key={c.state} disabled={busy} aria-pressed={on}
            onClick={() => c.state === 'trapped' ? setStatus({ state: 'trapped', count, phase: 'counting' }) : sendStatus(c.state, 0)}
            className={`${BIG} btn-outline min-h-24! flex-col! justify-center! gap-1 text-center text-row! font-semibold! leading-tight! px-1! rounded-[16px]! border-2! border-[#A9DCD6]! ${on ? 'bg-[#D5EFEC]! border-[#0F766E]!' : ''}`}>
            <c.icon aria-hidden size={30} strokeWidth={1.75} className={c.text} /><span className="sr-only">{STATE[c.state].shape}</span>
            <span>{t[c.label]}</span>
          </button>
        })}
      </div>

      {status?.state === 'trapped' && status.phase !== 'saved' && <div className="mt-4 rounded-[12px] bg-wash p-4">
        <p id="how-many" className="text-body font-semibold">{t.howMany}</p>
        <div className="mt-3 flex items-center justify-center gap-6" role="group" aria-labelledby="how-many">
          <button className={`${BIG} btn-outline w-16 text-title!`} aria-label={t.fewer} disabled={busy || count <= 1} onClick={() => { setCount(count - 1); setStatus({ state: 'trapped', count: count - 1, phase: 'counting' }) }}>−</button>
          <output className="text-display font-semibold tabular-nums w-16 text-center" aria-live="polite">{count}</output>
          <button className={`${BIG} btn-outline w-16 text-title!`} aria-label={t.more} disabled={busy || count >= 50} onClick={() => { setCount(count + 1); setStatus({ state: 'trapped', count: count + 1, phase: 'counting' }) }}>+</button>
        </div>
        {status.phase !== 'failed' && <button className={`${BIG} btn-primary mt-4 w-full`} disabled={busy} onClick={() => sendStatus('trapped', count)}>{t.sendTrapped}</button>}
      </div>}

      {status && choice && <div className="mt-4">
        {status.state !== 'safe' && <p className="text-body font-semibold">{t.danger}</p>}
        <div aria-live="polite">
          {status.phase === 'sending' && <p className="text-body mt-2">{t.sending}</p>}
          {status.phase === 'saved' && <p className="text-body mt-2 border-t border-rule pt-3">
            <span className={`font-semibold ${supabase ? '' : 'text-trapped'}`}>{supabase ? t.saved : t.demo}</span><br />
            <span aria-hidden className={`${choice.text} me-2`}>{STATE[status.state].shape}</span>{t[choice.label]}
            {status.state === 'trapped' && <><br />{t.howMany} <bdi className="font-semibold">{status.count}</bdi></>}
          </p>}
          {status.phase === 'failed' && <Failed t={t} disabled={busy} retry={() => sendStatus(status.state, status.count)} />}
        </div>
      </div>}
      </section>

      <section className="card py-4!">
        <h2 className="text-rail font-semibold leading-tight">{t.needs}</h2>
        <p className="text-meta text-ink-muted">{t.chooseAll}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {NEED_KEYS.map(k => {
            const on = picked.includes(k)
            return <button key={k} aria-pressed={on} disabled={busy} onClick={() => toggle(k)}
              className={`btn h-11 px-3 text-row rounded-[10px]! ${on ? 'btn-primary' : 'btn-outline'} max-w-full`}>
              {on && <span aria-hidden className="me-2">✓</span>}{t[k]}
            </button>
          })}
        </div>
        {needs?.phase !== 'failed' && <button className={`${BIG} btn-primary mt-4 w-full`} disabled={busy || picked.length === 0} onClick={() => sendNeeds(picked)}>{t.send}</button>}
        <div aria-live="polite">
          {needs?.phase === 'sending' && <p className="text-body mt-3">{t.sending}</p>}
          {needs?.phase === 'saved' && <div className="text-body mt-3">
            <p className={`font-semibold ${supabase ? '' : 'text-trapped'}`}>{supabase ? t.saved : t.demo}</p>
            <ul>{needs.keys.map(k => <li key={k}>{t[k]}</li>)}</ul>
          </div>}
          {needs?.phase === 'failed' && <Failed t={t} disabled={busy} retry={() => sendNeeds(needs.keys)} />}
        </div>
      </section>
    </div>}
    </>
  )
}

// A voice call with the warden's agent, for people who would rather talk than tap.
// Labels come from copy.ts (25 languages, not yet checked by native speakers).
function TalkToWarden({ resident, lang, t }: { resident: Resident; lang: Lang; t: Copy }) {
  const who = (x: string) => x.replace('{who}', WARDEN_NAME)
  const call = useCall()
  const { sendUserMessage } = useConversationControls()
  const cue = useCue(call.status, call.isSpeaking)
  const [err, setErr] = useState<string | null>(null)
  const [typed, setTyped] = useState('')
  const live = call.status === 'connected'
  const start = async () => {
    setErr(null)
    if (!call.configured) { setErr('Voice calls are not set up in this demo.'); return }
    try { await startWithMic(() => call.start({ ...resident, language: lang })) }
    catch (e) { setErr(e instanceof Error && e.message === 'insecure' ? 'The microphone needs a secure (https) link.' : e instanceof DOMException ? t.micBlocked : e instanceof Error ? e.message : String(e)) }
  }
  return (
    <section id="talk" className="card" aria-label={who(t.talkTitle)}>
      <h2 className="text-rail font-semibold leading-tight">{who(t.talkTitle)}</h2>
      <p className="text-row text-ink-muted mt-1">{t.talkIntro}</p>
      <CallCue cue={cue} who={WARDEN_NAME} labels={{ connecting: t.cueConnecting, speaking: who(t.cueSpeaking), listening: t.cueListening }} />
      {err && <p className="text-row text-trapped mt-3" role="alert">{err}</p>}
      {live && (
        <form className="flex gap-2 mt-3" onSubmit={e => { e.preventDefault(); if (typed.trim()) { sendUserMessage(typed.trim()); setTyped('') } }}>
          <input value={typed} onChange={e => setTyped(e.target.value)} aria-label={t.typeAnswer} placeholder={t.typeAnswer}
            className="flex-1 min-w-0 h-14 border border-ink rounded-[4px] bg-surface px-3 text-row" />
          <button type="submit" className={`${BIG} btn-outline`}>{t.send}</button>
        </form>
      )}
      {live
        ? <button className={`${BIG} btn-outline mt-4 w-full`} onClick={call.end}>{t.endCall}</button>
        : <button className={`${BIG} btn-primary mt-4 w-full`} disabled={call.status === 'connecting'} onClick={start}>{t.startCall}</button>}
    </section>
  )
}

function Failed({ t, retry, disabled }: { t: Copy; retry: () => void; disabled: boolean }) {
  return (
    <div className="mt-3 border border-trapped rounded-[6px] bg-trapped-tint p-4" role="alert">
      <p className="text-body font-semibold">{t.failed}</p>
      <p className="text-body mt-1">{t.emergency}</p>
      <button className={`${BIG} btn-primary mt-3 w-full`} disabled={disabled} onClick={retry}>{t.retry}</button>
    </div>
  )
}

// Family tab: leave a message for a relative. If they search for you (Reunion in the console)
// and the coordinator confirms, the warden's video tells them you are safe, in their language,
// with this message. Saved by the record_family_message Edge Function.
function FamilyMessage({ resident, lang }: { resident: Resident; lang: Lang }) {
  const [form, setForm] = useState({ contactName: '', relationship: '', message: '' })
  const [phase, setPhase] = useState<'idle' | 'sending' | 'saved' | 'failed'>('idle')
  const submit = async () => {
    setPhase('sending')
    try {
      const r = await fetch(`${SUPABASE_URL}/functions/v1/record_family_message`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ residentId: resident.id, ...form, language: lang }),
      })
      setPhase(r.ok ? 'saved' : 'failed')
    } catch { setPhase('failed') }
  }
  const field = 'h-12 w-full rounded-[10px] border border-rule bg-surface px-3 text-body'
  return (
    <section className="card grid gap-3" aria-label="Message your family">
      <div className="flex items-center gap-3"><Users size={28} className="text-[#0F766E]" aria-hidden />
        <div><h2 className="text-rail font-semibold leading-tight">Message your family</h2>
          <p className="text-meta text-ink-muted">If they look for you, we tell them you are safe, in their language.</p></div></div>
      <input className={field} placeholder="Their name" value={form.contactName} onChange={e => setForm({ ...form, contactName: e.target.value })} />
      <input className={field} placeholder="Who are they? (e.g. sister)" value={form.relationship} onChange={e => setForm({ ...form, relationship: e.target.value })} />
      <textarea className={`${field} h-24 py-2`} placeholder="Your message" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} />
      <button className={`${BIG} btn-primary w-full`} disabled={phase === 'sending' || !form.contactName.trim() || !form.message.trim()} onClick={submit}>
        {phase === 'sending' ? 'Sending…' : 'Save message'}</button>
      {phase === 'saved' && <p className="text-body font-semibold text-safe" role="status">Saved. Your family will hear this if they look for you.</p>}
      {phase === 'failed' && <p className="text-body text-trapped" role="alert">Not saved. Try again, or call 999 if you are in danger.</p>}
    </section>
  )
}
