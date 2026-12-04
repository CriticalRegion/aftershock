import { useEffect, useState } from 'react'
import { Mic, Volume2 } from 'lucide-react'

export type Cue = 'connecting' | 'speaking' | 'listening'

// Who has the floor. "Speaking" shows at once; "listening" waits 600ms after the agent stops, so the
// banner does not flicker in the short pauses between sentences.
export function useCue(status: string, isSpeaking: boolean): Cue | null {
  const [listening, setListening] = useState(false)
  useEffect(() => {
    if (isSpeaking) { setListening(false); return }
    const t = window.setTimeout(() => setListening(true), 600)
    return () => clearTimeout(t)
  }, [isSpeaking, status])
  if (status === 'connecting') return 'connecting'
  if (status !== 'connected') return null
  return isSpeaking || !listening ? 'speaking' : 'listening'
}

// shortcut: English labels; the resident page is multilingual, so pass translated `labels` when they exist.
export function CallCue({ cue, who, labels }: { cue: Cue | null; who: string; labels?: Partial<Record<Cue, string>> }) {
  if (!cue) return null
  const text = {
    connecting: labels?.connecting ?? 'Connecting the call',
    speaking: labels?.speaking ?? `${who} is speaking. Listen.`,
    listening: labels?.listening ?? 'Your turn. Speak now.',
  }[cue]
  const mine = cue === 'listening'
  return (
    <div role="status" aria-live="polite"
      className={`mt-3 flex items-center gap-3 rounded-[6px] border-2 px-4 py-3 text-body font-semibold transition-colors duration-150 ${mine ? 'border-ink bg-surface text-ink' : 'border-rule bg-wash text-ink-muted'}`}>
      {mine ? <Mic size={24} strokeWidth={1.75} aria-hidden /> : <Volume2 size={24} strokeWidth={1.75} aria-hidden />}
      <span dir="auto">{text}</span>
    </div>
  )
}
