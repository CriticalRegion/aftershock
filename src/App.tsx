import { useEffect, useState, useSyncExternalStore } from 'react'
import { Moon, Sun } from 'lucide-react'
import { clearRollCall, useRollCall } from '@/lib/rollcall'
import { Register } from '@/components/Register'
import { RosterMap } from '@/components/RosterMap'
import { Rail } from '@/components/Rail'
import { usePlacements } from '@/lib/placements'
import { PlacementPanel } from '@/components/PlacementPanel'
import { play } from '@/lib/sfx'
import { STATE } from '@/lib/states'
import { SOS } from '@/components/SOS'

import { BriefingPage } from '@/pages/h/BriefingPage'
import { ResidentPage } from '@/pages/r/ResidentPage'
import { AuditPage } from '@/pages/audit/AuditPage'

export default function App() {
  const r = location.pathname.match(/^\/r\/(\w+)/)
  if (r) return <ResidentPage residentId={r[1]} />
  if (location.pathname === '/audit') return <AuditPage />
  const m = location.pathname.match(/^\/h\/(\w+)/)
  return m ? <BriefingPage householdId={m[1]} /> : <Console />
}

const onResize = (cb: () => void) => {
  window.addEventListener('resize', cb)
  return () => window.removeEventListener('resize', cb)
}

function Console() {
  const r = useRollCall()
  const p = usePlacements(r.quakeAt)
  const [view, setView] = useState<'map' | 'dash'>('map')
  const [theme, setTheme] = useState<'dark' | 'light'>(() => (localStorage.getItem('aftershock:theme') === 'light' ? 'light' : 'dark'))
  const flip = () => { const t = theme === 'dark' ? 'light' : 'dark'; setTheme(t); localStorage.setItem('aftershock:theme', t) }
  useEffect(() => { if (r.quakeAt && r.counts.unknown < 340) play('tick') }, [r.counts.unknown, r.quakeAt]) // throttled in sfx.ts
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    const h = (e: Event) => setError((e as CustomEvent<string>).detail)
    window.addEventListener('aftershock:error', h)
    return () => window.removeEventListener('aftershock:error', h)
  }, [])
  // The console is a wide two-pane layout; on a phone, say so instead of showing a cropped map.
  const [showSmall, setShowSmall] = useState(false)
  const small = useSyncExternalStore(onResize, () => window.innerWidth < 900)
  const toApprove = p.plan.items.filter(i => (i as { state?: string }).state === 'active' && i.step === 'proposed').length
  const needs = r.queue.filter(q => !q.dismissed && !q.sent).length + toApprove
  if (small && !showSmall) return (
    <div className={`${theme === 'dark' ? 'ops-dark' : 'ops-light'} min-h-screen grid place-items-center bg-paper text-ink p-6`}>
      <div className="max-w-sm">
        <h1 className="text-rail font-semibold">Open Aftershock on a laptop</h1>
        <p className="text-row text-ink-muted mt-3">This is the coordinator console, and it needs a wider screen. The resident check-in is made for phones.</p>
        <div className="flex flex-col items-start gap-4 mt-6">
          <a href="/r/r007" className="btn btn-primary">Try the resident check-in</a>
          <button type="button" className="text-row underline underline-offset-4" onClick={() => setShowSmall(true)}>Show the console anyway</button>
        </div>
      </div>
    </div>
  )
  return (
    <div className={`${theme === 'dark' ? 'ops-dark' : 'ops-light'} h-screen grid grid-rows-[auto_auto_1fr] bg-paper text-ink`}>
      <header className="h-16 flex items-center justify-between gap-6 px-6 border-b border-rule">
        <div className="flex items-baseline gap-4 min-w-0">
          <span className="text-rail font-semibold">Aftershock</span>
          <nav className="flex gap-1" role="tablist">
            {(['map', 'dash'] as const).map(v => (
              <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)}
                className={`h-9 px-4 rounded-full text-row ${view === v ? 'bg-surface font-semibold text-ink border border-rule' : 'text-ink-muted hover:text-ink'}`}>
                {v === 'map' ? 'Map' : 'Dashboard'}{v === 'dash' && needs > 0 ? <span className="ml-2 inline-grid min-w-5 h-5 px-1 place-items-center rounded-full bg-trapped text-paper text-meta font-semibold tabular-nums">{needs}</span> : null}
              </button>
            ))}
          </nav>
          <span className="text-row text-ink-muted truncate">Arnold Circus block, Shoreditch</span>
          {p.plan.version > 0 && <span className="text-row text-ink-muted tabular-nums truncate">Plan version {p.plan.version}, updated {p.plan.updatedAt}</span>}
        </div>
        <div className="flex items-center gap-6 shrink-0">
          <span className="flex items-center gap-2">
            <button type="button" onClick={flip} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="h-9 px-3 flex items-center gap-1.5 rounded-full border border-rule text-meta text-ink-muted hover:text-ink">
              {theme === 'dark' ? <Sun size={16} aria-hidden /> : <Moon size={16} aria-hidden />}{theme === 'dark' ? 'Light' : 'Dark'}
            </button>
            <button className="text-meta text-ink-muted underline underline-offset-4 hover:text-ink" onClick={async () => { try { await p.reset() } catch { return } clearRollCall(); location.reload() }}>Reset demo</button>
            <span className="tag">Demo</span>
          </span>
          {r.quakeAt
            ? <span className="text-row font-semibold tabular-nums">M6.8 at {r.quakeAt}, {r.damaged.size} buildings damaged</span>
            : <button className="btn btn-primary" onClick={() => { play('quake'); r.quake() }}>Quake: M6.8</button>}
        </div>
      </header>
      <div className={view === 'map' ? 'relative min-h-0 row-span-2' : 'hidden'}>
        <RosterMap status={r.status} damaged={r.damaged} />
        <div className="absolute bottom-4 left-4 z-[500] flex items-center gap-3">
          <div className="h-9 flex items-center gap-4 bg-surface border border-rule rounded-[6px] px-3 text-meta">
            {(['safe', 'injured', 'trapped', 'unreachable', 'unknown'] as const).map(k => <span key={k} className="flex items-center gap-1"><span style={{ color: STATE[k].hex }} aria-hidden>{STATE[k].shape}</span>{STATE[k].word}</span>)}
          </div>
          {p.plan.version > 0 && <>
            <button className="btn btn-outline h-9 text-meta px-3" onClick={p.withdraw}>Provider withdraws room</button>
            <span className="tag">Demo</span>
          </>}
        </div>
      </div>
      {view === 'dash' && <>
        <Register status={r.status} counts={r.counts} />
        <div className="min-h-0 grid grid-cols-[minmax(0,720px)] justify-center bg-surface">
          <Rail placements={<PlacementPanel plan={p.plan} approve={(id: string) => { play('chime'); p.approve(id) }} />} quakeAt={r.quakeAt} queue={r.queue} feed={r.feed} act={r.act} toApprove={toApprove} />
        </div>
      </>}
      {error && <div role="alert" className="fixed z-[2000] left-1/2 -translate-x-1/2 top-20 w-[min(36rem,calc(100%-2rem))] flex items-start gap-4 bg-surface border border-trapped rounded-[6px] p-4 shadow-lg">
        <p className="text-row flex-1">{error}</p>
        <button type="button" className="text-row underline underline-offset-4" onClick={() => setError(null)}>Dismiss</button>
      </div>}
      <SOS />
    </div>
  )
}
