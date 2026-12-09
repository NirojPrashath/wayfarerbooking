import * as React from 'react'
import {
  ArrowLeft,
  Award,
  Bath,
  BedDouble,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Languages,
  MapPin,
  MessageCircle,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  X,
  Zap,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Link, navigate } from '@/lib/router'
import { AMENITIES, cityById, reviewsFor, stayById, EXPERIENCES, STAYS } from '@/lib/data'
import { formatMoney, formatRange, nightsBetween } from '@/lib/format'
import { useWayfarer } from '@/lib/store'
import { buttonVariants } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Separator } from '@/components/ui/separator'
import { Chip, Container, Divider, Note, Section, SectionHead, Stars } from '@/components/app/Bits'
import { Calendar, Stepper } from '@/components/app/Calendar'
import { photoUrl } from '@/components/app/SearchBar'
import { ExperienceCard, Rail, RailItem } from '@/components/app/Cards'
import { MapPanel } from '@/components/app/MapPanel'
import { PriceLines } from '@/components/app/Ticket'

export function StayDetail({ stayId }: { stayId: string }) {
  const stay = stayById(stayId)
  const { currency, draft, setDraft, setGuests, startBooking, isWished, toggleWish } = useWayfarer()

  const [lightbox, setLightbox] = React.useState<number | null>(null)
  const [datesOpen, setDatesOpen] = React.useState(false)
  const [guestsOpen, setGuestsOpen] = React.useState(false)

  if (!stay) {
    return (
      <Container className="py-20 text-center">
        <h1 className="wf-h2">We could not find that stay</h1>
        <p className="wf-lead mt-3">It may have been removed, or the link may be wrong.</p>
        <Link to="/search" className={cn(buttonVariants({ size: 'lg' }), 'mt-6 gap-2')}>
          <ArrowLeft className="size-4" />
          Back to search
        </Link>
      </Container>
    )
  }

  const city = cityById(stay.cityId)
  const nights = draft.from && draft.to ? Math.max(1, nightsBetween(draft.from, draft.to)) : 0
  const subtotal = stay.price * (nights || 3)
  const service = Math.round(subtotal * 0.12)
  const total = subtotal + stay.cleaning + service
  const reviews = reviewsFor(stay.id)
  const nearby = EXPERIENCES.filter((e) => e.cityId === stay.cityId)

  const breakdownLines = [
    { label: 'Nightly rate', detail: `${formatMoney(stay.price, currency)} × ${nights || 3} nights`, usd: subtotal },
    { label: 'Cleaning fee', detail: 'One-off', usd: stay.cleaning },
    { label: 'Service fee', detail: '12% of the stay', usd: service },
  ]

  function reserve() {
    startBooking(stayId, draft.from, draft.to, draft.guests)
    navigate('/checkout')
  }

  return (
    <>
      <Container className="pt-6">
        <Link to="/search" className="wf-small inline-flex items-center gap-2 font-medium text-[var(--wf-muted)] hover:text-[var(--wf-ink)]">
          <ArrowLeft className="size-3.5" />
          All stays
        </Link>

        {/* -------------------------------------------------------------- title */}
        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="wf-h2 text-[1.6rem] sm:text-[2rem]">{stay.name}</h1>
            <p className="wf-small mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[var(--wf-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Star className="size-3.5 fill-[var(--wf-sun)] text-[var(--wf-sun)]" />
                <span className="font-semibold text-[var(--wf-ink)]">{stay.rating.toFixed(2)}</span>
                <span>· {stay.reviews} reviews</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5" />
                {city?.name}, {city?.country}
              </span>
              {stay.superhost && (
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--wf-plum)]">
                  <Award className="size-3.5" />
                  Superhost
                </span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleWish(stay.id)}
              className="wf-small inline-flex items-center gap-2 rounded-full border border-[var(--wf-line)] px-3.5 py-2 font-medium hover:border-[var(--wf-line-strong)]"
            >
              <Heart className={cn('size-3.5', isWished(stay.id) && 'fill-[var(--wf-plum)] text-[var(--wf-plum)]')} />
              {isWished(stay.id) ? 'Saved' : 'Save'}
            </button>
            <button
              type="button"
              className="wf-small inline-flex items-center gap-2 rounded-full border border-[var(--wf-line)] px-3.5 py-2 font-medium hover:border-[var(--wf-line-strong)]"
            >
              <Share2 className="size-3.5" />
              Share
            </button>
          </div>
        </div>

        {/* ------------------------------------------------------------ gallery */}
        <div className="mt-5 grid gap-2 sm:grid-cols-[1.6fr_1fr] sm:grid-rows-2">
          <Dialog>
            <DialogTrigger asChild>
              <button type="button" className="relative overflow-hidden rounded-[var(--radius)] sm:row-span-2">
                <img
                  src={photoUrl(stay.photos[0])}
                  alt={stay.name}
                  className="aspect-[4/3] w-full object-cover transition-transform duration-500 hover:scale-[1.02] sm:aspect-auto sm:h-full"
                />
              </button>
            </DialogTrigger>
            <DialogContent className="max-w-5xl border-0 bg-transparent p-0 shadow-none">
              <DialogTitle className="sr-only">{stay.name} — photographs</DialogTitle>
              <GalleryLightbox photos={stay.photos} index={lightbox ?? 0} onIndex={setLightbox} onClose={() => setLightbox(null)} />
            </DialogContent>
          </Dialog>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-1">
            {stay.photos.slice(1, 3).map((p, i) => (
              <button
                key={p + i}
                type="button"
                onClick={() => setLightbox(i + 1)}
                className="overflow-hidden rounded-[var(--radius)]"
              >
                <img
                  src={photoUrl(p)}
                  alt=""
                  loading="lazy"
                  className="aspect-[4/3] h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                />
              </button>
            ))}
          </div>
        </div>
        <p className="wf-small mt-2 text-[var(--wf-muted)]">
          {stay.photos.length} photograph{stay.photos.length === 1 ? '' : 's'} · a real listing would carry 20–40
        </p>
      </Container>

      {/* ---------------------------------------------------------------- body */}
      <Container className="grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-14">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="wf-h3 text-[1.15rem]">
                {stay.type} hosted by {stay.host.name}
              </h2>
              <p className="wf-small mt-1 text-[var(--wf-muted)]">
                {stay.guests} guests · {stay.bedrooms} bedroom{stay.bedrooms > 1 ? 's' : ''} · {stay.beds} bed
                {stay.beds > 1 ? 's' : ''} · {stay.baths} bath{stay.baths > 1 ? 's' : ''}
              </p>
            </div>
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[var(--wf-plum)] text-[15px] font-semibold text-white">
              {stay.host.initials}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {stay.instantBook && (
              <Chip tone="green" className="gap-1.5">
                <Zap className="size-3.5" />
                Instant book — no waiting for approval
              </Chip>
            )}
            {stay.freeCancellation && (
              <Chip tone="violet" className="gap-1.5">
                <ShieldCheck className="size-3.5" />
                Free cancellation up to 48 hours before
              </Chip>
            )}
            <Chip className="gap-1.5">
              <Languages className="size-3.5 text-[var(--wf-plum)]" />
              {stay.host.languages.length} languages
            </Chip>
          </div>

          <div className="mt-6 space-y-3.5">
            {stay.description.map((para) => (
              <p key={para} className="wf-body text-[var(--wf-text)]">
                {para}
              </p>
            ))}
          </div>

          <Divider className="my-8" />

          {/* sleeping + amenities */}
          <h3 className="wf-h3 text-[1.1rem]">What this place offers</h3>
          <div className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <BedDouble className="size-4.5 text-[var(--wf-plum)]" />
              <span className="wf-small text-[var(--wf-text)]">
                {stay.bedrooms} bedroom{stay.bedrooms > 1 ? 's' : ''}, {stay.beds} bed{stay.beds > 1 ? 's' : ''}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Bath className="size-4.5 text-[var(--wf-plum)]" />
              <span className="wf-small text-[var(--wf-text)]">{stay.baths} bathroom{stay.baths > 1 ? 's' : ''}</span>
            </div>
            {stay.amenities.map((a) => (
              <div key={a} className="flex items-center gap-3">
                <Check className="size-4.5 text-[var(--wf-plum)]" strokeWidth={2.2} />
                <span className="wf-small text-[var(--wf-text)]">{AMENITIES[a]}</span>
              </div>
            ))}
          </div>

          <Divider className="my-8" />

          {/* host */}
          <div className="wf-card p-5">
            <div className="flex flex-wrap items-center gap-4">
              <span className="grid size-14 place-items-center rounded-full bg-[var(--wf-violet-50)] text-[17px] font-semibold text-[var(--wf-plum)]">
                {stay.host.initials}
              </span>
              <div>
                <p className="wf-h3 text-[1rem]">
                  Hosted by {stay.host.name}
                </p>
                <p className="wf-small text-[var(--wf-muted)]">
                  Hosting since {stay.host.since} · responds to {stay.host.responseRate}% of messages
                  {stay.superhost ? ' · Superhost' : ''}
                </p>
              </div>
              <button
                type="button"
                className={cn(buttonVariants({ variant: 'outline' }), 'ml-auto h-10 gap-2')}
              >
                <MessageCircle className="size-4" />
                Message host
              </button>
            </div>
            <Separator className="my-4" />
            <dl className="grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="wf-eyebrow">Speaks</dt>
                <dd className="wf-small mt-1 text-[var(--wf-text)]">{stay.host.languages.join(', ')}</dd>
              </div>
              <div>
                <dt className="wf-eyebrow">House rules</dt>
                <dd className="wf-small mt-1 text-[var(--wf-text)]">{stay.rules.join(' · ')}</dd>
              </div>
            </dl>
          </div>

          <Divider className="my-8" />

          {/* reviews */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h3 className="wf-h3 text-[1.1rem]">
              <Star className="mr-2 inline size-4 fill-[var(--wf-sun)] text-[var(--wf-sun)]" />
              {stay.rating.toFixed(2)} · {stay.reviews} reviews
            </h3>
            <p className="wf-small text-[var(--wf-muted)]">Only guests who stayed can review</p>
          </div>

          <div className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {[
              { label: 'Cleanliness', value: 4.9 },
              { label: 'Accuracy', value: 4.85 },
              { label: 'Check-in', value: 4.95 },
              { label: 'Communication', value: 4.98 },
              { label: 'Location', value: 4.8 },
              { label: 'Value', value: 4.7 },
            ].map((row) => (
              <div key={row.label} className="flex items-center gap-3">
                <span className="wf-small w-28 shrink-0 text-[var(--wf-text)]">{row.label}</span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--wf-line)]">
                  <span
                    className="block h-full rounded-full bg-[var(--wf-plum)]"
                    style={{ width: `${(row.value / 5) * 100}%` }}
                  />
                </span>
                <span className="wf-mono w-9 shrink-0 text-right text-[11px]">{row.value.toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="mt-7 space-y-5">
            {reviews.length === 0 ? (
              <Note>
                No written reviews for this stay yet — it is new to Wayfarer. The host’s overall rating comes
                from their previous listings.
              </Note>
            ) : (
              reviews.map((r) => (
                <figure key={r.id} className="border-b border-[var(--wf-line)] pb-5 last:border-0">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-full bg-[var(--wf-violet-50)] text-[13px] font-semibold text-[var(--wf-plum)]">
                      {r.initials}
                    </span>
                    <div>
                      <p className="wf-small font-semibold text-[var(--wf-ink)]">{r.author}</p>
                      <p className="wf-small text-[var(--wf-muted)]">
                        {r.from} · {r.months}
                      </p>
                    </div>
                    <span className="ml-auto inline-flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={cn('size-3.5', i < r.rating ? 'fill-[var(--wf-sun)] text-[var(--wf-sun)]' : 'text-[var(--wf-line-strong)]')}
                        />
                      ))}
                    </span>
                  </div>
                  <blockquote className="wf-body mt-3 text-[var(--wf-text)]">{r.text}</blockquote>
                </figure>
              ))
            )}
          </div>

          <Divider className="my-8" />

          {/* location */}
          <h3 className="wf-h3 text-[1.1rem]">Where you will be</h3>
          <p className="wf-small mt-1.5 text-[var(--wf-muted)]">
            {city?.name}, {city?.country} — the exact address arrives with your confirmation.
          </p>
          <div className="mt-4">
            <MapPanel stays={[stay]} currency={currency} height="h-[18rem]" />
          </div>
        </div>

        {/* ------------------------------------------------------ booking rail */}
        <aside>
          <div className="lg:sticky lg:top-[6.5rem]">
            <div className="wf-card wf-shadow p-5">
              <div className="flex items-baseline justify-between gap-3">
                <p className="wf-price text-2xl">{formatMoney(stay.price, currency)}</p>
                <p className="wf-small text-[var(--wf-muted)]">per night</p>
              </div>
              <Stars rating={stay.rating} reviews={stay.reviews} className="mt-2" />

              <div className="mt-4 overflow-hidden rounded-[var(--radius)] border border-[var(--wf-line)]">
                <Popover open={datesOpen} onOpenChange={setDatesOpen}>
                  <PopoverTrigger asChild>
                    <button type="button" className="flex w-full items-center justify-between gap-3 border-b border-[var(--wf-line)] px-4 py-3 text-left hover:bg-[var(--wf-violet-50)]">
                      <span>
                        <span className="wf-eyebrow block">Dates</span>
                        <span className="wf-small block font-medium text-[var(--wf-ink)]">
                          {formatRange(draft.from, draft.to)}
                        </span>
                      </span>
                      <CalendarDays className="size-4 text-[var(--wf-plum)]" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent align="end" className="w-[min(96vw,42rem)] p-4">
                    <Calendar
                      from={draft.from}
                      to={draft.to}
                      currency={currency}
                      months={1}
                      priceFor={(d) => Math.round(stay.price * ((d.getDay() === 5 || d.getDay() === 6) ? 1.15 : 1))}
                      onChange={(from, to) => {
                        setDraft({ from, to })
                        if (from && to) setDatesOpen(false)
                      }}
                    />
                  </PopoverContent>
                </Popover>

                <Popover open={guestsOpen} onOpenChange={setGuestsOpen}>
                  <PopoverTrigger asChild>
                    <button type="button" className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-[var(--wf-violet-50)]">
                      <span>
                        <span className="wf-eyebrow block">Guests</span>
                        <span className="wf-small block font-medium text-[var(--wf-ink)]">
                          {draft.guests.adults} adult{draft.guests.adults === 1 ? '' : 's'}
                          {draft.guests.children ? `, ${draft.guests.children} children` : ''}
                          {draft.guests.infants ? `, ${draft.guests.infants} infants` : ''}
                        </span>
                      </span>
                      <Users className="size-4 text-[var(--wf-plum)]" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent align="end" className="w-[min(92vw,22rem)] p-4">
                    <p className="wf-small mb-1 text-[var(--wf-muted)]">
                      This stay sleeps {stay.guests}. Infants do not count toward the maximum.
                    </p>
                    <Stepper label="Adults" hint="13 and over" value={draft.guests.adults} min={1} max={stay.guests} onChange={(v) => setGuests({ adults: v })} />
                    <Stepper label="Children" hint="Ages 2–12" value={draft.guests.children} max={stay.guests} onChange={(v) => setGuests({ children: v })} />
                    <Stepper label="Infants" hint="Under 2" value={draft.guests.infants} max={4} onChange={(v) => setGuests({ infants: v })} />
                  </PopoverContent>
                </Popover>
              </div>

              <button
                type="button"
                onClick={reserve}
                className={cn(buttonVariants({ size: 'lg' }), 'wf-press mt-4 h-12 w-full justify-center text-[15px]')}
              >
                {nights ? 'Reserve' : 'Check availability'}
              </button>

              <p className="wf-small mt-3 text-center text-[var(--wf-muted)]">
                {nights
                  ? `You will not be charged yet — ${formatMoney(total, currency)} total for ${nights} nights`
                  : 'Add dates to see the total for your stay'}
              </p>

              <Divider className="my-5" />

              <PriceLines lines={breakdownLines} total={total} currency={currency} nights={nights || 3} />

              <div className="mt-4 flex items-center gap-2 rounded-[10px] bg-[var(--wf-sand)] p-3">
                <ShieldCheck className="size-4 shrink-0 text-[var(--wf-green)]" />
                <p className="wf-small text-[var(--wf-muted)]">
                  {stay.freeCancellation
                    ? 'Free cancellation until 48 hours before check-in.'
                    : 'This stay has a stricter cancellation policy — shown at checkout.'}
                </p>
              </div>
            </div>

            {nearby.length > 0 && (
              <div className="wf-card mt-4 p-5">
                <p className="wf-eyebrow flex items-center gap-2">
                  <Sparkles className="size-3.5 text-[var(--wf-plum)]" />
                  Add to this trip
                </p>
                <ul className="mt-3 space-y-3">
                  {nearby.map((e) => (
                    <li key={e.id} className="flex items-center gap-3">
                      <img src={photoUrl(e.photo)} alt="" loading="lazy" className="size-11 shrink-0 rounded-[9px] object-cover" />
                      <span className="min-w-0 flex-1">
                        <span className="wf-small block truncate font-medium text-[var(--wf-ink)]">{e.title}</span>
                        <span className="wf-mono block text-[11px] text-[var(--wf-muted)]">
                          {e.duration} · {formatMoney(e.price, currency)} pp
                        </span>
                      </span>
                      <AddExperienceButton id={e.id} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </aside>
      </Container>

      {/* -------------------------------------------------------- suggestions */}
      <Section tone="white">
        <Rail title={`More in ${city?.name ?? 'the area'}`} blurb="Other stays guests compared with this one.">
          {STAYS.filter((s) => s.cityId === stay.cityId && s.id !== stay.id)
            .slice(0, 4)
            .map((s) => (
              <RailItem key={s.id}>
                <div className="wf-card wf-card-hover overflow-hidden">
                  <Link to={`/stay/${s.id}`}>
                    <img src={photoUrl(s.photos[0])} alt={s.name} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                  </Link>
                  <div className="p-4">
                    <p className="wf-h3 text-[0.95rem]">
                      <Link to={`/stay/${s.id}`}>{s.name}</Link>
                    </p>
                    <p className="wf-small mt-1 text-[var(--wf-muted)]">
                      {s.bedrooms} bed · sleeps {s.guests}
                    </p>
                    <div className="mt-3 flex items-end justify-between">
                      <Stars rating={s.rating} />
                      <p className="wf-price text-[0.95rem]">{formatMoney(s.price, currency)}</p>
                    </div>
                  </div>
                </div>
              </RailItem>
            ))}
        </Rail>
      </Section>

      {nearby.length > 0 && (
        <Section tone="sand">
          <SectionHead eyebrow="Nearby" title="Experiences in this city" lead="Add any of them now — they land on the same ticket as your stay." />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {nearby.map((e) => (
              <ExperienceCard key={e.id} exp={e} />
            ))}
          </div>
        </Section>
      )}
    </>
  )
}

function AddExperienceButton({ id }: { id: string }) {
  const { draft, toggleExperience } = useWayfarer()
  const added = draft.experienceIds.includes(id)
  return (
    <button
      type="button"
      onClick={() => toggleExperience(id)}
      aria-pressed={added}
      className={cn(
        'grid size-8 shrink-0 place-items-center rounded-full border text-[15px] leading-none transition-colors',
        added
          ? 'border-transparent bg-[var(--wf-plum)] text-white'
          : 'border-[var(--wf-line-strong)] text-[var(--wf-plum)] hover:bg-[var(--wf-violet-50)]',
      )}
      aria-label={added ? 'Remove from trip' : 'Add to trip'}
    >
      {added ? <Check className="size-3.5" /> : '+'}
    </button>
  )
}

function GalleryLightbox({
  photos,
  index,
  onIndex,
  onClose,
}: {
  photos: string[]
  index: number
  onIndex: (i: number) => void
  onClose: () => void
}) {
  const safeIndex = Math.min(index, photos.length - 1)
  return (
    <div className="relative">
      <img
        src={photoUrl(photos[safeIndex])}
        alt=""
        className="max-h-[78vh] w-full rounded-[var(--radius)] object-contain"
      />
      <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => onIndex((safeIndex - 1 + photos.length) % photos.length)}
          className="grid size-10 place-items-center rounded-full bg-white/90 text-[var(--wf-ink)] backdrop-blur"
          aria-label="Previous photograph"
        >
          <ChevronLeft className="size-4" />
        </button>
        <span className="wf-mono rounded-full bg-white/90 px-3 py-1.5 text-[11px] backdrop-blur">
          {safeIndex + 1} / {photos.length}
        </span>
        <button
          type="button"
          onClick={() => onIndex((safeIndex + 1) % photos.length)}
          className="grid size-10 place-items-center rounded-full bg-white/90 text-[var(--wf-ink)] backdrop-blur"
          aria-label="Next photograph"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-white/90 text-[var(--wf-ink)] backdrop-blur"
      >
        <X className="size-4" />
      </button>
    </div>
  )
}
