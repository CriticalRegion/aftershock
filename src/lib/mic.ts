// iPhone Safari only plays call audio that was unlocked by a tap, and the mic permission prompt ends that tap.
// So: unlock playback synchronously on the tap, keep the permission stream open while the call starts, then release it.
export async function startWithMic(start: () => void): Promise<void> {
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (AC) {
    const ctx = new AC()
    void ctx.resume()
    const src = ctx.createBufferSource()
    src.buffer = ctx.createBuffer(1, 1, 22050)
    src.connect(ctx.destination)
    src.start(0)
  }
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('insecure') // plain http on a phone: no microphone API at all
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  try { start() } finally { window.setTimeout(() => stream.getTracks().forEach(t => t.stop()), 1500) }
}
