import { useState } from 'react'
import { CITIES } from '../lib/data'
import type { SearchParams } from '../lib/types'
import { actions, useStore } from '../lib/store'
import { REWARDS } from '../lib/luckyPicker'
import { Clover } from './ui'

const field = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100'

export default function SearchPage({ initial, onSearch }: { initial: SearchParams; onSearch: (s: SearchParams) => void }) {
  const [s, setS] = useState<SearchParams>(initial)
  const discount = useStore((st) => actions.activeDiscount(st))
  const valid = s.city.trim() && new Date(s.pickUp) > new Date(s.dropOff) && s.bags > 0

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-700 to-brand-600 text-white">
        <Clover className="pointer-events-none absolute -right-16 -top-10 h-72 w-72 text-white/5 animate-spin-slow" />
        <Clover className="pointer-events-none absolute -left-10 bottom-0 h-40 w-40 text-white/5" />
        <div className="relative mx-auto max-w-5xl px-4 pb-28 pt-10 sm:pt-16">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold ring-1 ring-white/20">
            <Clover className="h-3.5 w-3.5 text-brand-200" /> New: every booking could be a <b>Lucky Stash</b>
          </p>
          <h1 className="max-w-xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Drop your bags.<br />Explore hands-free.
          </h1>
          <p className="mt-3 max-w-md text-brand-100">
            Secure luggage storage in local cafés, shops and hotels — from a few pounds a day.
          </p>
        </div>
      </section>

      <div className="relative mx-auto -mt-20 max-w-5xl px-4">
        <form
          className="rounded-3xl bg-white p-4 shadow-xl ring-1 ring-black/5 sm:p-6"
          onSubmit={(e) => {
            e.preventDefault()
            if (valid) onSearch(s)
          }}
        >
          {discount && (
            <div className="mb-4 flex items-center gap-3 rounded-2xl bg-brand-50 px-4 py-3 text-sm text-brand-900 ring-1 ring-brand-200 animate-fade-up">
              <span className="text-xl">{REWARDS[discount.type].emoji}</span>
              <span>
                <b>Welcome back!</b> Your Lucky Stash reward <b>{REWARDS[discount.type].title}</b> will be applied at checkout.
              </span>
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-12">
            <label className="sm:col-span-4">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">Where?</span>
              <input className={field} value={s.city} onChange={(e) => setS({ ...s, city: e.target.value })} placeholder="City or station" />
            </label>
            <label className="sm:col-span-3">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">Drop-off</span>
              <input type="datetime-local" className={field} value={s.dropOff} onChange={(e) => setS({ ...s, dropOff: e.target.value })} />
            </label>
            <label className="sm:col-span-3">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">Pick-up</span>
              <input type="datetime-local" className={field} value={s.pickUp} onChange={(e) => setS({ ...s, pickUp: e.target.value })} />
            </label>
            <div className="sm:col-span-2">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">Bags</span>
              <div className="flex items-center justify-between rounded-xl border border-slate-200 px-2 py-1.5">
                <button type="button" className="h-7 w-7 rounded-lg bg-slate-100 font-bold disabled:opacity-40" disabled={s.bags <= 1} onClick={() => setS({ ...s, bags: s.bags - 1 })}>−</button>
                <span className="font-bold">{s.bags}</span>
                <button type="button" className="h-7 w-7 rounded-lg bg-slate-100 font-bold" onClick={() => setS({ ...s, bags: Math.min(10, s.bags + 1) })}>+</button>
              </div>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Popular:</span>
            {CITIES.map((c) => (
              <button
                type="button"
                key={c.name}
                onClick={() => setS({ ...s, city: c.name })}
                className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 transition ${s.city === c.name ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-slate-700 ring-slate-200 hover:ring-brand-400'}`}
              >
                {c.emoji} {c.name}
              </button>
            ))}
            <button
              type="submit"
              disabled={!valid}
              className="ml-auto w-full rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-brand-700 disabled:opacity-50 sm:w-auto"
            >
              Find storage
            </button>
          </div>
          {!valid && <p className="mt-2 text-xs text-rose-600">Pick-up must be after drop-off.</p>}
        </form>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {[
            ['🔒', 'Secure & insured', 'Every bag sealed and covered up to £1,000.'],
            ['📍', 'Thousands of spots', 'Cafés, shops and hotels near stations & sights.'],
            ['🍀', 'Lucky Stash', 'Some bookings unlock a surprise — free hours, discounts, even jackpots.'],
          ].map(([e, t, d]) => (
            <div key={t} className="flex gap-3 rounded-2xl bg-white p-4 ring-1 ring-black/5">
              <span className="text-2xl">{e}</span>
              <div>
                <p className="font-bold">{t}</p>
                <p className="text-sm text-slate-500">{d}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-sm text-slate-500">
          <span className="text-amber-400">★★★★★</span> Rated 4.8 by 120,000+ travellers <span className="text-[10px] text-slate-400">(synthetic demo data)</span>
        </div>
      </div>
    </>
  )
}
