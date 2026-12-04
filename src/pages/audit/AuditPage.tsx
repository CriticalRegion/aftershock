import { SOS } from '@/components/SOS'
import { flat, hhName, roomById, roomLabel, usePlanRead, type Item, type Step } from '@/lib/placements'

// "Next, we audit whether the aid arrived." Reads the same plan as the console and shows, per displaced
// household, how far the placement got and who has not confirmed. FAKE: delivery is simulated in the demo,
// so the screen says so; the data shape (approved > briefing sent > acknowledged > arrived) is the real one.
const ORDER: Step[] = ['proposed', 'approved', 'sent', 'onway', 'arrived']
const LABEL: Record<Step, string> = { proposed: 'Proposed', approved: 'Approved', sent: 'Briefing sent', onway: 'Acknowledged', arrived: 'Arrived' }

export function AuditPage() {
  const plan = usePlanRead()
  const rows = plan.items.filter(i => i.state === 'active')
  const reached = (i: Item, s: Step) => ORDER.indexOf(i.step) >= ORDER.indexOf(s)
  const count = (s: Step) => rows.filter(i => reached(i, s)).length
  const stuck = rows.filter(i => !reached(i, 'onway'))

  return (
    <main className="min-h-screen bg-paper text-ink">
      <header className="border-b border-rule bg-surface">
        <div className="max-w-5xl mx-auto min-h-14 py-2 flex flex-wrap items-center justify-between gap-3 px-6">
          <span className="text-row font-semibold">Aftershock, aid audit</span>
          <span className="text-meta text-ink-muted border border-rule rounded-[2px] px-1">Preview: arrivals are simulated</span>
        </div>
      </header>
      <div className="max-w-5xl mx-auto px-6 py-8 grid gap-8">
        <section>
          <h1 className="text-title font-semibold">Did the aid arrive?</h1>
          {rows.length === 0
            ? <p className="text-body text-ink-muted mt-3 max-w-prose">Nothing to audit yet. Run the quake and approve placements on the console, then open this page.</p>
            : <p className="text-body mt-3 max-w-prose"><b className="tabular-nums">{count('arrived')}</b> of <b className="tabular-nums">{rows.length}</b> households have arrived. <b className="tabular-nums">{count('onway')}</b> confirmed they understood and can get there.</p>}
        </section>

        {rows.length > 0 && <>
          <section>
            <h2 className="text-rail font-semibold">Needs follow-up <span className="text-row font-normal text-ink-muted tabular-nums">{stuck.length}</span></h2>
            {stuck.length === 0
              ? <p className="text-row text-ink-muted mt-2">Every household has acknowledged its placement.</p>
              : <ul className="mt-3 divide-y divide-rule border-y border-rule">
                  {stuck.map(i => <li key={i.householdId} className="py-3 text-row">
                    <b>{hhName(i.householdId)}</b>, {flat(i.householdId)}: placement {LABEL[i.step].toLowerCase()}, not yet acknowledged. Call to confirm they understood and can get to {roomLabel(roomById(i.roomId)).split(', room')[0]}.
                  </li>)}
                </ul>}
          </section>

          <section>
            <h2 className="text-rail font-semibold">Every household</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-row border-t border-rule">
                <thead><tr className="text-left text-ink-muted text-meta">
                  <th className="py-2 pe-4 font-normal">Household</th><th className="py-2 pe-4 font-normal">Place</th>
                  {ORDER.slice(1).map(s => <th key={s} className="py-2 pe-4 font-normal">{LABEL[s]}</th>)}
                </tr></thead>
                <tbody>{rows.map(i => (
                  <tr key={i.householdId} className="border-t border-rule">
                    <td className="py-3 pe-4"><b>{hhName(i.householdId)}</b><br /><span className="text-ink-muted">{flat(i.householdId)}</span></td>
                    <td className="py-3 pe-4">{roomLabel(roomById(i.roomId))}</td>
                    {ORDER.slice(1).map(s => <td key={s} className="py-3 pe-4">{reached(i, s) ? <span className="font-semibold">✓ <span className="sr-only">yes</span></span> : <span className="text-ink-muted">- <span className="sr-only">not yet</span></span>}</td>)}
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </section>
        </>}
      </div>
    <SOS />
</main>
  )
}
