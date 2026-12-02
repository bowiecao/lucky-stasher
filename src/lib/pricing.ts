import type { BagCounts, BagSize, SearchParams, Stashpoint } from './types'

export const HOUR = 3_600_000
export const BOOKING_FEE = 2 // "Includes £2.00 booking and guarantee fees"

export const BAG_SIZES: { key: BagSize; label: string; hint: string; delta: number }[] = [
  { key: 'xs', label: 'Extra small', hint: 'Small handbags, tote bags', delta: 0 },
  { key: 's', label: 'Small', hint: 'Small backpacks', delta: 2.6 },
  { key: 'm', label: 'Medium', hint: 'Hand luggage, cabin bags', delta: 3.6 },
  { key: 'l', label: 'Large', hint: 'Suitcases, checked luggage', delta: 4.6 },
]

export const emptyBags = (): BagCounts => ({ xs: 0, s: 0, m: 0, l: 0 })
export const bagCount = (b: BagCounts) => b.xs + b.s + b.m + b.l
export const bagPrice = (p: Stashpoint, size: BagSize) => round2(p.fromPrice + BAG_SIZES.find((s) => s.key === size)!.delta)

export function durationHours(s: SearchParams): number {
  return Math.max(1, Math.round((new Date(s.pickUp).getTime() - new Date(s.dropOff).getTime()) / HOUR))
}
/** Stasher-style pricing: per bag, per started 24h block. */
export const billableDays = (s: SearchParams) => Math.max(1, Math.ceil(durationHours(s) / 24))

export function quote(s: SearchParams, p: Stashpoint, bags: BagCounts, discountPct = 0) {
  const days = billableDays(s)
  const storage = round2(BAG_SIZES.reduce((a, b) => a + bagPrice(p, b.key) * bags[b.key], 0) * days)
  const fees = bagCount(bags) > 0 ? BOOKING_FEE : 0
  // Lucky Stash % prizes apply to the whole order: storage + booking & guarantee fees.
  const discount = round2(((storage + fees) * discountPct) / 100)
  return { days, storage, fees, discount, total: round2(storage + fees - discount) }
}

export const round2 = (n: number) => Math.round(n * 100) / 100
export const money = (n: number, cur: string) => `${cur}${n.toFixed(2)}`

export function bagsSummary(b: BagCounts): string {
  return BAG_SIZES.filter((s) => b[s.key] > 0).map((s) => `${b[s.key]} ${s.label}`).join(', ') || 'No bags'
}

// ─── Stasher-style date/time formatting: "Today 11am → 4pm" ────────────────
const hourLabel = (d: Date) => {
  const h = d.getHours()
  const m = d.getMinutes()
  const suffix = h >= 12 ? 'pm' : 'am'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return m ? `${h12}:${String(m).padStart(2, '0')}${suffix}` : `${h12}${suffix}`
}
export function dayLabel(d: Date): string {
  const today = new Date()
  const t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
  const diff = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - t0) / 86_400_000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}
export function fmtRange(s: SearchParams): string {
  const a = new Date(s.dropOff)
  const b = new Date(s.pickUp)
  const sameDay = a.toDateString() === b.toDateString()
  return `${dayLabel(a)} ${hourLabel(a)} → ${sameDay ? '' : dayLabel(b) + ' '}${hourLabel(b)}`
}
/** "Today (9am – 10am)" — Stasher shows a 1-hour arrival window. */
export function fmtWindow(v: string): string {
  const a = new Date(v)
  const b = new Date(a.getTime() + HOUR)
  return `${dayLabel(a)} (${hourLabel(a)} – ${hourLabel(b)})`
}
export function fmtDateTime(v: string): string {
  return new Date(v).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}
