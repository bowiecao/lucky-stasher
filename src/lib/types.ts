import type { TimingDecision } from './luckyPicker'

export type StashType = 'Hotel' | 'Shop' | 'Café' | 'Convenience store' | 'Bar' | 'Lockers'
export type BagSize = 'xs' | 's' | 'm' | 'l'
export type BagCounts = Record<BagSize, number>

export interface Stashpoint {
  id: string
  city: string
  name: string
  type: StashType
  area: string
  walkMins: number
  rating: number
  reviews: string // e.g. "2500+"
  /** Cheapest (extra-small) bag price per day. Other sizes derive from it. */
  fromPrice: number
  hours: string // e.g. "Open Till Late"
  tags: string[] // purple/gold pills
  picks?: boolean // "Stasher Picks" crown
  closest?: boolean
  fullyBooked?: boolean
  /** Position on the illustrative map, in % of width/height. */
  x: number
  y: number
  icon: string // emoji used as the host's logo tile
}

export interface SearchParams {
  city: string
  dropOff: string // datetime-local, e.g. "2026-12-03T10:00"
  pickUp: string
  bags: number
}

export interface Customer {
  firstName: string
  lastName: string
  email: string
  phone: string
}

export interface Booking {
  id: string
  createdAt: string
  stashpoint: Stashpoint
  search: SearchParams
  bags: BagCounts
  days: number
  storage: number // bag storage subtotal (before discount)
  fees: number // booking + guarantee fees
  discount: number
  total: number
  currency: string
  customer: Customer
  payment: 'Card' | 'Quick Pay'
  /** Prize saved from an earlier Lucky Stash draw, used on this booking. */
  usedPrizeId?: string
  /** The picker's WHO/WHEN decision for this booking's Lucky Stash ticket. */
  timing: TimingDecision
  /** The ticket drawn for this booking (before payment, or after on confirmation). */
  drawId?: string
  /** A "free extra hour" prize won before payment. */
  extraHour?: boolean
}
