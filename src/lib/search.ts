import type { SearchParams } from './types'

/** Default search: tomorrow 11am → 4pm, London, 1 bag. */
export function defaultSearch(): SearchParams {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  return { city: 'London', dropOff: `${day}T11:00`, pickUp: `${day}T16:00`, bags: 1 }
}
