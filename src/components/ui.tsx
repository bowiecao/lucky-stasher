import type { ReactNode } from 'react'

export function Clover({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <g fill="currentColor">
        <circle cx="22" cy="22" r="12" />
        <circle cx="42" cy="22" r="12" />
        <circle cx="22" cy="42" r="12" />
        <circle cx="42" cy="42" r="12" />
      </g>
      <path d="M33 34 L44 60" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

export function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm font-semibold text-ink">
      <span className="text-amber-400">★</span>
      {rating.toFixed(1)}
    </span>
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl bg-white shadow-[0_1px_2px_rgba(16,35,26,.06),0_8px_24px_-12px_rgba(16,35,26,.12)] ring-1 ring-black/5 ${className}`}>{children}</div>
}

export function BackLink({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800">
      <span aria-hidden>←</span> {children}
    </button>
  )
}

export function Stepper({ step }: { step: 1 | 2 | 3 | 4 }) {
  const labels = ['Search', 'Choose', 'Details', 'Done']
  return (
    <ol className="flex items-center gap-2 text-xs font-semibold">
      {labels.map((l, i) => {
        const n = i + 1
        const active = n === step
        const done = n < step
        return (
          <li key={l} className="flex items-center gap-2">
            <span className={`grid h-6 w-6 place-items-center rounded-full ${done ? 'bg-brand-600 text-white' : active ? 'bg-ink text-white' : 'bg-slate-200 text-slate-500'}`}>
              {done ? '✓' : n}
            </span>
            <span className={`hidden sm:inline ${active ? 'text-ink' : 'text-slate-400'}`}>{l}</span>
            {n < 4 && <span className="h-px w-4 sm:w-8 bg-slate-300" />}
          </li>
        )
      })}
    </ol>
  )
}
