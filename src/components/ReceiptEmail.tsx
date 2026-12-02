import { useNav } from '../App'
import StasherLogo from '../assets/StasherLogo'
import { REWARDS } from '../lib/luckyPicker'
import { BAG_SIZES, bagPrice, fmtWindow, money } from '../lib/pricing'
import { useStore } from '../lib/store'
import { ArrowLeft, Clover } from './ui'

/** Mock of the confirmation email a customer receives — with the Lucky Stash block. */
export default function ReceiptEmail({ bookingId }: { bookingId: string }) {
  const { go } = useNav()
  const b = useStore((s) => s.bookings.find((x) => x.id === bookingId))
  const picks = useStore((s) => s.picks)
  const wallet = useStore((s) => s.wallet)
  if (!b) return null
  const pick = b.pickId ? picks[b.pickId] : undefined
  const reward = pick?.reward ? REWARDS[pick.reward] : undefined
  const walletItem = pick && wallet.find((w) => w.pickId === pick.id)
  const redeemed = b.redeemedRewardId ? wallet.find((w) => w.id === b.redeemedRewardId) : undefined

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
                  {walletItem?.status === 'redeemed' ? 'Already used — thanks for coming back!' : walletItem?.status === 'claimed' ? 'Saved to your wallet. ' : 'Waiting in your wallet — claim it in My bookings. '}
                  {reward.applies === 'next_booking' && walletItem?.status !== 'redeemed' && 'It will be applied automatically on your next booking.'}
                  {reward.applies === 'this_booking' && 'Your pick-up window has been extended by 1 hour.'}
                  {reward.applies === 'prize' && 'Our team will be in touch to send it your way.'}
                </p>
              </div>
            )}

            <table className="mt-6 w-full text-sm">
              <tbody className="[&_td]:py-1.5">
                <tr><td className="text-gray-500">Booking ID</td><td className="text-right font-mono text-gray-900">{b.id}</td></tr>
                <tr><td className="text-gray-500">Storage in</td><td className="text-right text-gray-900">{b.stashpoint.type} · {b.stashpoint.area}</td></tr>
                <tr><td className="text-gray-500">Drop-off</td><td className="text-right text-gray-900">{fmtWindow(b.search.dropOff)}</td></tr>
                <tr><td className="text-gray-500">Pick-up</td><td className="text-right text-gray-900">{fmtWindow(b.search.pickUp)}</td></tr>
              </tbody>
            </table>

            <table className="mt-4 w-full border-t border-gray-200 text-sm">
              <tbody className="[&_td]:py-1.5">
                {BAG_SIZES.filter((s) => b.bags[s.key] > 0).map((s) => (
                  <tr key={s.key}><td className="pt-3 text-gray-700">{b.bags[s.key]} × {s.label} · {b.days} day{b.days > 1 ? 's' : ''}</td><td className="pt-3 text-right text-gray-900">{money(bagPrice(b.stashpoint, s.key) * b.bags[s.key] * b.days, b.currency)}</td></tr>
                ))}
                <tr><td className="text-gray-700">Booking & guarantee fees</td><td className="text-right text-gray-900">{money(b.fees, b.currency)}</td></tr>
                {b.discount > 0 && <tr><td className="text-gold-700">Lucky Stash{redeemed ? ` · ${REWARDS[redeemed.type].title.toLowerCase()}` : ''}</td><td className="text-right text-gold-700">−{money(b.discount, b.currency)}</td></tr>}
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
