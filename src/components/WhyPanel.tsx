import {
  BASELINE, EXPLORE_RATE, LEARNING_RATE, PRIOR_SUCCESS, PRIOR_TRIALS, REWARDS, REWARD_TYPES, SPECIAL_TIER_BOOST,
  learnedWeights, pct, type PickResult, type RewardType,
} from '../lib/luckyPicker'
import { actions, useStore } from '../lib/store'

/** "Why this pick?" — score breakdown for one Lucky Stash decision. */
export function ScoreBreakdown({ pick }: { pick: PickResult }) {
  const maxPts = Math.max(...pick.factors.map((f) => Math.abs(f.points)), 1)
  return (
    <section className="space-y-4 text-sm">
      <div className="flex items-center justify-between">
        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${pick.lucky ? 'bg-gold-400 text-blue-950' : 'bg-white/10 text-gray-300'}`}>
          {pick.lucky ? 'LUCKY' : 'NOT THIS TIME'}{pick.forced && ' · forced'}
        </span>
        <span className="font-mono text-xs text-gray-400">{pick.id}</span>
      </div>
      <div>
        <div className="relative mt-5 h-3 rounded-full bg-white/10">
          <div className={`h-3 rounded-full ${pick.lucky ? 'bg-gradient-to-r from-blue-500 to-gold-400' : 'bg-gray-400'}`} style={{ width: `${pick.score}%` }} />
          <div className="absolute -top-1 h-5 w-0.5 bg-gold-400" style={{ left: `${pick.threshold}%` }} />
          <span className="absolute -top-5 -translate-x-1/2 text-[10px] text-gold-400" style={{ left: `${pick.threshold}%` }}>threshold {pick.threshold}</span>
        </div>
      </div>
      <ul className="space-y-2">
        {pick.factors.map((f) => (
          <li key={f.key}>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white">{f.label}</span>
              <span className={`font-mono font-bold ${f.points < 0 ? 'text-red-300' : 'text-blue-300'}`}>{f.points >= 0 ? '+' : ''}{f.points}</span>
            </div>
            <div className="mt-0.5 flex items-center gap-2 text-xs text-gray-400">
              <span className="inline-block h-1.5 shrink-0 rounded-full" style={{ width: `${(Math.abs(f.points) / maxPts) * 60}px`, background: f.points < 0 ? '#ff85a1' : '#53b1fd' }} />
              {f.detail}
            </div>
          </li>
        ))}
        <li className="flex items-center justify-between border-t border-white/10 pt-2">
          <span className="font-bold text-white">Total score</span>
          <span className="font-mono font-bold text-white">{pick.score}</span>
        </li>
      </ul>
      <p className="text-xs text-gray-400">
        {pick.lucky ? `≥ ${pick.threshold} → lucky.` : `< ${pick.threshold} → no reward.`}{pick.forced && ' Win forced by the "Always lucky" demo toggle.'} Win-rate target {pct(pick.winRateTarget)}{pick.specialOccasion && ' (special occasion)'} · observed {pct(pick.observedWinRate)} before this pick.
      </p>
      {pick.reward && (
        <p className="rounded-lg bg-white/5 p-3 text-xs text-gray-300">
          Reward: <b className="text-white">{REWARDS[pick.reward].emoji} {REWARDS[pick.reward].title}</b> —{' '}
          {pick.strategy === 'explore'
            ? <>explore draw ({pct(EXPLORE_RATE)} chance to try a random reward so the picker keeps learning).</>
            : <>weighted draw; it held {pct(pick.weights.find((w) => w.type === pick.reward)!.share)} of the eligible weight.</>}
        </p>
      )}
    </section>
  )
}

/** Learned reward weights + learning-loop controls. */
export function LearnedWeights({ eligible = REWARD_TYPES, specialOccasion = false, highlight }: { eligible?: RewardType[]; specialOccasion?: boolean; highlight?: RewardType }) {
  const learning = useStore((s) => s.learning)
  const live = learnedWeights(learning, eligible, specialOccasion)
  const maxW = Math.max(...live.map((w) => w.weight), 0.01)
  return (
    <section className="space-y-3 text-sm">
      <ul className="space-y-2.5">
        {live.map((w) => (
          <li key={w.type} className={`${w.eligible ? '' : 'opacity-40'} ${w.type === highlight ? 'text-gold-400' : 'text-white'}`}>
            <div className="flex items-center justify-between text-xs">
              <span className="truncate">{REWARDS[w.type].emoji} {REWARDS[w.type].title}{!w.eligible && ' (locked)'}</span>
              <span className="font-mono">{w.weight.toFixed(2)} <span className={w.multiplier > 1.001 ? 'text-green-500' : w.multiplier < 0.999 ? 'text-red-300' : 'text-gray-400'}>×{w.multiplier.toFixed(2)}</span></span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-white/10"><div className="h-1.5 rounded-full bg-blue-400 transition-all duration-500" style={{ width: `${(w.weight / maxW) * 100}%` }} /></div>
            <p className="mt-0.5 font-mono text-[10px] text-gray-400">shown {w.stats.shown} · claimed {w.stats.claimed} · came back {w.stats.cameBack} · shared {w.stats.shared}</p>
          </li>
        ))}
      </ul>
      <p className="text-[11px] leading-relaxed text-gray-400">
        engagement = (claimed + 3·came back + 2·shared + {PRIOR_SUCCESS}) ÷ (shown + {PRIOR_TRIALS}) · multiplier = 1 + {LEARNING_RATE}·(engagement − {BASELINE}) · weight = prior × multiplier{specialOccasion && ` × ${SPECIAL_TIER_BOOST} for jackpot prizes`}.
      </p>
      <div className="flex flex-wrap items-center gap-2 rounded-lg bg-white/5 p-3">
        <span className="mr-auto text-xs text-gray-300">
          <b>{learning.picks}</b> picks · <b>{learning.wins}</b> wins{learning.simulated > 0 && <> · {learning.simulated} simulated</>}
          <span className="ml-1.5 rounded bg-gold-400/20 px-1 text-gold-400">synthetic demo data</span>
        </span>
        <button onClick={() => actions.simulate(50)} className="rounded-full bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500">⚡ Simulate 50 customers</button>
        <button onClick={() => actions.resetLearning()} className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20">Reset learning</button>
      </div>
    </section>
  )
}
