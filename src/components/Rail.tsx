import { useEffect, useState, type ReactNode } from 'react'
import { buildings, residents, type FeedRow, type QueueItem } from '@/lib/rollcall'
import { LiveCallCard } from '@/components/LiveCallCard'
import { ReunionCard } from '@/components/ReunionCard'
import { STATE } from '@/lib/states'
import { Heading } from '@/components/Heading'

const who = (id: string) => residents.find(r => r.id === id)!
const place = (id: string) => { const r = who(id); return `${r.flat}, ${buildings.find(b => b.id === r.buildingId)!.name}` }
const Tag = ({ children }: { children: string }) => <span className="tag">{children}</span>
type Tab = 'overview' | 'households' | 'reunion' | 'calls'
const TABS: { id: Tab; label: string }[] = [
  { id: 'overview', label: 'Overview' }, { id: 'households', label: 'Households' },
  { id: 'reunion', label: 'Reunion' }, { id: 'calls', label: 'Calls' },
]

// One app-like side panel: the live call stays pinned, a "Next" line says what to press,
// and tabs swap ONE panel that scrolls inside itself (the page never scrolls).
export function Rail({ quakeAt, queue, feed, act, placements, toApprove }: {
  placements: ReactNode; quakeAt: string | null; queue: QueueItem[]; feed: FeedRow[]; act: (id: string, p: Partial<QueueItem>) => void
  toApprove: number
}) {
  const open = queue.filter(q => !q.dismissed)
  const waiting = open.filter(q => !q.sent).length
  const [tab, setTab] = useState<Tab>('overview')
  // Follow the demo: jump to Households once rescues are handled and placements wait for approval.
  const jump = waiting === 0 && toApprove > 0
  useEffect(() => { if (jump) setTab('households') }, [jump])
  const next = !quakeAt ? 'Press Quake: M6.8 to start the roll call.'
    : waiting > 0 ? `Send a rescue team: ${waiting} trapped ${waiting === 1 ? 'report' : 'reports'} in Overview.`
    : toApprove > 0 ? `Approve ${toApprove} ${toApprove === 1 ? 'placement' : 'placements'} in Households.`
    : 'Start the live call with a resident.'
  const count: Partial<Record<Tab, number>> = { overview: waiting, households: toApprove }
  return (
    <aside className="bg-surface border-l border-rule min-h-0 grid grid-rows-[auto_auto_auto_1fr]">
      <LiveCallCard />
      <p className="px-6 py-4 border-b border-rule text-row text-ink-muted"><span className="font-semibold text-ink">Next: </span>{next}</p>
      <nav className="flex gap-1 px-4 border-b border-rule" role="tablist">
        {TABS.map(t => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={`flex-1 h-12 px-2 whitespace-nowrap text-row border-b-2 -mb-px ${tab === t.id ? 'border-ink font-semibold text-ink' : 'border-transparent text-ink-muted hover:text-ink'}`}>
            {t.label}{count[t.id] ? <span className="ml-1 tabular-nums">({count[t.id]})</span> : null}
          </button>
        ))}
        <a href="/audit" className="flex-1 h-12 px-2 grid place-items-center text-row text-ink-muted hover:text-ink border-b-2 border-transparent -mb-px">Audit</a>
      </nav>
      <div className="min-h-0 overflow-y-auto pb-24">
      {tab === 'overview' && <section className="p-6">
        <Heading title="Needs you" count={open.filter(q => !q.sent).length} />
        {open.length === 0 && (
          <p className="text-row text-ink-muted mt-3">
            {quakeAt ? 'Nothing needs you. 0 people waiting for a decision.' : 'Nothing needs you yet. Start the roll call with Quake: M6.8.'}
          </p>
        )}
        {open.length > 0 && <ul className="mt-4 flex flex-col gap-3">
          {open.map(q => (
            <li key={q.id} className={`rounded-[6px] p-4 ${q.sent ? 'border border-rule' : 'bg-trapped-tint'}`}>
              <div className="text-row font-semibold text-trapped"><span aria-hidden>{STATE.trapped.shape}</span> Trapped: {q.people} {q.people === 1 ? 'person' : 'people'}</div>
              <div className="text-row mt-2">{place(q.residentId)}</div>
              <div className="text-meta text-ink-muted tabular-nums mt-0.5">Simulated call, {q.at}</div>
              {q.sent ? <div className="text-row font-semibold mt-3">Rescue team sent {q.at}, approved by you</div> : (
                <div className="flex items-center gap-4 mt-4">
                  <button className="btn btn-primary" onClick={() => act(q.id, { sent: true })}>Send rescue team</button>
                  <button className="text-row underline underline-offset-4" onClick={() => act(q.id, { dismissed: true })}>Not now</button>
                </div>
              )}
            </li>
          ))}
        </ul>}
      </section>}
      {tab === 'reunion' && <ReunionCard />}
      {tab === 'households' && placements}
      {tab === 'calls' && <section className="p-6">
        <Heading title="Calls" />
        {feed.length === 0 && <p className="text-row text-ink-muted mt-3">No calls yet. Each answered call appears here, newest first.</p>}
        {feed.length > 0 && <ul className="mt-3 divide-y divide-rule">
          {feed.map(f => (
            <li key={f.id} className="min-h-10 py-2 text-row grid grid-cols-[3rem_1fr_auto_auto] gap-x-3 items-center">
              <span className="text-meta text-ink-muted tabular-nums">{f.at}</span>
              <span className="truncate">{place(f.residentId)}</span>
              <span className="font-semibold flex items-center gap-1"><span style={{ color: STATE[f.state].hex }} aria-hidden>{STATE[f.state].shape}</span>{STATE[f.state].word}</span>
              <Tag>{f.source}</Tag>
            </li>
          ))}
        </ul>}
      </section>}
      </div>
    </aside>
  )
}
