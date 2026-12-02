import { useState } from 'react'
import { PRIZES, type Draw } from '../lib/luckyPicker'
import { actions, useStore } from '../lib/store'

/**
 * "Share your luck": opens the native share sheet on phones, otherwise copies
 * a message + link to the clipboard. Either way it feeds the "shared" signal.
 */
export default function ShareLuck({ draw, className }: { draw: Draw; className: string }) {
  const shared = useStore((s) => !!s.shared[draw.id])
  const [toast, setToast] = useState<string>()
  const prize = draw.prize ? PRIZES[draw.prize] : undefined

  async function share() {
    const url = window.location.origin + import.meta.env.BASE_URL // includes /lucky-stasher/ on Pages
    const text = `I just won ${prize ? prize.title.toLowerCase() : 'a Lucky Stash'} on Stasher 🍀 Store your bags and try your luck:`
    let msg = 'Link copied — paste it anywhere to share.'
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Lucky Stash', text, url })
        msg = 'Thanks for sharing your luck! 🍀'
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(`${text} ${url}`)
      } else {
        copyFallback(`${text} ${url}`)
      }
    } catch (e) {
      if ((e as DOMException)?.name === 'AbortError') return // user closed the share sheet
      copyFallback(`${text} ${url}`)
    }
    actions.share(draw.id)
    setToast(msg)
    setTimeout(() => setToast(undefined), 2500)
  }

  return (
    <span className="relative inline-flex">
      <button type="button" onClick={share} className={className}>{shared ? '✓ Shared' : 'Share your luck'}</button>
      {toast && (
        <span role="status" className="absolute bottom-full right-0 z-20 mb-2 whitespace-nowrap rounded-full bg-blue-950 px-3 py-1 text-xs font-semibold text-white shadow-lg animate-fade-up">
          {toast}
        </span>
      )}
    </span>
  )
}

/** Clipboard fallback for non-secure contexts (e.g. plain http on a LAN IP). */
function copyFallback(text: string) {
  const ta = document.createElement('textarea')
  ta.value = text
  ta.style.position = 'fixed'
  ta.style.opacity = '0'
  document.body.appendChild(ta)
  ta.select()
  try { document.execCommand('copy') } finally { ta.remove() }
}
