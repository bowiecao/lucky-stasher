/**
 * Lucky Stash — the (mock) "AI picker".
 * =====================================
 *
 * Lucky Stash is a LOTTERY, not a loyalty scheme: nobody earns anything.
 * For each booking the picker makes three transparent, explainable calls:
 *
 *   1. WHO   — does this booking get a scratch-card ticket at all?
 *   2. WHEN  — is the ticket scratched BEFORE payment (prizes apply to THIS
 *              order) or AFTER payment on the confirmation page (prizes are
 *              for the NEXT stash)?
 *   3. WIN?  — the ticket's odds are computed, then a random number is drawn.
 *              Win if roll < odds. Losing is a real, common outcome.
 *              If it wins, WHICH prize is a weighted draw whose weights are
 *              learned from how customers respond to each prize.
 *
 * Every step is an explicit probability built from named factors, plus the
 * actual random roll, so the "Why this pick?" panel can show exactly what
 * happened. Pure functions only — persistence lives in `store.ts`.
 *
 * ─── 1 & 2: ticket + timing ─────────────────────────────────────────────────
 *
 *   P(ticket) = 60% base (+15% first booking, +25% special occasion), max 95%
 *   P(before) = 50% base
 *             + 20% first booking   (win them over on this order)
 *             − 15% has booked before (give them a reason to come back → after)
 *             + 10% bigger basket   (≥ 15 in local currency)
 *             forced to 0% if a prize from an earlier draw is already being
 *             applied to this order (one prize per order)
 *
 * ─── 3: the draw ────────────────────────────────────────────────────────────
 *
 *   odds = 25% base
 *        + first booking +8% / booked before +5%
 *        + basket size (+1% per 5 currency units, max +6%)
 *        + off-peak drop-off +4%
 *        + win-rate balancer ±10%  (steers the observed win rate to the target)
 *        + special occasion +25%
 *        clamped to 5%–90%;   won = roll < odds
 *
 * ─── Prize selection (a tiny multi-armed bandit) ────────────────────────────
 *
 *   engagement(p) = (claimed + 3·cameBack + 2·shared + 1) / (shown + 2)
 *   weight(p)     = prior(p) · clamp(1 + 0.8·(engagement − 0.5), 0.25, 3)
 *                   (× 4 for jackpot / occasion prizes in special-occasion mode)
 *   With 10% probability a prize is picked uniformly instead (explore).
 */

// ─── Tunables ───────────────────────────────────────────────────────────────

export const TICKET_BASE = 0.6
export const BEFORE_BASE = 0.5
export const ODDS_BASE = 0.25
export const ODDS_MIN = 0.05
export const ODDS_MAX = 0.9
export const WIN_RATE_TARGET = 0.3
export const WIN_RATE_TARGET_SPECIAL = 0.6
export const BALANCER_GAIN = 0.5
export const BALANCER_CAP = 0.1
export const SPECIAL_ODDS_BOOST = 0.25
export const BIG_BASKET = 15

export const PRIOR_SUCCESS = 1
export const PRIOR_TRIALS = 2
export const BASELINE = PRIOR_SUCCESS / PRIOR_TRIALS
export const LEARNING_RATE = 0.8
export const MIN_MULT = 0.25
export const MAX_MULT = 3
export const EXPLORE_RATE = 0.1
export const SPECIAL_POOL_BOOST = 4

// ─── Prize catalogue ────────────────────────────────────────────────────────

export type Moment = 'before' | 'after'
export type PrizeType =
  | 'hour_now' | 'pct10_now' | 'pct20_now' | 'free_now'
  | 'pct10_next' | 'pct20_next' | 'free_next' | 'free_month' | 'branded_tote'
export type Pool = 'everyday' | 'jackpot' | 'occasion'

export interface PrizeDef {
  type: PrizeType
  moment: Moment
  title: string
  subtitle: string
  emoji: string
  pool: Pool
  prior: number
  applies: 'this_booking' | 'next_booking' | 'prize'
  pctOff?: number
  extraHour?: boolean
}

export const PRIZES: Record<PrizeType, PrizeDef> = {
  hour_now: { type: 'hour_now', moment: 'before', title: 'A free extra hour', subtitle: 'Pick up 1 hour later on this booking — on us.', emoji: '⏰', pool: 'everyday', prior: 1, applies: 'this_booking', extraHour: true },
  pct10_now: { type: 'pct10_now', moment: 'before', title: '10% off this booking', subtitle: 'Taken off your whole total right now.', emoji: '🎟️', pool: 'everyday', prior: 1, applies: 'this_booking', pctOff: 10 },
  pct20_now: { type: 'pct20_now', moment: 'before', title: '20% off this booking', subtitle: 'Taken off your whole total right now.', emoji: '💸', pool: 'everyday', prior: 0.6, applies: 'this_booking', pctOff: 20 },
  free_now: { type: 'free_now', moment: 'before', title: 'This stash is FREE', subtitle: 'Your whole booking is on us today — fees included.', emoji: '🎁', pool: 'jackpot', prior: 0.2, applies: 'this_booking', pctOff: 100 },
  pct10_next: { type: 'pct10_next', moment: 'after', title: '10% off your next stash', subtitle: 'Saved to My prizes — applied automatically next time.', emoji: '🎟️', pool: 'everyday', prior: 1, applies: 'next_booking', pctOff: 10 },
  pct20_next: { type: 'pct20_next', moment: 'after', title: '20% off your next stash', subtitle: 'Saved to My prizes — applied automatically next time.', emoji: '💸', pool: 'everyday', prior: 0.6, applies: 'next_booking', pctOff: 20 },
  free_next: { type: 'free_next', moment: 'after', title: 'Your next stash is FREE', subtitle: 'Your whole next booking is on us — fees included.', emoji: '🎁', pool: 'jackpot', prior: 0.25, applies: 'next_booking', pctOff: 100 },
  free_month: { type: 'free_month', moment: 'after', title: 'A free month of stashing', subtitle: 'Lucky Week jackpot — 30 days of free storage.', emoji: '🏆', pool: 'occasion', prior: 0.25, applies: 'prize' },
  branded_tote: { type: 'branded_tote', moment: 'after', title: 'Limited-edition Stasher tote', subtitle: 'Lucky Week prize — posted to you.', emoji: '👜', pool: 'occasion', prior: 0.5, applies: 'prize' },
}
export const PRIZE_TYPES = Object.keys(PRIZES) as PrizeType[]

// ─── Learning state ─────────────────────────────────────────────────────────

export interface PrizeStats { shown: number; claimed: number; cameBack: number; shared: number }
export interface LearningState {
  version: 3
  draws: number
  wins: number
  stats: Record<PrizeType, PrizeStats>
  simulated: number
}
export function emptyLearning(): LearningState {
  const stats = {} as Record<PrizeType, PrizeStats>
  for (const t of PRIZE_TYPES) stats[t] = { shown: 0, claimed: 0, cameBack: 0, shared: 0 }
  return { version: 3, draws: 0, wins: 0, stats, simulated: 0 }
}
export type Outcome = keyof PrizeStats
export function recordOutcome(state: LearningState, type: PrizeType, outcome: Outcome): LearningState {
  const s = state.stats[type]
  return { ...state, stats: { ...state.stats, [type]: { ...s, [outcome]: s[outcome] + 1 } } }
}

// ─── Learned weights ────────────────────────────────────────────────────────

export interface LearnedWeight {
  type: PrizeType
  prior: number
  engagement: number
  multiplier: number
  weight: number
  share: number // chance of being the prize, among this draw's eligible prizes
  eligible: boolean
  stats: PrizeStats
}
export const engagementOf = (s: PrizeStats) => (s.claimed + 3 * s.cameBack + 2 * s.shared + PRIOR_SUCCESS) / (s.shown + PRIOR_TRIALS)

export function eligiblePrizes(moment: Moment, specialOccasion: boolean): PrizeType[] {
  return PRIZE_TYPES.filter((t) => PRIZES[t].moment === moment && (PRIZES[t].pool !== 'occasion' || specialOccasion))
}

export function learnedWeights(state: LearningState, eligible: PrizeType[], specialOccasion = false): LearnedWeight[] {
  const rows = PRIZE_TYPES.map((type) => {
    const stats = state.stats[type]
    const engagement = engagementOf(stats)
    const multiplier = clamp(1 + LEARNING_RATE * (engagement - BASELINE), MIN_MULT, MAX_MULT)
    const boost = specialOccasion && PRIZES[type].pool !== 'everyday' ? SPECIAL_POOL_BOOST : 1
    const prior = PRIZES[type].prior
    return { type, prior, engagement, multiplier, weight: prior * multiplier * boost, share: 0, eligible: eligible.includes(type), stats }
  })
  const total = rows.filter((r) => r.eligible).reduce((a, r) => a + r.weight, 0) || 1
  return rows.map((r) => ({ ...r, share: r.eligible ? r.weight / total : 0 }))
}

// ─── Shared types ───────────────────────────────────────────────────────────

/** A named contribution to a probability, e.g. +0.08 = "+8%". */
export interface Factor { key: string; label: string; detail: string; delta: number }

export interface CustomerContext {
  bookingValue: number
  currency: string
  priorBookings: number // bookings made before this one
  dropOffHour: number
  specialOccasion: boolean
  /** A prize from an earlier draw is already being applied to this order. */
  hasPrizeToApply: boolean
  forceLucky?: boolean
  forceMoment?: Moment
  rng?: () => number
}

// ─── 1 & 2: WHO gets a ticket, and WHEN ─────────────────────────────────────

export interface TimingDecision {
  id: string
  at: string
  moment: Moment | 'none'
  pTicket: number
  ticketRoll: number
  ticketFactors: Factor[]
  pBefore: number
  momentRoll: number
  momentFactors: Factor[]
  forced?: string
}

export function decideTiming(c: CustomerContext): TimingDecision {
  const rng = c.rng ?? Math.random
  const first = c.priorBookings === 0

  const ticketFactors: Factor[] = [{ key: 'base', label: 'Base ticket chance', detail: 'Share of bookings that get a scratch card', delta: TICKET_BASE }]
  if (first) ticketFactors.push({ key: 'first', label: 'First booking', detail: 'Make a first stash memorable', delta: 0.15 })
  if (c.specialOccasion) ticketFactors.push({ key: 'special', label: 'Special occasion', detail: 'Lucky Week: more tickets out', delta: 0.25 })
  const pTicket = clamp(sum(ticketFactors), 0, 0.95)

  const momentFactors: Factor[] = [{ key: 'base', label: 'Even split', detail: 'Before vs after payment', delta: BEFORE_BASE }]
  if (first) momentFactors.push({ key: 'first', label: 'First booking', detail: 'Win them over on this order → before', delta: 0.2 })
  else momentFactors.push({ key: 'repeat', label: 'Has booked before', detail: 'Give a reason to come back → after', delta: -0.15 })
  if (c.bookingValue >= BIG_BASKET) momentFactors.push({ key: 'basket', label: 'Bigger basket', detail: `${c.currency}${c.bookingValue.toFixed(2)} ≥ ${c.currency}${BIG_BASKET} → before`, delta: 0.1 })
  let pBefore = clamp(sum(momentFactors), 0.1, 0.9)
  if (c.hasPrizeToApply) {
    momentFactors.push({ key: 'prize', label: 'Prize already on this order', detail: 'One prize per order → after', delta: -pBefore })
    pBefore = 0
  }

  const ticketRoll = rng()
  const momentRoll = rng()
  let moment: TimingDecision['moment'] = ticketRoll < pTicket ? (momentRoll < pBefore ? 'before' : 'after') : 'none'
  let forced: string | undefined
  if (c.forceMoment && !(c.forceMoment === 'before' && c.hasPrizeToApply)) { moment = c.forceMoment; forced = `timing forced to "${c.forceMoment}" (demo)` }
  else if (c.forceLucky && moment === 'none') { moment = momentRoll < pBefore ? 'before' : 'after'; forced = 'ticket forced by "Always lucky" (demo)' }

  return { id: uid('t'), at: new Date().toISOString(), moment, pTicket, ticketRoll, ticketFactors, pBefore, momentRoll, momentFactors, forced }
}

// ─── 3: the draw ────────────────────────────────────────────────────────────

export interface Draw {
  id: string
  at: string
  moment: Moment
  timing: TimingDecision
  odds: number
  roll: number
  won: boolean
  forced: boolean
  factors: Factor[]
  winRateTarget: number
  observedWinRate: number
  specialOccasion: boolean
  prize?: PrizeType
  strategy?: 'exploit' | 'explore'
  weights: LearnedWeight[]
}

export function runDraw(c: CustomerContext, state: LearningState, timing: TimingDecision): Draw {
  const rng = c.rng ?? Math.random
  const moment: Moment = timing.moment === 'before' ? 'before' : 'after'
  const factors: Factor[] = [{ key: 'base', label: 'Base odds', detail: 'Every ticket starts here', delta: ODDS_BASE }]
  factors.push(c.priorBookings === 0
    ? { key: 'customer', label: 'First booking', detail: 'A little welcome luck', delta: 0.08 }
    : { key: 'customer', label: 'Has booked before', detail: `${c.priorBookings} earlier booking${c.priorBookings === 1 ? '' : 's'}`, delta: 0.05 })
  factors.push({ key: 'basket', label: 'Basket size', detail: `${c.currency}${c.bookingValue.toFixed(2)} → +1% per ${c.currency}5 (max +6%)`, delta: Math.min(0.06, Math.floor(c.bookingValue / 5) / 100) })
  const offPeak = c.dropOffHour < 10 || c.dropOffHour >= 18
  factors.push({ key: 'time', label: offPeak ? 'Off-peak drop-off' : 'Peak-time drop-off', detail: `${String(c.dropOffHour).padStart(2, '0')}:00 — ${offPeak ? 'quieter hours get a nudge' : '10:00–18:00 is busiest'}`, delta: offPeak ? 0.04 : 0 })
  const target = c.specialOccasion ? WIN_RATE_TARGET_SPECIAL : WIN_RATE_TARGET
  const observed = state.draws > 0 ? state.wins / state.draws : target
  factors.push({ key: 'balancer', label: 'Win-rate balancer', detail: `Observed ${pct(observed)} vs target ${pct(target)} over ${state.draws} draw${state.draws === 1 ? '' : 's'}`, delta: round(clamp((target - observed) * BALANCER_GAIN, -BALANCER_CAP, BALANCER_CAP)) })
  if (c.specialOccasion) factors.push({ key: 'special', label: 'Special occasion', detail: 'Lucky Week odds boost', delta: SPECIAL_ODDS_BOOST })

  const odds = clamp(sum(factors), ODDS_MIN, ODDS_MAX)
  const roll = rng()
  const won = roll < odds || !!c.forceLucky
  const eligible = eligiblePrizes(moment, c.specialOccasion)
  const weights = learnedWeights(state, eligible, c.specialOccasion)
  const base: Draw = {
    id: uid('d'), at: new Date().toISOString(), moment, timing, odds, roll, won, forced: won && roll >= odds, factors,
    winRateTarget: target, observedWinRate: observed, specialOccasion: c.specialOccasion, weights,
  }
  if (!won) return base
  const strategy = rng() < EXPLORE_RATE ? 'explore' : 'exploit'
  const r = rng()
  const prize = strategy === 'explore' ? eligible[Math.floor(r * eligible.length)] : weightedChoice(weights.filter((w) => w.eligible), r)
  return { ...base, prize, strategy }
}

/** Count the draw (feeds the balancer) and the prize being shown. */
export function recordDraw(state: LearningState, d: Draw): LearningState {
  let next: LearningState = { ...state, draws: state.draws + 1, wins: state.wins + (d.won ? 1 : 0) }
  if (d.prize) next = recordOutcome(next, d.prize, 'shown')
  return next
}

// ─── Simulation: fast-forward learning with synthetic customers ─────────────

/** Hidden "true" customer behaviour per prize. SYNTHETIC DEMO DATA. */
const TRUE_PROPENSITY: Record<PrizeType, { claim: number; comeBack: number; share: number }> = {
  hour_now: { claim: 0.8, comeBack: 0.08, share: 0.05 },
  pct10_now: { claim: 0.92, comeBack: 0.12, share: 0.06 },
  pct20_now: { claim: 0.95, comeBack: 0.18, share: 0.12 },
  free_now: { claim: 0.98, comeBack: 0.35, share: 0.45 },
  pct10_next: { claim: 0.75, comeBack: 0.3, share: 0.08 },
  pct20_next: { claim: 0.85, comeBack: 0.45, share: 0.15 },
  free_next: { claim: 0.95, comeBack: 0.6, share: 0.35 },
  free_month: { claim: 0.97, comeBack: 0.7, share: 0.55 },
  branded_tote: { claim: 0.8, comeBack: 0.15, share: 0.6 },
}

export function simulateCustomers(state: LearningState, n: number, specialOccasion: boolean, rng = Math.random): LearningState {
  let s = state
  for (let i = 0; i < n; i++) {
    const c: CustomerContext = {
      bookingValue: 4 + rng() * 30, currency: '£', priorBookings: Math.floor(rng() * 4),
      dropOffHour: 7 + Math.floor(rng() * 14), specialOccasion, hasPrizeToApply: false, rng,
    }
    const timing = decideTiming(c)
    if (timing.moment === 'none') continue
    const d = runDraw(c, s, timing)
    s = recordDraw(s, d)
    if (!d.prize) continue
    const p = TRUE_PROPENSITY[d.prize]
    if (rng() < p.claim) {
      s = recordOutcome(s, d.prize, 'claimed')
      if (rng() < p.comeBack) s = recordOutcome(s, d.prize, 'cameBack')
      if (rng() < p.share) s = recordOutcome(s, d.prize, 'shared')
    }
  }
  return { ...s, simulated: s.simulated + n }
}

// ─── helpers ────────────────────────────────────────────────────────────────

function weightedChoice(rows: LearnedWeight[], roll: number): PrizeType {
  const total = rows.reduce((a, r) => a + r.weight, 0)
  let x = roll * total
  for (const r of rows) { x -= r.weight; if (x <= 0) return r.type }
  return rows[rows.length - 1].type
}
const sum = (f: Factor[]) => f.reduce((a, x) => a + x.delta, 0)
const round = (n: number) => Math.round(n * 100) / 100
function clamp(n: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, n)) }
const uid = (p: string) => `${p}_${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`

export const pct = (x: number) => `${Math.round(x * 100)}%`
export const signedPct = (x: number) => `${x >= 0 ? '+' : '−'}${Math.abs(Math.round(x * 100))}%`
/** "about 1 in 3" — lottery-style odds. */
export const oneIn = (p: number) => (p >= 0.5 ? `about ${Math.round(p * 10)} in 10` : `about 1 in ${Math.max(2, Math.round(1 / p))}`)
