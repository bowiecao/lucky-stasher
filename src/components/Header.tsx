import { actions, useStore } from '../lib/store'
import { Clover } from './ui'

function Toggle({ on, onChange, label, hint }: { on: boolean; onChange: (v: boolean) => void; label: string; hint: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 select-none" title={hint}>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => onChange(!on)}
        className={`relative h-5 w-9 rounded-full transition-colors ${on ? 'bg-gold-400' : 'bg-white/25'}`}
      >
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${on ? 'left-[18px]' : 'left-0.5'}`} />
      </button>
      <span className={on ? 'text-white' : 'text-white/70'}>{label}</span>
    </label>
  )
}

export default function Header({ onHome, onWallet }: { onHome: () => void; onWallet: () => void }) {
  const settings = useStore((s) => s.settings)
  const wallet = useStore((s) => s.wallet)
  const usable = wallet.filter((w) => w.status !== 'redeemed').length

  return (
    <header className="sticky top-0 z-30">
      {/* Demo / admin strip */}
      <div className="bg-ink text-[11px] sm:text-xs text-white/80">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-5 gap-y-1.5 px-4 py-2">
          <span className="rounded bg-white/10 px-1.5 py-0.5 font-bold uppercase tracking-wider text-white/60">Demo admin</span>
          <Toggle
            on={settings.specialOccasion}
            onChange={(v) => actions.setSettings({ specialOccasion: v })}
            label="🎉 Special occasion mode"
            hint="Bigger prizes + higher win-rate target"
          />
          <Toggle
            on={settings.forceLucky}
            onChange={(v) => actions.setSettings({ forceLucky: v })}
            label="🍀 Always lucky"
            hint="Guarantee a win for presenting (still scored & explained)"
          />
          <button
            className="ml-auto text-white/60 underline-offset-2 hover:text-white hover:underline"
            onClick={() => confirm('Reset all demo bookings, rewards and learned weights?') && actions.resetDemo()}
          >
            Reset demo
          </button>
        </div>
      </div>

      {settings.specialOccasion && (
        <div className="bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 text-center text-xs sm:text-sm font-bold text-amber-900 py-1.5 relative overflow-hidden">
          <span className="relative z-10">🎉 Lucky Week is ON — higher odds & jackpot prizes on every booking 🍀</span>
          <span className="absolute inset-0 shimmer" />
        </div>
      )}

      <div className="border-b border-black/5 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <button onClick={onHome} className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white shadow-sm">
              <Clover className="h-5 w-5" />
            </span>
            <span className="text-lg font-extrabold tracking-tight">
              lucky<span className="text-brand-600">stasher</span>
            </span>
          </button>
          <nav className="flex items-center gap-2 sm:gap-4 text-sm font-semibold">
            <span className="hidden sm:inline text-slate-500">Help</span>
            <button
              onClick={onWallet}
              className="relative inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-brand-800 ring-1 ring-brand-200 hover:bg-brand-100"
            >
              <Clover className="h-4 w-4 text-brand-600" /> My rewards
              {usable > 0 && (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-[11px] text-white">{usable}</span>
              )}
            </button>
          </nav>
        </div>
      </div>
    </header>
  )
}
