import { useState } from 'react'
import {
  BASELINE, EXPLORE_RATE, LEARNING_RATE, PRIOR_SUCCESS, PRIOR_TRIALS, REWARDS, SPECIAL_TIER_BOOST, learnedWeights, pct,
  type PickResult,
} from '../lib/luckyPicker'
import { actions, useStore } from '../lib/store'

/** "Why this pick?" — the transparency / debug panel for the Lucky Stash picker. */
export default function WhyPanel({ pick, defaultOpen = false }: { pick: PickResult; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  const learning = useStore((s) => s.learning)
  const eligible = pick.weights.filter((w) => w.eligible).map((w) => w.type)
  const live = learnedWeights(learning, eligible, pick.specialOccasion)
  const maxW = Math.max(...live.map((w) => w.weight), 0.01)
  const maxPts = Math.max(...pick.factors.map((f) => Math.abs(f.points)), 1)

  return (
    <div className="overflow-hidden rounded-2xl bg-slate-900 text-slate-100 ring-1 ring-black/10">
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between px-4 py-3 text-left" aria-expanded={open}>
        <span className="flex items-center gap-2 text-sm font-bold">
          <span className="grid h-6 w-6 place-items-center rounded-md bg-brand-500/20 text-brand-300">?</span>
          Why this pick?
          <span className="hidden sm:inline font-normal text-slate-400">— how the Lucky Stash picker decided</span>
        </span>
        <span className="flex items-center gap-3 text-xs">
          <span className={`rounded-full px-2 py-0.5 font-bold ${pick.lucky ? 'bg-brand-500 text-white' : 'bg-slate-700 text-slate-300'}`}>
            score {pick.score} / {pick.threshold}
          </span>
          <span className={`transition ${open ? 'rotate-180' : ''}`}>▾</span>
        </span>
      </button>

      {open && (
        <div className="space-y-6 border-t border-white/10 px-4 py-5 text-sm animate-fade-up">
          {/* 1. Score */}
          <section>
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">1 · Luck score</h4>
            <div className="relative h-3 rounded-full bg-slate-700">
              <div className={`h-3 rounded-full ${pick.lucky ? 'bg-gradient-to-r from-brand-500 to-brand-300' : 'bg-slate-400'}`} style={{ width: `${pick.score}%` }} />
              <div className="absolute -top-1 h-5 w-0.5 bg-amber-300" style={{ left: `${pick.threshold}%` }} />
              <span className="absolute -top-5 -translate-x-1/2 text-[10px] text-amber-300" style={{ left: `${pick.threshold}%` }}>threshold {pick.threshold}</span>
            </div>
            <ul className="mt-4 space-y-1.5">
              {pick.factors.map((f) => (
                <li key={f.key} className="grid grid-cols-[1fr_auto] items-center gap-x-3 sm:grid-cols-[180px_1fr_44px]">
                  <span className="font-semibold">{f.label}</span>
                  <span className="order-3 col-span-2 text-xs text-slate-400 sm:order-none sm:col-span-1">
                    <span className="mr-2 inline-block h-1.5 rounded-full align-middle bg-brand-400" style={{ width: `${(Math.abs(f.points) / maxPts) * 80}px`, background: f.points < 0 ? '#fb7185' : undefined }} />
                    {f.detail}
                  </span>
                  <span className={`text-right font-mono font-bold ${f.points < 0 ? 'text-rose-300' : 'text-brand-300'}`}>{f.points >= 0 ? '+' : ''}{f.points}</span>
                </li>
              ))}
              <li className="grid grid-cols-[1fr_auto] border-t border-white/10 pt-1.5 sm:grid-cols-[180px_1fr_44px]">
                <span className="font-bold">Total</span>
                <span className="hidden sm:block text-xs text-slate-400">{pick.lucky ? `≥ ${pick.threshold} → lucky!` : `< ${pick.threshold} → not this time`}{pick.forced && ' (forced by "Always lucky" demo toggle)'}</span>
                <span className="text-right font-mono font-bold">{pick.score}</span>
              </li>
            </ul>
            <p className="mt-2 text-xs text-slate-400">
              Win-rate target {pct(pick.winRateTarget)}{pick.specialOccasion && ' (special occasion)'} · observed so far {pct(pick.observedWinRate)}. The balancer nudges scores so the programme stays on budget.
            </p>
          </section>

          {/* 2. Reward selection */}
          <section>
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">2 · Reward selection (learned weights)</h4>
            {pick.reward ? (
              <p className="mb-3 text-xs text-slate-300">
                Picked <b className="text-white">{REWARDS[pick.reward].emoji} {REWARDS[pick.reward].title}</b> by{' '}
                {pick.strategy === 'explore'
                  ? <>exploring — a {pct(EXPLORE_RATE)} chance to try a random reward so we keep learning.</>
                  : <>weighted draw — it had a {pct(pick.weights.find((w) => w.type === pick.reward)!.share)} share of the eligible weight.</>}
              </p>
            ) : (
              <p className="mb-3 text-xs text-slate-400">No reward drawn this time. Here is what the draw would have used:</p>
            )}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-xs">
                <thead className="text-slate-400">
                  <tr className="text-left">
                    <th className="py-1 font-semibold">Reward</th>
                    <th className="font-semibold">Learned weight</th>
                    <th className="text-right font-semibold">×mult</th>
                    <th className="text-right font-semibold" title="shown / claimed / came back / shared">shown · claim · back · share</th>
                  </tr>
                </thead>
                <tbody>
                  {live.map((w) => (
                    <tr key={w.type} className={`${w.eligible ? '' : 'opacity-35'} ${w.type === pick.reward ? 'text-amber-200' : ''}`}>
                      <td className="py-1.5 pr-2 whitespace-nowrap">{REWARDS[w.type].emoji} {REWARDS[w.type].title}{!w.eligible && <span className="ml-1 text-[10px]">(locked)</span>}</td>
                      <td className="pr-2">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-28 rounded-full bg-slate-700">
                            <div className="h-2 rounded-full bg-brand-400 transition-all duration-500" style={{ width: `${(w.weight / maxW) * 100}%` }} />
                          </div>
                          <span className="font-mono">{w.weight.toFixed(2)}</span>
                        </div>
                      </td>
                      <td className={`text-right font-mono ${w.multiplier > 1.001 ? 'text-brand-300' : w.multiplier < 0.999 ? 'text-rose-300' : ''}`}>{w.multiplier.toFixed(2)}</td>
                      <td className="text-right font-mono text-slate-300">{w.stats.shown} · {w.stats.claimed} · {w.stats.cameBack} · {w.stats.shared}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
              engagement = (claimed + 3·came back + 2·shared + {PRIOR_SUCCESS}) ÷ (shown + {PRIOR_TRIALS}); multiplier = 1 + {LEARNING_RATE}·(engagement − {BASELINE}); weight = prior × multiplier{pick.specialOccasion && <> × {SPECIAL_TIER_BOOST} for jackpot prizes (special occasion)</>}.
              Repeat bookings count most. Weights update live as outcomes arrive and persist in this browser.
            </p>
          </section>

          {/* 3. Learning loop controls */}
          <section className="flex flex-wrap items-center gap-2 rounded-xl bg-white/5 p-3">
            <span className="mr-auto text-xs text-slate-300">
              <b>{learning.picks}</b> picks · <b>{learning.wins}</b> wins · {learning.simulated > 0 && <>{learning.simulated} simulated · </>}
              <span className="rounded bg-amber-400/20 px-1 text-amber-200">synthetic demo data</span>
            </span>
            <button onClick={() => actions.simulate(50)} className="rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-400">
              ⚡ Simulate 50 customers
            </button>
            <button onClick={() => actions.resetLearning()} className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-bold hover:bg-white/20">
              Reset learning
            </button>
          </section>
        </div>
      )}
    </div>
  )
}
