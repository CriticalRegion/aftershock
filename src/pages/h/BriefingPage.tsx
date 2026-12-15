import { SOS } from '@/components/SOS'
import { NearbySupport } from '@/components/NearbySupport'
import { QuakeAlert } from '@/components/QuakeAlert'
import { useEffect, useState } from 'react'
import { Play, Activity, Hourglass, ClipboardCheck } from 'lucide-react'
import { loadPlan, roomById, roomLabel, usePlanRead, type Step } from '@/lib/placements'
import { supabase } from '@/lib/supabase'
import type { Household, Lang } from '@contracts/types'
import householdsJson from '@contracts/fixtures/households.json'
import residents from '@contracts/fixtures/residents.json'
import { LANG_NAME } from '@/lib/agent/languages'
import { scriptToVtt } from '@/lib/vtt'
import { COPY, NATIVE_NAME } from '@/pages/r/copy'
import { HCOPY } from './copy'

const KEY = 'aftershock:plan'
const RTL = ['ar', 'ur', 'fa', 'ps']
const isLang = (x: string | null | undefined): x is Lang => !!x && x in LANG_NAME
const fill = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''))
// Latest rendered briefing for this household (live mode). Polls every 5 s until a video or
// audio file exists; offline mode has no rows, so the placeholder stays.
export function useBriefingMedia(householdId: string) {
  const [media, setMedia] = useState<{ video: string | null; audio: string | null; script: string; language: string } | null>(null)
  useEffect(() => {
    if (!supabase) return
    const sb = supabase
    let stop = false
    const load = async () => {
      const { data } = await sb.from('briefings').select('video_url, audio_url, status, script, language')
        .eq('household_id', householdId).is('reunion_id', null).order('at', { ascending: false }).limit(1)
      const b = data?.[0]
      if (!stop) setMedia(b ? { video: b.video_url, audio: b.audio_url, script: b.script, language: b.language } : null)
    }
    load()
    const t = setInterval(load, 5000)
    return () => { stop = true; clearInterval(t) }
  }, [householdId])
  return media
}

// The video with a captions track built from the script (shown by the player's own CC control, on by default).
export function CaptionedVideo({ src, script, lang, className }: { src: string; script: string; lang: string; className: string }) {
  const [vtt, setVtt] = useState<string | null>(null)
  useEffect(() => () => { if (vtt) URL.revokeObjectURL(vtt) }, [vtt])
  return (
    <video src={src} controls playsInline preload="metadata" className={className}
      onLoadedMetadata={e => { const d = e.currentTarget.duration; if (script && isFinite(d) && !vtt) setVtt(URL.createObjectURL(new Blob([scriptToVtt(script, d)], { type: 'text/vtt' }))) }}>
      {vtt && <track kind="captions" src={vtt} srcLang={lang} label="Captions" default />}
    </video>
  )
}

export function BriefingPage({ householdId }: { householdId: string }) {
  const plan = usePlanRead()
  const media = useBriefingMedia(householdId)
  // Language: the link's ?lang, else what the family chose on the check-in page, else the briefing's, else the household's.
  const [picked, setPicked] = useState<Lang | null>(null)
  const q = new URLSearchParams(location.search).get('lang')
  const stored = sessionStorage.getItem(`aftershock:lang:${householdId}`)
  const hhLang = (householdsJson as Household[]).find(h => h.id === householdId)?.language
  const lang: Lang = picked ?? [q, stored, media?.language, hhLang].find(isLang) ?? 'en'
  const t = HCOPY[lang]
  const [override, setOverride] = useState<Step | null>(null)
  const seenKey = `aftershock:seen:${householdId}`
  const found = plan.items.find(i => i.householdId === householdId && i.state === 'active' && i.step !== 'proposed')
  // shortcut: in live mode the button only moves this page; writing record_ack from the page is a later step.
  const live = found && override ? { ...found, step: override } : found
  const first = sessionStorage.getItem(seenKey)
  useEffect(() => { if (live && !first) sessionStorage.setItem(seenKey, live.roomId) }, [live, first, seenKey])
  const set = (step: Step) => {
    setOverride(step)
    if (supabase) return
    const p = loadPlan()
    p.items = p.items.map(i => i.householdId === householdId && i.state === 'active' ? { ...i, step } : i)
    localStorage.setItem(KEY, JSON.stringify(p))
  }
  const changed = live && first && first !== live.roomId

  if (!hhLang) return (
    <main lang={lang} dir={RTL.includes(lang) ? 'rtl' : 'ltr'} className="client min-h-screen text-ink grid place-items-center p-6">
      <div role="alert" className="max-w-md text-body">
        <p className="font-semibold">{COPY[lang].unknownLink}</p>
        <p className="mt-3">{COPY[lang].emergency}</p>
        <a href="tel:999" dir="ltr" className="btn btn-primary mt-6 w-full">999</a>
      </div>
    </main>
  )

  return (
    <main lang={lang} dir={RTL.includes(lang) ? 'rtl' : 'ltr'} className="client min-h-screen text-ink wrap-break-word">
      <header className="border-b border-rule bg-surface"><div className="max-w-5xl mx-auto min-h-14 py-2 flex flex-wrap items-center justify-between gap-2 px-6">
          <span className="text-rail font-bold tracking-wide flex items-center gap-2 text-[#0F766E]" dir="ltr"><Activity size={24} strokeWidth={2.25} aria-hidden /><span className="text-ink">AFTERSHOCK</span><span className="text-meta font-medium tracking-normal text-ink-muted border-s border-rule ps-2">Emergency relief</span></span>
          <label className="flex items-center gap-2 text-meta text-ink-muted">{t.language}
            <select value={lang} onChange={e => setPicked(e.target.value as Lang)} className="h-11 max-w-44 rounded-[4px] border border-ink bg-surface px-2 text-row text-ink">
              {(Object.keys(LANG_NAME) as Lang[]).map(l => <option key={l} value={l} lang={l}>{NATIVE_NAME[l]}</option>)}
            </select>
          </label>
        </div></header>
      {changed && <div className="bg-ink text-paper" role="alert"><p className="max-w-5xl mx-auto px-6 py-4 text-body font-semibold">
        {fill(t.changed, { old: '\u0000' }).split('\u0000')[0]}<s className="font-normal">{roomLabel(roomById(first))}</s>{fill(t.changed, { old: '\u0000' }).split('\u0000')[1]}</p></div>}
      <div className="max-w-5xl mx-auto px-4 md:px-6 pt-4 pb-24 md:py-8 grid gap-4 md:gap-5 md:grid-cols-[1fr_300px] items-start">
        {!live ? (
          <>
            <section className="card card-accent md:col-span-2 flex items-start gap-4" role="status">
              <Hourglass aria-hidden size={36} strokeWidth={1.75} className="text-[#0F766E] shrink-0 animate-pulse" />
              <div><h1 className="text-rail font-semibold leading-tight">{t.yourPlace}</h1><p className="text-body mt-1">{t.finding}</p></div>
            </section>
            {(() => { const rid = (residents as { id: string; householdId: string }[]).find(x => x.householdId === householdId)?.id; return rid ? (
              <a href={`/r/${rid}?lang=${lang}`} className="card flex items-center gap-4 hover:border-[#0F766E]">
                <ClipboardCheck aria-hidden size={32} strokeWidth={1.75} className="text-[#0F766E] shrink-0" />
                <span className="text-body font-semibold">Check in: are you safe?</span>
              </a>) : null })()}
            {(() => { const bid = (householdsJson as Household[]).find(h => h.id === householdId)?.buildingId; return bid ? <NearbySupport buildingId={bid} /> : null })()}
          </>
        ) : (() => {
          const room = roomById(live.roomId)
          const transport = { none: t.walk, provider_pickup: t.pickup, volunteer_lift: t.lift }[live.transport as 'none'] ?? t.walk
          const rows: [string, string][] = [
            [t.goTo, room.checkin], [t.gettingThere, transport],
            [t.room, fill(room.accessible ? t.roomStep : t.roomPlain, { n: room.capacity })],
          ]
          return <>
            <div className="card">
              <h1 className="text-rail md:text-title font-semibold text-ink-muted leading-tight">{t.yourPlace}</h1>
              <p className="text-title md:text-display font-semibold mt-2 leading-tight">{roomLabel(room).split(', room')[0]}</p>
              <dl className="mt-5 border-t border-rule text-body">
                {rows.map(([k, v]) => <div key={k} className="grid grid-cols-[7rem_1fr] md:grid-cols-[9rem_1fr] gap-x-4 py-3 border-b border-rule"><dt className="text-ink-muted">{k}</dt><dd>{v}</dd></div>)}
              </dl>
              <div className="mt-5">
                {live.step === 'arrived'
                  ? <p className="text-body font-semibold">{fill(t.arrivedMsg, { time: plan.updatedAt })}</p>
                  : live.step === 'onway'
                    ? <button className="btn btn-primary w-full md:w-auto" onClick={() => set('arrived')}>{t.arrivedBtn}</button>
                    : <button className="btn btn-primary w-full md:w-auto" onClick={() => set('onway')}>{t.onWay}</button>}
              </div>
              {media?.script && <p dir="auto" lang={media.language} className="text-body mt-6 pt-6 border-t border-rule max-w-prose">{media.script}</p>}
              <p className="text-meta text-ink-muted mt-6 max-w-prose">{fill(t.version, { v: plan.version, time: plan.updatedAt })}</p>
            </div>
            <figure className="card p-3! max-w-[260px] md:max-w-none mx-auto md:mx-0 w-full">
              {media?.video
                ? <CaptionedVideo key={media.video} src={media.video} script={media.script} lang={media.language}
                    className="aspect-[9/16] w-full bg-wash border border-rule rounded-[6px] object-cover" />
                : <div className="aspect-[9/16] bg-wash border border-rule rounded-[6px] flex flex-col items-center justify-center gap-3 p-6 text-center text-row text-ink-muted">
                    {media?.audio
                      ? <><Play size={20} strokeWidth={1.75} aria-hidden /><audio src={media.audio} controls className="w-full" /></>
                      : plan.briefing[householdId]?.state === 'ready'
                        ? <><Play size={20} strokeWidth={1.75} aria-hidden />{t.videoReady}</>
                        : t.recording}
                  </div>}
              <figcaption className="text-meta text-ink-muted mt-2">{t.caption}</figcaption>
            </figure>
          </>
        })()}
      </div>
      <SOS lang={lang} />
      <QuakeAlert />
    </main>
  )
}
