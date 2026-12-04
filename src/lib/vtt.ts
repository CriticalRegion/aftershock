// Captions for the briefing video: the script is split into sentences and each gets a share of the video's
// length in proportion to its characters (we have no word timings from the voice service).
const stamp = (s: number) => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${sec.toFixed(3).padStart(6, '0')}`
}
export function scriptToVtt(script: string, duration: number): string {
  const parts = (script.match(/[^.!?。！？।]+[.!?。！？।]*/g) ?? [script]).map(p => p.trim()).filter(Boolean)
  const total = parts.reduce((a, p) => a + p.length, 0) || 1
  let t = 0
  const cues = parts.map(p => {
    const start = t; t += (p.length / total) * duration
    return `${stamp(start)} --> ${stamp(Math.min(t, duration))}\n${p}`
  })
  return `WEBVTT\n\n${cues.join('\n\n')}\n`
}
