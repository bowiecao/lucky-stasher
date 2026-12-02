import { useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { REWARDS, type PickResult } from '../lib/luckyPicker'
import { actions, useStore } from '../lib/store'
import { Clover } from './ui'

const THINKING = ['Confirming your booking…', 'Checking for a Lucky Stash…', 'Adding a pinch of luck…']

function burst(special: boolean) {
  const clover = confetti.shapeFromText({ text: '🍀', scalar: 2 })
  // Stasher palette: navy, blue, CTA pink + gold
  const colors = special ? ['#fac514', '#e7a808', '#ffffff', '#1570ef'] : ['#1570ef', '#102a56', '#fac514', '#e41b54', '#53b1fd']
  const base = { origin: { y: 0.6 }, colors, disableForReducedMotion: true }
  confetti({ ...base, particleCount: 110, spread: 80, startVelocity: 45 })
  confetti({ ...base, particleCount: 24, spread: 100, scalar: 2, shapes: [clover] })
  setTimeout(() => {
    confetti({ ...base, particleCount: 50, angle: 60, spread: 60, origin: { x: 0, y: 0.7 } })
    confetti({ ...base, particleCount: 50, angle: 120, spread: 60, origin: { x: 1, y: 0.7 } })
  }, 250)
}

export default function LuckyStash({ bookingId, onPick }: { bookingId: string; onPick: (p: PickResult) => void }) {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<PickResult>()
  const [phase, setPhase] = useState<'thinking' | 'box' | 'opening' | 'revealed' | 'none'>('thinking')
  const [toast, setToast] = useState<string>()
  const wallet = useStore((s) => s.wallet)
  const started = useRef(false)
  const onPickRef = useRef(onPick)
  onPickRef.current = onPick
  const reward = pick && wallet.find((w) => w.pickId === pick.id)

  useEffect(() => {
    if (started.current) return
    started.current = true
    // Revisit of an already-decided booking: skip the animation.
    const existing = actions.runPickIfDecided(bookingId)
    if (existing) {
      setPick(existing); onPickRef.current(existing); setPhase(existing.lucky ? 'revealed' : 'none')
      return
    }
    const t = setInterval(() => setI((x) => Math.min(x + 1, THINKING.length - 1)), 500)
    const done = setTimeout(() => {
      clearInterval(t)
      const p = actions.runPick(bookingId)
      if (!p) return
      setPick(p); onPickRef.current(p); setPhase(p.lucky ? 'box' : 'none')
    }, 1600)
    return () => { clearInterval(t); clearTimeout(done); started.current = false }
  }, [bookingId])

  function open() {
    setPhase('opening')
    setTimeout(() => { setPhase('revealed'); burst(!!pick?.specialOccasion) }, 550)
  }

  async function share() {
    if (!reward) return
    const text = `I just got a Lucky Stash 🍀 on Stasher — ${REWARDS[reward.type].title}!`
    try {
      if (navigator.share) await navigator.share({ title: 'Lucky Stash', text })
      else await navigator.clipboard.writeText(text)
    } catch { /* cancelled — still counts as intent in the demo */ }
    actions.shareReward(reward.id)
    setToast('Shared! Your friends get 10% off their first stash.')
    setTimeout(() => setToast(undefined), 2500)
  }

  if (phase === 'thinking') {
    return (
      <div className="flex items-center gap-3 px-5 py-5">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-gray-200 border-t-blue-600" />
        <p key={i} className="text-sm text-gray-600 animate-fade-up">{THINKING[i]}</p>
      </div>
    )
  }

  if (phase === 'none') {
    return (
      <div className="flex items-center gap-3 px-5 py-4 text-sm text-gray-600">
        <Clover className="h-5 w-5 shrink-0 text-gray-300" />
        <span>No Lucky Stash on this booking — every booking is a new chance.</span>
      </div>
    )
  }

  const def = pick?.reward ? REWARDS[pick.reward] : undefined
  const jackpot = def?.tier !== 'standard'

  if (phase === 'box' || phase === 'opening') {
    return (
      <div className="flex flex-col items-center bg-gradient-to-b from-gold-50 to-white px-5 py-8 text-center">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[.2em] text-gold-700"><Clover className="h-3.5 w-3.5 text-green-600" /> Lucky Stash</p>
        <h2 className="mt-1 font-display text-3xl text-blue-950">You’ve been picked!</h2>
        <p className="text-sm text-gray-600">This booking unlocked a surprise from Stasher.</p>
        <button onClick={open} disabled={phase === 'opening'} className="group relative mt-6 h-40 w-40 focus:outline-none" aria-label="Open your Lucky Stash">
          <span className="absolute inset-0 rounded-full bg-gold-400/30 blur-2xl group-hover:bg-gold-400/50" />
          <span className={`relative block h-full w-full ${phase === 'box' ? 'animate-wiggle' : ''}`}>
            <span className="absolute bottom-0 left-4 right-4 h-24 rounded-b-xl rounded-t-sm bg-gradient-to-b from-blue-900 to-blue-950 shadow-xl" />
            <span className="absolute bottom-0 left-1/2 h-24 w-5 -translate-x-1/2 bg-gold-400" />
            <span className={`absolute left-1 right-1 top-8 h-8 ${phase === 'opening' ? 'animate-lid-off' : ''}`}>
              <span className="absolute inset-0 rounded-lg bg-gradient-to-b from-blue-700 to-blue-900 shadow-md" />
              <span className="absolute left-1/2 top-0 h-8 w-5 -translate-x-1/2 bg-gold-400" />
              <Clover className="absolute -top-8 left-1/2 h-10 w-10 -translate-x-1/2 text-green-600" />
            </span>
          </span>
        </button>
        <p className="mt-4 text-sm font-semibold text-blue-600">{phase === 'box' ? 'Tap to open' : 'Opening…'}</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center bg-gradient-to-b from-gold-50 to-white px-5 py-7">
      <div className={`animate-card-up relative w-full max-w-sm overflow-hidden rounded-2xl p-6 text-center shadow-xl ${jackpot ? 'bg-gradient-to-br from-gold-400 via-gold-100 to-gold-500 text-blue-950' : 'bg-gradient-to-br from-blue-900 to-blue-950 text-white'}`}>
        <span className="absolute inset-0 shimmer" />
        <Clover className={`absolute -right-6 -top-6 h-28 w-28 ${jackpot ? 'text-gold-600/25' : 'text-white/10'}`} />
        <div className="relative">
          <p className={`text-[11px] font-semibold uppercase tracking-[.25em] ${jackpot ? 'text-gold-700' : 'text-gold-400'}`}>{jackpot ? 'Jackpot · Lucky Stash' : 'Lucky Stash'}</p>
          <div className="my-3 text-5xl animate-float">{def?.emoji}</div>
          <h3 className="font-display text-3xl leading-tight">{def?.title}</h3>
          <p className="mt-1 text-sm opacity-90">{def?.subtitle}</p>
          <div className="mt-5 flex gap-2">
            {reward?.status === 'revealed' ? (
              <button onClick={() => actions.claimReward(reward.id)} className="flex-1 rounded-full bg-cta py-3 font-display tracking-wide text-white hover:bg-cta-hover">Claim reward</button>
            ) : (
              <span className={`flex-1 rounded-full py-3 text-sm font-semibold ${jackpot ? 'bg-blue-950/10' : 'bg-white/15'}`}>✓ Saved to your wallet</span>
            )}
            <button onClick={share} className={`rounded-full px-4 py-3 text-sm font-semibold ring-1 ${jackpot ? 'ring-blue-950/30 hover:bg-blue-950/10' : 'ring-white/40 hover:bg-white/10'}`}>{reward?.shared ? '✓ Shared' : 'Share'}</button>
          </div>
        </div>
      </div>
      {toast && <p className="mt-3 rounded-full bg-blue-950 px-3 py-1 text-xs font-semibold text-white animate-fade-up">{toast}</p>}
    </div>
  )
}
