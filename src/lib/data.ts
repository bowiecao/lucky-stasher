import type { Stashpoint } from './types'

/** Synthetic demo stashpoints. None of these are real businesses. */
export const CITIES = [
  { name: 'London', currency: '£', blurb: 'King’s Cross, Soho, Shoreditch', emoji: '🎡' },
  { name: 'Paris', currency: '€', blurb: 'Gare du Nord, Le Marais, Montmartre', emoji: '🥐' },
  { name: 'NYC', currency: '$', blurb: 'Midtown, SoHo, Brooklyn', emoji: '🗽' },
] as const

export function currencyFor(city: string): string {
  return CITIES.find((c) => c.name.toLowerCase() === city.trim().toLowerCase())?.currency ?? '£'
}

const sp = (p: Omit<Stashpoint, 'id'>, i: number): Stashpoint => ({ ...p, id: `${p.city.toLowerCase()}-${i}` })

const RAW: Omit<Stashpoint, 'id'>[] = [
  // London
  { city: 'London', name: 'Fernleaf Coffee House', type: 'Café', area: 'King’s Cross', distanceKm: 0.3, rating: 4.9, reviews: 2184, pricePerBagDay: 5.95, open: '07:00 – 22:00', tags: ['Stasher Pick', 'Near station'], emoji: '☕', hue: 'bg-amber-100' },
  { city: 'London', name: 'The Wandering Pillow Hotel', type: 'Hotel', area: 'Bloomsbury', distanceKm: 0.8, rating: 4.8, reviews: 1320, pricePerBagDay: 6.5, open: '24 hours', tags: ['24/7', 'Staffed desk'], emoji: '🛎️', hue: 'bg-sky-100' },
  { city: 'London', name: 'Corner Mart Euston', type: 'Convenience store', area: 'Euston', distanceKm: 1.1, rating: 4.7, reviews: 876, pricePerBagDay: 4.95, open: '06:00 – 00:00', tags: ['Best price'], emoji: '🛒', hue: 'bg-lime-100' },
  { city: 'London', name: 'Paper & Thread Stationers', type: 'Shop', area: 'Covent Garden', distanceKm: 1.9, rating: 4.8, reviews: 512, pricePerBagDay: 5.5, open: '09:00 – 20:00', tags: ['Central'], emoji: '✏️', hue: 'bg-rose-100' },
  { city: 'London', name: 'The Brass Kettle', type: 'Bar', area: 'Shoreditch', distanceKm: 2.6, rating: 4.6, reviews: 341, pricePerBagDay: 5.25, open: '11:00 – 01:00', tags: ['Late opening'], emoji: '🍺', hue: 'bg-orange-100' },
  { city: 'London', name: 'Riverside Suites', type: 'Hotel', area: 'South Bank', distanceKm: 3.2, rating: 4.9, reviews: 958, pricePerBagDay: 6.95, open: '24 hours', tags: ['24/7', 'Top rated'], emoji: '🏨', hue: 'bg-indigo-100' },
  // Paris
  { city: 'Paris', name: 'Café des Valises', type: 'Café', area: 'Gare du Nord', distanceKm: 0.2, rating: 4.8, reviews: 1744, pricePerBagDay: 5.9, open: '07:00 – 21:00', tags: ['Stasher Pick', 'Near station'], emoji: '🥐', hue: 'bg-amber-100' },
  { city: 'Paris', name: 'Hôtel Petit Trèfle', type: 'Hotel', area: 'Le Marais', distanceKm: 1.4, rating: 4.9, reviews: 802, pricePerBagDay: 6.9, open: '24 hours', tags: ['24/7'], emoji: '🛎️', hue: 'bg-sky-100' },
  { city: 'Paris', name: 'Épicerie Lumière', type: 'Convenience store', area: 'République', distanceKm: 1.7, rating: 4.6, reviews: 455, pricePerBagDay: 4.9, open: '08:00 – 23:00', tags: ['Best price'], emoji: '🧀', hue: 'bg-lime-100' },
  { city: 'Paris', name: 'Librairie du Canal', type: 'Shop', area: 'Canal Saint-Martin', distanceKm: 2.2, rating: 4.7, reviews: 297, pricePerBagDay: 5.5, open: '10:00 – 19:30', tags: ['Quiet street'], emoji: '📚', hue: 'bg-rose-100' },
  { city: 'Paris', name: 'Le Comptoir Montmartre', type: 'Bar', area: 'Montmartre', distanceKm: 3.5, rating: 4.7, reviews: 388, pricePerBagDay: 5.2, open: '12:00 – 02:00', tags: ['Late opening'], emoji: '🍷', hue: 'bg-orange-100' },
  // NYC
  { city: 'NYC', name: 'Greenpoint Grind', type: 'Café', area: 'Midtown', distanceKm: 0.4, rating: 4.8, reviews: 2410, pricePerBagDay: 6.95, open: '06:30 – 21:00', tags: ['Stasher Pick', 'Near Penn Station'], emoji: '☕', hue: 'bg-amber-100' },
  { city: 'NYC', name: 'The Clover Inn', type: 'Hotel', area: 'Chelsea', distanceKm: 1.2, rating: 4.9, reviews: 1187, pricePerBagDay: 7.95, open: '24 hours', tags: ['24/7', 'Staffed desk'], emoji: '🛎️', hue: 'bg-sky-100' },
  { city: 'NYC', name: 'Bodega 34', type: 'Convenience store', area: 'Herald Square', distanceKm: 0.9, rating: 4.6, reviews: 693, pricePerBagDay: 5.95, open: '24 hours', tags: ['Best price', '24/7'], emoji: '🥯', hue: 'bg-lime-100' },
  { city: 'NYC', name: 'Spring St. Goods', type: 'Shop', area: 'SoHo', distanceKm: 3.1, rating: 4.7, reviews: 344, pricePerBagDay: 6.5, open: '10:00 – 20:00', tags: ['Shopping district'], emoji: '🛍️', hue: 'bg-rose-100' },
  { city: 'NYC', name: 'Dumbo Taproom', type: 'Bar', area: 'Brooklyn', distanceKm: 5.4, rating: 4.6, reviews: 221, pricePerBagDay: 5.5, open: '12:00 – 02:00', tags: ['Late opening'], emoji: '🍻', hue: 'bg-orange-100' },
]

export const STASHPOINTS: Stashpoint[] = RAW.map(sp)

export function stashpointsFor(city: string): Stashpoint[] {
  const key = city.trim().toLowerCase()
  const exact = STASHPOINTS.filter((s) => s.city.toLowerCase() === key)
  if (exact.length) return exact
  // Unknown city: re-skin London's results so any search still "works" in the demo.
  return STASHPOINTS.filter((s) => s.city === 'London').map((s) => ({ ...s, city: city.trim() || 'London', id: `${s.id}-x` }))
}
