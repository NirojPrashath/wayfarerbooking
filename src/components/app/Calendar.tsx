import * as React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { addDays, formatMoney, inRange, monthLabel, sameDay, startOfDay, type CurrencyCode } from '@/lib/format'

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

function monthGrid(year: number, month: number) {
  const first = new Date(year, month, 1)
  // Monday-first: JS Sunday = 0, so shift
  const lead = (first.getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells: (Date | null)[] = Array.from({ length: lead }, () => null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d))
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

export type CalendarProps = {
  from: Date | null
  to: Date | null
  onChange: (from: Date | null, to: Date | null) => void
  /** nightly price in USD → shown under each date, converted for display */
  priceFor?: (d: Date) => number | undefined
  currency: CurrencyCode
  months?: 1 | 2
  minDate?: Date
}

/**
 * A range calendar with a price hint under every date — the feature travellers
 * actually use to dodge a peak weekend. Hovering previews the range before the
 * second click commits it.
 */
export function Calendar({
  from,
  to,
  onChange,
  priceFor,
  currency,
  months = 2,
  minDate,
}: CalendarProps) {
  const today = startOfDay(minDate ?? new Date())
  const [cursor, setCursor] = React.useState(() => new Date(today.getFullYear(), today.getMonth(), 1))
  const [hover, setHover] = React.useState<Date | null>(null)
  const [picking, setPicking] = React.useState<'from' | 'to'>(from && !to ? 'to' : 'from')

  const rangeEnd = to ?? (picking === 'to' ? hover : null)

  function pick(day: Date) {
    if (day < today) return
    if (picking === 'from' || !from) {
      onChange(day, null)
      setPicking('to')
      return
    }
    if (day <= from) {
      onChange(day, null)
      setPicking('to')
      return
    }
    onChange(from, day)
    setPicking('from')
  }

  const monthList = Array.from({ length: months }, (_, i) => new Date(cursor.getFullYear(), cursor.getMonth() + i, 1))

  return (
    <div className="w-full">
      <div className="mb-3 flex items-center justify-between gap-3">
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
          disabled={cursor <= new Date(today.getFullYear(), today.getMonth(), 1)}
          className="inline-flex size-9 items-center justify-center rounded-full border border-[var(--wf-line)] transition-colors hover:bg-[var(--wf-violet-50)] disabled:opacity-40"
        >
          <ChevronLeft className="size-4" />
        </button>
        <div className="flex flex-1 items-center justify-between gap-4">
          {monthList.map((m) => (
            <p key={m.toISOString()} className={cn('wf-h3 text-[0.95rem]', months === 1 && 'mx-auto')}>
              {monthLabel(m)}
            </p>
          ))}
        </div>
        <button
          type="button"
          aria-label="Next month"
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
          className="inline-flex size-9 items-center justify-center rounded-full border border-[var(--wf-line)] transition-colors hover:bg-[var(--wf-violet-50)]"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>

      <div className={cn('grid gap-6', months === 2 && 'sm:grid-cols-2')}>
        {monthList.map((month) => (
          <div key={month.toISOString()}>
            <p className={cn('wf-h3 mb-3 text-center text-[0.95rem]', months === 2 && 'sm:hidden')}>{monthLabel(month)}</p>
            <div className="grid grid-cols-7 gap-y-1">
              {WEEKDAYS.map((d) => (
                <span key={d} className="wf-mono pb-1 text-center text-[10.5px] uppercase tracking-wider text-[var(--wf-muted)]">
                  {d}
                </span>
              ))}
              {monthGrid(month.getFullYear(), month.getMonth()).map((day, i) => {
                if (!day) return <span key={`e${i}`} />
                const past = day < today
                const isFrom = sameDay(day, from)
                const isTo = sameDay(day, to)
                const middle = inRange(day, from, rangeEnd)
                const selected = isFrom || isTo
                const price = priceFor?.(day)

                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    disabled={past}
                    onMouseEnter={() => setHover(day)}
                    onMouseLeave={() => setHover(null)}
                    onClick={() => pick(day)}
                    aria-label={day.toDateString()}
                    aria-pressed={selected}
                    className={cn(
                      'relative flex h-11 flex-col items-center justify-center rounded-[10px] text-[13px] transition-colors',
                      past && 'cursor-not-allowed text-[var(--wf-line-strong)]',
                      !past && !selected && !middle && 'hover:bg-[var(--wf-violet-50)]',
                      middle && 'bg-[var(--wf-violet-50)]',
                      selected && 'bg-[var(--wf-plum)] font-semibold text-white',
                    )}
                  >
                    <span>{day.getDate()}</span>
                    {price !== undefined && !past && (
                      <span className={cn('wf-mono text-[9px]', selected ? 'text-white/80' : 'text-[var(--wf-muted)]')}>
                        {formatMoney(price, currency, { cents: false })}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="wf-small text-[var(--wf-muted)]">
          {from && to
            ? `${formatLongShort(from)} → ${formatLongShort(to)}`
            : picking === 'to'
              ? 'Now choose the check-out date'
              : 'Choose your check-in date'}
        </p>
        <button
          type="button"
          onClick={() => {
            onChange(null, null)
            setPicking('from')
          }}
          className="wf-small font-medium text-[var(--wf-plum)] underline underline-offset-4"
        >
          Clear
        </button>
      </div>
    </div>
  )
}

function formatLongShort(d: Date) {
  return d.toLocaleDateString('en', { day: 'numeric', month: 'short' })
}

/* ------------------------------------------------------------ guests stepper */

export function Stepper({
  label,
  hint,
  value,
  min = 0,
  max = 16,
  onChange,
}: {
  label: string
  hint: string
  value: number
  min?: number
  max?: number
  onChange: (v: number) => void
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <p className="wf-body font-medium text-[var(--wf-ink)]">{label}</p>
        <p className="wf-small text-[var(--wf-muted)]">{hint}</p>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={`Fewer ${label}`}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
          className="grid size-9 place-items-center rounded-full border border-[var(--wf-line-strong)] text-lg leading-none text-[var(--wf-plum)] transition-colors hover:bg-[var(--wf-violet-50)] disabled:opacity-30"
        >
          −
        </button>
        <span className="wf-mono w-6 text-center text-sm">{value}</span>
        <button
          type="button"
          aria-label={`More ${label}`}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
          className="grid size-9 place-items-center rounded-full border border-[var(--wf-line-strong)] text-lg leading-none text-[var(--wf-plum)] transition-colors hover:bg-[var(--wf-violet-50)] disabled:opacity-30"
        >
          +
        </button>
      </div>
    </div>
  )
}

export { addDays }
