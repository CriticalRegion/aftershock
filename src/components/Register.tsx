import { buildings, residents, type Shown } from '@/lib/rollcall'
import { STATE } from '@/lib/states'
import type { StatusState } from '@contracts/types'

const judge = 'r007' // FAKE: judge's resident from scenario.json, outlined in Ink

export function Register({ status, counts }: { status: Record<string, Shown>; counts: Record<StatusState, number> }) {
  return (
    <div className="grid grid-cols-[240px_1fr] border-b border-rule bg-surface">
      <div className="px-6 py-4 border-r border-rule flex flex-col justify-start">
        <div className="text-row text-ink-muted">Unaccounted</div>
        <div className="font-mono text-[5rem] leading-none font-bold tabular-nums mt-2" aria-live="polite">{counts.unknown}</div>
        <div className="text-meta text-ink-muted mt-2 tabular-nums">of {residents.length} residents</div>
      </div>
      <div className="px-6 py-4 min-w-0">
        <div className="flex flex-wrap gap-x-4 gap-y-3">
          {buildings.map(b => (
            <div key={b.id}>
              <div className="flex flex-wrap gap-[2px] max-w-[150px]">
                {residents.filter(r => r.buildingId === b.id).map(r => {
                  const s = STATE[status[r.id] ?? 'unknown']
                  return (
                    <span key={r.id} title={`${r.name}, ${r.flat}: ${s.word}`} aria-label={`${r.name}: ${s.word}`}
                      className={`size-[10px] rounded-[2px] transition-colors duration-150 ${s.bg} ${r.id === judge ? 'outline outline-2 outline-ink outline-offset-1' : ''}`} />
                  )
                })}
              </div>
              <div className="text-meta text-ink-muted mt-1 leading-tight">{b.name.replace(' House', '')}</div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-1 mt-4 pt-3 border-t border-rule text-meta">
          {(['safe', 'injured', 'trapped', 'unreachable', 'unknown'] as StatusState[]).map(k => (
            <span key={k} className="flex items-center gap-1"><span style={{ color: STATE[k].hex }} aria-hidden>{STATE[k].shape}</span>{STATE[k].word} <span className="font-semibold tabular-nums">{counts[k]}</span></span>
          ))}
        </div>
      </div>
    </div>
  )
}
