/**
 * Tiny localStorage-backed store (mock backend). Everything persists across
 * reloads so the Lucky Stash learning loop "remembers" between sessions.
 */
import { useSyncExternalStore } from 'react'
import type { Booking, Customer } from './types'
import {
  PRIZES, decideTiming, emptyLearning, recordDraw, recordOutcome, runDraw, simulateCustomers,
  type CustomerContext, type Draw, type LearningState, type Moment, type PrizeType, type TimingDecision,
} from './luckyPicker'

/** A prize won AFTER a booking, kept for the customer's next stash. */
export interface SavedPrize {
  id: string
  type: PrizeType
  drawId: string
  bookingId: string
  createdAt: string
  status: 'won' | 'saved' | 'used'
  usedOn?: string
  /** Whether this prize has already been credited with a "came back" signal. */
  cameBackCounted: boolean
}

export interface Settings {
  specialOccasion: boolean
  forceLucky: boolean
  forceMoment: 'ai' | Moment
}

export interface AppState {
  settings: Settings
  bookings: Booking[]
  draws: Record<string, Draw>
  /** Draws whose scratch card has been scratched. */
  revealed: Record<string, true>
  shared: Record<string, true>
  prizes: SavedPrize[]
  /** Most recent timing decision (shown in the admin drawer during checkout). */
  lastTiming?: TimingDecision
  learning: LearningState
}

// v4: new out-of-the-box demo settings — bumping the key gives every browser the new defaults.
const KEY = 'lucky-stasher:v4'

/** Synthetic demo customer used to prefill checkout. */
export const DEMO_CUSTOMER: Customer = {
  firstName: 'Alex',
  lastName: 'Traveller',
  email: 'alex.traveller@example.com',
  phone: '+44 7700 900123',
}

function initial(): AppState {
  return {
    // Out-of-the-box demo settings (changeable in the Demo admin drawer).
    settings: { specialOccasion: true, forceLucky: true, forceMoment: 'before' },
    bookings: [], draws: {}, revealed: {}, shared: {}, prizes: [], learning: emptyLearning(),
  }
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw)
      return { ...initial(), ...s, settings: { ...initial().settings, ...s.settings } }
    }
  } catch { /* fall back to a fresh demo */ }
  return initial()
}

let state: AppState = load()
const listeners = new Set<() => void>()

function set(next: AppState) {
  state = next
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* in-memory only */ }
  listeners.forEach((l) => l())
}

export function useStore<T>(selector: (s: AppState) => T): T {
  return useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => selector(state))
}
export const getState = () => state
const uid = (p: string) => `${p}_${Math.random().toString(36).slice(2, 10)}`

export interface OrderContext {
  bookingValue: number
  currency: string
  dropOffHour: number
}

function customerContext(o: OrderContext): CustomerContext {
  return {
    ...o,
    priorBookings: state.bookings.length,
    specialOccasion: state.settings.specialOccasion,
    hasPrizeToApply: !!actions.activePrize(),
    forceLucky: state.settings.forceLucky,
    forceMoment: state.settings.forceMoment === 'ai' ? undefined : state.settings.forceMoment,
  }
}

// ─── Actions ────────────────────────────────────────────────────────────────

export const actions = {
  setSettings(patch: Partial<Settings>) {
    set({ ...state, settings: { ...state.settings, ...patch } })
  },

  /** Saved "% off next stash" prize that applies to the next order, if any. */
  activePrize(s: AppState = state): SavedPrize | undefined {
    return s.prizes.find((w) => w.status === 'saved' && PRIZES[w.type].applies === 'next_booking')
  },

  /** Pure: the picker decides WHO gets a ticket and WHEN (no state written). */
  decideTiming(o: OrderContext): TimingDecision {
    return decideTiming(customerContext(o))
  },
  noteTiming(t: TimingDecision) {
    if (state.lastTiming?.id !== t.id) set({ ...state, lastTiming: t })
  },

  /** Issue (and secretly draw) the ticket for a timing decision. Idempotent per timing. */
  drawFor(t: TimingDecision, o: OrderContext): Draw | undefined {
    if (t.moment === 'none') return undefined
    const existing = Object.values(state.draws).find((d) => d.timing.id === t.id)
    if (existing) return existing
    const d = runDraw(customerContext(o), state.learning, t)
    set({ ...state, draws: { ...state.draws, [d.id]: d }, learning: recordDraw(state.learning, d) })
    return d
  },

  reveal(drawId: string) {
    if (!state.revealed[drawId]) set({ ...state, revealed: { ...state.revealed, [drawId]: true } })
  },

  createBooking(b: Omit<Booking, 'id' | 'createdAt'>): Booking {
    const booking: Booking = { ...b, id: Math.random().toString(16).slice(2, 14).padEnd(12, '0'), createdAt: new Date().toISOString() }
    let learning = state.learning
    // A prize won BEFORE payment that made it into a paid order counts as "claimed".
    const before = b.drawId ? state.draws[b.drawId] : undefined
    if (before?.prize) learning = recordOutcome(learning, before.prize, 'claimed')
    const prizes = state.prizes.map((w) => {
      let next = w
      if (w.id === b.usedPrizeId) next = { ...next, status: 'used', usedOn: booking.id }
      // Learning signal: a customer holding a saved/used prize who books again "came back".
      if (!w.cameBackCounted && w.status !== 'won') {
        learning = recordOutcome(learning, w.type, 'cameBack')
        next = { ...next, cameBackCounted: true }
      }
      return next
    })
    const revealed = b.drawId ? { ...state.revealed, [b.drawId]: true as const } : state.revealed
    set({ ...state, bookings: [...state.bookings, booking], prizes, learning, revealed })
    return booking
  },

  /** AFTER-payment ticket for a booking: draw once, keep any prize for next time. */
  drawAfter(bookingId: string): Draw | undefined {
    const b = state.bookings.find((x) => x.id === bookingId)
    if (!b || b.timing.moment !== 'after') return undefined
    if (b.drawId) return state.draws[b.drawId]
    const d = runDraw(
      {
        ...customerContext({ bookingValue: b.total, currency: b.currency, dropOffHour: new Date(b.search.dropOff).getHours() }),
        priorBookings: state.bookings.length - 1,
        hasPrizeToApply: false,
      },
      state.learning, b.timing,
    )
    const prizes = d.prize
      ? [...state.prizes, { id: uid('pz'), type: d.prize, drawId: d.id, bookingId, createdAt: d.at, status: 'won' as const, cameBackCounted: false }]
      : state.prizes
    set({
      ...state,
      draws: { ...state.draws, [d.id]: d },
      bookings: state.bookings.map((x) => (x.id === bookingId ? { ...x, drawId: d.id } : x)),
      prizes,
      learning: recordDraw(state.learning, d),
    })
    return d
  },

  /** Keep an AFTER prize ("Save prize"). */
  savePrize(id: string) {
    const w = state.prizes.find((x) => x.id === id)
    if (!w || w.status !== 'won') return
    set({
      ...state,
      prizes: state.prizes.map((x) => (x.id === id ? { ...x, status: 'saved' } : x)),
      learning: recordOutcome(state.learning, w.type, 'claimed'),
    })
  },

  share(drawId: string) {
    const d = state.draws[drawId]
    if (!d?.prize || state.shared[drawId]) return
    set({ ...state, shared: { ...state.shared, [drawId]: true }, learning: recordOutcome(state.learning, d.prize, 'shared') })
  },

  simulate(n: number) {
    set({ ...state, learning: simulateCustomers(state.learning, n, state.settings.specialOccasion) })
  },
  resetLearning() {
    set({ ...state, learning: emptyLearning() })
  },

  /** Most recent draw (for the admin drawer). */
  lastDraw(s: AppState = state): Draw | undefined {
    let last: Draw | undefined
    for (const d of Object.values(s.draws)) if (!last || d.at > last.at) last = d
    return last
  },

  /** Back to a fresh demo, including the default Demo admin settings. */
  resetDemo() {
    set(initial())
  },
}
