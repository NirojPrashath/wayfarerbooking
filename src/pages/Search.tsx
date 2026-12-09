import * as React from 'react'
import { ArrowDownUp, Filter, Map as MapIcon, RotateCcw, SlidersHorizontal, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CITIES, FILTER_TYPES, STAYS, type AmenityId } from '@/lib/data'
import { AMENITIES } from '@/lib/data'
import { nightsBetween } from '@/lib/format'
import { useWayfarer } from '@/lib/store'
import { buttonVariants } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Slider } from '@/components/ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Separator } from '@/components/ui/separator'
import { Container, EmptyState, Shimmer } from '@/components/app/Bits'
import { SearchBar } from '@/components/app/SearchBar'
import { StayCard } from '@/components/app/Cards'
import { MapPanel } from '@/components/app/MapPanel'
import { formatMoney } from '@/lib/format'

type Sort = 'recommended' | 'cheap' | 'expensive' | 'rating' | 'reviews'

const SORTS: { id: Sort; label: string }[] = [
  { id: 'recommended', label: 'Recommended' },
  { id: 'cheap', label: 'Price: low to high' },
  { id: 'expensive', label: 'Price: high to low' },
  { id: 'rating', label: 'Top rated' },
  { id: 'reviews', label: 'Most reviewed' },
]

const TOP_AMENITIES: AmenityId[] = ['wifi', 'kitchen', 'pool', 'ac', 'parking', 'workspace', 'breakfast', 'pets']

export function Search() {
  const { draft, currency } = useWayfarer()

  const [sort, setSort] = React.useState<Sort>('recommended')
  const [maxPrice, setMaxPrice] = React.useState(500)
  const [minRating, setMinRating] = React.useState(0)
  const [types, setTypes] = React.useState<string[]>([])
  const [amenities, setAmenities] = React.useState<AmenityId[]>([])
  const [onlySuperhost, setOnlySuperhost] = React.useState(false)
  const [onlyInstant, setOnlyInstant] = React.useState(false)
  const [onlyCancellable, setOnlyCancellable] = React.useState(false)
  const [showMap, setShowMap] = React.useState(true)
  const [selected, setSelected] = React.useState<string | null>(null)
  const [searching, setSearching] = React.useState(true)

  /* a brief "searching" beat, so the skeleton is part of the product, not decoration */
  React.useEffect(() => {
    const t = window.setTimeout(() => setSearching(false), 420)
    return () => window.clearTimeout(t)
  }, [])

  const nights = draft.from && draft.to ? Math.max(1, nightsBetween(draft.from, draft.to)) : 0
  const city = CITIES.find((c) => c.id === draft.cityId) ?? null

  const filtered = React.useMemo(() => {
    let list = STAYS.slice()
    if (draft.cityId) list = list.filter((s) => s.cityId === draft.cityId)
    list = list.filter((s) => s.price <= maxPrice)
    if (minRating) list = list.filter((s) => s.rating >= minRating)
    if (types.length) list = list.filter((s) => types.includes(s.type))
    if (amenities.length) list = list.filter((s) => amenities.every((a) => s.amenities.includes(a)))
    if (onlySuperhost) list = list.filter((s) => s.superhost)
    if (onlyInstant) list = list.filter((s) => s.instantBook)
    if (onlyCancellable) list = list.filter((s) => s.freeCancellation)

    switch (sort) {
      case 'cheap':
        list.sort((a, b) => a.price - b.price)
        break
      case 'expensive':
        list.sort((a, b) => b.price - a.price)
        break
      case 'rating':
        list.sort((a, b) => b.rating - a.rating)
        break
      case 'reviews':
        list.sort((a, b) => b.reviews - a.reviews)
        break
      default:
        list.sort((a, b) => b.rating * Math.log(b.reviews + 2) - a.rating * Math.log(a.reviews + 2))
    }
    return list
  }, [draft.cityId, maxPrice, minRating, types, amenities, onlySuperhost, onlyInstant, onlyCancellable, sort])

  const activeFilters =
    (maxPrice < 500 ? 1 : 0) +
    (minRating ? 1 : 0) +
    types.length +
    amenities.length +
    (onlySuperhost ? 1 : 0) +
    (onlyInstant ? 1 : 0) +
    (onlyCancellable ? 1 : 0)

  function clearAll() {
    setMaxPrice(500)
    setMinRating(0)
    setTypes([])
    setAmenities([])
    setOnlySuperhost(false)
    setOnlyInstant(false)
    setOnlyCancellable(false)
  }

  const filterPanel = (
    <div className="space-y-6">
      <div>
        <p className="wf-eyebrow">Price per night</p>
        <div className="mt-3 px-1">
          <Slider
            value={[maxPrice]}
            min={40}
            max={500}
            step={10}
            onValueChange={(v) => setMaxPrice(v[0] ?? 500)}
            aria-label="Maximum nightly price"
          />
        </div>
        <div className="wf-mono mt-2 flex items-center justify-between text-[11px] text-[var(--wf-muted)]">
          <span>{formatMoney(40, currency, { cents: false })}</span>
          <span className="font-semibold text-[var(--wf-ink)]">
            up to {formatMoney(maxPrice, currency, { cents: false })}
          </span>
        </div>
      </div>

      <Separator />

      <div>
        <p className="wf-eyebrow">Minimum rating</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            { v: 0, label: 'Any' },
            { v: 4.5, label: '4.5+' },
            { v: 4.75, label: '4.75+' },
            { v: 4.9, label: '4.9+' },
          ].map((opt) => (
            <button
              key={opt.v}
              type="button"
              onClick={() => setMinRating(opt.v)}
              aria-pressed={minRating === opt.v}
              className={cn(
                'wf-mono rounded-full border px-3 py-1.5 text-[11.5px] transition-colors',
                minRating === opt.v
                  ? 'border-transparent bg-[var(--wf-ink)] text-white'
                  : 'border-[var(--wf-line)] hover:border-[var(--wf-plum)]',
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <p className="wf-eyebrow">Property type</p>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {FILTER_TYPES.map((t) => (
            <label key={t} className="flex cursor-pointer items-center gap-2.5">
              <Checkbox
                checked={types.includes(t)}
                onCheckedChange={(v) => setTypes((list) => (v ? [...list, t] : list.filter((x) => x !== t)))}
              />
              <span className="wf-small text-[var(--wf-text)]">{t}</span>
            </label>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <p className="wf-eyebrow">Amenities</p>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {TOP_AMENITIES.map((a) => (
            <label key={a} className="flex cursor-pointer items-center gap-2.5">
              <Checkbox
                checked={amenities.includes(a)}
                onCheckedChange={(v) => setAmenities((list) => (v ? [...list, a] : list.filter((x) => x !== a)))}
              />
              <span className="wf-small text-[var(--wf-text)]">{AMENITIES[a]}</span>
            </label>
          ))}
        </div>
      </div>

      <Separator />

      <div className="space-y-3">
        <p className="wf-eyebrow">Booking options</p>
        {[
          { label: 'Superhost only', checked: onlySuperhost, set: setOnlySuperhost },
          { label: 'Instant book', checked: onlyInstant, set: setOnlyInstant },
          { label: 'Free cancellation', checked: onlyCancellable, set: setOnlyCancellable },
        ].map((row) => (
          <label key={row.label} className="flex cursor-pointer items-center gap-2.5">
            <Checkbox checked={row.checked} onCheckedChange={(v) => row.set(Boolean(v))} />
            <span className="wf-small text-[var(--wf-text)]">{row.label}</span>
          </label>
        ))}
      </div>

      <button
        type="button"
        onClick={clearAll}
        className="wf-small inline-flex items-center gap-2 font-medium text-[var(--wf-plum)]"
      >
        <RotateCcw className="size-3.5" />
        Clear all filters
      </button>
    </div>
  )

  return (
    <>
      {/* sticky search header */}
      <div className="sticky top-[4.4rem] z-40 border-b border-[var(--wf-line)] bg-[var(--wf-sand)]/95 py-3 backdrop-blur">
        <Container>
          <SearchBar variant="compact" />
        </Container>
      </div>

      <Container className="py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="wf-h2 text-[1.5rem]">
              {city ? `Stays in ${city.name}` : 'Every stay on Wayfarer'}
            </h1>
            <p className="wf-small mt-1.5 text-[var(--wf-muted)]">
              {searching ? 'Searching…' : `${filtered.length} places`}
              {draft.from && draft.to && ` · ${nights} nights`}
              {city && ` · ${city.country}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* mobile filters */}
            <Sheet>
              <SheetTrigger asChild>
                <button type="button" className={cn(buttonVariants({ variant: 'outline' }), 'h-10 gap-2 lg:hidden')}>
                  <Filter className="size-4" />
                  Filters
                  {activeFilters > 0 && (
                    <span className="wf-mono rounded-full bg-[var(--wf-plum)] px-1.5 text-[10px] text-white">
                      {activeFilters}
                    </span>
                  )}
                </button>
              </SheetTrigger>
              <SheetContent side="bottom" className="max-h-[86vh] overflow-y-auto rounded-t-[var(--radius)] bg-white p-5">
                <SheetTitle className="wf-h3">Filters</SheetTitle>
                <div className="mt-5">{filterPanel}</div>
                <div className="sticky bottom-0 mt-6 bg-white pt-3">
                  <button type="button" className={cn(buttonVariants({ size: 'lg' }), 'w-full justify-center')}>
                    Show {filtered.length} stays
                  </button>
                </div>
              </SheetContent>
            </Sheet>

            <button
              type="button"
              onClick={() => setShowMap((v) => !v)}
              aria-pressed={showMap}
              className={cn(buttonVariants({ variant: 'outline' }), 'hidden h-10 gap-2 lg:inline-flex')}
            >
              <MapIcon className="size-4" />
              {showMap ? 'Hide map' : 'Show map'}
            </button>

            <Select value={sort} onValueChange={(v) => setSort(v as Sort)}>
              <SelectTrigger className="h-10 w-[13.5rem] gap-2">
                <ArrowDownUp className="size-3.5 text-[var(--wf-muted)]" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORTS.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* active filter chips */}
        {activeFilters > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {maxPrice < 500 && (
              <FilterChip onClear={() => setMaxPrice(500)} label={`Up to ${formatMoney(maxPrice, currency, { cents: false })}`} />
            )}
            {minRating > 0 && <FilterChip onClear={() => setMinRating(0)} label={`${minRating}+ rating`} />}
            {types.map((t) => (
              <FilterChip key={t} onClear={() => setTypes((l) => l.filter((x) => x !== t))} label={t} />
            ))}
            {amenities.map((a) => (
              <FilterChip key={a} onClear={() => setAmenities((l) => l.filter((x) => x !== a))} label={AMENITIES[a]} />
            ))}
            {onlySuperhost && <FilterChip onClear={() => setOnlySuperhost(false)} label="Superhost" />}
            {onlyInstant && <FilterChip onClear={() => setOnlyInstant(false)} label="Instant book" />}
            {onlyCancellable && <FilterChip onClear={() => setOnlyCancellable(false)} label="Free cancellation" />}
            <button type="button" onClick={clearAll} className="wf-small font-medium text-[var(--wf-plum)]">
              Clear all
            </button>
          </div>
        )}

        <div className={cn('mt-6 grid gap-6', showMap ? 'lg:grid-cols-[17rem_minmax(0,1fr)_22rem]' : 'lg:grid-cols-[17rem_minmax(0,1fr)]')}>
          {/* filters — desktop */}
          <aside className="hidden lg:block">
            <div className="wf-card sticky top-[9.5rem] max-h-[calc(100vh-11rem)] overflow-y-auto p-5">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="size-4 text-[var(--wf-plum)]" />
                <p className="wf-h3 text-[0.95rem]">Filters</p>
                {activeFilters > 0 && (
                  <span className="wf-mono ml-auto rounded-full bg-[var(--wf-violet-50)] px-2 py-0.5 text-[10.5px] text-[var(--wf-plum-600)]">
                    {activeFilters} active
                  </span>
                )}
              </div>
              <div className="mt-5">{filterPanel}</div>
            </div>
          </aside>

          {/* results */}
          <div className="min-w-0">
            {searching ? (
              <ul className="space-y-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <li key={i} className="wf-card flex flex-col gap-4 overflow-hidden p-0 sm:flex-row">
                    <Shimmer className="h-44 w-full rounded-none sm:w-[16rem]" />
                    <div className="flex-1 space-y-3 p-5">
                      <Shimmer className="h-4 w-24" />
                      <Shimmer className="h-5 w-2/3" />
                      <Shimmer className="h-3 w-1/3" />
                      <Shimmer className="h-3 w-full" />
                    </div>
                  </li>
                ))}
              </ul>
            ) : filtered.length === 0 ? (
              <EmptyState
                title="Nothing matches all of that"
                body="Try widening the price range, or dropping one of the amenity filters — the list is short enough that one filter often empties it."
                action={
                  <button type="button" onClick={clearAll} className={cn(buttonVariants({ size: 'lg' }), 'gap-2')}>
                    <RotateCcw className="size-4" />
                    Clear all filters
                  </button>
                }
              />
            ) : (
              <ul className="space-y-4">
                {filtered.map((stay) => (
                  <li key={stay.id} onMouseEnter={() => setSelected(stay.id)}>
                    <StayCard stay={stay} layout="row" className={cn(selected === stay.id && 'border-[var(--wf-line-strong)]')} />
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-8">
              <p className="wf-small text-[var(--wf-muted)]">
                Prices are for the whole stay including cleaning and service fees. Nothing is added at the last
                step — the number you see is the number you pay.
              </p>
            </div>
          </div>

          {/* map */}
          {showMap && (
            <div className="hidden lg:block">
              <div className="sticky top-[9.5rem]">
                <MapPanel
                  stays={filtered}
                  currency={currency}
                  selectedId={selected}
                  onSelect={setSelected}
                  rateFor={(s) => (nights ? s.price * nights : s.price)}
                />
                <p className="wf-small mt-3 text-[var(--wf-muted)]">
                  {nights
                    ? `Pins show the total for ${nights} nights.`
                    : 'Pins show the nightly rate. Add dates to see trip totals.'}
                </p>
              </div>
            </div>
          )}
        </div>
      </Container>
    </>
  )
}

function FilterChip({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <span className="wf-chip gap-1.5 border-[var(--wf-line-strong)]">
      {label}
      <button type="button" onClick={onClear} aria-label={`Remove ${label}`} className="text-[var(--wf-muted)] hover:text-[var(--wf-ink)]">
        <X className="size-3" />
      </button>
    </span>
  )
}
