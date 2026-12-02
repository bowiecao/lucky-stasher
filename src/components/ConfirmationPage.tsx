import { useState } from 'react'
import { fmtDateTime, money } from '../lib/pricing'
import { REWARDS, type PickResult } from '../lib/luckyPicker'
import { useStore } from '../lib/store'
import type { Booking } from '../lib/types'
import LuckyStash from './LuckyStash'
import WhyPanel from './WhyPanel'
import { Card, Stepper } from './ui'

export default function ConfirmationPage({ booking, onBookAgain }: { booking: Booking; onBookAgain: () => void }) {
  const [pick, setPick] = useState<PickResult>()
  const wallet = useStore((s) => s.wallet)
  const reward = pick && wallet.find((w) => w.pickId === pick.id)
  const redeemed = booking.redeemedRewardId ? wallet.find((w) => w.id === booking.redeemedRewardId) : undefined
  const extraHour = reward?.type === 'extra_hour' && reward.status !== 'revealed'
  const p = booking.stashpoint
  const pickUp = new Date(booking.search.pickUp)
  if (extraHour) pickUp.setHours(pickUp.getHours() + 1)

  const debugOpen = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('why')

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="mb-4 flex justify-end"><Stepper step={4} /></div>

      <Card className="overflow-hidden">
        <div className="flex items-center gap-4 bg-brand-50 px-5 py-5">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-brand-600 text-2xl text-white">✓</span>
          <div>
            <h1 className="text-2xl font-extrabold">You’re all set!</h1>
            <p className="text-sm text-slate-600">Booking <b className="font-mono">{booking.id}</b> is confirmed. Show this at drop-off.</p>
          </div>
        </div>
        <dl className="grid gap-x-6 gap-y-3 px-5 py-5 text-sm sm:grid-cols-2">
          <div><dt className="text-xs font-bold uppercase text-slate-400">Stashpoint</dt><dd className="font-semibold">{p.emoji} {p.name}</dd><dd className="text-slate-500">{p.area}, {p.city}</dd></div>
          <div><dt className="text-xs font-bold uppercase text-slate-400">Bags</dt><dd className="font-semibold">{booking.search.bags} bag{booking.search.bags > 1 ? 's' : ''}</dd></div>
          <div><dt className="text-xs font-bold uppercase text-slate-400">Drop-off</dt><dd className="font-semibold">{fmtDateTime(booking.search.dropOff)}</dd></div>
          <div>
            <dt className="text-xs font-bold uppercase text-slate-400">Pick-up</dt>
            <dd className="font-semibold">
              {fmtDateTime(pickUp.toISOString())}
              {extraHour && <span className="ml-2 rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-bold text-brand-800">+1h free 🍀</span>}
            </dd>
          </div>
          <div className="sm:col-span-2 flex items-end justify-between border-t border-dashed border-slate-200 pt-3">
            <div>
              <dt className="text-xs font-bold uppercase text-slate-400">Paid</dt>
              <dd className="text-lg font-extrabold">{money(booking.total, booking.currency)}</dd>
            </div>
            {booking.discount > 0 && (
              <span className="rounded-full bg-brand-600 px-3 py-1 text-xs font-bold text-white">
                🍀 You saved {money(booking.discount, booking.currency)}{redeemed && ` with ${REWARDS[redeemed.type].title.toLowerCase()}`}
              </span>
            )}
          </div>
        </dl>
      </Card>

      <Card className="mt-5 px-5">
        <LuckyStash bookingId={booking.id} onPick={setPick} />
      </Card>

      {pick && (
        <div className="mt-4 animate-fade-up">
          <WhyPanel pick={pick} defaultOpen={debugOpen} />
        </div>
      )}

      {pick && (
        <Card className="mt-5 flex flex-col items-center gap-3 p-5 text-center sm:flex-row sm:text-left">
          <span className="text-3xl">🧳</span>
          <div className="flex-1">
            <p className="font-bold">Travelling on?</p>
            <p className="text-sm text-slate-500">
              {reward && REWARDS[reward.type].applies === 'next_booking'
                ? reward.status === 'revealed' ? 'Claim your reward, then book your next stash — it applies automatically.' : 'Your reward applies automatically on your next stash.'
                : 'Book your next stash in seconds — returning customers get better Lucky Stash odds.'}
            </p>
          </div>
          <button onClick={onBookAgain} className="rounded-xl bg-ink px-5 py-3 text-sm font-bold text-white hover:bg-black">Book another stash</button>
        </Card>
      )}
    </div>
  )
}
