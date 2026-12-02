import { useState } from 'react'
import { currencyFor } from '../lib/data'
import { durationHours, fmtDateTime, money, quote } from '../lib/pricing'
import { actions, useStore } from '../lib/store'
import { REWARDS } from '../lib/luckyPicker'
import type { Booking, SearchParams, Stashpoint } from '../lib/types'
import { BackLink, Card, Clover, Stars, Stepper } from './ui'

export default function BookingPage({
  search: initial, stashpoint: p, onBack, onBooked,
}: { search: SearchParams; stashpoint: Stashpoint; onBack: () => void; onBooked: (b: Booking) => void }) {
  const [search, setSearch] = useState(initial)
  const [paying, setPaying] = useState(false)
  const reward = useStore((s) => actions.activeDiscount(s))
  const cur = currencyFor(search.city)
  const pctOff = reward ? REWARDS[reward.type].pctOff ?? 0 : 0
  const q = quote(search, p, pctOff)
  const hours = durationHours(search)
  const valid = new Date(search.pickUp) > new Date(search.dropOff)

  function pay() {
    setPaying(true)
    // Mock payment latency.
    setTimeout(() => {
      const booking = actions.createBooking({
        stashpoint: p, search, days: q.days, subtotal: q.subtotal, discount: q.discount, total: q.total,
        currency: cur, redeemedRewardId: reward?.id,
      })
      onBooked(booking)
    }, 900)
  }

  const input = 'w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100'

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <BackLink onClick={onBack}>Back to results</BackLink>
        <Stepper step={3} />
      </div>

      <div className="grid gap-5 md:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <Card className="flex gap-4 p-4">
            <div className={`grid h-24 w-24 shrink-0 place-items-center rounded-xl text-4xl ${p.hue}`}>{p.emoji}</div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-brand-700">{p.type}</p>
              <h2 className="text-xl font-extrabold">{p.name}</h2>
              <p className="text-sm text-slate-500">{p.area}, {p.city} · {p.distanceKm} km away</p>
              <p className="mt-1 text-sm text-slate-500"><Stars rating={p.rating} /> · {p.reviews.toLocaleString()} reviews · Open {p.open}</p>
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="mb-4 font-extrabold">Your stash</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <label>
                <span className="mb-1 block text-xs font-bold uppercase text-slate-500">Drop-off</span>
                <input type="datetime-local" className={input} value={search.dropOff} onChange={(e) => setSearch({ ...search, dropOff: e.target.value })} />
              </label>
              <label>
                <span className="mb-1 block text-xs font-bold uppercase text-slate-500">Pick-up</span>
                <input type="datetime-local" className={input} value={search.pickUp} onChange={(e) => setSearch({ ...search, pickUp: e.target.value })} />
              </label>
            </div>
            <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
              <div>
                <p className="font-bold">Bags</p>
                <p className="text-xs text-slate-500">Any size — suitcases, backpacks, shopping</p>
              </div>
              <div className="flex items-center gap-3">
                <button className="h-8 w-8 rounded-lg bg-white font-bold ring-1 ring-slate-200 disabled:opacity-40" disabled={search.bags <= 1} onClick={() => setSearch({ ...search, bags: search.bags - 1 })}>−</button>
                <span className="w-4 text-center font-extrabold">{search.bags}</span>
                <button className="h-8 w-8 rounded-lg bg-white font-bold ring-1 ring-slate-200" onClick={() => setSearch({ ...search, bags: Math.min(10, search.bags + 1) })}>+</button>
              </div>
            </div>
            <ul className="mt-4 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
              <li>✅ Free cancellation up to drop-off</li>
              <li>🔒 Security seals on every bag</li>
              <li>🛡️ Cover up to £1,000 per bag</li>
              <li>💬 Instructions sent after booking</li>
            </ul>
          </Card>

          <Card className="flex items-center gap-3 border-l-4 border-brand-500 p-4 text-sm">
            <Clover className="h-8 w-8 shrink-0 text-brand-600" />
            <p><b>Feeling lucky?</b> After you book, our Lucky Stash picker decides if this booking unlocks a surprise reward. No catch, no extra cost.</p>
          </Card>
        </div>

        <Card className="h-fit p-5 md:sticky md:top-36">
          <h3 className="font-extrabold">Price summary</h3>
          <p className="mt-1 text-xs text-slate-500">{fmtDateTime(search.dropOff)} → {fmtDateTime(search.pickUp)} · {hours}h</p>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-600">{search.bags} bag{search.bags > 1 ? 's' : ''} × {q.days} day{q.days > 1 ? 's' : ''} × {money(p.pricePerBagDay, cur)}</dt>
              <dd className="font-semibold">{money(q.subtotal, cur)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600">Booking fee</dt>
              <dd className="font-semibold text-brand-700">Free</dd>
            </div>
            {reward && (
              <div className="flex justify-between rounded-lg bg-brand-50 px-2 py-1.5 -mx-2 ring-1 ring-brand-200 animate-fade-up">
                <dt className="font-semibold text-brand-800">🍀 Lucky Stash: {pctOff}% off</dt>
                <dd className="font-bold text-brand-800">−{money(q.discount, cur)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-dashed border-slate-200 pt-3 text-base">
              <dt className="font-extrabold">Total</dt>
              <dd className="font-extrabold">{money(q.total, cur)}</dd>
            </div>
          </dl>
          {reward && <p className="mt-2 text-xs text-brand-700">Reward from a previous Lucky Stash, applied automatically.</p>}
          <button
            onClick={pay}
            disabled={paying || !valid}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3.5 font-bold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60"
          >
            {paying ? (<><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Processing…</>) : `Pay ${money(q.total, cur)}`}
          </button>
          <p className="mt-2 text-center text-[11px] text-slate-400">Demo only — no card is charged.</p>
        </Card>
      </div>
    </div>
  )
}
