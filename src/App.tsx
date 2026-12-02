import { useEffect, useState } from 'react'
import type { Booking, SearchParams, Stashpoint } from './lib/types'
import Header from './components/Header'
import SearchPage from './components/SearchPage'
import ResultsPage from './components/ResultsPage'
import BookingPage from './components/BookingPage'
import ConfirmationPage from './components/ConfirmationPage'
import WalletDrawer from './components/WalletDrawer'

type Step =
  | { name: 'search' }
  | { name: 'results'; search: SearchParams }
  | { name: 'booking'; search: SearchParams; stashpoint: Stashpoint }
  | { name: 'confirmation'; booking: Booking }

function defaultSearch(): SearchParams {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  const day = d.toISOString().slice(0, 10)
  return { city: 'London', dropOff: `${day}T10:00`, pickUp: `${day}T18:00`, bags: 2 }
}

export default function App() {
  const [step, setStep] = useState<Step>({ name: 'search' })
  const [lastSearch, setLastSearch] = useState<SearchParams>(defaultSearch)
  const [walletOpen, setWalletOpen] = useState(false)

  useEffect(() => window.scrollTo({ top: 0 }), [step.name])

  return (
    <div className="min-h-screen flex flex-col">
      <Header onHome={() => setStep({ name: 'search' })} onWallet={() => setWalletOpen(true)} />
      <main className="flex-1">
        {step.name === 'search' && (
          <SearchPage
            initial={lastSearch}
            onSearch={(search) => {
              setLastSearch(search)
              setStep({ name: 'results', search })
            }}
          />
        )}
        {step.name === 'results' && (
          <ResultsPage
            search={step.search}
            onBack={() => setStep({ name: 'search' })}
            onPick={(stashpoint) => setStep({ name: 'booking', search: step.search, stashpoint })}
          />
        )}
        {step.name === 'booking' && (
          <BookingPage
            search={step.search}
            stashpoint={step.stashpoint}
            onBack={() => setStep({ name: 'results', search: step.search })}
            onBooked={(booking) => {
              setLastSearch(booking.search)
              setStep({ name: 'confirmation', booking })
            }}
          />
        )}
        {step.name === 'confirmation' && (
          <ConfirmationPage booking={step.booking} onBookAgain={() => setStep({ name: 'search' })} />
        )}
      </main>
      <footer className="py-8 text-center text-xs text-slate-400">
        Lucky Stasher · product demo · all stashpoints, prices and stats are synthetic demo data
      </footer>
      <WalletDrawer open={walletOpen} onClose={() => setWalletOpen(false)} />
    </div>
  )
}
