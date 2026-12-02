export type StashType = 'Café' | 'Shop' | 'Hotel' | 'Convenience store' | 'Bar'

export interface Stashpoint {
  id: string
  city: string
  name: string
  type: StashType
  area: string
  distanceKm: number
  rating: number
  reviews: number
  pricePerBagDay: number
  open: string
  tags: string[]
  emoji: string
  hue: string // tailwind bg class for the thumbnail
}

export interface SearchParams {
  city: string
  dropOff: string // datetime-local value, e.g. "2026-12-03T10:00"
  pickUp: string
  bags: number
}

export interface Booking {
  id: string
  createdAt: string
  stashpoint: Stashpoint
  search: SearchParams
  days: number
  subtotal: number
  discount: number
  total: number
  currency: string
  /** Wallet reward (from a previous Lucky Stash) redeemed on this booking. */
  redeemedRewardId?: string
  /** Lucky Stash decision made for this booking (set on the confirmation screen). */
  pickId?: string
}
