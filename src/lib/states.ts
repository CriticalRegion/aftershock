import type { StatusState } from '@contracts/types'
// Status is never colour alone: shape + word + colour. `unreachable` renders as "No answer".
export const STATE: Record<StatusState, { word: string; shape: string; bg: string; hex: string }> = {
  safe: { word: 'Safe', shape: '●', bg: 'bg-safe', hex: '#4CC38A' },
  injured: { word: 'Injured', shape: '▲', bg: 'bg-injured', hex: '#F2A33A' },
  trapped: { word: 'Trapped', shape: '◆', bg: 'bg-trapped', hex: '#FF6B6B' },
  unreachable: { word: 'No answer', shape: '○', bg: 'bg-ink-muted', hex: '#A3B2C1' },
  unknown: { word: 'Not reached', shape: '■', bg: 'bg-unknown', hex: '#5C6B7A' },
}
