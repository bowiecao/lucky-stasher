import { createContext, useContext, useEffect, useState } from 'react'
import type { BagCounts, SearchParams, Stashpoint } from './lib/types'
import Header from './components/Header'
import HomePage from './components/HomePage'
import SearchView from './components/SearchView'
import CheckoutPage from './components/CheckoutPage'
import ConfirmationPage from './components/ConfirmationPage'
import MyBookings from './components/MyBookings'
import ReceiptEmail from './components/ReceiptEmail'
import AdminDrawer, { type AdminTab } from './components/AdminDrawer'
import { useStore } from './lib/store'

export type View =
  | { name: 'home' }
  | { name: 'search'; search: SearchParams; selectedId?: string }
  | { name: 'checkout'; search: SearchParams; stashpoint: Stashpoint; bags: BagCounts }
  | { name: 'confirmation'; bookingId: string }
  | { name: 'bookings' }
  | { name: 'receipt'; bookingId: string }

interface Nav {
  go: (v: View) => void
  openAdmin: (tab?: AdminTab) => void
}
const NavCtx = createContext<Nav>({ go: () => {}, openAdmin: () => {} })
export const useNav = () => useContext(NavCtx)

export function defaultSearch(): SearchParams {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  return { city: 'London', dropOff: `${day}T11:00`, pickUp: `${day}T16:00`, bags: 1 }
}

export default function App() {
  const [view, setView] = useState<View>({ name: 'home' })
  const [admin, setAdmin] = useState<{ open: boolean; tab: AdminTab }>({ open: false, tab: 'controls' })
  const special = useStore((s) => s.settings.specialOccasion)

  useEffect(() => window.scrollTo({ top: 0 }), [view.name])

  const nav: Nav = {
    go: setView,
    openAdmin: (tab = 'controls') => setAdmin({ open: true, tab }),
  }
  const fullBleed = view.name === 'search'

  return (
    <NavCtx.Provider value={nav}>
      <div className={`flex min-h-screen flex-col ${fullBleed ? 'h-screen' : ''}`}>
        {special && (
          <div className="relative overflow-hidden bg-gold-100 py-1.5 text-center text-xs font-semibold text-gold-700 sm:text-sm">
            <span className="relative z-10">🍀 Lucky Week at Stasher — bigger surprises on every booking this week</span>
            <span className="absolute inset-0 shimmer" />
          </div>
        )}
        <Header />
        <main className={`flex-1 ${fullBleed ? 'min-h-0' : ''}`}>
          {view.name === 'home' && <HomePage />}
          {view.name === 'search' && <SearchView key={view.search.city} search={view.search} selectedId={view.selectedId} />}
          {view.name === 'checkout' && <CheckoutPage search={view.search} stashpoint={view.stashpoint} bags={view.bags} />}
          {view.name === 'confirmation' && <ConfirmationPage bookingId={view.bookingId} />}
          {view.name === 'bookings' && <MyBookings />}
          {view.name === 'receipt' && <ReceiptEmail bookingId={view.bookingId} />}
        </main>
        {!fullBleed && (
          <footer className="mt-12 bg-blue-950 py-8 text-center text-xs text-blue-200">
            © Stasher · Lucky Stash concept demo · all stashpoints, prices, reviews and stats are synthetic demo data
          </footer>
        )}
      </div>
      <AdminDrawer open={admin.open} tab={admin.tab} setTab={(tab) => setAdmin({ open: true, tab })} onClose={() => setAdmin((a) => ({ ...a, open: false }))} />
      {!admin.open && (
        <button
          onClick={() => nav.openAdmin()}
          className="fixed bottom-4 right-4 z-40 flex items-center gap-1.5 rounded-full bg-gray-900/85 px-3 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur hover:bg-gray-900"
          aria-label="Open demo admin"
        >
          <span aria-hidden>⚙︎</span> Demo
        </button>
      )}
    </NavCtx.Provider>
  )
}
