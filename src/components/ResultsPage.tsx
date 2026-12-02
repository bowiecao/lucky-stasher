import { useMemo, useState } from 'react'
import { currencyFor, stashpointsFor } from '../lib/data'
import { billableDays, fmtDateTime, money } from '../lib/pricing'
import type { SearchParams, Stashpoint } from '../lib/types'
import { BackLink, Card, Stars, Stepper } from './ui'

type Sort = 'recommended' | 'distance' | 'price' | 'rating'

const PIN_SLOTS: [number, number][] = [[30, 22], [68, 30], [22, 55], [55, 58], [80, 72], [40, 82]]

/** A stylised, fake map — no real map provider in the demo. */
function MiniMap({ points, active }: { points: Stashpoint[]; active?: string }) {
  return (
    <div className="relative h-40 overflow-hidden rounded-2xl bg-[#e6efe9] ring-1 ring-black/5 sm:h-full sm:min-h-[420px]">
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100">
        <path d="M-5 60 C 20 50, 40 75, 105 55" stroke="#bfdbfe" strokeWidth="7" fill="none" />
        {[15, 35, 55, 75, 90].map((x) => <line key={x} x1={x} y1="0" x2={x - 10} y2="100" stroke="#fff" strokeWidth="1.2" />)}
        {[20, 40, 80].map((y) => <line key={y} x1="0" y1={y} x2="100" y2={y + 6} stroke="#fff" strokeWidth="1.2" />)}
        <rect x="60" y="12" width="18" height="14" rx="2" fill="#cfe8d6" />
        <rect x="8" y="70" width="14" height="16" rx="2" fill="#cfe8d6" />
      </svg>
      {points.map((p, i) => {
        const [x, y] = PIN_SLOTS[i % PIN_SLOTS.length]
        const on = p.id === active
        return (
          <span
            key={p.id}
            style={{ left: `${x}%`, top: `${y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full px-2 py-0.5 text-[11px] font-bold shadow transition ${on ? 'z-10 scale-110 bg-ink text-white' : 'bg-white text-ink'}`}
          >
            {money(p.pricePerBagDay, currencyFor(p.city))}
          </span>
        )
      })}
      <span className="absolute bottom-2 right-2 rounded bg-white/80 px-1.5 text-[10px] text-slate-500">Illustrative map</span>
    </div>
  )
}

export default function ResultsPage({ search, onBack, onPick }: { search: SearchParams; onBack: () => void; onPick: (p: Stashpoint) => void }) {
  const [sort, setSort] = useState<Sort>('recommended')
  const [hover, setHover] = useState<string>()
  const cur = currencyFor(search.city)
  const days = billableDays(search)
  const list = useMemo(() => {
    const l = [...stashpointsFor(search.city)]
    if (sort === 'distance') l.sort((a, b) => a.distanceKm - b.distanceKm)
    if (sort === 'price') l.sort((a, b) => a.pricePerBagDay - b.pricePerBagDay)
    if (sort === 'rating') l.sort((a, b) => b.rating - a.rating)
    return l
  }, [search.city, sort])

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <BackLink onClick={onBack}>Edit search</BackLink>
        <Stepper step={2} />
      </div>

      <Card className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-1 px-4 py-3 text-sm">
        <span className="font-extrabold text-base">{search.city}</span>
        <span className="text-slate-500">{fmtDateTime(search.dropOff)} → {fmtDateTime(search.pickUp)}</span>
        <span className="text-slate-500">{search.bags} bag{search.bags > 1 ? 's' : ''}</span>
      </Card>

      <div className="grid gap-5 sm:grid-cols-[1fr_320px]">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm text-slate-500"><b className="text-ink">{list.length} stashpoints</b> available</p>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm font-semibold">
              <option value="recommended">Recommended</option>
              <option value="distance">Nearest</option>
              <option value="price">Cheapest</option>
              <option value="rating">Top rated</option>
            </select>
          </div>
          <ul className="space-y-3">
            {list.map((p, i) => (
              <li key={p.id} className="animate-fade-up" style={{ animationDelay: `${i * 40}ms` }}>
                <button
                  onClick={() => onPick(p)}
                  onMouseEnter={() => setHover(p.id)}
                  onMouseLeave={() => setHover(undefined)}
                  className="group flex w-full gap-4 rounded-2xl bg-white p-3 text-left ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-lg hover:ring-brand-300"
                >
                  <div className={`grid h-20 w-20 shrink-0 place-items-center rounded-xl text-3xl ${p.hue}`}>{p.emoji}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {p.tags.map((t) => (
                        <span key={t} className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${t === 'Top Pick' ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'}`}>{t}</span>
                      ))}
                    </div>
                    <p className="mt-1 truncate font-bold group-hover:text-brand-700">{p.name}</p>
                    <p className="text-xs text-slate-500">{p.type} · {p.area} · {p.distanceKm} km · {p.open}</p>
                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                      <Stars rating={p.rating} /> ({p.reviews.toLocaleString()} reviews)
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end justify-between">
                    <div className="text-right">
                      <p className="text-lg font-extrabold">{money(p.pricePerBagDay, cur)}</p>
                      <p className="text-[11px] text-slate-500">per bag / day</p>
                    </div>
                    <p className="text-[11px] font-semibold text-brand-700">{money(p.pricePerBagDay * search.bags * days, cur)} total</p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="order-first sm:order-none sm:sticky sm:top-36 sm:self-start">
          <MiniMap points={list} active={hover} />
        </div>
      </div>
    </div>
  )
}
