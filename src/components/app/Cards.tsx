import * as React from 'react'
import { ArrowRight, Heart, MapPin, Plus, Star, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Link, navigate } from '@/lib/router'
import { CITIES, EXPERIENCES, STAYS, cityName, type Experience, type Stay } from '@/lib/data'
import { formatMoney, nightsBetween } from '@/lib/format'
import { useWayfarer } from '@/lib/store'
import { photoUrl } from '@/components/app/SearchBar'
import { Chip, Stars } from '@/components/app/Bits'

/* ------------------------------------------------------------------ helpers */

export function wishlistButtonClass(active: boolean) {
  return cn(
    'grid size-9 place-items-center rounded-full backdrop-blur transition-colors',
    active ? 'bg-white text-[var(--wf-plum)]' : 'bg-black/25 text-white hover:bg-black/40',
  )
}

function WishButton({ id, className }: { id: string; className?: string }) {
  const { isWished, toggleWish } = useWayfarer()
  const active = isWished(id)
  return (
    <button
      type="button"
      aria-label={active ? 'Remove from saved' : 'Save this stay'}
      aria-pressed={active}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggleWish(id)
      }}
      className={cn(wishlistButtonClass(active), className)}
    >
      <Heart className={cn('size-4', active && 'fill-current')} />
    </button>
  )
}

/* --------------------------------------------------------------- stay card */

export function StayCard({
  stay,
  layout = 'grid',
  className,
}: {
  stay: Stay
  layout?: 'grid' | 'row' | 'rail'
  className?: string
}) {
  const { currency, draft } = useWayfarer()
  const nights = draft.from && draft.to ? Math.max(1, nightsBetween(draft.from, draft.to)) : 0
  const total = nights ? stay.price * nights : 0
  const photo = photoUrl(stay.photos[0])

  if (layout === 'row') {
    return (
      <article className={cn('wf-card wf-card-hover group relative flex flex-col overflow-hidden sm:flex-row', className)}>
        <Link to={`/stay/${stay.id}`} className="relative block sm:w-[16rem] sm:shrink-0">
          <div className="aspect-[4/3] w-full overflow-hidden sm:h-full">
            <img
              src={photo}
              alt={stay.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
          </div>
          <WishButton id={stay.id} className="absolute right-3 top-3" />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Chip tone="violet">{stay.type}</Chip>
            {stay.superhost && <Chip tone="sun">Superhost</Chip>}
            {stay.instantBook && (
              <Chip tone="green" className="gap-1">
                <Zap className="size-3" />
                Instant book
              </Chip>
            )}
          </div>
          <h3 className="wf-h3 mt-3">
            <Link to={`/stay/${stay.id}`} className="after:absolute after:inset-0">
              {stay.name}
            </Link>
          </h3>
          <p className="wf-small mt-1 text-[var(--wf-muted)]">
            {cityName(stay.cityId)} · {stay.bedrooms} bed{stay.bedrooms > 1 ? 's' : ''} · sleeps {stay.guests}
          </p>
          <p className="wf-small mt-2 line-clamp-2 text-[var(--wf-muted)]">{stay.summary}</p>

          <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
            <Stars rating={stay.rating} reviews={stay.reviews} />
            <div className="text-right">
              <p className="wf-price text-lg">{formatMoney(stay.price, currency)}</p>
              <p className="wf-small text-[var(--wf-muted)]">
                per night{nights ? ` · ${formatMoney(total, currency)} for ${nights} nights` : ''}
              </p>
            </div>
          </div>
        </div>
      </article>
    )
  }

  return (
    <article className={cn('wf-card wf-card-hover group relative overflow-hidden', className)}>
      <Link to={`/stay/${stay.id}`} className="block">
        <div className={cn('overflow-hidden', layout === 'rail' ? 'aspect-[5/4]' : 'aspect-[4/3]')}>
          <img
            src={photo}
            alt={stay.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
          />
        </div>
      </Link>
      <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
        {stay.superhost && <Chip tone="ink">Superhost</Chip>}
        {stay.instantBook && <Chip tone="white">Instant</Chip>}
      </div>
      <WishButton id={stay.id} className="absolute right-3 top-3" />

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="wf-h3">
            <Link to={`/stay/${stay.id}`} className="after:absolute after:inset-0">
              {stay.name}
            </Link>
          </h3>
          <Stars rating={stay.rating} />
        </div>
        <p className="wf-small mt-1 flex items-center gap-1.5 text-[var(--wf-muted)]">
          <MapPin className="size-3.5" />
          {cityName(stay.cityId)}, {CITIES.find((c) => c.id === stay.cityId)?.country}
        </p>
        <div className="mt-3 flex items-end justify-between gap-3">
          <p className="wf-small text-[var(--wf-muted)]">
            {stay.bedrooms} bed{stay.bedrooms > 1 ? 's' : ''} · {stay.baths} bath · sleeps {stay.guests}
          </p>
          <div className="text-right">
            <p className="wf-price text-[1.05rem]">{formatMoney(stay.price, currency)}</p>
            <p className="wf-mono text-[10.5px] text-[var(--wf-muted)]">per night</p>
          </div>
        </div>
      </div>
    </article>
  )
}

/* --------------------------------------------------------- experience card */

export function ExperienceCard({ exp, className }: { exp: Experience; className?: string }) {
  const { currency, draft, toggleExperience } = useWayfarer()
  const added = draft.experienceIds.includes(exp.id)

  return (
    <article className={cn('wf-card wf-card-hover group flex flex-col overflow-hidden', className)}>
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={photoUrl(exp.photo)}
          alt={exp.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
        />
        <div className="absolute left-3 top-3 flex gap-1.5">
          <Chip tone="ink">{exp.category}</Chip>
        </div>
        <div className="absolute bottom-3 left-3">
          <Chip tone="white" className="gap-1">
            <Star className="size-3 fill-[var(--wf-sun)] text-[var(--wf-sun)]" />
            {exp.rating.toFixed(2)} · {exp.reviews} reviews
          </Chip>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="wf-h3">{exp.title}</h3>
        <p className="wf-small mt-1 flex items-center gap-1.5 text-[var(--wf-muted)]">
          <MapPin className="size-3.5" />
          {cityName(exp.cityId)} · {exp.duration} · {exp.group}
        </p>
        <p className="wf-small mt-2 flex-1 text-[var(--wf-muted)]">{exp.summary}</p>

        <div className="mt-4 flex items-center justify-between gap-3">
          <div>
            <p className="wf-price text-[1.05rem]">{formatMoney(exp.price, currency)}</p>
            <p className="wf-mono text-[10.5px] text-[var(--wf-muted)]">per person</p>
          </div>
          <button
            type="button"
            onClick={() => {
              toggleExperience(exp.id)
              if (!added && !draft.cityId) navigate('/search')
            }}
            aria-pressed={added}
            className={cn(
              'wf-press inline-flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium transition-colors',
              added
                ? 'border-transparent bg-[var(--wf-plum)] text-white'
                : 'border-[var(--wf-line-strong)] text-[var(--wf-plum)] hover:bg-[var(--wf-violet-50)]',
            )}
          >
            {added ? 'Added to trip' : <><Plus className="size-3.5" />Add to trip</>}
          </button>
        </div>
      </div>
    </article>
  )
}

/* -------------------------------------------------------------- city card */

export function CityCard({ cityId, className }: { cityId: string; className?: string }) {
  const { currency } = useWayfarer()
  const city = CITIES.find((c) => c.id === cityId)
  if (!city) return null
  return (
    <Link
      to="/search"
      className={cn('wf-card wf-card-hover group relative block overflow-hidden', className)}
    >
      <div className="aspect-[3/4] overflow-hidden">
        <img
          src={photoUrl(city.photo)}
          alt={city.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
        />
      </div>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent p-4 text-white">
        <p className="wf-h3 text-white">{city.name}</p>
        <p className="wf-small text-white/80">{city.country}</p>
        <p className="wf-mono mt-2 text-[11px] text-white/90">
          from {formatMoney(city.from, currency)} · {city.stays} stays
        </p>
      </div>
    </Link>
  )
}

/* ------------------------------------------------------------------ rails */

export function Rail({
  title,
  blurb,
  children,
  action,
  className,
}: {
  title: string
  blurb?: string
  children: React.ReactNode
  action?: React.ReactNode
  className?: string
}) {
  return (
    <div className={className}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="wf-h2 text-[1.35rem]">{title}</h2>
          {blurb && <p className="wf-small mt-1 text-[var(--wf-muted)]">{blurb}</p>}
        </div>
        {action}
      </div>
      <div className="wf-rail -mx-4 mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        {children}
      </div>
    </div>
  )
}

export function RailItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('w-[16rem] shrink-0 snap-start sm:w-[17.5rem]', className)}>{children}</div>
  )
}

/* ----------------------------------------------- "keep looking" style rail */

export function CityRail({ excludeCityId }: { excludeCityId?: string }) {
  return (
    <Rail title="Somewhere else entirely" blurb="The rest of the map, if you have not decided.">
      {CITIES.filter((c) => c.id !== excludeCityId).map((c) => (
        <RailItem key={c.id}>
          <CityCard cityId={c.id} />
        </RailItem>
      ))}
    </Rail>
  )
}

export function StaysFrom({ cityId, count = 4 }: { cityId: string; count?: number }) {
  const stays = STAYS.filter((s) => s.cityId === cityId).slice(0, count)
  if (!stays.length) return null
  return (
    <Rail
      title={`Stays in ${cityName(cityId)}`}
      blurb="Hand-picked, and priced all-in."
      action={
        <Link to="/search" className="wf-small inline-flex items-center gap-1.5 font-medium text-[var(--wf-plum)]">
          See all
          <ArrowRight className="size-3.5" />
        </Link>
      }
    >
      {stays.map((s) => (
        <RailItem key={s.id}>
          <StayCard stay={s} layout="rail" />
        </RailItem>
      ))}
    </Rail>
  )
}

export function ExperiencesIn({ cityId, count = 3 }: { cityId: string; count?: number }) {
  const exps = EXPERIENCES.filter((e) => e.cityId === cityId).slice(0, count)
  if (!exps.length) return null
  return (
    <Rail title="Things to do while you are there" blurb="Small groups, local hosts, no coach parties.">
      {exps.map((e) => (
        <RailItem key={e.id}>
          <ExperienceCard exp={e} />
        </RailItem>
      ))}
    </Rail>
  )
}
