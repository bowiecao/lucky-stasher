import { useState } from 'react'
import type { SearchParams } from '../lib/types'
import { fmtRange } from '../lib/pricing'
import { BagIcon, CalendarIcon, PinIcon, TargetIcon } from './ui'

const HOURS = Array.from({ length: 17 }, (_, i) => i + 6) // 6am–10pm
const hourText = (h: number) => `${h % 12 === 0 ? 12 : h % 12}${h >= 12 ? 'pm' : 'am'}`

function dayOptions() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
    return { value, label }
  })
}

const pill = 'flex w-full items-center gap-3 rounded-full border border-gray-400 bg-white px-5 py-3.5 text-[15px] text-gray-900 outline-none transition focus-within:border-blue-600 focus-within:ring-4 focus-within:ring-blue-100'
const select = 'w-full rounded-lg border border-gray-300 bg-white px-2 py-2 text-sm text-gray-900'

/** Stasher-style stacked pill search: location · dates/times · bags. */
export default function SearchBar({ value, onChange }: { value: SearchParams; onChange: (s: SearchParams) => void }) {
  const [openDates, setOpenDates] = useState(false)
  const days = dayOptions()
  const [dDay, dTime] = value.dropOff.split('T')
  const [pDay, pTime] = value.pickUp.split('T')
  const set = (patch: Partial<SearchParams>) => onChange({ ...value, ...patch })

  return (
    <div className="space-y-3">
      <label className={pill}>
        <PinIcon className="h-5 w-5 shrink-0 text-blue-600" />
        <input className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-gray-500" placeholder="Search location" aria-label="Search location" value={value.city} onChange={(e) => set({ city: e.target.value })} />
        <span className="hidden items-center gap-1 text-sm text-blue-600 sm:flex"><TargetIcon className="h-4 w-4" /> Search near me</span>
      </label>

      <div>
        <button type="button" className={pill} onClick={() => setOpenDates((o) => !o)} aria-expanded={openDates}>
          <CalendarIcon className="h-5 w-5 shrink-0 text-blue-600" />
          <span className="flex-1 text-left">{fmtRange(value)}</span>
          <span className="text-xs font-semibold text-blue-600">{openDates ? 'Done' : 'Edit'}</span>
        </button>
        {openDates && (
          <div className="mt-2 grid grid-cols-2 gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-card animate-fade-up">
            <div>
              <p className="mb-1 text-xs font-semibold text-gray-600">Drop-off</p>
              <select className={select} value={dDay} onChange={(e) => set({ dropOff: `${e.target.value}T${dTime}`, pickUp: e.target.value > pDay ? `${e.target.value}T${pTime}` : value.pickUp })}>
                {days.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
              </select>
              <select className={`${select} mt-2`} value={Number(dTime.slice(0, 2))} onChange={(e) => set({ dropOff: `${dDay}T${String(e.target.value).padStart(2, '0')}:00` })}>
                {HOURS.map((h) => <option key={h} value={h}>{hourText(h)}</option>)}
              </select>
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold text-gray-600">Pick-up</p>
              <select className={select} value={pDay} onChange={(e) => set({ pickUp: `${e.target.value}T${pTime}` })}>
                {days.filter((d) => d.value >= dDay).map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
              </select>
              <select className={`${select} mt-2`} value={Number(pTime.slice(0, 2))} onChange={(e) => set({ pickUp: `${pDay}T${String(e.target.value).padStart(2, '0')}:00` })}>
                {HOURS.map((h) => <option key={h} value={h}>{hourText(h)}</option>)}
              </select>
            </div>
          </div>
        )}
      </div>

      <div className={`${pill} justify-between`}>
        <span className="flex items-center gap-3"><BagIcon className="h-5 w-5 text-blue-600" /> {value.bags} bag{value.bags === 1 ? '' : 's'}</span>
        <span className="flex items-center gap-2">
          <button type="button" aria-label="Fewer bags" className="grid h-7 w-7 place-items-center rounded-full border border-gray-300 text-lg leading-none disabled:opacity-40" disabled={value.bags <= 1} onClick={() => set({ bags: value.bags - 1 })}>−</button>
          <button type="button" aria-label="More bags" className="grid h-7 w-7 place-items-center rounded-full border border-gray-300 text-lg leading-none" onClick={() => set({ bags: Math.min(10, value.bags + 1) })}>+</button>
        </span>
      </div>
    </div>
  )
}
