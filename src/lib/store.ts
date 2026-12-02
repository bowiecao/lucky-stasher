/**
 * Tiny localStorage-backed store (mock backend). Everything persists across
 * reloads so the Lucky Stash learning loop "remembers" between sessions.
 */
import { useSyncExternalStore } from 'react'
import type { Booking, Customer } from './types'
import {
  REWARDS, emptyLearning, pickLucky, recordOutcome, recordPick, simulateCustomers,
  type LearningState, type PickResult, type RewardType,
} from './luckyPicker'

export interface WalletReward {
  id: string
  type: RewardType
  pickId: string
  bookingId: string
  createdAt: string
  status: 'revealed' | 'claimed' | 'redeemed'
  shared: boolean
  /** Booking id where a next-booking discount was redeemed. */
  redeemedOn?: string
  /** Whether this reward has already been credited with a "came back" signal. */
  cameBackCounted: boolean
}

export interface Settings {
  specialOccasion: boolean
  forceLucky: boolean
}

export interface AppState {
  settings: Settings
  bookings: Booking[]
  picks: Record<string, PickResult>
  wallet: WalletReward[]
  learning: LearningState
}

const KEY = 'lucky-stasher:v2'

/** Synthetic demo customer used to prefill checkout. */
export const DEMO_CUSTOMER: Customer = {
  firstName: 'Alex',
  lastName: 'Traveller',
  email: 'alex.traveller@example.com',
  phone: '+44 7700 900123',
}

function initial(): AppState {
  return {
    settings: { specialOccasion: false, forceLucky: false },
    bookings: [],
    picks: {},
    wallet: [],
    learning: emptyLearning(),
  }
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...initial(), ...JSON.parse(raw) }
  } catch {
    /* ignore — fall back to a fresh demo */
  }
  return initial()
}

let state: AppState = load()
const listeners = new Set<() => void>()

function set(next: AppState) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* storage may be unavailable (private mode) — demo still works in-memory */
  }
  listeners.forEach((l) => l())
}

export function useStore<T>(selector: (s: AppState) => T): T {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => selector(state),
  )
}

export const getState = () => state

const uid = (p: string) => `${p}_${Math.random().toString(36).slice(2, 10)}`

// ─── Actions ────────────────────────────────────────────────────────────────

export const actions = {
  setSettings(patch: Partial<Settings>) {
    set({ ...state, settings: { ...state.settings, ...patch } })
  },

  /** The claimed "% off next booking" reward that will be applied to the next booking, if any. */
  activeDiscount(s: AppState = state): WalletReward | undefined {
    return s.wallet.find((w) => w.status === 'claimed' && REWARDS[w.type].applies === 'next_booking')
  },

  createBooking(b: Omit<Booking, 'id' | 'createdAt'>): Booking {
    const booking: Booking = { ...b, id: Math.random().toString(16).slice(2, 14).padEnd(12, '0'), createdAt: new Date().toISOString() }
    let learning = state.learning
    const wallet = state.wallet.map((w) => {
      let next = w
      // Redeem the discount used on this booking.
      if (w.id === b.redeemedRewardId) next = { ...next, status: 'redeemed', redeemedOn: booking.id }
      // Learning signal: any customer holding a claimed/redeemed reward who books again "came back".
      if (!w.cameBackCounted && w.status !== 'revealed') {
        learning = recordOutcome(learning, w.type, 'cameBack')
        next = { ...next, cameBackCounted: true }
      }
      return next
    })
    set({ ...state, bookings: [...state.bookings, booking], wallet, learning })
    return booking
  },

  /** The existing pick for a booking, if the picker already ran (no side effects). */
  runPickIfDecided(bookingId: string): PickResult | undefined {
    const id = state.bookings.find((b) => b.id === bookingId)?.pickId
    return id ? state.picks[id] : undefined
  },

  /** Run the Lucky Stash picker for a booking. Idempotent per booking. */
  runPick(bookingId: string): PickResult | undefined {
    const booking = state.bookings.find((b) => b.id === bookingId)
    if (!booking) return undefined
    if (booking.pickId) return state.picks[booking.pickId]

    const priorBookings = state.bookings.filter((b) => b.createdAt < booking.createdAt).length
    const pick = pickLucky(
      {
        bookingValue: booking.total,
        currency: booking.currency,
        priorBookings,
        dropOffHour: new Date(booking.search.dropOff).getHours(),
        specialOccasion: state.settings.specialOccasion,
        forceLucky: state.settings.forceLucky,
      },
      state.learning,
    )
    const wallet = pick.reward
      ? [
          ...state.wallet,
          {
            id: uid('rw'), type: pick.reward, pickId: pick.id, bookingId, createdAt: pick.at,
            status: 'revealed' as const, shared: false, cameBackCounted: false,
          },
        ]
      : state.wallet
    set({
      ...state,
      picks: { ...state.picks, [pick.id]: pick },
      bookings: state.bookings.map((b) => (b.id === bookingId ? { ...b, pickId: pick.id } : b)),
      wallet,
      learning: recordPick(state.learning, pick),
    })
    return pick
  },

  claimReward(id: string) {
    const w = state.wallet.find((x) => x.id === id)
    if (!w || w.status !== 'revealed') return
    set({
      ...state,
      wallet: state.wallet.map((x) => (x.id === id ? { ...x, status: 'claimed' } : x)),
      learning: recordOutcome(state.learning, w.type, 'claimed'),
    })
  },

  shareReward(id: string) {
    const w = state.wallet.find((x) => x.id === id)
    if (!w || w.shared) return
    set({
      ...state,
      wallet: state.wallet.map((x) => (x.id === id ? { ...x, shared: true } : x)),
      learning: recordOutcome(state.learning, w.type, 'shared'),
    })
  },

  simulate(n: number) {
    set({ ...state, learning: simulateCustomers(state.learning, n, state.settings.specialOccasion) })
  },

  resetLearning() {
    set({ ...state, learning: emptyLearning() })
  },

  /** Most recent Lucky Stash decision (for the demo admin drawer). */
  lastPick(s: AppState = state): PickResult | undefined {
    for (let i = s.bookings.length - 1; i >= 0; i--) {
      const id = s.bookings[i].pickId
      if (id) return s.picks[id]
    }
    return undefined
  },

  resetDemo() {
    set({ ...initial(), settings: state.settings })
  },
}
