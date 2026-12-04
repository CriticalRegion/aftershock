import { useState } from 'react'
import { COPY } from '@/pages/r/copy'

// Always-visible help button on every page (bottom corner, clear of the phone's home bar).
// It opens a sheet first, so a stray tap never dials 999 by itself.
// "SOS" and "999" read the same in every language; the sentence comes from the page language.
export function SOS({ lang = 'en', variant = 'fab' }: { lang?: string; variant?: 'fab' | 'nav' }) {
  const [open, setOpen] = useState(false)
  const t = COPY[lang as keyof typeof COPY] ?? COPY.en
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label="SOS: emergency help"
        className={`${variant === 'nav' ? '-mt-8 h-16 w-16' : 'fixed z-[2000] end-4 bottom-[max(1rem,env(safe-area-inset-bottom))] h-11 min-w-11 px-4'} rounded-full bg-[#C62828] text-white font-bold text-row shadow-lg ring-2 ring-white hover:bg-[#A51F1F] focus-visible:outline-2 focus-visible:outline-offset-2`}>
        SOS
      </button>
      {open && (
        <div className="fixed inset-0 z-[2001] bg-black/40 flex items-end md:items-center justify-center p-4" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="sos-title" onClick={e => e.stopPropagation()}
            className="w-full max-w-sm rounded-[16px] bg-white text-[#0F2230] p-5 shadow-2xl pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <h2 id="sos-title" className="text-rail font-semibold">SOS</h2>
            <p className="text-body mt-2" dir="auto">{t.emergency}</p>
            <a href="tel:999" dir="ltr" className="mt-4 h-16 w-full rounded-[12px] bg-[#C62828] text-white text-title font-semibold grid place-items-center hover:bg-[#A51F1F]">999</a>
            <button type="button" onClick={() => setOpen(false)} className="mt-3 h-12 w-full rounded-[12px] border border-[#CCDCE4] text-body font-semibold">✕</button>
          </div>
        </div>
      )}
    </>
  )
}
