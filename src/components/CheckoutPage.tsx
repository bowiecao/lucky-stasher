import { useState } from 'react'
import { useNav } from '../App'
import { currencyFor } from '../lib/data'
import { REWARDS } from '../lib/luckyPicker'
import { bagsSummary, fmtWindow, money, quote } from '../lib/pricing'
import { DEMO_CUSTOMER, actions, useStore } from '../lib/store'
import type { BagCounts, Customer, SearchParams, Stashpoint } from '../lib/types'
import { ArrowLeft, CardIcon, Clover, Crown, InfoIcon, ShieldIcon, Star, btn } from './ui'

const input = 'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100'

export default function CheckoutPage({ search, stashpoint: p, bags }: { search: SearchParams; stashpoint: Stashpoint; bags: BagCounts }) {
  const { go } = useNav()
  const [step, setStep] = useState<2 | 3>(2)
  const [customer, setCustomer] = useState<Customer>(DEMO_CUSTOMER)
  const [method, setMethod] = useState<'Card' | 'Quick Pay'>('Card')
  const [paying, setPaying] = useState(false)
  const reward = useStore((s) => actions.activeDiscount(s))
  const special = useStore((s) => s.settings.specialOccasion)
  const cur = currencyFor(search.city)
  const pctOff = reward ? REWARDS[reward.type].pctOff ?? 0 : 0
  const q = quote(search, p, bags, pctOff)

  function pay() {
    setPaying(true)
    setTimeout(() => {
      const booking = actions.createBooking({
        stashpoint: p, search, bags, days: q.days, storage: q.storage, fees: q.fees, discount: q.discount, total: q.total,
        currency: cur, customer, payment: method, redeemedRewardId: reward?.id,
      })
      go({ name: 'confirmation', bookingId: booking.id })
    }, 1100)
  }

  return (
    <div className="mx-auto max-w-[1120px] px-4 py-6 sm:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button onClick={() => (step === 3 ? setStep(2) : go({ name: 'search', search, selectedId: p.id }))} className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"><ArrowLeft className="h-4 w-4" /> Back</button>
        <ol className="flex items-center gap-2 text-sm">
          {['Select', 'Confirm', 'Pay'].map((l, i) => {
            const n = i + 1
            const done = n < step
            const active = n === step
            return (
              <li key={l} className="flex items-center gap-2">
                <span className={`grid h-6 w-6 place-items-center rounded-full text-xs font-bold ${done ? 'bg-blue-600 text-white' : active ? 'bg-blue-950 text-white' : 'bg-gray-200 text-gray-500'}`}>{done ? '✓' : n}</span>
                <span className={active ? 'font-semibold text-blue-950' : 'text-gray-500'}>{l}</span>
                {n < 3 && <span className="h-px w-6 bg-gray-300 sm:w-10" />}
              </li>
            )
          })}
        </ol>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          {/* Stashpoint + booking summary */}
          <section className="rounded-card border border-gray-200 bg-white p-5 shadow-card">
            {p.picks && <p className="mb-2 flex items-center gap-1.5 text-xs uppercase tracking-wide text-gray-700"><Crown /> Stasher Picks</p>}
            <div className="flex items-center gap-3">
              <span className="grid h-14 w-14 place-items-center rounded-lg border border-gray-200 bg-gray-50 text-2xl">{p.icon}</span>
              <div className="flex-1">
                <p className="text-[11px] uppercase tracking-wide text-gray-500">Storage in</p>
                <p className="text-lg font-bold text-gray-900">{p.type} · {p.area}</p>
                <p className="flex items-center gap-1 text-sm"><Star /> <b>{p.rating.toFixed(2)}</b> <span className="text-gray-500">({p.reviews})</span> <span className="ml-2 text-green-600">OPEN</span></p>
              </div>
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-sm text-orange-700"><InfoIcon className="h-4 w-4" /> Final address will be shared after payment</p>
            <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
              <h2 className="font-semibold text-gray-900">Your booking</h2>
              <button onClick={() => go({ name: 'search', search, selectedId: p.id })} className={btn.link}>Edit booking</button>
            </div>
            <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
              <div><dt className="text-gray-500">Drop-off</dt><dd className="font-semibold text-gray-900">{fmtWindow(search.dropOff)}</dd></div>
              <div><dt className="text-gray-500">Pick-up</dt><dd className="font-semibold text-gray-900">{fmtWindow(search.pickUp)}</dd></div>
              <div><dt className="text-gray-500">No. of bags</dt><dd className="font-semibold text-gray-900">{bagsSummary(bags)}</dd></div>
            </dl>
          </section>

          {/* Personal details */}
          <section className="rounded-card border border-gray-200 bg-white p-5 shadow-card">
            <h2 className="font-semibold text-gray-900">Personal details</h2>
            {step === 2 ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {([['firstName', 'First Name'], ['lastName', 'Last Name'], ['phone', 'Phone Number'], ['email', 'Email']] as const).map(([k, l]) => (
                  <label key={k} className="text-sm">
                    <span className="mb-1 block text-gray-600">{l}</span>
                    <input className={input} value={customer[k]} onChange={(e) => setCustomer({ ...customer, [k]: e.target.value })} />
                  </label>
                ))}
                <p className="text-xs text-gray-400 sm:col-span-2">Prefilled with a synthetic demo customer.</p>
              </div>
            ) : (
              <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                <div><dt className="text-gray-500">Name</dt><dd className="text-gray-900">{customer.firstName} {customer.lastName}</dd></div>
                <div><dt className="text-gray-500">Email</dt><dd className="text-gray-900">{customer.email}</dd></div>
              </dl>
            )}
          </section>

          {step === 3 && (
            <section className="rounded-card border border-gray-200 bg-white p-5 shadow-card animate-fade-up">
              <h2 className="font-semibold text-gray-900">Payment</h2>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {(['Quick Pay', 'Card'] as const).map((m) => (
                  <label key={m} className={`flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold ${method === m ? 'border-blue-600 bg-blue-25 text-blue-950' : 'border-gray-300 text-gray-700'}`}>
                    <input type="checkbox" className="accent-blue-600" checked={method === m} onChange={() => setMethod(m)} aria-label={m} />
                    {m === 'Card' ? <CardIcon className="h-4 w-4" /> : <span></span>} {m}
                  </label>
                ))}
              </div>
              {method === 'Card' ? (
                <div className="mt-4 grid grid-cols-[1fr_90px_70px] gap-2">
                  <input className={input} defaultValue="4242 4242 4242 4242" aria-label="Card number" />
                  <input className={input} defaultValue="12 / 34" aria-label="Expiry" />
                  <input className={input} defaultValue="123" aria-label="CVC" />
                </div>
              ) : (
                <p className="mt-4 rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-600">Pay securely with •••• 0000</p>
              )}
              <p className="mt-3 text-xs text-gray-500">Mock payment — no card is charged in this demo.</p>
            </section>
          )}
        </div>

        {/* Price summary */}
        <aside className="h-fit space-y-4 lg:sticky lg:top-24">
          <div className="rounded-card border border-gray-200 bg-white p-5 shadow-card">
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between"><dt className="text-gray-600">Storage spot · {q.days} day{q.days > 1 ? 's' : ''}</dt><dd className="font-semibold text-gray-900">{money(q.storage, cur)}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-600">Booking & guarantee fees</dt><dd className="font-semibold text-gray-900">{money(q.fees, cur)}</dd></div>
              {reward && (
                <div className="-mx-2 flex justify-between rounded-lg bg-gold-50 px-2 py-1.5 ring-1 ring-gold-400/50 animate-fade-up">
                  <dt className="flex items-center gap-1.5 font-semibold text-blue-950"><Clover className="h-4 w-4 text-green-600" /> Lucky Stash · {pctOff}% off</dt>
                  <dd className="font-semibold text-blue-950">−{money(q.discount, cur)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-gray-200 pt-3 text-base"><dt className="font-bold text-gray-900">Total</dt><dd className="font-bold text-gray-900">{money(q.total, cur)}</dd></div>
            </dl>
            {reward && <p className="mt-2 text-xs text-gray-600">Reward from a previous Lucky Stash, applied automatically.</p>}

            {step === 2 ? (
              <button onClick={() => setStep(3)} className={`${btn.cta} mt-5 w-full`}>Go to payment</button>
            ) : (
              <button onClick={pay} disabled={paying} className={`${btn.cta} mt-5 w-full`}>
                {paying ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Processing…</> : `Pay ${money(q.total, cur)}`}
              </button>
            )}
            <p className="mt-3 text-[11px] leading-snug text-gray-500">By continuing to payment, you accept the host’s and Stasher’s Terms & Conditions.</p>

            {/* Lucky Stash: understated hint */}
            <p className="mt-4 flex items-start gap-2 border-t border-dashed border-gray-200 pt-3 text-xs text-gray-600">
              <Clover className="mt-px h-4 w-4 shrink-0 text-gold-500" />
              <span>{special ? <><b className="text-gray-800">It’s Lucky Week</b> — more bookings than usual unlock a surprise after payment.</> : <><b className="text-gray-800">You might be lucky today.</b> Some bookings unlock a little surprise after payment.</>}</span>
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-card border border-blue-600 bg-blue-25 px-4 py-3 text-sm">
            <ShieldIcon className="h-6 w-6 shrink-0 text-blue-950" />
            <span><b className="text-blue-950">Protected up to £10,000.</b> <span className="text-gray-700">Only when booking online with Stasher.</span></span>
          </div>
        </aside>
      </div>
    </div>
  )
}
