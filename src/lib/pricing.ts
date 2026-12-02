import type { SearchParams, Stashpoint } from './types'

export const HOUR = 3_600_000

export function durationHours(s: SearchParams): number {
  const ms = new Date(s.pickUp).getTime() - new Date(s.dropOff).getTime()
  return Math.max(1, Math.round(ms / HOUR))
}

/** Stasher-style pricing: per bag, per started 24h block. */
export function billableDays(s: SearchParams): number {
  return Math.max(1, Math.ceil(durationHours(s) / 24))
}

export function quote(s: SearchParams, p: Stashpoint, discountPct = 0) {
  const days = billableDays(s)
  const subtotal = round2(p.pricePerBagDay * s.bags * days)
  const discount = round2((subtotal * discountPct) / 100)
  return { days, subtotal, discount, total: round2(subtotal - discount) }
}

export const round2 = (n: number) => Math.round(n * 100) / 100
export const money = (n: number, cur: string) => `${cur}${n.toFixed(2)}`

export function fmtDateTime(v: string): string {
  const d = new Date(v)
  return d.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}
