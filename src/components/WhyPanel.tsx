import {
  BASELINE, EXPLORE_RATE, LEARNING_RATE, PRIOR_SUCCESS, PRIOR_TRIALS, PRIZES, SPECIAL_POOL_BOOST,
  eligiblePrizes, learnedWeights, oneIn, pct, signedPct, type Draw, type Factor, type Moment, type TimingDecision,
} from '../lib/luckyPicker'
import { actions, useStore } from '../lib/store'

function FactorList({ factors, total, label }: { factors: Factor[]; total: number; label: string }) {
  return (
    <ul className="mt-2 space-y-1.5">
      {factors.map((f) => (
        <li key={f.key} className="flex items-start justify-between gap-3">
          <span><span className="font-semibold text-white">{f.label}</span><span className="block text-xs text-gray-400">{f.detail}</span></span>
          <span className={`font-mono text-sm font-bold ${f.delta < 0 ? 'text-red-300' : 'text-blue-300'}`}>{f.key === 'base' ? pct(f.delta) : signedPct(f.delta)}</span>
        </li>
      ))}
      <li className="flex justify-between border-t border-white/10 pt-1.5 text-sm"><span className="font-bold text-white">{label}</span><span className="font-mono font-bold text-white">{pct(total)}</span></li>
    </ul>
  )
}

function Step({ n, title, outcome, good, children }: { n: number; title: string; outcome: string; good: boolean; children: React.ReactNode }) {
  return (
    <section className="rounded-lg bg-white/5 p-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">{n} · {title}</h3>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${good ? 'bg-gold-400 text-blue-950' : 'bg-white/10 text-gray-300'}`}>{outcome}</span>
      </div>
      {children}
    </section>
  )
}

/** "Why this pick?" — the WHO / WHEN / WIN? / WHICH PRIZE decisions, with the actual rolls. */
export function WhyThisPick({ timing, draw }: { timing: TimingDecision; draw?: Draw }) {
  const ticket = timing.moment !== 'none'
  return (
    <div className="space-y-3 text-sm">
      {timing.forced && <p className="rounded-lg bg-gold-400/15 px-3 py-2 text-xs text-gold-400">Demo override: {timing.forced}</p>}
      <Step n={1} title="Who — ticket or not?" outcome={ticket ? 'TICKET' : 'NO TICKET'} good={ticket}>
        <FactorList factors={timing.ticketFactors} total={timing.pTicket} label="Chance of a ticket" />
        <p className="mt-1.5 text-xs text-gray-400">Random roll {timing.ticketRoll.toFixed(2)} {timing.ticketRoll < timing.pTicket ? '<' : '≥'} {timing.pTicket.toFixed(2)}</p>
      </Step>
      {ticket && (
        <Step n={2} title="When — before or after paying?" outcome={timing.moment === 'before' ? 'BEFORE · this booking' : 'AFTER · next stash'} good>
          <FactorList factors={timing.momentFactors} total={timing.pBefore} label="Chance of 'before'" />
          <p className="mt-1.5 text-xs text-gray-400">Random roll {timing.momentRoll.toFixed(2)} {timing.momentRoll < timing.pBefore ? '<' : '≥'} {timing.pBefore.toFixed(2)}</p>
        </Step>
      )}
      {ticket && !draw && <p className="text-xs text-gray-400">Ticket issued — it’s drawn when the scratch card appears (after payment).</p>}
      {draw && (
        <Step n={3} title="Win or not?" outcome={draw.won ? (draw.forced ? 'WIN · forced' : 'WIN') : 'NO WIN'} good={draw.won}>
          <FactorList factors={draw.factors} total={draw.odds} label={`Odds of winning (${oneIn(draw.odds)})`} />
          <p className="mt-1.5 text-xs text-gray-400">
            Random roll {draw.roll.toFixed(2)} {draw.roll < draw.odds ? '<' : '≥'} {draw.odds.toFixed(2)} → {draw.won ? 'win' : 'no win'}{draw.forced && ' (won only because of the "Always lucky" demo toggle)'}.
            Win-rate target {pct(draw.winRateTarget)}, observed {pct(draw.observedWinRate)} before this draw.
          </p>
        </Step>
      )}
      {draw?.prize && (
        <Step n={4} title="Which prize?" outcome={draw.strategy === 'explore' ? 'EXPLORE' : 'WEIGHTED'} good>
          <p className="mt-2 text-xs text-gray-300">
            {PRIZES[draw.prize].emoji} <b className="text-white">{PRIZES[draw.prize].title}</b> —{' '}
            {draw.strategy === 'explore' ? `a ${pct(EXPLORE_RATE)} explore draw picks any prize at random so the picker keeps learning.` : 'drawn by learned weight:'}
          </p>
          <ul className="mt-2 space-y-1 font-mono text-xs">
            {draw.weights.filter((w) => w.eligible).map((w) => (
              <li key={w.type} className={`flex justify-between ${w.type === draw.prize ? 'text-gold-400' : 'text-gray-300'}`}>
                <span className="truncate font-sans">{PRIZES[w.type].emoji} {PRIZES[w.type].title}</span><span>{pct(w.share)}</span>
              </li>
            ))}
          </ul>
        </Step>
      )}
    </div>
  )
}

function PrizeGroup({ moment, title }: { moment: Moment; title: string }) {
  const learning = useStore((s) => s.learning)
  const special = useStore((s) => s.settings.specialOccasion)
  const eligible = eligiblePrizes(moment, special)
  const rows = learnedWeights(learning, eligible, special).filter((w) => PRIZES[w.type].moment === moment)
  return (
    <div>
      <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">{title}</h3>
      <table className="mt-2 w-full text-xs">
        <thead className="text-gray-500"><tr><th className="text-left font-normal">Prize</th><th className="text-right font-normal">chance if won</th><th className="text-right font-normal">×learned</th></tr></thead>
        <tbody>
          {rows.map((w) => (
            <tr key={w.type} className={w.eligible ? 'text-white' : 'text-gray-500'}>
              <td className="py-1 pr-2">
                {PRIZES[w.type].emoji} {PRIZES[w.type].title}{!w.eligible && ' (Lucky Week only)'}
                <span className="block font-mono text-[10px] text-gray-500">shown {w.stats.shown} · claimed {w.stats.claimed} · came back {w.stats.cameBack} · shared {w.stats.shared}</span>
              </td>
              <td className="text-right font-mono">{w.eligible ? pct(w.share) : '—'}</td>
              <td className={`text-right font-mono ${w.multiplier > 1.001 ? 'text-green-500' : w.multiplier < 0.999 ? 'text-red-300' : 'text-gray-400'}`}>×{w.multiplier.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Learned prize weights + learning-loop controls. */
export function Learning() {
  const learning = useStore((s) => s.learning)
  const special = useStore((s) => s.settings.specialOccasion)
  return (
    <div className="space-y-5 text-sm">
      <PrizeGroup moment="before" title="Before payment · prizes for this booking" />
      <PrizeGroup moment="after" title="After payment · prizes for the next stash" />
      <p className="text-[11px] leading-relaxed text-gray-400">
        engagement = (claimed + 3·came back + 2·shared + {PRIOR_SUCCESS}) ÷ (shown + {PRIOR_TRIALS}); ×learned = 1 + {LEARNING_RATE}·(engagement − {BASELINE}); weight = prior × learned{special && ` × ${SPECIAL_POOL_BOOST} for jackpot / Lucky Week prizes`}.
      </p>
      <div className="flex flex-wrap items-center gap-2 rounded-lg bg-white/5 p-3">
        <span className="mr-auto text-xs text-gray-300">
          {learning.draws} draws · {learning.wins} wins{learning.simulated > 0 && <> · {learning.simulated} simulated customers</>}
          <span className="ml-1.5 rounded bg-gold-400/20 px-1 text-gold-400">synthetic demo data</span>
        </span>
        <button onClick={() => actions.simulate(50)} className="rounded-full bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500">⚡ Simulate 50 customers</button>
        <button onClick={() => actions.resetLearning()} className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20">Reset learning</button>
      </div>
    </div>
  )
}
