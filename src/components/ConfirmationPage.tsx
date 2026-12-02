import { useState } from 'react'
import { useNav } from '../App'
import { REWARDS, type PickResult } from '../lib/luckyPicker'
import { bagsSummary, fmtWindow, money } from '../lib/pricing'
import { useStore } from '../lib/store'
import LuckyStash from './LuckyStash'
import { CheckIcon, Clover, MailIcon, btn } from './ui'

export default function ConfirmationPage({ bookingId }: { bookingId: string }) {
  const { go, openAdmin } = useNav()
  const booking = useStore((s) => s.bookings.find((b) => b.id === bookingId))
  const wallet = useStore((s) => s.wallet)
  const [pick, setPick] = useState<PickResult>()
  if (!booking) return null
  const reward = pick && wallet.find((w) => w.pickId === pick.id)
  const redeemed = booking.redeemedRewardId ? wallet.find((w) => w.id === booking.redeemedRewardId) : undefined
  const extraHour = reward?.type === 'extra_hour' && reward.status !== 'revealed'
  const pickUp = new Date(new Date(booking.search.pickUp).getTime() + (extraHour ? 3_600_000 : 0))
  const pickUpLocal = `${pickUp.getFullYear()}-${String(pickUp.getMonth() + 1).padStart(2, '0')}-${String(pickUp.getDate()).padStart(2, '0')}T${String(pickUp.getHours()).padStart(2, '0')}:00`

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
            <dd className="font-semibold text-gray-900">{fmtWindow(pickUpLocal)}{extraHour && <span className="ml-1.5 rounded-full bg-gold-100 px-2 py-0.5 text-[11px] font-bold text-gold-700">+1h free</span>}</dd>
          </div>
          <div><dt className="text-gray-500">Bags</dt><dd className="font-semibold text-gray-900">{bagsSummary(booking.bags)}</dd></div>
          <div className="sm:col-span-2">
            <dt className="text-gray-500">Paid</dt>
            <dd className="font-semibold text-gray-900">
              {money(booking.total, booking.currency)}
              {booking.discount > 0 && <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-gold-50 px-2 py-0.5 text-xs font-semibold text-gold-700 ring-1 ring-gold-400/50"><Clover className="h-3 w-3 text-green-600" /> saved {money(booking.discount, booking.currency)}{redeemed && ` with ${REWARDS[redeemed.type].title.toLowerCase()}`}</span>}
            </dd>
          </div>
        </dl>
      </section>

      {/* Lucky Stash — native step after payment */}
      <section className="mt-5 overflow-hidden rounded-card border border-gray-200 bg-white shadow-card">
        <LuckyStash bookingId={booking.id} onPick={setPick} />
        {pick && (
          <div className="flex items-center justify-between border-t border-gray-100 px-5 py-2.5 text-xs text-gray-500">
            <span>Lucky Stash · picked by Stasher</span>
            <button onClick={() => openAdmin('why')} className="text-blue-600 hover:underline">How was this picked?</button>
          </div>
        )}
      </section>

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
          <button onClick={() => go({ name: 'receipt', bookingId: booking.id })} className={btn.outline}><MailIcon className="h-4 w-4" /> Or check your email for all details</button>
          <button onClick={() => go({ name: 'home' })} className={btn.outline}>Book another stash</button>
        </div>
      </section>
    </div>
  )
}
