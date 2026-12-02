import type { Stashpoint } from './types'

/** Synthetic demo stashpoints — none of these are real hosts. */
export const CITIES = [
  { name: 'London', currency: '£', labels: ['CAMDEN TOWN', 'ISLINGTON', 'MARYLEBONE', 'SOHO', 'LAMBETH', 'SOUTHWARK', 'CHELSEA'] },
  { name: 'Paris', currency: '€', labels: ['MONTMARTRE', 'LE MARAIS', 'BASTILLE', 'SAINT-GERMAIN', 'OPÉRA', 'BELLEVILLE', 'INVALIDES'] },
  { name: 'NYC', currency: '$', labels: ['MIDTOWN', 'CHELSEA', 'SOHO', 'TRIBECA', 'EAST VILLAGE', 'HELL’S KITCHEN', 'BROOKLYN'] },
] as const

export const POPULAR = ['London', 'Paris', 'NYC', 'King’s Cross', 'Edinburgh', 'Rome']

export function cityMeta(city: string) {
  return CITIES.find((c) => c.name.toLowerCase() === city.trim().toLowerCase()) ?? CITIES[0]
}
export const currencyFor = (city: string) => cityMeta(city).currency

type Raw = Omit<Stashpoint, 'id'>

const LONDON: Raw[] = [
  { city: 'London', name: 'Strand Lodge Hotel', type: 'Hotel', area: 'Charing Cross / Leicester Square', walkMins: 2, rating: 4.94, reviews: '2500+', fromPrice: 1.49, hours: 'Open Till Late', tags: ['Open Till Late', 'Most Popular'], picks: true, closest: true, x: 52, y: 48, icon: '🛎️' },
  { city: 'London', name: 'Cornerstone Convenience', type: 'Convenience store', area: 'Leicester Square', walkMins: 4, rating: 4.95, reviews: '250+', fromPrice: 1.49, hours: 'Open Till Late', tags: ['Open Till Late'], x: 44, y: 40, icon: '🏪' },
  { city: 'London', name: 'Riverside Grand', type: 'Hotel', area: 'The Strand', walkMins: 5, rating: 4.97, reviews: '250+', fromPrice: 2.49, hours: '24 hours', tags: ['Top host'], fullyBooked: true, x: 60, y: 56, icon: '🏨' },
  { city: 'London', name: 'Fernleaf Coffee House', type: 'Café', area: 'Covent Garden', walkMins: 6, rating: 4.9, reviews: '1000+', fromPrice: 1.99, hours: 'Open Till 10pm', tags: ['Top host'], picks: true, x: 57, y: 36, icon: '☕' },
  { city: 'London', name: 'Paper & Thread', type: 'Shop', area: 'Soho', walkMins: 8, rating: 4.88, reviews: '500+', fromPrice: 1.49, hours: 'Open Till 8pm', tags: [], x: 38, y: 30, icon: '🛍️' },
  { city: 'London', name: 'Euston SmartLockers', type: 'Lockers', area: 'Euston', walkMins: 14, rating: 4.8, reviews: '750+', fromPrice: 2.99, hours: '24 hours', tags: ['Open Till Late'], x: 46, y: 16, icon: '🔐' },
]
const PARIS: Raw[] = [
  { city: 'Paris', name: 'Hôtel Petit Nord', type: 'Hotel', area: 'Gare du Nord', walkMins: 2, rating: 4.93, reviews: '2500+', fromPrice: 1.49, hours: 'Open Till Late', tags: ['Open Till Late', 'Most Popular'], picks: true, closest: true, x: 52, y: 40, icon: '🛎️' },
  { city: 'Paris', name: 'Café des Valises', type: 'Café', area: 'Gare de l’Est', walkMins: 5, rating: 4.9, reviews: '1000+', fromPrice: 1.99, hours: 'Open Till 9pm', tags: ['Top host'], x: 60, y: 48, icon: '🥐' },
  { city: 'Paris', name: 'Épicerie Lumière', type: 'Convenience store', area: 'République', walkMins: 9, rating: 4.86, reviews: '500+', fromPrice: 1.49, hours: 'Open Till Late', tags: ['Open Till Late'], x: 66, y: 60, icon: '🧀' },
  { city: 'Paris', name: 'Librairie du Canal', type: 'Shop', area: 'Canal Saint-Martin', walkMins: 11, rating: 4.88, reviews: '250+', fromPrice: 1.49, hours: 'Open Till 7pm', tags: [], x: 42, y: 58, icon: '📚' },
  { city: 'Paris', name: 'Montmartre Lockers', type: 'Lockers', area: 'Montmartre', walkMins: 16, rating: 4.78, reviews: '250+', fromPrice: 2.99, hours: '24 hours', tags: [], x: 36, y: 22, icon: '🔐' },
]
const NYC: Raw[] = [
  { city: 'NYC', name: 'The Penn Inn', type: 'Hotel', area: 'Midtown / Penn Station', walkMins: 3, rating: 4.92, reviews: '2500+', fromPrice: 1.99, hours: '24 hours', tags: ['Open Till Late', 'Most Popular'], picks: true, closest: true, x: 48, y: 44, icon: '🛎️' },
  { city: 'NYC', name: 'Bodega 34', type: 'Convenience store', area: 'Herald Square', walkMins: 5, rating: 4.9, reviews: '1000+', fromPrice: 1.99, hours: '24 hours', tags: ['Open Till Late'], x: 56, y: 50, icon: '🥯' },
  { city: 'NYC', name: 'Greenpoint Grind', type: 'Café', area: 'Chelsea', walkMins: 9, rating: 4.89, reviews: '500+', fromPrice: 2.49, hours: 'Open Till 9pm', tags: ['Top host'], x: 38, y: 58, icon: '☕' },
  { city: 'NYC', name: 'Spring St. Goods', type: 'Shop', area: 'SoHo', walkMins: 18, rating: 4.86, reviews: '250+', fromPrice: 2.49, hours: 'Open Till 8pm', tags: [], x: 46, y: 78, icon: '🛍️' },
]

export const STASHPOINTS: Stashpoint[] = [...LONDON, ...PARIS, ...NYC].map((s, i) => ({ ...s, id: `sp${i + 1}` }))

export function stashpointsFor(city: string): Stashpoint[] {
  const key = city.trim().toLowerCase()
  const exact = STASHPOINTS.filter((s) => s.city.toLowerCase() === key)
  if (exact.length) return exact
  // Any other city: re-skin London's results so every search "works" in the demo.
  return STASHPOINTS.filter((s) => s.city === 'London').map((s) => ({ ...s, city: city.trim() || 'London', id: `${s.id}x` }))
}

export const REVIEWS = [
  { name: 'Kristoffer K.', stars: 5, when: '1 week ago', text: 'A must for travellers! Dropped my bags while waiting for check-in — so convenient.' },
  { name: 'Amira', stars: 5, when: '2 weeks ago', text: 'Easy to find, friendly staff, and the booking took less than a minute.' },
  { name: 'Tom', stars: 4, when: '1 month ago', text: 'Great location near the station. Would use again.' },
]
