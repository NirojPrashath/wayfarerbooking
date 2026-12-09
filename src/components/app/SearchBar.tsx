import * as React from 'react'
import { ChevronDown, MapPin, Search, Users } from 'lucide-react'
import { cn } from '@/lib/utils'
import { navigate } from '@/lib/router'
import { CITIES, STAYS } from '@/lib/data'
import { formatRange, nightsBetween } from '@/lib/format'
import { useWayfarer, guestSummary, totalGuests } from '@/lib/store'
import { buttonVariants } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar, Stepper } from '@/components/app/Calendar'

const REGION_ORDER = ['Europe', 'Asia', 'Africa', 'Americas', 'Oceania'] as const

/**
 * The search bar is the product. Three segments — where, when, who — each an
 * inline popover rather than a separate page, and each showing its current
 * value so the control is never a mystery. On a phone the segments stack and
 * the whole thing collapses to a single summary row.
 */
export function SearchBar({
  variant = 'hero',
  className,
}: {
  variant?: 'hero' | 'compact'
  className?: string
}) {
  const { draft, setDraft, setGuests, currency } = useWayfarer()
  const city = CITIES.find((c) => c.id === draft.cityId) ?? null
  const nights = draft.from && draft.to ? nightsBetween(draft.from, draft.to) : 0

  /* the price hint under each date: cheapest stay in the chosen city, with a
     weekend uplift, because that is the number a traveller is scanning for */
  const pool = draft.cityId ? STAYS.filter((s) => s.cityId === draft.cityId) : STAYS
  const cheapest = pool.reduce((min, s) => Math.min(min, s.price), Number.POSITIVE_INFINITY)
  const priceFor = (d: Date) => {
    if (!Number.isFinite(cheapest)) return undefined
    const weekend = d.getDay() === 5 || d.getDay() === 6
    return Math.round(cheapest * (weekend ? 1.15 : 1))
  }

  const [whereOpen, setWhereOpen] = React.useState(false)
  const [whenOpen, setWhenOpen] = React.useState(false)
  const [whoOpen, setWhoOpen] = React.useState(false)

  const go = () => {
    setWhereOpen(false)
    setWhenOpen(false)
    setWhoOpen(false)
    navigate('/search')
  }

  const compact = variant === 'compact'

  return (
    <div
      className={cn(
        'wf-card wf-shadow flex flex-col gap-1 p-2',
        compact ? 'sm:flex-row sm:items-center' : 'lg:flex-row lg:items-center',
        className,
      )}
    >
      {/* where */}
      <Popover open={whereOpen} onOpenChange={setWhereOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="flex min-w-0 flex-1 items-center gap-3 rounded-[calc(var(--radius)-4px)] px-4 py-3 text-left transition-colors hover:bg-[var(--wf-violet-50)]"
          >
            <MapPin className="size-4 shrink-0 text-[var(--wf-plum)]" />
            <span className="min-w-0">
              <span className="wf-eyebrow block">Where</span>
              <span className="wf-body block truncate font-medium text-[var(--wf-ink)]">
                {city ? `${city.name}, ${city.country}` : 'Anywhere'}
              </span>
            </span>
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-[min(92vw,28rem)] p-2">
          <p className="wf-eyebrow px-3 pb-2 pt-2">Destinations</p>
          <button
            type="button"
            onClick={() => {
              setDraft({ cityId: null })
              setWhereOpen(false)
            }}
            className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left hover:bg-[var(--wf-violet-50)]"
          >
            <span className="grid size-9 place-items-center rounded-[9px] bg-[var(--wf-violet-50)] text-[var(--wf-plum)]">
              <Search className="size-4" />
            </span>
            <span>
              <span className="wf-body block font-medium text-[var(--wf-ink)]">Anywhere</span>
              <span className="wf-small block text-[var(--wf-muted)]">Search every destination</span>
            </span>
          </button>
          <div className="mt-1 max-h-[19rem] overflow-y-auto pr-1">
            {REGION_ORDER.map((region) => (
              <div key={region} className="mt-2">
                <p className="wf-eyebrow px-3 py-1.5">{region}</p>
                {CITIES.filter((c) => c.region === region).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setDraft({ cityId: c.id })
                      setWhereOpen(false)
                    }}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left hover:bg-[var(--wf-violet-50)]',
                      draft.cityId === c.id && 'bg-[var(--wf-violet-50)]',
                    )}
                  >
                    <img
                      src={photoUrl(c.photo)}
                      alt=""
                      loading="lazy"
                      className="size-9 shrink-0 rounded-[9px] object-cover"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="wf-body block truncate font-medium text-[var(--wf-ink)]">
                        {c.name}
                      </span>
                      <span className="wf-small block truncate text-[var(--wf-muted)]">{c.country}</span>
                    </span>
                    <span className="wf-mono shrink-0 text-[11px] text-[var(--wf-muted)]">
                      {c.stays} stays
                    </span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </PopoverContent>
      </Popover>

      <span className="hidden h-8 w-px shrink-0 bg-[var(--wf-line)] sm:block" />

      {/* when */}
      <Popover open={whenOpen} onOpenChange={setWhenOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="flex min-w-0 flex-1 items-center gap-3 rounded-[calc(var(--radius)-4px)] px-4 py-3 text-left transition-colors hover:bg-[var(--wf-violet-50)]"
          >
            <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-[var(--wf-plum)]" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="3" y="5" width="18" height="16" rx="3" />
              <path d="M8 3v4M16 3v4M3 11h18" />
            </svg>
            <span className="min-w-0">
              <span className="wf-eyebrow block">When</span>
              <span className="wf-body block truncate font-medium text-[var(--wf-ink)]">
                {formatRange(draft.from, draft.to)}
              </span>
            </span>
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-[min(96vw,42rem)] p-4">
          <Calendar
            from={draft.from}
            to={draft.to}
            currency={currency}
            priceFor={priceFor}
            onChange={(from, to) => {
              setDraft({ from, to })
              if (from && to) setWhenOpen(false)
            }}
          />
        </PopoverContent>
      </Popover>

      <span className="hidden h-8 w-px shrink-0 bg-[var(--wf-line)] sm:block" />

      {/* who */}
      <Popover open={whoOpen} onOpenChange={setWhoOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className={cn(
              'flex items-center gap-3 rounded-[calc(var(--radius)-4px)] px-4 py-3 text-left transition-colors hover:bg-[var(--wf-violet-50)]',
              compact ? 'sm:w-[15rem]' : 'lg:w-[15rem]',
            )}
          >
            <Users className="size-4 shrink-0 text-[var(--wf-plum)]" />
            <span className="min-w-0">
              <span className="wf-eyebrow block">Who</span>
              <span className="wf-body block truncate font-medium text-[var(--wf-ink)]">
                {guestSummary(draft.guests)}
              </span>
            </span>
            <ChevronDown className="ml-auto size-4 shrink-0 text-[var(--wf-muted)]" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-[min(92vw,22rem)] p-4">
          <Stepper label="Adults" hint="13 and over" value={draft.guests.adults} min={1} onChange={(v) => setGuests({ adults: v })} />
          <Stepper label="Children" hint="Ages 2–12" value={draft.guests.children} onChange={(v) => setGuests({ children: v })} />
          <Stepper label="Infants" hint="Under 2" value={draft.guests.infants} onChange={(v) => setGuests({ infants: v })} />
          <p className="wf-small mt-2 text-[var(--wf-muted)]">
            {totalGuests(draft.guests)} traveller{totalGuests(draft.guests) === 1 ? '' : 's'} — infants do not count
            toward the maximum.
          </p>
        </PopoverContent>
      </Popover>

      <button
        type="button"
        onClick={go}
        className={cn(buttonVariants({ size: 'lg' }), 'wf-press h-12 shrink-0 gap-2 px-6')}
      >
        <Search className="size-4" />
        {compact ? 'Search' : nights > 0 ? `Search · ${nights} nights` : 'Search'}
      </button>
    </div>
  )
}

/** assets are resolved through Vite at build time; this keeps the call sites tidy */
const modules = import.meta.glob('@/assets/*.jpg', { eager: true, as: 'url' }) as Record<string, string>
export function photoUrl(name: string) {
  const key = Object.keys(modules).find((k) => k.includes(`/${name}.jpg`))
  return key ? modules[key] : ''
}
