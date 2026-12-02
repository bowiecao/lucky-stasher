import { useNav } from '../App'
import StasherLogo from '../assets/StasherLogo'
import { useStore } from '../lib/store'
import { MenuIcon } from './ui'

export default function Header() {
  const { go } = useNav()
  const wallet = useStore((s) => s.wallet)
  const bookings = useStore((s) => s.bookings)
  const rewards = wallet.filter((w) => w.status !== 'redeemed').length

  return (
    <header className="sticky top-0 z-30 border-b border-gray-200 bg-white shadow-[0_0.25rem_0.5rem_0_#00000008]">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 sm:h-20 sm:px-10">
        <button onClick={() => go({ name: 'home' })} className="text-blue-950" aria-label="Stasher home">
          <StasherLogo className="h-6 w-auto sm:h-7" />
        </button>
        <nav className="hidden items-center gap-10 text-[15px] text-blue-950 md:flex">
          <button onClick={() => go({ name: 'home' })} className="hover:text-blue-600">Top Cities</button>
          <span className="cursor-default">Become a Host</span>
          <span className="cursor-default">Reviews</span>
        </nav>
        <div className="flex items-center gap-4 text-blue-950">
          <span className="hidden text-xl sm:inline" aria-hidden>🇬🇧</span>
          <button onClick={() => go({ name: 'bookings' })} className="relative text-[15px] font-semibold hover:text-blue-600">
            {bookings.length ? 'My bookings' : 'Log in'}
            {rewards > 0 && (
              <span className="absolute -right-3 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-gold-400 px-1 text-[10px] font-bold text-blue-950" title="Lucky Stash rewards in your wallet">
                {rewards}
              </span>
            )}
          </button>
          <MenuIcon className="h-6 w-6" />
        </div>
      </div>
    </header>
  )
}
