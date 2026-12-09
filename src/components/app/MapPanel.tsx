import { cn } from '@/lib/utils'
import { formatMoney, type CurrencyCode } from '@/lib/format'
import type { Stay } from '@/lib/data'

/**
 * A schematic map rather than a real one — abstract streets and a lavender
 * canvas, with a pin per result. It does one job the cards cannot: show that
 * three cheap stays are all two streets from the station, and one is not.
 *
 * A production build would swap this for a real tile layer; the pin component,
 * the selected/hover states and the layout would survive that swap unchanged.
 */
export function MapPanel({
  stays,
  rateFor,
  currency,
  selectedId,
  onSelect,
  className,
  height = 'h-[26rem] lg:h-full',
}: {
  stays: Stay[]
  /** nightly price in USD, for the pin labels */
  rateFor?: (stay: Stay) => number
  currency: CurrencyCode
  selectedId?: string | null
  onSelect?: (id: string) => void
  className?: string
  height?: string
}) {
  const rate = rateFor ?? ((s: Stay) => s.price)
  const prices = stays.map(rate)
  const min = prices.length ? Math.min(...prices) : 0
  const max = prices.length ? Math.max(...prices) : 0

  return (
    <div className={cn('relative overflow-hidden rounded-[var(--radius)] border border-[var(--wf-line)] bg-[#f3effa]', height, className)}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {/* water */}
        <path d="M0 78 C 14 74, 26 82, 40 86 C 58 91, 74 84, 100 90 L100 100 L0 100 Z" fill="#dfeaf5" />
        {/* parks */}
        <g fill="#e3eee4">
          <rect x="6" y="12" width="26" height="20" rx="3" />
          <rect x="64" y="58" width="30" height="24" rx="3" />
          <rect x="44" y="6" width="18" height="14" rx="3" />
        </g>
        {/* streets: a loose grid, deliberately not a real place */}
        <g stroke="#ffffff" strokeWidth="1.6">
          <path d="M0 22 H100" />
          <path d="M0 40 H100" />
          <path d="M0 58 H100" />
          <path d="M0 74 H100" />
          <path d="M14 0 V100" />
          <path d="M34 0 V100" />
          <path d="M54 0 V100" />
          <path d="M74 0 V100" />
          <path d="M90 0 V100" />
        </g>
        {/* two diagonals, one of them the "main road" */}
        <g stroke="#ffffff" strokeWidth="2.6">
          <path d="M0 96 L44 26 L100 34" />
        </g>
        <g stroke="#fff" strokeWidth="1.2" strokeDasharray="3 3">
          <path d="M0 62 L100 46" />
        </g>
      </svg>

      {/* pins */}
      {stays.map((stay) => {
        const selected = selectedId === stay.id
        const cheapest = rate(stay) === min
        return (
          <button
            key={stay.id}
            type="button"
            onClick={() => onSelect?.(stay.id)}
            style={{ left: `${stay.x}%`, top: `${stay.y}%` }}
            className={cn(
              'wf-press absolute -translate-x-1/2 -translate-y-1/2 rounded-full border px-2.5 py-1 transition-all',
              'wf-mono text-[11px] font-semibold shadow-sm',
              selected
                ? 'z-20 scale-110 border-transparent bg-[var(--wf-ink)] text-white'
                : 'z-10 border-[var(--wf-line)] bg-white text-[var(--wf-ink)] hover:border-[var(--wf-plum)]',
              cheapest && !selected && 'border-[var(--wf-plum)]',
            )}
            title={`${stay.name} — ${formatMoney(rate(stay), currency)} per night`}
          >
            {formatMoney(rate(stay), currency, { cents: false })}
          </button>
        )
      })}

      {/* legend */}
      <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
        <span className="wf-chip bg-white/90 text-[11px] backdrop-blur">
          {stays.length} stay{stays.length === 1 ? '' : 's'} on the map
        </span>
        <span className="wf-mono rounded-full bg-white/90 px-2.5 py-1 text-[10.5px] text-[var(--wf-muted)] backdrop-blur">
          schematic · not to scale
        </span>
      </div>

      {max > min && (
        <div className="pointer-events-none absolute right-3 top-3 rounded-[10px] border border-[var(--wf-line)] bg-white/92 p-2.5 backdrop-blur">
          <p className="wf-eyebrow mb-1.5">Price on the map</p>
          <div className="flex items-center gap-2">
            <span className="wf-mono text-[10.5px] text-[var(--wf-muted)]">{formatMoney(min, currency, { cents: false })}</span>
            <span className="h-1.5 w-20 rounded-full bg-gradient-to-r from-[#ddd4f0] to-[#4b2e83]" />
            <span className="wf-mono text-[10.5px] text-[var(--wf-muted)]">{formatMoney(max, currency, { cents: false })}</span>
          </div>
        </div>
      )}
    </div>
  )
}
