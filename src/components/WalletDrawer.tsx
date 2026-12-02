import { REWARDS } from '../lib/luckyPicker'
import { actions, useStore } from '../lib/store'
import { Clover } from './ui'

const STATUS = {
  revealed: { label: 'Unclaimed', cls: 'bg-amber-100 text-amber-800' },
  claimed: { label: 'Ready to use', cls: 'bg-brand-100 text-brand-800' },
  redeemed: { label: 'Used', cls: 'bg-slate-100 text-slate-500' },
}

export default function WalletDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const wallet = useStore((s) => s.wallet)
  const bookings = useStore((s) => s.bookings)
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <aside className="relative flex h-full w-full max-w-sm flex-col bg-white shadow-2xl animate-fade-up">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h2 className="flex items-center gap-2 text-lg font-extrabold"><Clover className="h-5 w-5 text-brand-600" /> My rewards</h2>
          <button onClick={onClose} className="text-2xl leading-none text-slate-400 hover:text-ink">×</button>
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          <p className="text-xs text-slate-500">{bookings.length} booking{bookings.length === 1 ? '' : 's'} on this device · rewards persist in your browser.</p>
          {wallet.length === 0 && (
            <div className="rounded-2xl border border-dashed p-6 text-center text-sm text-slate-500">
              No Lucky Stashes yet. Book a stash for a chance to win! 🍀
            </div>
          )}
          {[...wallet].reverse().map((w) => {
            const d = REWARDS[w.type]
            return (
              <div key={w.id} className="flex gap-3 rounded-2xl p-3 ring-1 ring-black/5">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-2xl">{d.emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold leading-tight">{d.title}</p>
                  <p className="text-xs text-slate-500">From booking {w.bookingId}{w.redeemedOn && ` · used on ${w.redeemedOn}`}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${STATUS[w.status].cls}`}>{STATUS[w.status].label}</span>
                    {w.status === 'revealed' && (
                      <button onClick={() => actions.claimReward(w.id)} className="text-xs font-bold text-brand-700 hover:underline">Claim</button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </aside>
    </div>
  )
}
