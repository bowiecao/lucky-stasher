import { useState } from 'react'
import { useNav } from '../App'
import { defaultSearch } from '../lib/search'
import { POPULAR } from '../lib/data'
import { PRIZES } from '../lib/luckyPicker'
import { actions, useStore } from '../lib/store'
import FakeMap from './FakeMap'
import SearchBar from './SearchBar'
import { Clover, ShieldIcon, Star, btn } from './ui'

export default function HomePage() {
  const { go } = useNav()
  const [s, setS] = useState(defaultSearch)
  const discount = useStore((st) => actions.activePrize(st))
  const valid = s.city.trim() && new Date(s.pickUp) > new Date(s.dropOff)

  return (
    <>
      <section className="mx-auto grid max-w-[1280px] gap-10 px-4 pb-14 pt-8 sm:px-12 sm:pt-16 lg:grid-cols-2">
        <div>
          <h1 className="font-display text-5xl leading-[1.05] text-blue-900 sm:text-6xl">
            Luggage storage<br /><span className="text-blue-600">near you</span>
          </h1>
          <p className="mt-4 max-w-md text-lg text-gray-700">10,700+ trusted luggage storage locations in lockers, shops and hotels from £1.49 per day.</p>

          {discount && (
            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-gold-400/60 bg-gold-50 px-4 py-3 text-sm text-blue-950 animate-fade-up">
              <Clover className="h-5 w-5 shrink-0 text-green-600" />
              <span><b>Welcome back!</b> The prize you won — <b>{PRIZES[discount.type].title.toLowerCase()}</b> — is applied automatically at checkout.</span>
            </div>
          )}

          <form className="mt-8 max-w-[584px]" onSubmit={(e) => { e.preventDefault(); if (valid) go({ name: 'search', search: s }) }}>
            <SearchBar value={s} onChange={setS} />
            <button type="submit" disabled={!valid} className={`${btn.cta} mt-3 w-full`}>Show available storage</button>
          </form>

          <div className="mt-10">
            <p className="mb-3 text-sm text-gray-900">Popular searches</p>
            <div className="flex flex-wrap gap-2">
              {POPULAR.map((c) => (
                <button key={c} onClick={() => go({ name: 'search', search: { ...s, city: c } })} className="rounded-full border border-gray-300 px-3.5 py-1.5 text-sm text-blue-950 hover:border-blue-950">
                  Luggage storage {c}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Hero visual: illustrative map card (no stock photo in the demo) */}
        <div className="relative hidden min-h-[520px] overflow-hidden rounded-2xl lg:block">
          <FakeMap city="London" points={[]} decorative />
          <div className="absolute bottom-6 left-6 right-6 rounded-2xl bg-white/95 p-5 shadow-map backdrop-blur">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-2xl">🛎️</span>
              <div className="flex-1">
                <p className="text-xs uppercase tracking-wide text-gray-500">Storage in</p>
                <p className="font-semibold text-gray-900">Hotel · Leicester Square</p>
              </div>
              <span className="flex items-center gap-1 text-sm font-semibold"><Star /> 4.94</span>
            </div>
            <p className="mt-3 text-sm text-gray-600">Drop off in 2 minutes, explore hands-free, pick up whenever you’re ready.</p>
          </div>
        </div>
      </section>

      <section className="bg-blue-25 py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-12">
          <h2 className="font-display text-4xl text-blue-950 sm:text-5xl">Why customers trust us to store their bags</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {[
              ['🧳', 'Millions of Bags Stored Safely', 'Trusted storage spots in 1,000+ cities worldwide.'],
              ['🛡️', '£10,000 Stasher Guarantee', 'Every booking made online is protected up to £10,000.'],
              ['⭐', '100% Satisfaction Guarantee', 'Not happy? Our support team will make it right.'],
            ].map(([e, t, d]) => (
              <div key={t} className="rounded-card bg-white p-6 shadow-card">
                <span className="text-3xl">{e}</span>
                <h3 className="mt-3 text-xl font-semibold text-blue-900">{t}</h3>
                <p className="mt-1 text-gray-600">{d}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 flex flex-wrap items-center gap-2 text-sm text-gray-700">
            <ShieldIcon className="h-5 w-5 text-blue-600" /> Rated <b>4.8</b> / 5 based on <b>4,200+ reviews</b>
            <span className="text-xs text-gray-400">(synthetic demo data)</span>
          </p>
        </div>
      </section>
    </>
  )
}
