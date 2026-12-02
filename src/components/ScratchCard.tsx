import { useEffect, useRef, useState, type ReactNode } from 'react'
import confetti from 'canvas-confetti'
import { PRIZES, oneIn, type Draw } from '../lib/luckyPicker'
import { actions, useStore } from '../lib/store'
import { Clover } from './ui'

function burst(special: boolean) {
  const clover = confetti.shapeFromText({ text: '🍀', scalar: 2 })
  const colors = special ? ['#fac514', '#e7a808', '#ffffff', '#1570ef'] : ['#1570ef', '#102a56', '#fac514', '#e41b54', '#53b1fd']
  const base = { origin: { y: 0.6 }, colors, disableForReducedMotion: true }
  confetti({ ...base, particleCount: 110, spread: 80, startVelocity: 45 })
  confetti({ ...base, particleCount: 24, spread: 100, scalar: 2, shapes: [clover] })
  setTimeout(() => {
    confetti({ ...base, particleCount: 50, angle: 60, spread: 60, origin: { x: 0, y: 0.7 } })
    confetti({ ...base, particleCount: 50, angle: 120, spread: 60, origin: { x: 1, y: 0.7 } })
  }, 250)
}

/** Silver scratch-off foil drawn on a canvas; scratch with mouse/finger. */
function Foil({ onDone, label }: { onDone: () => void; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const down = useRef(false)
  const moves = useRef(0)
  const done = useRef(false)
  const last = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    const c = ref.current!
    const dpr = window.devicePixelRatio || 1
    c.width = c.offsetWidth * dpr
    c.height = c.offsetHeight * dpr
    const ctx = c.getContext('2d')!
    ctx.scale(dpr, dpr)
    const w = c.offsetWidth, h = c.offsetHeight
    const g = ctx.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, '#c9ced6'); g.addColorStop(0.45, '#eef0f3'); g.addColorStop(0.55, '#e2e5ea'); g.addColorStop(1, '#b4bac4')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = 'rgba(16,42,86,0.18)'
    ctx.font = '600 12px Inter, sans-serif'
    for (let y = 18; y < h; y += 26) for (let x = (y / 26) % 2 ? 0 : 40; x < w; x += 92) ctx.fillText('✦ SCRATCH', x, y)
    ctx.fillStyle = '#102a56'
    ctx.font = '22px "Francois One", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(label, w / 2, h / 2 + 8)
  }, [label])

  function scratch(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!down.current || done.current) return
    const c = ref.current!
    const r = c.getBoundingClientRect()
    const ctx = c.getContext('2d')!
    const pt = { x: e.clientX - r.left, y: e.clientY - r.top }
    ctx.globalCompositeOperation = 'destination-out'
    // Stroke from the previous point so fast swipes clear a continuous line, not dots.
    ctx.lineWidth = 44
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo((last.current ?? pt).x, (last.current ?? pt).y)
    ctx.lineTo(pt.x + 0.01, pt.y)
    ctx.stroke()
    last.current = pt
    if (++moves.current % 10 === 0) {
      const data = ctx.getImageData(0, 0, c.width, c.height).data
      let clear = 0, n = 0
      for (let i = 3; i < data.length; i += 64) { n++; if (data[i] === 0) clear++ }
      if (clear / n > 0.45) { done.current = true; onDone() }
    }
  }

  return (
    <canvas
      ref={ref}
      className="absolute inset-0 h-full w-full cursor-pointer touch-none rounded-xl"
      onPointerDown={(e) => { down.current = true; last.current = null; scratch(e) }}
      onPointerUp={() => { down.current = false; last.current = null }}
      onPointerLeave={() => { down.current = false; last.current = null }}
      onPointerMove={scratch}
      aria-label="Scratch card foil"
    />
  )
}

/**
 * A Lucky Stash scratch card. The draw has already happened (like a real
 * ticket, the result is printed before you scratch) — scratching reveals it.
 */
/**
 * `autoReveal`: the card reveals itself after a short beat (used AFTER payment);
 * otherwise the customer scratches it (used BEFORE payment).
 */
export default function ScratchCard({ draw, headline, winActions, autoReveal = false }: { draw: Draw; headline: string; winActions?: ReactNode; autoReveal?: boolean }) {
  const revealed = useStore((s) => !!s.revealed[draw.id])
  const [fading, setFading] = useState(false)
  const prize = draw.prize ? PRIZES[draw.prize] : undefined
  const jackpot = prize && prize.pool !== 'everyday'
  const inDraw = draw.weights.filter((w) => w.eligible)

  useEffect(() => {
    if (!autoReveal || revealed) return
    const t = setTimeout(reveal, 1200)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoReveal, revealed])

  function reveal() {
    if (revealed || fading) return
    setFading(true)
    setTimeout(() => {
      actions.reveal(draw.id)
      if (draw.won) burst(draw.specialOccasion)
    }, 350)
  }

  return (
    <div className="rounded-2xl border-2 border-dashed border-gold-400 bg-gradient-to-b from-gold-50 to-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[.2em] text-gold-700"><Clover className="h-3.5 w-3.5 text-green-600" /> Lucky Stash · scratch card</p>
        <p className="text-[11px] font-semibold text-gray-500">Odds {oneIn(draw.odds)}</p>
      </div>
      <h3 className="mt-1 font-display text-2xl leading-tight text-blue-950">{headline}</h3>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {inDraw.map((w) => (
          <span key={w.type} className={`rounded-full border px-2 py-0.5 text-[11px] ${PRIZES[w.type].pool === 'everyday' ? 'border-gray-300 bg-white text-gray-700' : 'border-gold-500 bg-gold-100 text-gold-700'}`}>
            {PRIZES[w.type].emoji} {PRIZES[w.type].title}
          </span>
        ))}
      </div>

      {/* the scratch area — result is underneath */}
      <div className={`relative mt-3 overflow-hidden rounded-xl ${draw.won ? (jackpot ? 'bg-gradient-to-br from-gold-400 via-gold-100 to-gold-500' : 'bg-gradient-to-br from-blue-900 to-blue-950') : 'bg-white ring-1 ring-gray-200'}`}>
        <div className="flex min-h-[150px] flex-col items-center justify-center px-4 py-5 text-center">
          {draw.won && prize ? (
            <div className={revealed ? 'animate-card-up' : ''}>
              <p className={`text-[11px] font-bold uppercase tracking-[.25em] ${jackpot ? 'text-gold-700' : 'text-gold-400'}`}>{jackpot ? 'Jackpot! You won' : 'You won!'}</p>
              <div className="my-1 text-5xl">{prize.emoji}</div>
              <p className={`font-display text-3xl leading-tight ${jackpot ? 'text-blue-950' : 'text-white'}`}>{prize.title}</p>
              <p className={`text-sm ${jackpot ? 'text-blue-950/80' : 'text-blue-100'}`}>{prize.subtitle}</p>
            </div>
          ) : (
            <div className={revealed ? 'animate-fade-up' : ''}>
              <Clover className="mx-auto h-10 w-10 text-gray-300" />
              <p className="mt-1 font-display text-3xl text-gray-700">Not this time</p>
              <p className="text-sm text-gray-500">No prize on this ticket — maybe your next stash. 🍀</p>
            </div>
          )}
        </div>
        {!revealed && (
          <div className={`absolute inset-0 transition-opacity duration-300 ${fading ? 'opacity-0' : ''}`}>
            <Foil onDone={reveal} label={autoReveal ? 'Revealing…' : 'Scratch here'} />
          </div>
        )}
      </div>

      {!revealed ? (autoReveal ? null :
        <button onClick={reveal} className="mt-2 w-full text-center text-xs font-semibold text-blue-600 hover:underline">Scratch for me</button>
      ) : draw.won ? (
        <div className="mt-3">{winActions}</div>
      ) : null}
    </div>
  )
}
