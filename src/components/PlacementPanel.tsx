import { useState, type ReactNode } from 'react'
import { Check, Minus } from 'lucide-react'
import { Heading } from '@/components/Heading'
import householdsJson from '@contracts/fixtures/households.json'
import type { Household } from '@contracts/types'
import { useRollCall as useCall } from '@/lib/agent/RollCall'
import { supabase } from '@/lib/supabase'
import scenario from '@contracts/fixtures/scenario.json'
import { flat, hhName, hhSize, roomById, roomLabel, type Item, type Plan, type Step } from '@/lib/placements'

const STEPS: [Step, string][] = [['proposed', 'Proposed'], ['approved', 'Approved'], ['sent', 'Briefing sent'], ['onway', 'On their way'], ['arrived', 'Arrived']]
const word = (i: Item) => i.state === 'needs_new' ? 'Needs a new place' : i.state === 'replaced' ? 'Replaced' : STEPS.find(s => s[0] === i.step)![1]
const transport = (value: string) => value === 'none' ? 'No pickup arranged' : value === 'provider_pickup' ? 'Hotel pickup' : value === 'volunteer_lift' ? 'Volunteer lift' : value
const Mark = ({ ok }: { ok: boolean }) => ok
  ? <Check size={20} strokeWidth={1.75} className="text-safe shrink-0" aria-label="Met" />
  : <Minus size={20} strokeWidth={1.75} className="text-ink-muted shrink-0" aria-label="Not met" />
// One reasons group: the label in a fixed left column, its rows on the right, a hairline below.
const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="grid grid-cols-[6.5rem_1fr] gap-x-3 py-3 border-b border-rule">
    <dt className="text-meta text-ink-muted leading-6">{title}</dt>
    <dd><ul className="flex flex-col gap-1 text-row">{children}</ul></dd>
  </div>
)

export function PlacementPanel({ plan, approve }: { plan: Plan; approve: (hid: string) => void }) {
  const [sel, setSel] = useState<string | null>(null)
  const call = useCall()
  const [callErr, setCallErr] = useState<string | null>(null)
  if (!plan.version) return <section className="p-6 border-b border-rule"><Heading title="Displaced households" />
    <p className="text-row text-ink-muted mt-3">No displaced households yet. Households appear here when a damaged building's roll call finishes.</p></section>

  const active = plan.items.filter(i => i.state === 'active')
  const ids = [...new Set(plan.items.map(i => i.householdId))]
  const pending = active.filter(i => i.step === 'proposed')
  // The judge's household comes first in the demo; otherwise the first proposal waiting for approval.
  const cur = sel ?? (pending.find(i => i.householdId === scenario.judgeHouseholdId) ?? pending[0])?.householdId ?? ids[0]
  const mine = plan.items.filter(i => i.householdId === cur)
  const live = mine.find(i => i.state === 'active')
  const old = mine.filter(i => i.state !== 'active')
  const changed = supabase && live ? old.find(i => i.state === 'replaced' && (i.roomId !== live.roomId || i.transport !== live.transport)) : undefined
  const b = plan.briefing[cur]
  const stepIx = live ? STEPS.findIndex(s => s[0] === live.step) : -1
  return (
    <section className="p-6 border-b border-rule">
      {plan.notice && <p className="text-row font-semibold bg-ink text-paper rounded-[6px] px-4 py-3 mb-6" role="status">{plan.notice}</p>}
      <Heading title="Displaced households" count={ids.length} />
      <ul className="mt-3 max-h-48 overflow-y-auto -mx-3">
        {ids.map(id => {
          const it = plan.items.filter(i => i.householdId === id).at(-1)!
          return <li key={id}><button onClick={() => setSel(id)} aria-current={id === cur || undefined} className={`w-full h-10 px-3 rounded-[4px] text-left text-row flex items-center justify-between gap-3 transition-colors duration-150 ${id === cur ? 'bg-wash font-semibold' : 'hover:bg-paper'}`}>
            <span className="truncate">{hhName(id)}, {hhSize(id)}</span><span className={it.state === 'needs_new' ? 'text-trapped font-semibold shrink-0' : 'text-ink-muted font-normal shrink-0'}>{it.state === 'needs_new' ? '! ' : ''}{word(it)}</span></button></li>
        })}
        {plan.unplaced.map(id => <li key={id} className="px-3 py-2 text-row text-trapped">No room for {hhName(id)}, {hhSize(id)}. Call a provider or split the household.</li>)}
      </ul>

      <div className="mt-6 pt-6 border-t border-rule">
        <div className="text-body font-semibold leading-tight">{hhName(cur)}</div>
        <div className="text-row text-ink-muted mt-1">{hhSize(cur)} {hhSize(cur) === 1 ? 'person' : 'people'}, {flat(cur)}</div>
        {changed && <div className="mt-4 border border-rule p-3">
          <div className="text-row font-semibold">What the call changed</div>
          <p className="text-meta mt-2">Before: {roomLabel(roomById(changed.roomId))} — {transport(changed.transport)}</p>
          <p className="text-meta">After: {roomLabel(roomById(live!.roomId))} — {transport(live!.transport)}</p>
          <div className="text-meta mt-2">Reason: {live!.reasons.mustHave.map(r => r.label).join(', ')}</div>
        </div>}
        {old.map(o => <div key={o.at + o.roomId} className="text-row text-ink-muted line-through mt-3">{word(o)}: {roomLabel(roomById(o.roomId))}</div>)}
        {live ? <>
          <div className="text-row font-semibold mt-3">{live.step === 'proposed' ? 'Proposed' : 'Placed'}: {roomLabel(roomById(live.roomId))}</div>
          <ol className="grid grid-cols-5 gap-1 mt-4" aria-label="Placement progress">
            {STEPS.map(([k, l], n) => <li key={k} aria-current={n === stepIx ? 'step' : undefined} className={`border-t-4 pt-2 text-meta leading-tight ${n <= stepIx ? 'border-ink text-ink font-semibold' : 'border-rule text-ink-muted'}`}>{l}</li>)}
          </ol>
          <dl className="mt-4 border-t border-rule">
            <Group title="Must have">{live.reasons.mustHave.map((r, k) => <li key={k} className="flex gap-2"><Mark ok={r.ok} />{r.label}</li>)}</Group>
            <Group title="Preferences">{live.reasons.preferences.map((r, k) => <li key={k} className="flex gap-2"><Mark ok={r.ok} />{r.label}</li>)}</Group>
            <Group title="Why not the others">{live.reasons.rejected.length === 0 ? <li className="text-ink-muted">No other free rooms</li> : live.reasons.rejected.map((r, k) => <li key={k}><span className="font-semibold">{r.room}</span><br /><span className="text-ink-muted">{r.why}</span></li>)}</Group>
          </dl>
          {live.step === 'proposed' && <button className="btn btn-primary mt-6" onClick={() => { setSel(cur); approve(cur) }}>Approve placement</button>}
          {(live.step === 'approved' || live.step === 'sent') && (
            <div className="mt-6">
              <button className="btn btn-outline" disabled={call.status !== 'disconnected'}
                onClick={() => {
                  setCallErr(null)
                  try {
                    const hh = (householdsJson as Household[]).find(h => h.id === cur)!
                    call.startAck(hh, { id: live.placementId, householdId: cur, roomId: live.roomId, status: 'approved', transport: live.transport as 'none', approvedBy: 'coordinator', at: new Date().toISOString() }, roomById(live.roomId))
                  } catch (e) { setCallErr(e instanceof Error ? e.message : String(e)) }
                }}>Call to confirm they can get there</button>
              {callErr && <p className="text-row text-trapped mt-2" role="alert">{callErr}</p>}
            </div>
          )}
          {live.step === 'onway' && <p className="mt-6 text-row">Acknowledged: {hhName(cur)} confirmed where they are going and that they can get there.</p>}
          <div className="mt-6 text-row">
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-semibold">Briefing video</span>
              <span className="text-ink-muted text-right tabular-nums">{!b ? 'Not queued' : b.state === 'failed' ? 'Not rendered' : b.state === 'ready' ? 'Ready' : `Rendering, 0:${String(b.elapsed).padStart(2, '0')}`}</span>
            </div>
            {b?.state === 'failed' && <p className="text-ink-muted mt-1">The video did not render. The written briefing was sent instead.</p>}
            {b?.state === 'ready' && <p className="text-ink-muted mt-1">Sent to {hhName(cur)}'s phone</p>}
            {b?.state === 'rendering' && <progress className="block w-full h-1 mt-2 appearance-none rounded-[2px] overflow-hidden [&::-webkit-progress-bar]:bg-wash [&::-webkit-progress-value]:bg-ink [&::-moz-progress-bar]:bg-ink" max={10} value={b.elapsed} />}
          </div>
        </> : <p className="text-row text-trapped font-semibold mt-3">! Needs a new place. Finding rooms.</p>}
      </div>
    </section>
  )
}
