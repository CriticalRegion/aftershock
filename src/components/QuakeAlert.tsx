import { useEffect, useRef, useState } from 'react'
import { supabase } from '@/lib/supabase'

// Earthquake emergency alert for resident pages, styled like a phone's Wireless Emergency Alert.
// Fires once per quake when any building is marked damaged (Supabase, polled every 3 s); a demo
// reset (no damaged buildings) re-arms it. Plays the two-tone alert sound, vibrates, and shows a
// system notification when the browser allows it. Labelled DEMO: this is not a real alert service.
// Browsers block sound and notifications until the page has been tapped once, so the first tap
// anywhere unlocks audio and asks for notification permission.

let ctx: AudioContext | null = null
function unlock() {
  try { ctx ??= new AudioContext(); if (ctx.state === 'suspended') ctx.resume() } catch { /* no audio */ }
  if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {})
}

// Two-tone emergency alert signal (853 Hz + 960 Hz together), pulsed for about 8 s.
function alertTone() {
  if (!ctx) return
  const now = ctx.currentTime
  const gain = ctx.createGain()
  gain.connect(ctx.destination)
  gain.gain.setValueAtTime(0, now)
  for (let i = 0; i < 8; i++) {
    const t = now + i
    gain.gain.setValueAtTime(0.25, t)
    gain.gain.setValueAtTime(0, t + 0.8)
  }
  for (const f of [853, 960]) {
    const o = ctx.createOscillator()
    o.frequency.value = f
    o.connect(gain)
    o.start(now)
    o.stop(now + 8)
  }
}

export function QuakeAlert() {
  const [open, setOpen] = useState(false)
  const fired = useRef(false)

  useEffect(() => {
    window.addEventListener('pointerdown', unlock, { once: true })
    if (!supabase) return
    const sb = supabase
    let stop = false
    const check = async () => {
      const { count } = await sb.from('buildings').select('id', { count: 'exact', head: true }).eq('damaged', true)
      if (stop || count === null) return
      if (count > 0 && !fired.current) {
        fired.current = true
        setOpen(true)
        alertTone()
        navigator.vibrate?.([800, 200, 800, 200, 800])
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('EARTHQUAKE: Take action', { body: 'Drop, cover, hold on. Aftershock (demo alert).', requireInteraction: true })
        }
      }
      if (count === 0) fired.current = false // reset re-arms it
    }
    check()
    const t = setInterval(check, 3000)
    return () => { stop = true; clearInterval(t) }
  }, [])

  if (!open) return null
  return (
    <div role="alertdialog" aria-modal="true" aria-labelledby="quake-title" aria-describedby="quake-do"
      className="fixed inset-0 z-[3000] bg-[#E0182D] text-white flex flex-col items-center justify-center gap-6 p-8 text-center">
      <span className="absolute top-4 start-4 text-meta font-semibold tracking-wide bg-[#0F2230] text-white rounded-[6px] px-2 py-1">DEMO ALERT</span>
      <svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden>
        <path d="M12 3 2 20h20L12 3Z" /><path d="M12 10v5" strokeLinecap="round" /><circle cx="12" cy="17.5" r="0.6" fill="currentColor" />
      </svg>
      <div>
        <h1 id="quake-title" className="text-display font-extrabold tracking-wide">EARTHQUAKE</h1>
        <p className="text-title font-semibold mt-1">Take action</p>
      </div>
      <p id="quake-do" className="text-title font-semibold bg-[#B3111F] rounded-[12px] px-6 py-4">Drop, cover,<br />hold on</p>
      <p className="text-body max-w-xs">When the shaking stops, tell us if you are safe on this page.</p>
      <button autoFocus onClick={() => { unlock(); setOpen(false) }}
        className="h-14 w-full max-w-xs rounded-full bg-white text-[#E0182D] text-title font-bold">OK</button>
    </div>
  )
}
