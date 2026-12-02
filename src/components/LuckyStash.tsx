import { useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { REWARDS, type PickResult } from '../lib/luckyPicker'
import { actions, useStore } from '../lib/store'
import { Clover } from './ui'

const THINKING = ['Checking your booking…', 'Weighing first-time vs returning…', 'Balancing today’s win rate…', 'Adding a pinch of luck…']

function burst(special: boolean) {
  const clover = confetti.shapeFromText({ text: '🍀', scalar: 2 })
  const colors = special ? ['#fbbf24', '#f59e0b', '#12b76a', '#ffffff'] : ['#12b76a', '#32d583', '#a6f4c5', '#fbbf24']
  const base = { origin: { y: 0.6 }, colors, disableForReducedMotion: true }
  confetti({ ...base, particleCount: 120, spread: 80, startVelocity: 45 })
  confetti({ ...base, particleCount: 30, spread: 100, scalar: 2, shapes: [clover] })
  setTimeout(() => {
    confetti({ ...base, particleCount: 60, angle: 60, spread: 60, origin: { x: 0, y: 0.7 } })
    confetti({ ...base, particleCount: 60, angle: 120, spread: 60, origin: { x: 1, y: 0.7 } })
  }, 250)
}

export default function LuckyStash({ bookingId, onPick }: { bookingId: string; onPick: (p: PickResult) => void }) {
  const [thinkingIdx, setThinkingIdx] = useState(0)
  const [pick, setPick] = useState<PickResult>()
  const [phase, setPhase] = useState<'thinking' | 'box' | 'opening' | 'revealed' | 'none'>('thinking')
  const [toast, setToast] = useState<string>()
  const wallet = useStore((s) => s.wallet)
  const started = useRef(false)
  const onPickRef = useRef(onPick)
  onPickRef.current = onPick
  const reward = pick && wallet.find((w) => w.pickId === pick.id)

  // "AI thinking" beat, then run the (idempotent) picker.
  useEffect(() => {
    if (started.current) return
    started.current = true
    const t = setInterval(() => setThinkingIdx((i) => Math.min(i + 1, THINKING.length - 1)), 450)
    const done = setTimeout(() => {
      clearInterval(t)
      const p = actions.runPick(bookingId)
      if (!p) return
      setPick(p)
      onPickRef.current(p)
      setPhase(p.lucky ? 'box' : 'none')
    }, 1900)
    return () => { clearInterval(t); clearTimeout(done); started.current = false }
  }, [bookingId])

  function open() {
    setPhase('opening')
    setTimeout(() => {
      setPhase('revealed')
      burst(!!pick?.specialOccasion)
    }, 550)
  }

  async function share() {
    if (!reward) return
    const def = REWARDS[reward.type]
    const text = `I just got a Lucky Stash 🍀 — ${def.title}! Store your bags with Lucky Stasher.`
    try {
      if (navigator.share) await navigator.share({ title: 'Lucky Stash', text })
      else await navigator.clipboard.writeText(text)
    } catch { /* user cancelled — still counts as intent in the demo */ }
    actions.shareReward(reward.id)
    setToast('Shared! Friends get 10% off their first stash.')
    setTimeout(() => setToast(undefined), 2500)
  }

  if (phase === 'thinking') {
    return (
      <div className="flex flex-col items-center gap-3 py-10 text-center">
        <Clover className="h-12 w-12 text-brand-500 animate-spin" />
        <p className="font-bold">Lucky Stash picker</p>
        <p key={thinkingIdx} className="text-sm text-slate-500 animate-fade-up">{THINKING[thinkingIdx]}</p>
      </div>
    )
  }

  if (phase === 'none') {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center">
        <Clover className="h-10 w-10 text-slate-300" />
        <p className="font-bold">No Lucky Stash this time</p>
        <p className="max-w-sm text-sm text-slate-500">Every booking is a fresh chance — and returning customers get a better shot. See exactly why below.</p>
      </div>
    )
  }

  const def = pick?.reward ? REWARDS[pick.reward] : undefined
  const special = def?.tier !== 'standard'

  if (phase === 'box' || phase === 'opening') {
    return (
      <div className="flex flex-col items-center py-8">
        <p className="mb-1 text-xs font-bold uppercase tracking-[.2em] text-brand-700">You’ve been picked</p>
        <h3 className="mb-6 text-2xl font-extrabold">This booking is a Lucky Stash! 🍀</h3>
        <button onClick={open} disabled={phase === 'opening'} className="group relative h-44 w-44 focus:outline-none" aria-label="Open your Lucky Stash">
          <span className="absolute inset-0 rounded-full bg-brand-300/40 blur-2xl group-hover:bg-brand-300/60" />
          <span className={`relative block h-full w-full ${phase === 'box' ? 'animate-wiggle' : ''}`}>
            {/* box body */}
            <span className="absolute bottom-0 left-4 right-4 h-28 rounded-b-xl rounded-t-sm bg-gradient-to-b from-brand-500 to-brand-700 shadow-xl" />
            <span className="absolute bottom-0 left-1/2 h-28 w-5 -translate-x-1/2 bg-amber-300" />
            <Clover className="absolute bottom-6 left-7 h-8 w-8 text-white/30" />
            {/* lid */}
            <span className={`absolute left-1 right-1 top-8 h-9 ${phase === 'opening' ? 'animate-lid-off' : ''}`}>
              <span className="absolute inset-0 rounded-lg bg-gradient-to-b from-brand-400 to-brand-600 shadow-md" />
              <span className="absolute left-1/2 top-0 h-9 w-5 -translate-x-1/2 bg-amber-300" />
              <span className="absolute -top-7 left-1/2 -translate-x-1/2 text-4xl">🎀</span>
            </span>
          </span>
        </button>
        <p className="mt-5 text-sm font-semibold text-slate-500">{phase === 'box' ? 'Tap the box to open your surprise' : 'Opening…'}</p>
      </div>
    )
  }

  // revealed
  return (
    <div className="relative flex flex-col items-center py-6">
      <div className={`animate-card-up relative w-full max-w-sm overflow-hidden rounded-3xl p-6 text-center shadow-2xl ${special ? 'bg-gradient-to-br from-amber-300 via-yellow-200 to-amber-400 text-amber-950' : 'bg-gradient-to-br from-brand-600 to-brand-800 text-white'}`}>
        <span className="absolute inset-0 shimmer" />
        <Clover className={`absolute -right-6 -top-6 h-28 w-28 ${special ? 'text-amber-500/30' : 'text-white/10'}`} />
        <Clover className={`absolute -bottom-8 -left-8 h-24 w-24 ${special ? 'text-amber-500/30' : 'text-white/10'}`} />
        <div className="relative">
          <p className="text-[11px] font-bold uppercase tracking-[.25em] opacity-80">{special ? 'Jackpot · Lucky Stash' : 'Lucky Stash'}</p>
          <div className="my-3 text-6xl animate-float">{def?.emoji}</div>
          <h3 className="text-2xl font-extrabold leading-tight">{def?.title}</h3>
          <p className="mt-1 text-sm opacity-90">{def?.subtitle}</p>
          <div className="mt-5 flex gap-2">
            {reward?.status === 'revealed' ? (
              <button onClick={() => actions.claimReward(reward.id)} className={`flex-1 rounded-xl py-3 text-sm font-extrabold shadow ${special ? 'bg-amber-950 text-amber-100' : 'bg-white text-brand-800'} hover:opacity-90`}>
                Claim reward
              </button>
            ) : (
              <span className={`flex-1 rounded-xl py-3 text-sm font-extrabold ${special ? 'bg-amber-950/10' : 'bg-white/15'}`}>✓ Saved to My rewards</span>
            )}
            <button onClick={share} className={`rounded-xl px-4 py-3 text-sm font-bold ring-1 ${special ? 'ring-amber-900/30 hover:bg-amber-900/10' : 'ring-white/40 hover:bg-white/10'}`}>
              {reward?.shared ? '✓ Shared' : '↗ Share'}
            </button>
          </div>
        </div>
      </div>
      {toast && <p className="mt-3 rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white animate-fade-up">{toast}</p>}
    </div>
  )
}
