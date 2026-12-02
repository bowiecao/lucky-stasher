import { useNav } from '../App'
import { PRIZES } from '../lib/luckyPicker'
import { bagsSummary, fmtWindow, money } from '../lib/pricing'
import { actions, useStore } from '../lib/store'
import type { Booking } from '../lib/types'
import { Clover, MailIcon, btn } from './ui'

const STATUS = {
  won: { label: 'Won — claim it', cls: 'bg-gold-50 text-gold-700 ring-gold-400/50' },
  saved: { label: 'Ready for your next stash', cls: 'bg-green-50 text-green-700 ring-green-500/40' },
  used: { label: 'Used', cls: 'bg-gray-100 text-gray-500 ring-gray-300' },
}

function LuckyLine({ b }: { b: Booking }) {
  const draw = useStore((s) => (b.drawId ? s.draws[b.drawId] : undefined))
  if (b.timing.moment === 'none') return <span className="text-sm text-gray-400">No Lucky Stash ticket on this booking</span>
  if (!draw) return <span className="text-sm text-gray-500">Lucky Stash ticket not scratched yet</span>
  const when = draw.moment === 'before' ? 'at checkout' : 'after booking'
  return draw.won && draw.prize
    ? <span className="flex items-center gap-1.5 text-sm text-blue-950"><Clover className="h-4 w-4 text-green-600" /> Lucky Stash {when}: won <b>{PRIZES[draw.prize].title}</b></span>
    : <span className="flex items-center gap-1.5 text-sm text-gray-500"><Clover className="h-4 w-4 text-gray-300" /> Lucky Stash {when}: not this time</span>
}

export default function MyBookings() {
  const { go } = useNav()
  const bookings = useStore((s) => s.bookings)
  const prizes = useStore((s) => s.prizes)

  return (
    <div className="mx-auto max-w-[960px] px-4 py-8">
      <h1 className="font-display text-4xl text-blue-950">My bookings</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="space-y-3">
          {bookings.length === 0 && (
            <div className="rounded-card border border-dashed border-gray-300 p-8 text-center text-gray-600">
              No bookings yet. <button onClick={() => go({ name: 'home' })} className={btn.link}>Find storage</button>
            </div>
          )}
          {[...bookings].reverse().map((b) => {
            const upcoming = new Date(b.search.pickUp) > new Date()
            return (
              <article key={b.id} className="rounded-card border border-gray-200 bg-white p-4 shadow-card">
                <div className="flex items-start gap-3">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-gray-200 bg-gray-50 text-xl">{b.stashpoint.icon}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-gray-900">{b.stashpoint.type} · {b.stashpoint.area}</p>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${upcoming ? 'bg-blue-50 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>{upcoming ? 'Upcoming' : 'Completed'}</span>
                    </div>
                    <p className="text-sm text-gray-600">{fmtWindow(b.search.dropOff)} → {fmtWindow(b.search.pickUp)}{b.extraHour && ' +1h free'}</p>
                    <p className="text-sm text-gray-600">{bagsSummary(b.bags)} · <span className="font-mono">{b.id}</span></p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">{money(b.total, b.currency)}</p>
                    {b.discount > 0 && <p className="text-xs text-gold-700">−{money(b.discount, b.currency)} Lucky Stash</p>}
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3">
                  <LuckyLine b={b} />
                  <button onClick={() => go({ name: 'receipt', bookingId: b.id })} className={btn.link}><MailIcon className="h-4 w-4" /> View receipt</button>
                </div>
              </article>
            )
          })}
        </section>

        <aside>
          <div className="rounded-card border border-gold-400/50 bg-gold-50 p-4">
            <h2 className="flex items-center gap-2 font-semibold text-blue-950"><Clover className="h-5 w-5 text-green-600" /> My prizes</h2>
            <p className="mt-1 text-xs text-gray-600">Prizes you won on a Lucky Stash scratch card.</p>
            {prizes.length === 0 && <p className="mt-3 text-sm text-gray-600">Nothing yet — Lucky Stash scratch cards turn up at random.</p>}
            <ul className="mt-3 space-y-2">
              {[...prizes].reverse().map((w) => {
                const d = PRIZES[w.type]
                return (
                  <li key={w.id} className="flex gap-3 rounded-lg bg-white p-3 ring-1 ring-gray-200">
                    <span className="text-2xl">{d.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold leading-tight text-gray-900">{d.title}</p>
                      <p className="truncate text-xs text-gray-500">Won on {w.bookingId}{w.usedOn && ` · used on ${w.usedOn}`}</p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${STATUS[w.status].cls}`}>{STATUS[w.status].label}</span>
                        {w.status === 'won' && <button onClick={() => actions.savePrize(w.id)} className="text-xs font-semibold text-blue-600 hover:underline">Claim</button>}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  )
}
