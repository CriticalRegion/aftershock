// Sound effects from public/sfx, which is not in the repo: `npm run setup` generates the files with
// your ElevenLabs key. Browsers only allow audio after a click, which the Quake button gives us.
// Failures (including missing files) are ignored: sound is never required.
const files = { quake: '/sfx/quake.mp3', tick: '/sfx/tick.mp3', chime: '/sfx/chime.mp3' } as const
let lastTick = 0
export function play(name: keyof typeof files) {
  if (name === 'tick') { const now = Date.now(); if (now - lastTick < 700) return; lastTick = now }
  const a = new Audio(files[name])
  a.volume = name === 'tick' ? 0.25 : 0.8
  a.play().catch(() => {})
}
