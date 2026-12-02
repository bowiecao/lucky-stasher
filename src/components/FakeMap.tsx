import { cityMeta } from '../lib/data'
import type { Stashpoint } from '../lib/types'
import { Crown } from './ui'

// Decorative "other storage" clusters, like the live map's numbered bubbles.
const CLUSTERS: [number, number, number][] = [
  [30, 22, 4], [72, 18, 10], [18, 46, 21], [82, 40, 3], [26, 70, 3], [70, 74, 13], [88, 64, 2], [12, 26, 9], [64, 30, 5], [36, 86, 16], [90, 86, 4],
]

/**
 * Illustrative map in the style of Stasher's Google map (light basemap,
 * blue markers, pink search pin). No real map provider in the demo.
 */
export default function FakeMap({
  city, points, selectedId, onSelect, decorative = false,
}: { city: string; points: Stashpoint[]; selectedId?: string; onSelect?: (id: string) => void; decorative?: boolean }) {
  const labels = cityMeta(city).labels
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#f1f3f4]">
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1000 800" preserveAspectRatio="xMidYMid slice" aria-hidden>
        {/* parks */}
        <path d="M120 120 C 220 90, 300 140, 290 230 C 280 310, 170 320, 120 270 Z" fill="#cdeccf" />
        <path d="M560 520 C 620 500, 700 520, 690 590 C 680 640, 600 650, 560 610 Z" fill="#cdeccf" />
        <path d="M40 470 C 120 450, 200 480, 190 540 C 180 590, 70 600, 40 560 Z" fill="#cdeccf" />
        <rect x="760" y="140" width="110" height="80" rx="18" fill="#d8efd9" />
        {/* river */}
        <path d="M-20 560 C 160 520, 300 650, 470 600 S 760 470, 1020 520" stroke="#a8d5fb" strokeWidth="46" fill="none" />
        {/* minor roads */}
        <g stroke="#fff" strokeWidth="6">
          {Array.from({ length: 14 }, (_, i) => <line key={`v${i}`} x1={i * 75 + 20} y1="-20" x2={i * 75 - 40} y2="820" />)}
          {Array.from({ length: 11 }, (_, i) => <line key={`h${i}`} x1="-20" y1={i * 80 + 10} x2="1020" y2={i * 80 + 40} />)}
        </g>
        {/* major roads */}
        <g fill="none" strokeLinecap="round">
          <path d="M0 300 C 250 260, 600 360, 1000 280" stroke="#dadce0" strokeWidth="18" />
          <path d="M0 300 C 250 260, 600 360, 1000 280" stroke="#fff" strokeWidth="13" />
          <path d="M380 0 C 420 250, 520 500, 470 800" stroke="#dadce0" strokeWidth="18" />
          <path d="M380 0 C 420 250, 520 500, 470 800" stroke="#fff" strokeWidth="13" />
          <path d="M700 0 C 650 200, 820 450, 760 800" stroke="#fde293" strokeWidth="12" />
        </g>
      </svg>

      {/* area labels */}
      {labels.map((l, i) => (
        <span key={l} className="pointer-events-none absolute text-[11px] font-semibold tracking-[0.12em] text-gray-500"
          style={{ left: `${[22, 64, 10, 44, 60, 74, 16][i]}%`, top: `${[12, 22, 36, 44, 66, 56, 80][i]}%` }}>{l}</span>
      ))}

      {!decorative && CLUSTERS.map(([x, y, n]) => (
        <span key={`${x}${y}`} className="absolute grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white bg-blue-600 text-xs font-bold text-white shadow-map" style={{ left: `${x}%`, top: `${y}%` }}>{n}</span>
      ))}

      {/* search-centre pin */}
      <span className="absolute -translate-x-1/2 -translate-y-full" style={{ left: '50%', top: '52%' }}>
        <svg viewBox="0 0 24 32" className="h-10 w-8 drop-shadow"><path d="M12 31s10-9.4 10-18A10 10 0 0 0 2 13c0 8.6 10 18 10 18Z" fill="#e41b54" /><circle cx="12" cy="12.5" r="4" fill="#fff" /></svg>
      </span>

      {decorative && [[38, 34], [62, 40], [46, 62], [70, 60], [30, 50]].map(([x, y]) => (
        <span key={`${x}${y}`} className="absolute grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white bg-blue-600 shadow-map" style={{ left: `${x}%`, top: `${y}%` }}>
          <span className="h-2.5 w-2.5 rounded-full bg-white" />
        </span>
      ))}

      {points.map((p) => {
        const on = p.id === selectedId
        return (
          <button
            key={p.id}
            onClick={() => onSelect?.(p.id)}
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 transition ${on ? 'z-20 scale-125' : 'z-10 hover:scale-110'}`}
            aria-label={p.name}
          >
            {p.picks ? (
              <span className={`grid h-10 w-10 place-items-center rounded-full border-2 border-white shadow-map ${on ? 'bg-blue-950' : 'bg-gold-400'}`}>
                <Crown className={`h-5 w-5 ${on ? '!text-gold-400' : '!text-white'}`} />
              </span>
            ) : (
              <span className={`grid h-9 w-9 place-items-center rounded-full border-2 border-white shadow-map ${p.fullyBooked ? 'bg-gray-400' : on ? 'bg-blue-950' : 'bg-blue-600'}`}>
                <span className="h-2.5 w-2.5 rounded-full bg-white" />
              </span>
            )}
          </button>
        )
      })}
      <span className="absolute bottom-2 right-2 rounded bg-white/80 px-1.5 text-[10px] text-gray-500">Illustrative map · demo</span>
    </div>
  )
}
