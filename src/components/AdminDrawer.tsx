import { actions, useStore } from '../lib/store'
import { LearnedWeights, ScoreBreakdown } from './WhyPanel'

export type AdminTab = 'controls' | 'why' | 'learning'

function Toggle({ on, onChange, label, hint }: { on: boolean; onChange: (v: boolean) => void; label: string; hint: string }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-lg bg-white/5 p-3">
      <div>
        <p className="text-sm font-semibold text-white">{label}</p>
        <p className="text-xs text-gray-400">{hint}</p>
      </div>
      <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors ${on ? 'bg-gold-400' : 'bg-white/20'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
      </button>
    </div>
  )
}

/** Internal demo controls — kept out of the customer-facing flow. */
export default function AdminDrawer({ open, tab, setTab, onClose }: { open: boolean; tab: AdminTab; setTab: (t: AdminTab) => void; onClose: () => void }) {
  const settings = useStore((s) => s.settings)
  const pick = useStore((s) => actions.lastPick(s))
  if (!open) return null
  const eligible = pick?.weights.filter((w) => w.eligible).map((w) => w.type)

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-blue-975/40" onClick={onClose} />
      <aside className="relative flex h-full w-full max-w-[420px] flex-col bg-blue-975 text-gray-100 shadow-2xl animate-slide-in" aria-label="Demo admin">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-gold-400">Internal · demo only</p>
            <h2 className="text-lg font-semibold text-white">Lucky Stash admin</h2>
          </div>
          <button onClick={onClose} className="text-2xl leading-none text-gray-400 hover:text-white" aria-label="Close demo admin">×</button>
        </div>
        <div className="flex gap-1 border-b border-white/10 px-3 pt-2 text-sm">
          {([['controls', 'Controls'], ['why', 'Why this pick?'], ['learning', 'Learning']] as const).map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} className={`rounded-t-lg px-3 py-2 ${tab === k ? 'bg-white/10 font-semibold text-white' : 'text-gray-400 hover:text-white'}`}>{l}</button>
          ))}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {tab === 'controls' && (
            <div className="space-y-3">
              <Toggle on={settings.specialOccasion} onChange={(v) => actions.setSettings({ specialOccasion: v })} label="🎉 Special occasion mode" hint="Lucky Week banner, 65% win-rate target, +15 score, unlocks a free month & branded tote (4× weight)." />
              <Toggle on={settings.forceLucky} onChange={(v) => actions.setSettings({ forceLucky: v })} label="🍀 Always lucky" hint="Guarantee a win while presenting. Still fully scored; marked as forced." />
              <button onClick={() => confirm('Reset all demo bookings, rewards and learned weights?') && actions.resetDemo()} className="w-full rounded-lg border border-white/15 px-3 py-2.5 text-sm font-semibold text-white hover:bg-white/10">Reset demo data</button>
              <p className="pt-2 text-xs text-gray-400">Picker logic: <code className="text-gray-300">src/lib/luckyPicker.ts</code>. All data is synthetic and stored in this browser.</p>
            </div>
          )}
          {tab === 'why' && (pick ? <ScoreBreakdown pick={pick} /> : <p className="text-sm text-gray-400">No Lucky Stash decision yet — complete a booking first.</p>)}
          {tab === 'learning' && <LearnedWeights eligible={eligible} specialOccasion={settings.specialOccasion} highlight={pick?.reward} />}
        </div>
      </aside>
    </div>
  )
}
