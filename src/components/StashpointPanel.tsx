import { useState } from 'react'
import { useNav } from '../App'
import { REVIEWS, currencyFor } from '../lib/data'
import { BAG_SIZES, bagCount, bagPrice, emptyBags, money, quote } from '../lib/pricing'
import type { SearchParams, Stashpoint } from '../lib/types'
import { ArrowLeft, Crown, InfoIcon, ShieldIcon, Star, Tag, WalkIcon, btn } from './ui'

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export default function StashpointPanel({ p, search, onBack }: { p: Stashpoint; search: SearchParams; onBack: () => void }) {
  const { go } = useNav()
  const cur = currencyFor(search.city)
  const [bags, setBags] = useState(() => ({ ...emptyBags(), m: search.bags }))
  const [open, setOpen] = useState(true)
  const q = quote(search, p, bags)
  const n = bagCount(bags)

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="px-4 pb-5 pt-5">
          <button onClick={onBack} className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"><ArrowLeft className="h-4 w-4" /> Back to results</button>
          {p.picks && <p className="mt-5 flex items-center gap-1.5 text-xs uppercase tracking-wide text-gray-700"><Crown /> Stasher Picks</p>}
          <div className="mt-3 flex items-center gap-3">
            <span className="grid h-14 w-14 place-items-center rounded-lg border border-gray-200 bg-gray-50 text-2xl">{p.icon}</span>
            <div>
              <p className="text-[11px] uppercase tracking-wide text-gray-500">Storage in</p>
              <h1 className="text-xl font-bold text-gray-900">{p.name}</h1>
              <p className="text-gray-600">{p.area}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1 font-semibold"><Star /> {p.rating.toFixed(2)} <span className="font-normal text-gray-500">({p.reviews})</span></span>
            <span className="flex items-center gap-1 font-semibold"><WalkIcon className="h-4 w-4" /> {p.walkMins} min</span>
          </div>
          <p className="mt-3 text-sm text-green-600">OPEN</p>
          <div className="mt-2 flex flex-wrap gap-1.5">{p.tags.map((t) => <Tag key={t}>{t}</Tag>)}</div>
          <p className="mt-4 flex items-center gap-1.5 text-sm text-orange-700"><InfoIcon className="h-4 w-4" /> Final address will be shared after payment</p>
        </div>

        <div className="border-y-8 border-gray-100 px-4 py-5">
          <div className="rounded-lg border border-blue-600 bg-blue-25 px-4 py-3 text-sm">
            <p className="flex items-center gap-2 font-semibold text-blue-950"><ShieldIcon className="h-5 w-5 text-blue-950" /> Each booking is protected up to £10,000!</p>
            <p className="mt-1 pl-7 text-gray-700">Only when <b>booking online</b> with Stasher.</p>
          </div>
        </div>

        <div className="px-4 py-5">
          <h2 className="text-lg font-semibold text-gray-900">How Stasher works</h2>
          <ol className="mt-4 space-y-4">
            {[
              ['Book in seconds', 'You’ll get your confirmation and the exact address straight away.'],
              ['Drop off your bags', 'Show your booking ID at the counter, hand over your bags, and off you go.'],
              ['Pick up and carry on', 'Return to collect your bags when you’re ready.'],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-4">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-gray-900 text-xs font-bold">{i + 1}</span>
                <div><p className="font-semibold text-gray-900">{t}</p><p className="text-gray-600">{d}</p></div>
              </li>
            ))}
          </ol>
        </div>

        <div className="border-t-8 border-gray-100 px-4 py-5">
          <h2 className="text-lg font-semibold text-gray-900">Opening hours</h2>
          <dl className="mt-3 grid grid-cols-2 gap-y-1.5 text-sm">
            {DAYS.map((d) => (
              <div key={d} className="contents"><dt className="text-gray-600">{d}</dt><dd className="text-right text-gray-900">{p.hours === '24 hours' ? '(24 hours open)' : d === 'Sunday' ? '10:00 – 18:00' : '08:00 – 23:00'}</dd></div>
            ))}
          </dl>
        </div>

        <div className="border-t-8 border-gray-100 px-4 pb-40 pt-5">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">Reviews <span className="flex items-center gap-1 text-sm"><Star /> {p.rating.toFixed(2)} <span className="font-normal text-gray-500">({p.reviews})</span></span></h2>
          <ul className="mt-3 space-y-4">
            {REVIEWS.map((r) => (
              <li key={r.name} className="text-sm">
                <p className="font-semibold text-gray-900">{r.name} <span className="ml-1 text-gold-500">{'★'.repeat(r.stars)}</span></p>
                <p className="text-xs text-gray-500">{r.when}</p>
                <p className="mt-1 text-gray-700">{r.text}</p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-gray-400">Reviews are synthetic demo data.</p>
        </div>
      </div>

      {/* Sticky bag selector + Book */}
      <div className="border-t border-gray-200 bg-white px-4 pb-4 pt-3 shadow-[0_-0.25rem_.5rem_0_#00000014]">
        {open ? (
          <ul className="mb-3 divide-y divide-gray-100">
            {BAG_SIZES.map((s) => (
              <li key={s.key} className="flex items-center justify-between py-2">
                <div>
                  <p className="text-sm font-semibold text-gray-900">{s.label} <span className="font-normal text-gray-500">{money(bagPrice(p, s.key), cur)}/day</span></p>
                  <p className="text-xs text-gray-500">{s.hint}</p>
                </div>
                <div className="flex items-center gap-3">
                  <button aria-label={`Remove ${s.label}`} className="grid h-8 w-8 place-items-center rounded-full border border-gray-300 text-lg disabled:opacity-30" disabled={bags[s.key] === 0} onClick={() => setBags({ ...bags, [s.key]: bags[s.key] - 1 })}>−</button>
                  <span className="w-4 text-center font-semibold">{bags[s.key]}</span>
                  <button aria-label={`Add ${s.label}`} className="grid h-8 w-8 place-items-center rounded-full border border-blue-600 text-lg text-blue-600" onClick={() => setBags({ ...bags, [s.key]: Math.min(9, bags[s.key] + 1) })}>+</button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <button onClick={() => setOpen(true)} className="mb-3 w-full rounded-full border border-gray-300 py-2.5 text-sm font-semibold text-gray-900">Select no. of bags</button>
        )}
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm text-gray-600">Total</p>
            <p className="text-xl font-bold text-gray-900">{money(q.total, cur)}</p>
            <p className="text-[11px] text-gray-500">Includes {money(q.fees, cur)} booking and guarantee fees</p>
          </div>
          <button disabled={n === 0} onClick={() => go({ name: 'checkout', search, stashpoint: p, bags })} className={`${btn.cta} min-w-[140px]`}>Book</button>
        </div>
      </div>
    </div>
  )
}
