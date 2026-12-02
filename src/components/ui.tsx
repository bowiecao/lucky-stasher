import type { ReactNode, SVGProps } from 'react'

/* ─── Stasher-style buttons (pill shapes, Francois One CTA labels) ─────────── */
export const btn = {
  cta: 'inline-flex items-center justify-center gap-2 rounded-full bg-cta px-6 py-3.5 font-display text-[17px] tracking-wide text-white shadow-[0_1px_2px_#0a0d120d] transition hover:bg-cta-hover disabled:opacity-50',
  navy: 'inline-flex items-center justify-center gap-2 rounded-full bg-blue-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-900',
  outline: 'inline-flex items-center justify-center gap-2 rounded-full border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-blue-950 transition hover:border-blue-950',
  link: 'inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700',
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-card border border-gray-200 bg-white shadow-card ${className}`}>{children}</div>
}

/* ─── Icons (simple strokes, Stasher UI style) ─────────────────────────────── */
type IP = SVGProps<SVGSVGElement> & { className?: string }
const Svg = ({ className = 'h-5 w-5', children, ...p }: IP & { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden {...p}>{children}</svg>
)
export const PinIcon = (p: IP) => <Svg {...p}><path d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></Svg>
export const CalendarIcon = (p: IP) => <Svg {...p}><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 9.5h17M8 3v4M16 3v4" /></Svg>
export const TargetIcon = (p: IP) => <Svg {...p}><circle cx="12" cy="12" r="7" /><circle cx="12" cy="12" r="2.5" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></Svg>
export const WalkIcon = (p: IP) => <Svg {...p}><circle cx="13" cy="4.5" r="1.8" /><path d="m9 21 2.5-6.5L14 17v4M7 12l3-4.5 3.5 1 2 3.5 2.5 1M11.5 14.5 10 8" /></Svg>
export const ShieldIcon = (p: IP) => <Svg {...p}><path d="M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6L12 3Z" /><path d="m9 12 2 2 4-4" /></Svg>
export const InfoIcon = (p: IP) => <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></Svg>
export const ArrowLeft = (p: IP) => <Svg {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></Svg>
export const ArrowRight = (p: IP) => <Svg {...p}><path d="M5 12h14M13 6l6 6-6 6" /></Svg>
export const CheckIcon = (p: IP) => <Svg {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></Svg>
export const BagIcon = (p: IP) => <Svg {...p}><rect x="4" y="7.5" width="16" height="12.5" rx="2.5" /><path d="M9 7.5V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5v2" /></Svg>
export const MenuIcon = (p: IP) => <Svg {...p}><path d="M4 7h16M4 12h16M4 17h16" /></Svg>
export const MailIcon = (p: IP) => <Svg {...p}><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m4 7 8 6 8-6" /></Svg>
export const CardIcon = (p: IP) => <Svg {...p}><rect x="3" y="5.5" width="18" height="13" rx="2.5" /><path d="M3 10h18M7 15h3" /></Svg>
export const MapIcon = (p: IP) => <Svg {...p}><path d="m9 4-5.5 2v14L9 18l6 2 5.5-2V4L15 6 9 4Z" /><path d="M9 4v14M15 6v14" /></Svg>
export const ListIcon = (p: IP) => <Svg {...p}><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" /></Svg>

export function Star({ className = 'h-4 w-4' }: { className?: string }) {
  return <svg viewBox="0 0 20 20" className={`${className} text-gold-400`} fill="currentColor" aria-hidden><path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L10 14.9l-5.2 2.8 1-5.9L1.5 7.7l5.9-.8L10 1.5Z" /></svg>
}
export function Crown({ className = 'h-4 w-4' }: { className?: string }) {
  return <svg viewBox="0 0 20 20" className={`${className} text-gold-500`} fill="currentColor" aria-hidden><path d="M2 6l4 3.5L10 3l4 6.5L18 6l-1.5 9h-13L2 6Zm1.5 10.5h13V18h-13v-1.5Z" /></svg>
}
export function Clover({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <g fill="currentColor"><circle cx="22" cy="22" r="12" /><circle cx="42" cy="22" r="12" /><circle cx="22" cy="42" r="12" /><circle cx="42" cy="42" r="12" /></g>
      <path d="M33 34 L44 60" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

/* ─── Small Stasher-style pills ────────────────────────────────────────────── */
export function Tag({ children }: { children: ReactNode }) {
  const gold = children === 'Top host'
  return (
    <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${gold ? 'border-gold-500 bg-gold-50 text-gold-700' : 'border-purple-700/30 bg-purple-50 text-purple-700'}`}>{children}</span>
  )
}

export function Stepper({ step }: { step: 1 | 2 | 3 }) {
  const labels = ['Select', 'Confirm', 'Pay']
  return (
    <ol className="flex items-center gap-2 text-sm">
      {labels.map((l, i) => {
        const n = i + 1
        const done = n < step
        const active = n === step
        return (
          <li key={l} className="flex items-center gap-2">
            <span className={`grid h-6 w-6 place-items-center rounded-full text-xs font-bold ${done ? 'bg-blue-600 text-white' : active ? 'bg-blue-950 text-white' : 'bg-gray-200 text-gray-500'}`}>
              {done ? <CheckIcon className="h-3.5 w-3.5" /> : n}
            </span>
            <span className={active ? 'font-semibold text-blue-950' : 'text-gray-500'}>{l}</span>
            {n < 3 && <span className="h-px w-6 bg-gray-300 sm:w-10" />}
          </li>
        )
      })}
    </ol>
  )
}
