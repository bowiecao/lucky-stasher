import { useNav } from '../App'
import StasherLogo from '../assets/StasherLogo'
import { PRIZES } from '../lib/luckyPicker'
import { BAG_SIZES, bagPrice, fmtWindow, money } from '../lib/pricing'
import { useStore } from '../lib/store'
import { ArrowLeft, Clover } from './ui'

/** Mock of the confirmation email a customer receives — with the Lucky Stash block. */
export default function ReceiptEmail({ bookingId }: { bookingId: string }) {
  const { go } = useNav()
  const b = useStore((s) => s.bookings.find((x) => x.id === bookingId))
  const draws = useStore((s) => s.draws)
  const prizes = useStore((s) => s.prizes)
  if (!b) return null
  const draw = b.drawId ? draws[b.drawId] : undefined
  const reward = draw?.prize ? PRIZES[draw.prize] : undefined
  const walletItem = draw && prizes.find((w) => w.drawId === draw.id)
  const redeemed = b.usedPrizeId ? prizes.find((w) => w.id === b.usedPrizeId) : undefined

  return (
    <div className="bg-gray-100 px-4 py-8">
      <div className="mx-auto max-w-[640px]">
        <button onClick={() => go({ name: 'bookings' })} className="mb-4 flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"><ArrowLeft className="h-4 w-4" /> My bookings</button>

        {/* mail client chrome */}
        <div className="rounded-t-xl border border-b-0 border-gray-200 bg-white px-5 py-3 text-sm">
          <p className="font-semibold text-gray-900">Your Stasher booking is confirmed ✔ ({b.id})</p>
          <p className="text-gray-500">From <b className="text-gray-700">Stasher</b> · to {b.customer.email}</p>
        </div>

        <div className="overflow-hidden rounded-b-xl border border-gray-200 bg-white">
          <div className="bg-blue-950 px-8 py-6 text-white"><StasherLogo className="h-7 w-auto" /></div>
          <div className="px-8 py-7">
            <h1 className="font-display text-3xl text-blue-950">You're all set, {b.customer.firstName}!</h1>
            <p className="mt-2 text-gray-600">Show this email or your booking ID at drop-off. The final address is in the Stasher app.</p>

            {reward && (
              <div className="mt-6 rounded-xl border border-gold-400 bg-gold-50 p-5">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[.2em] text-gold-700"><Clover className="h-4 w-4 text-green-600" /> Lucky Stash</p>
                <p className="mt-2 flex items-center gap-3 text-lg font-semibold text-blue-950"><span className="text-3xl">{reward.emoji}</span>{reward.title}</p>
                <p className="mt-1 text-sm text-gray-700">
                  {reward.applies === 'this_booking' && `You won this on your scratch card at checkout — already applied to this booking${reward.extraHour ? ': pick up 1 hour later for free' : ''}.`}
                  {reward.applies === 'next_booking' && (walletItem?.status === 'used' ? 'Already used — thanks for coming back!' : walletItem?.status === 'saved' ? 'Saved to My prizes — applied automatically on your next booking.' : 'Claim it in My prizes and it applies automatically on your next booking.')}
                  {reward.applies === 'prize' && 'Our team will be in touch to send it your way.'}
                </p>
              </div>
            )}

            {draw && !draw.won && (
              <p className="mt-6 flex items-center gap-2 rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-600"><Clover className="h-4 w-4 text-gray-300" /> Your Lucky Stash scratch card: not this time — maybe your next stash.</p>
            )}

            <table className="mt-6 w-full text-sm">
              <tbody className="[&_td]:py-1.5">
                <tr><td className="text-gray-500">Booking ID</td><td className="text-right font-mono text-gray-900">{b.id}</td></tr>
                <tr><td className="text-gray-500">Storage in</td><td className="text-right text-gray-900">{b.stashpoint.type} · {b.stashpoint.area}</td></tr>
                <tr><td className="text-gray-500">Drop-off</td><td className="text-right text-gray-900">{fmtWindow(b.search.dropOff)}</td></tr>
                <tr><td className="text-gray-500">Pick-up</td><td className="text-right text-gray-900">{fmtWindow(b.search.pickUp)}{b.extraHour && ' + 1 free hour'}</td></tr>
              </tbody>
            </table>

            <table className="mt-4 w-full border-t border-gray-200 text-sm">
              <tbody className="[&_td]:py-1.5">
                {BAG_SIZES.filter((s) => b.bags[s.key] > 0).map((s) => (
                  <tr key={s.key}><td className="pt-3 text-gray-700">{b.bags[s.key]} × {s.label} · {b.days} day{b.days > 1 ? 's' : ''}</td><td className="pt-3 text-right text-gray-900">{money(bagPrice(b.stashpoint, s.key) * b.bags[s.key] * b.days, b.currency)}</td></tr>
                ))}
                <tr><td className="text-gray-700">Booking & guarantee fees</td><td className="text-right text-gray-900">{money(b.fees, b.currency)}</td></tr>
                {b.discount > 0 && <tr><td className="text-gold-700">Lucky Stash{redeemed ? ` · ${PRIZES[redeemed.type].title.toLowerCase()}` : reward ? ` · ${reward.title.toLowerCase()}` : ''}</td><td className="text-right text-gold-700">−{money(b.discount, b.currency)}</td></tr>}
                <tr className="border-t border-gray-200 font-bold"><td className="pt-3 text-gray-900">Total paid ({b.payment})</td><td className="pt-3 text-right text-gray-900">{money(b.total, b.currency)}</td></tr>
              </tbody>
            </table>

            <p className="mt-6 rounded-lg bg-blue-25 px-4 py-3 text-sm text-blue-950">🛡️ Your booking is protected up to £10,000 by the Stasher Guarantee.</p>
          </div>
          <div className="border-t border-gray-100 px-8 py-4 text-center text-xs text-gray-400">Demo email mock-up · synthetic data · not sent</div>
        </div>
      </div>
    </div>
  )
}
