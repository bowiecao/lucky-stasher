import { useEffect } from 'react'
import { useNav } from '../App'
import { PRIZES } from '../lib/luckyPicker'
import { HOUR, bagsSummary, fmtWindow, money } from '../lib/pricing'
import { actions, useStore } from '../lib/store'
import ScratchCard from './ScratchCard'
import { CheckIcon, Clover, MailIcon, btn } from './ui'

const localValue = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}:00`

export default function ConfirmationPage({ bookingId }: { bookingId: string }) {
  const { go, openAdmin } = useNav()
  const booking = useStore((s) => s.bookings.find((b) => b.id === bookingId))
  const draw = useStore((s) => (booking?.drawId ? s.draws[booking.drawId] : undefined))
  const prizes = useStore((s) => s.prizes)
  const shared = useStore((s) => (draw ? !!s.shared[draw.id] : false))
  const moment = booking?.timing.moment

  // AFTER-payment ticket: issue it on arrival (with a short "printing" beat).
  useEffect(() => {
    if (moment !== 'after' || booking?.drawId) return
    const t = setTimeout(() => actions.drawAfter(bookingId), 900)
    return () => clearTimeout(t)
  }, [bookingId, moment, booking?.drawId])

  if (!booking) return null
  const used = booking.usedPrizeId ? prizes.find((w) => w.id === booking.usedPrizeId) : undefined
  const saved = draw && prizes.find((w) => w.drawId === draw.id)
  const pickUp = new Date(new Date(booking.search.pickUp).getTime() + (booking.extraHour ? HOUR : 0))

  return (
    <div className="mx-auto max-w-[720px] px-4 py-8">
      <div className="text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-green-50 text-green-600"><CheckIcon className="h-8 w-8" /></span>
        <h1 className="mt-3 font-display text-4xl text-blue-950">You're all set</h1>
        <p className="text-gray-600">Your booking is confirmed</p>
      </div>

      <section className="mt-6 rounded-card border border-gray-200 bg-white p-5 shadow-card">
        <dl className="grid gap-3 text-sm sm:grid-cols-3">
          <div><dt className="text-gray-500">Customer</dt><dd className="font-semibold text-gray-900">{booking.customer.firstName} {booking.customer.lastName}</dd></div>
          <div><dt className="text-gray-500">Email</dt><dd className="truncate font-semibold text-gray-900">{booking.customer.email}</dd></div>
          <div><dt className="text-gray-500">Booking ID</dt><dd className="font-mono font-semibold text-gray-900">{booking.id}</dd></div>
        </dl>
        <hr className="my-4 border-gray-100" />
        <dl className="grid gap-3 text-sm sm:grid-cols-3">
          <div><dt className="text-gray-500">Storage in</dt><dd className="font-semibold text-gray-900">{booking.stashpoint.type} · {booking.stashpoint.area}</dd></div>
          <div><dt className="text-gray-500">Drop-off</dt><dd className="font-semibold text-gray-900">{fmtWindow(booking.search.dropOff)}</dd></div>
          <div>
            <dt className="text-gray-500">Pick-up</dt>
            <dd className="font-semibold text-gray-900">{fmtWindow(localValue(pickUp))}{booking.extraHour && <span className="ml-1.5 whitespace-nowrap rounded-full bg-gold-100 px-2 py-0.5 text-[11px] font-bold text-gold-700">+1h free</span>}</dd>
          </div>
          <div><dt className="text-gray-500">Bags</dt><dd className="font-semibold text-gray-900">{bagsSummary(booking.bags)}</dd></div>
          <div className="sm:col-span-2">
            <dt className="text-gray-500">Paid</dt>
            <dd className="font-semibold text-gray-900">
              {money(booking.total, booking.currency)}
              {booking.discount > 0 && <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-gold-50 px-2 py-0.5 text-xs font-semibold text-gold-700 ring-1 ring-gold-400/50"><Clover className="h-3 w-3 text-green-600" /> saved {money(booking.discount, booking.currency)} with Lucky Stash{used && ' (earlier prize)'}</span>}
            </dd>
          </div>
        </dl>
      </section>

      {/* Lucky Stash */}
      {moment === 'after' && (
        <section className="mt-5">
          {!draw ? (
            <div className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-gold-400 bg-gold-50 px-5 py-5">
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-gold-100 border-t-gold-600" />
              <p className="text-sm text-gray-700"><b>You’ve got a Lucky Stash scratch card!</b> Printing your ticket…</p>
            </div>
          ) : (
            <ScratchCard
              draw={draw}
              autoReveal
              headline="Your Lucky Stash draw — for your next stash"
              winActions={
                <div className="flex gap-2">
                  {saved?.status === 'won'
                    ? <button onClick={() => actions.savePrize(saved.id)} className={`${btn.cta} flex-1 py-3`}>Claim prize</button>
                    : <span className="flex-1 rounded-full bg-green-50 py-3 text-center text-sm font-semibold text-green-700">✓ Saved to My prizes</span>}
                  <button onClick={() => actions.share(draw.id)} className={btn.outline}>{shared ? '✓ Shared' : 'Share your luck'}</button>
                </div>
              }
            />
          )}
        </section>
      )}
      {moment === 'before' && draw && (
        <p className="mt-5 flex items-center gap-2 rounded-card border border-gray-200 bg-white px-5 py-3 text-sm text-gray-700 shadow-card">
          <Clover className={`h-5 w-5 shrink-0 ${draw.won ? 'text-green-600' : 'text-gray-300'}`} />
          {draw.won && draw.prize ? <span>Lucky Stash at checkout: you won <b>{PRIZES[draw.prize].title.toLowerCase()}</b> — already applied.</span> : <span>Lucky Stash at checkout: not this time — maybe your next stash.</span>}
        </p>
      )}
      {draw && (
        <div className="mt-1.5 text-right">
          <button onClick={() => openAdmin('why')} className="text-xs text-blue-600 hover:underline">How was this picked?</button>
        </div>
      )}

      <section className="mt-5 rounded-card border border-gray-200 bg-white p-5 shadow-card">
        <h2 className="font-semibold text-gray-900">Next step: Get the Stasher App</h2>
        <p className="mt-1 text-sm text-gray-600">Manage your booking — check the details, get final address or contact your host anytime, all from the app.</p>
        <ul className="mt-3 space-y-1.5 text-sm text-gray-700">
          {['Final address to your storage spot', 'Entry codes & instructions in one place', 'Real-time updates & support'].map((t) => (
            <li key={t} className="flex items-center gap-2"><CheckIcon className="h-4 w-4 text-green-600" /> {t}</li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap gap-2">
          <button onClick={() => go({ name: 'bookings' })} className={btn.navy}>View in My bookings</button>
          <button onClick={() => go({ name: 'receipt', bookingId: booking.id })} className={btn.outline}><MailIcon className="h-4 w-4" /> Check your email</button>
          <button onClick={() => go({ name: 'home' })} className={btn.outline}>Book another stash</button>
        </div>
      </section>
    </div>
  )
}
