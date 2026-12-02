import { useMemo, useState } from 'react'
import { useNav } from '../App'
import { currencyFor, stashpointsFor } from '../lib/data'
import { fmtRange, money } from '../lib/pricing'
import type { SearchParams, Stashpoint } from '../lib/types'
import FakeMap from './FakeMap'
import StashpointPanel from './StashpointPanel'
import { Crown, ListIcon, MapIcon, Star, Tag, TargetIcon, WalkIcon } from './ui'

function ResultCard({ p, cur, onClick, active }: { p: Stashpoint; cur: string; onClick: () => void; active: boolean }) {
  return (
    <li className="relative pt-3">
      {(p.closest || p.picks) && (
        <div className="absolute right-3 top-0 z-10 flex gap-1.5">
          {p.closest && <span className="rounded-full border border-blue-950 bg-white px-2 py-0.5 text-[11px] font-medium text-blue-950">CLOSEST</span>}
          {p.picks && <span className="flex items-center gap-1 rounded-full border border-gold-400 bg-gold-50 px-2 py-0.5 text-[11px] font-medium text-gold-700"><Crown className="h-3 w-3" /> STASHER PICKS</span>}
        </div>
      )}
      <button
        onClick={onClick}
        disabled={p.fullyBooked}
        className={`w-full rounded-card border bg-white p-3.5 text-left shadow-card transition ${active ? 'border-blue-600 ring-2 ring-blue-100' : 'border-gray-200 hover:border-gray-400'} disabled:cursor-not-allowed`}
      >
        <div className="flex gap-3">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg border border-gray-200 bg-gray-50 text-2xl">{p.icon}</span>
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wide text-gray-500">Storage in</p>
            <p className="truncate text-[17px] font-semibold text-gray-900">{p.type}</p>
            <p className="truncate text-sm text-gray-600">{p.area}</p>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="flex items-center gap-1 font-semibold"><Star /> {p.rating.toFixed(2)} <span className="font-normal text-gray-500">({p.reviews})</span></span>
          <span className="text-gray-600">from <b className="text-gray-900">{money(p.fromPrice, cur)} bag/day</b></span>
          <span className="flex items-center gap-1 font-semibold"><WalkIcon className="h-4 w-4" /> {p.walkMins} min</span>
        </div>
        {p.fullyBooked
          ? <p className="mt-1.5 text-sm font-semibold text-cta">FULLY BOOKED</p>
          : <p className="mt-1.5 text-sm text-green-600">OPEN</p>}
        {p.tags.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{p.tags.map((t) => <Tag key={t}>{t}</Tag>)}</div>}
      </button>
    </li>
  )
}

export default function SearchView({ search, selectedId }: { search: SearchParams; selectedId?: string }) {
  const { go } = useNav()
  const [filter, setFilter] = useState<'all' | 'lockers'>('all')
  const [mobileMap, setMobileMap] = useState(false)
  const cur = currencyFor(search.city)
  const all = useMemo(() => stashpointsFor(search.city), [search.city])
  const list = filter === 'lockers' ? all.filter((p) => p.type === 'Lockers') : all
  const selected = all.find((p) => p.id === selectedId)
  const select = (id?: string) => go({ name: 'search', search, selectedId: id })

  return (
    <div className="flex h-full min-h-0">
      <aside className={`relative flex w-full min-h-0 flex-col border-r border-gray-200 bg-white md:w-[430px] md:shrink-0 ${mobileMap ? 'hidden md:flex' : ''}`}>
        {selected ? (
          <StashpointPanel p={selected} search={search} onBack={() => select(undefined)} />
        ) : (
          <>
            <div className="border-b border-gray-200 px-4 pb-4 pt-5 shadow-[0_0.25rem_0.5rem_0_#00000008]">
              <button onClick={() => go({ name: 'home' })} className="flex w-full items-center rounded-full border border-gray-300 py-2.5 pl-6 pr-2 text-center">
                <span className="flex-1">
                  <span className="block font-semibold text-gray-900">{search.city}</span>
                  <span className="block text-sm text-gray-600">{fmtRange(search)}</span>
                </span>
                <span className="grid h-11 w-11 place-items-center rounded-full border border-gray-300"><TargetIcon className="h-5 w-5" /></span>
              </button>
              <div className="mt-4 flex justify-center gap-2">
                <button onClick={() => setFilter('all')} className={`rounded-full px-4 py-2 text-sm font-medium ${filter === 'all' ? 'bg-blue-950 text-white' : 'border border-gray-300 text-gray-900'}`}>All storage</button>
                <button onClick={() => setFilter('lockers')} className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${filter === 'lockers' ? 'bg-blue-950 text-white' : 'border border-gray-300 text-gray-900'}`}>
                  Lockers <span className="rounded-full bg-gray-100 px-1.5 text-xs text-gray-700">{all.filter((p) => p.type === 'Lockers').length}</span>
                </button>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto bg-gray-50 px-4 pb-24 pt-3">
              <p className="mb-1 text-sm text-gray-600"><b className="text-gray-900">{list.length} storage spots</b> · synthetic demo data</p>
              <ul className="space-y-3">
                {list.map((p) => <ResultCard key={p.id} p={p} cur={cur} active={false} onClick={() => select(p.id)} />)}
              </ul>
            </div>
          </>
        )}
      </aside>

      <section className={`relative flex-1 ${mobileMap ? 'block' : 'hidden md:block'}`}>
        <FakeMap city={search.city} points={all} selectedId={selectedId} onSelect={(id) => { select(id); setMobileMap(false) }} />
      </section>

      <button
        onClick={() => setMobileMap((m) => !m)}
        className="fixed bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full bg-blue-950 px-5 py-2.5 text-sm font-semibold text-white shadow-lg md:hidden"
      >
        {mobileMap ? <><ListIcon className="h-4 w-4" /> List</> : <><MapIcon className="h-4 w-4" /> Map</>}
      </button>
    </div>
  )
}
