import type { ReactNode } from 'react'

// Every rail section shares this heading: 22px name, the count as quiet text beside it.
export const Heading = ({ title, count, children }: { title: string; count?: number; children?: ReactNode }) => (
  <h2 className="text-rail font-semibold leading-tight flex items-center gap-2">{title}{count !== undefined && <span className="text-row font-normal text-ink-muted tabular-nums">{count}</span>}{children}</h2>
)
