/**
 * Lucky Stash — the (mock) "AI picker".
 * =====================================
 *
 * This module decides, for each confirmed booking:
 *   1. WHETHER the customer gets lucky   → a transparent additive score vs. a threshold
 *   2. WHICH reward they get             → a weighted draw whose weights are *learned*
 *                                          from how customers respond to each reward
 *
 * It is deliberately NOT a real ML model. Everything is a small, explainable
 * formula so that the "Why this pick?" panel can show exactly how a decision
 * was made. Pure functions only — persistence lives in `store.ts`.
 *
 * ─── Step 1: the luck score (0–100) ─────────────────────────────────────────
 *
 *   score = base
 *         + customer factor        (first-timers get a welcome boost; regulars a loyalty nudge)
 *         + booking value factor   (bigger bookings earn a bit more, capped)
 *         + time-of-day factor     (off-peak drop-offs get a boost — nudges demand smoothing)
 *         + win-rate controller    (steers the observed win rate toward the target)
 *         + special occasion boost (only when special-occasion mode is on)
 *         + randomness             (a little genuine luck, so it never feels rigged)
 *
 *   lucky = score >= LUCK_THRESHOLD
 *
 * The win-rate controller is a simple proportional controller: if we've been
 * handing out fewer wins than the target rate it adds points, if more it
 * subtracts. This keeps the programme on budget without hard quotas.
 *
 * ─── Step 2: reward selection (a tiny multi-armed bandit) ───────────────────
 *
 * Each reward type has a hand-set PRIOR weight. For each type we track
 * outcomes: shown, claimed, cameBack (customer booked again) and shared.
 *
 *   engagement(t) = (claimed + 3·cameBack + 2·shared + PRIOR_SUCCESS)
 *                   ─────────────────────────────────────────────────
 *                                 (shown + PRIOR_TRIALS)
 *
 *   multiplier(t) = clamp(1 + LEARNING_RATE · (engagement(t) − BASELINE), MIN_MULT, MAX_MULT)
 *   weight(t)     = prior(t) · multiplier(t)   (× SPECIAL_TIER_BOOST for big/special
 *                                               prizes when special-occasion mode is on)
 *
 * "Came back" is weighted highest because repeat bookings are the business
 * goal. The PRIOR_* terms are Bayesian-style smoothing so one lucky share
 * doesn't swing the weights wildly. With probability EXPLORE_RATE we pick
 * uniformly at random instead (explore), otherwise we sample by weight
 * (exploit) — the classic ε-greedy trade-off.
 */

// ─── Tunables ───────────────────────────────────────────────────────────────

export const LUCK_THRESHOLD = 60
export const BASE_POINTS = 20
export const WIN_RATE_TARGET = 0.3 // normal mode: ~3 in 10 bookings win
export const WIN_RATE_TARGET_SPECIAL = 0.65 // special-occasion mode
export const CONTROLLER_GAIN = 50 // points per 100% of win-rate error
export const CONTROLLER_CAP = 12
export const RANDOMNESS_RANGE = 25 // uniform 0..25 points
export const SPECIAL_BOOST = 15
export const BIG_PRIZE_SCORE = 82 // score needed to unlock the "big" tier outside special mode

export const PRIOR_SUCCESS = 1
export const PRIOR_TRIALS = 2
export const BASELINE = PRIOR_SUCCESS / PRIOR_TRIALS // engagement of an untried reward
export const LEARNING_RATE = 0.8
export const MIN_MULT = 0.25
export const MAX_MULT = 3
export const EXPLORE_RATE = 0.1
/** In special-occasion mode, big/special-tier prizes get their weight multiplied by this. */
export const SPECIAL_TIER_BOOST = 4

// ─── Reward catalogue ───────────────────────────────────────────────────────

export type RewardType =
  | 'extra_hour'
  | 'pct10_next'
  | 'pct20_next'
  | 'free_day'
  | 'free_month'
  | 'branded_tote'

export type RewardTier = 'standard' | 'big' | 'special'

export interface RewardDef {
  type: RewardType
  title: string
  subtitle: string
  emoji: string
  tier: RewardTier
  /** Hand-set starting weight before any learning. */
  prior: number
  /** How the reward is applied. */
  applies: 'this_booking' | 'next_booking' | 'prize'
  pctOff?: number
}

export const REWARDS: Record<RewardType, RewardDef> = {
  extra_hour: {
    type: 'extra_hour', title: 'An extra hour, on us', subtitle: 'Pick up up to 1 hour later on this stash — free.',
    emoji: '⏰', tier: 'standard', prior: 1.0, applies: 'this_booking',
  },
  pct10_next: {
    type: 'pct10_next', title: '10% off your next stash', subtitle: 'Saved to your wallet. Applied automatically next time.',
    emoji: '🎟️', tier: 'standard', prior: 1.0, applies: 'next_booking', pctOff: 10,
  },
  pct20_next: {
    type: 'pct20_next', title: '20% off your next stash', subtitle: 'Saved to your wallet. Applied automatically next time.',
    emoji: '💚', tier: 'standard', prior: 0.6, applies: 'next_booking', pctOff: 20,
  },
  free_day: {
    type: 'free_day', title: 'Your next stash is FREE', subtitle: 'A whole day of storage for every bag, next booking.',
    emoji: '🎁', tier: 'big', prior: 0.35, applies: 'next_booking', pctOff: 100,
  },
  free_month: {
    type: 'free_month', title: 'A free month of stashing', subtitle: 'Special occasion jackpot — 30 days of free storage.',
    emoji: '🏆', tier: 'special', prior: 0.25, applies: 'prize',
  },
  branded_tote: {
    type: 'branded_tote', title: 'Limited-edition Lucky Stasher tote', subtitle: 'Our clover-green travel tote, posted to you.',
    emoji: '👜', tier: 'special', prior: 0.5, applies: 'prize',
  },
}

export const REWARD_TYPES = Object.keys(REWARDS) as RewardType[]

// ─── Learning state ─────────────────────────────────────────────────────────

export interface RewardStats {
  shown: number
  claimed: number
  cameBack: number
  shared: number
}

export interface LearningState {
  version: 1
  /** Total picks made / wins awarded — feeds the win-rate controller. */
  picks: number
  wins: number
  stats: Record<RewardType, RewardStats>
  /** Count of outcomes contributed by the "simulate customers" button. */
  simulated: number
}

export function emptyLearning(): LearningState {
  const stats = {} as Record<RewardType, RewardStats>
  for (const t of REWARD_TYPES) stats[t] = { shown: 0, claimed: 0, cameBack: 0, shared: 0 }
  return { version: 1, picks: 0, wins: 0, stats, simulated: 0 }
}

export type Outcome = 'shown' | 'claimed' | 'cameBack' | 'shared'

export function recordOutcome(state: LearningState, type: RewardType, outcome: Outcome): LearningState {
  const s = state.stats[type]
  return { ...state, stats: { ...state.stats, [type]: { ...s, [outcome]: s[outcome] + 1 } } }
}

// ─── Learned weights ────────────────────────────────────────────────────────

export interface LearnedWeight {
  type: RewardType
  prior: number
  engagement: number
  multiplier: number
  weight: number
  /** Share of total weight among the rewards eligible for this pick (0..1). */
  share: number
  eligible: boolean
  stats: RewardStats
}

export function engagementOf(s: RewardStats): number {
  return (s.claimed + 3 * s.cameBack + 2 * s.shared + PRIOR_SUCCESS) / (s.shown + PRIOR_TRIALS)
}

export function learnedWeights(state: LearningState, eligible: RewardType[] = REWARD_TYPES, specialOccasion = false): LearnedWeight[] {
  const rows = REWARD_TYPES.map((type) => {
    const stats = state.stats[type]
    const engagement = engagementOf(stats)
    const multiplier = clamp(1 + LEARNING_RATE * (engagement - BASELINE), MIN_MULT, MAX_MULT)
    const prior = REWARDS[type].prior
    const boost = specialOccasion && REWARDS[type].tier !== 'standard' ? SPECIAL_TIER_BOOST : 1
    return { type, prior, engagement, multiplier, weight: prior * multiplier * boost, share: 0, eligible: eligible.includes(type), stats }
  })
  const total = rows.filter((r) => r.eligible).reduce((a, r) => a + r.weight, 0) || 1
  return rows.map((r) => ({ ...r, share: r.eligible ? r.weight / total : 0 }))
}

// ─── The pick ───────────────────────────────────────────────────────────────

export interface PickerInput {
  bookingValue: number
  currency: string
  /** Number of bookings this customer made BEFORE this one. */
  priorBookings: number
  /** Local drop-off hour, 0–23. */
  dropOffHour: number
  specialOccasion: boolean
  /** Demo control: guarantee a win (still fully scored & explained). */
  forceLucky?: boolean
  /** Inject randomness for tests / reproducible demos. */
  rng?: () => number
}

export interface Factor {
  key: string
  label: string
  detail: string
  points: number
}

export interface PickResult {
  id: string
  at: string
  lucky: boolean
  forced: boolean
  score: number
  threshold: number
  factors: Factor[]
  winRateTarget: number
  observedWinRate: number
  specialOccasion: boolean
  reward?: RewardType
  /** How the reward was chosen: weighted (exploit) or uniform (explore). */
  strategy?: 'exploit' | 'explore'
  /** The weights as they were at decision time. */
  weights: LearnedWeight[]
  rewardRolls?: { strategyRoll: number; rewardRoll: number }
}

export function pickLucky(input: PickerInput, state: LearningState): PickResult {
  const rng = input.rng ?? Math.random
  const factors: Factor[] = []

  factors.push({ key: 'base', label: 'Base chance', detail: 'Everyone starts here', points: BASE_POINTS })

  // Customer history: acquisition vs. retention.
  const pb = input.priorBookings
  const customerPts = pb === 0 ? 18 : pb <= 2 ? 12 : 6
  factors.push({
    key: 'customer',
    label: pb === 0 ? 'First-time customer' : pb <= 2 ? 'Returning customer' : 'Loyal regular',
    detail: pb === 0 ? 'Welcome boost — make the first stash memorable' : `${pb} previous booking${pb === 1 ? '' : 's'} — nudge the next return`,
    points: customerPts,
  })

  // Booking value: 1 point per 3 currency units, capped at 15.
  const valuePts = Math.min(15, Math.round(input.bookingValue / 3))
  factors.push({
    key: 'value',
    label: 'Booking value',
    detail: `${input.currency}${input.bookingValue.toFixed(2)} → 1 pt per ${input.currency}3 (max 15)`,
    points: valuePts,
  })

  // Time of day: off-peak drop-offs help spread demand across the day.
  const h = input.dropOffHour
  const offPeak = h < 10 || h >= 18
  factors.push({
    key: 'time',
    label: offPeak ? 'Off-peak drop-off' : 'Peak-time drop-off',
    detail: `Drop-off at ${String(h).padStart(2, '0')}:00 — ${offPeak ? 'quieter hours get a boost' : '10:00–18:00 is busiest'}`,
    points: offPeak ? 8 : 0,
  })

  // Win-rate controller: steer observed win rate toward the target.
  const target = input.specialOccasion ? WIN_RATE_TARGET_SPECIAL : WIN_RATE_TARGET
  const observed = state.picks > 0 ? state.wins / state.picks : target
  const ctrl = Math.round(clamp((target - observed) * CONTROLLER_GAIN, -CONTROLLER_CAP, CONTROLLER_CAP))
  factors.push({
    key: 'controller',
    label: 'Win-rate balancer',
    detail: `Observed ${pct(observed)} vs target ${pct(target)} over ${state.picks} pick${state.picks === 1 ? '' : 's'}`,
    points: ctrl,
  })

  if (input.specialOccasion) {
    factors.push({ key: 'special', label: 'Special occasion mode', detail: 'Celebration boost is ON', points: SPECIAL_BOOST })
  }

  const luck = Math.round(rng() * RANDOMNESS_RANGE)
  factors.push({ key: 'random', label: 'A pinch of luck', detail: `Random 0–${RANDOMNESS_RANGE} — keeps it genuinely lucky`, points: luck })

  const score = clamp(factors.reduce((a, f) => a + f.points, 0), 0, 100)
  const forced = !!input.forceLucky && score < LUCK_THRESHOLD
  const lucky = score >= LUCK_THRESHOLD || !!input.forceLucky

  // Which rewards are on the table for this pick?
  const eligible = REWARD_TYPES.filter((t) => {
    const tier = REWARDS[t].tier
    if (tier === 'standard') return true
    if (tier === 'big') return input.specialOccasion || score >= BIG_PRIZE_SCORE
    return input.specialOccasion // 'special' tier
  })
  const weights = learnedWeights(state, eligible, input.specialOccasion)

  const base: PickResult = {
    id: `pick_${Date.now().toString(36)}${Math.floor(rng() * 1e6).toString(36)}`,
    at: new Date().toISOString(),
    lucky, forced, score, threshold: LUCK_THRESHOLD, factors,
    winRateTarget: target, observedWinRate: observed,
    specialOccasion: input.specialOccasion, weights,
  }
  if (!lucky) return base

  const strategyRoll = rng()
  const rewardRoll = rng()
  const strategy = strategyRoll < EXPLORE_RATE ? 'explore' : 'exploit'
  const reward = strategy === 'explore'
    ? eligible[Math.floor(rewardRoll * eligible.length)]
    : weightedChoice(weights.filter((w) => w.eligible), rewardRoll)

  return { ...base, reward, strategy, rewardRolls: { strategyRoll, rewardRoll } }
}

/** Apply a pick's result to the learning state (counts the pick, the win, and "shown"). */
export function recordPick(state: LearningState, pick: PickResult): LearningState {
  let next: LearningState = { ...state, picks: state.picks + 1, wins: state.wins + (pick.lucky ? 1 : 0) }
  if (pick.reward) next = recordOutcome(next, pick.reward, 'shown')
  return next
}

// ─── Simulation: fast-forward learning with synthetic customers ─────────────

/**
 * Hidden "true" customer propensities per reward. The picker never reads
 * these directly — it only sees outcomes — so the demo shows it discovering
 * that e.g. "20% off next time" drives far more return visits than an extra hour.
 * SYNTHETIC DEMO DATA.
 */
const TRUE_PROPENSITY: Record<RewardType, { claim: number; comeBack: number; share: number }> = {
  extra_hour: { claim: 0.7, comeBack: 0.08, share: 0.05 },
  pct10_next: { claim: 0.75, comeBack: 0.3, share: 0.08 },
  pct20_next: { claim: 0.85, comeBack: 0.45, share: 0.15 },
  free_day: { claim: 0.95, comeBack: 0.6, share: 0.35 },
  free_month: { claim: 0.97, comeBack: 0.7, share: 0.55 },
  branded_tote: { claim: 0.8, comeBack: 0.15, share: 0.6 },
}

export function simulateCustomers(state: LearningState, n: number, specialOccasion: boolean, rng = Math.random): LearningState {
  let s = state
  for (let i = 0; i < n; i++) {
    const pick = pickLucky(
      {
        bookingValue: 6 + rng() * 40,
        currency: '£',
        priorBookings: Math.floor(rng() * 4),
        dropOffHour: 7 + Math.floor(rng() * 14),
        specialOccasion,
        rng,
      },
      s,
    )
    s = recordPick(s, pick)
    if (!pick.reward) continue
    const p = TRUE_PROPENSITY[pick.reward]
    if (rng() < p.claim) {
      s = recordOutcome(s, pick.reward, 'claimed')
      if (rng() < p.comeBack) s = recordOutcome(s, pick.reward, 'cameBack')
      if (rng() < p.share) s = recordOutcome(s, pick.reward, 'shared')
    }
  }
  return { ...s, simulated: s.simulated + n }
}

// ─── helpers ────────────────────────────────────────────────────────────────

function weightedChoice(rows: LearnedWeight[], roll: number): RewardType {
  const total = rows.reduce((a, r) => a + r.weight, 0)
  let x = roll * total
  for (const r of rows) {
    x -= r.weight
    if (x <= 0) return r.type
  }
  return rows[rows.length - 1].type
}

function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n))
}

export const pct = (x: number) => `${Math.round(x * 100)}%`
