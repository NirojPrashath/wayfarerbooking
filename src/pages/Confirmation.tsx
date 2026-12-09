import * as React from 'react'
import { ArrowRight, CalendarPlus, Check, Copy, MessageCircle, Share2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Link } from '@/lib/router'
import { cityById, EXPERIENCES, stayById, STAYS } from '@/lib/data'
import { formatMoney, formatLong } from '@/lib/format'
import { useWayfarer } from '@/lib/store'
import { buttonVariants } from '@/components/ui/button'
import { Chip, Container, EmptyState, Note, Section, SectionHead } from '@/components/app/Bits'
import { ConfirmationTicket } from '@/components/app/Ticket'
import { photoUrl } from '@/components/app/SearchBar'
import { Rail, RailItem, StayCard } from '@/components/app/Cards'

/** the query string is part of the hash route: #/confirmation?ref=WF-XXXXXX */
function refFromHash() {
  const raw = typeof window === 'undefined' ? '' : window.location.hash
  const q = raw.split('?')[1]
  if (!q) return null
  const params = new URLSearchParams(q)
  return params.get('ref')
}

export function Confirmation() {
  const { bookings, currency } = useWayfarer()
  const [ref, setRef] = React.useState<string | null>(() => refFromHash())
  const [copied, setCopied] = React.useState(false)

  React.useEffect(() => {
    const read = () => setRef(refFromHash())
    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [])

  const booking = ref ? bookings.find((b) => b.id === ref) ?? bookings[0] : bookings[0]

  if (!booking) {
    return (
      <Container className="py-16">
        <EmptyState
          title="No booking to show"
          body="Once you confirm a stay, the ticket appears here — with the reference, the dates and everything added to the trip."
          action={
            <Link to="/search" className={cn(buttonVariants({ size: 'lg' }), 'gap-2')}>
              Find a stay
              <ArrowRight className="size-4" />
            </Link>
          }
        />
      </Container>
    )
  }

  const stay = stayById(booking.stayId)
  const city = stay ? cityById(stay.cityId) : null
  const experiences = booking.experienceIds
    .map((id) => EXPERIENCES.find((e) => e.id === id))
    .filter(Boolean)

  const copy = () => {
    navigator.clipboard?.writeText(booking.id).catch(() => {})
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  /* a real calendar file, built as a data URI — no server round trip */
  const ics = React.useMemo(() => {
    if (!stay) return ''
    const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
    const body = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Wayfarer//Booking//EN',
      'BEGIN:VEVENT',
      `UID:${booking.id}@wayfarer`,
      `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(new Date(booking.from))}`,
      `DTEND:${stamp(new Date(booking.to))}`,
      `SUMMARY:${stay.name} — Wayfarer`,
      `LOCATION:${city?.name ?? ''}, ${city?.country ?? ''}`,
      `DESCRIPTION:Booking ${booking.id}. ${booking.nights} nights.`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n')
    return `data:text/calendar;charset=utf-8,${encodeURIComponent(body)}`
  }, [booking, stay, city])

  return (
    <>
      <Container className="py-10">
        <div className="mx-auto max-w-3xl text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-[var(--wf-green-50)]">
            <Check className="size-6 text-[var(--wf-green)]" strokeWidth={2.4} />
          </span>
          <h1 className="wf-h1 mt-5 text-[clamp(1.7rem,3.6vw,2.4rem)]">You are going to {city?.name}</h1>
          <p className="wf-lead mx-auto mt-4 max-w-[52ch]">
            {stay?.name}, {formatLong(new Date(booking.from))} for {booking.nights} night
            {booking.nights === 1 ? '' : 's'}. The host has the booking; you will hear from them within 24
            hours.
          </p>
        </div>

        <div className="mx-auto mt-9 max-w-4xl">
          <ConfirmationTicket
            booking={booking}
            stayName={stay?.name ?? 'Your stay'}
            city={`${city?.name ?? ''}, ${city?.country ?? ''}`}
            onCopy={copy}
            copied={copied}
          />
        </div>

        <div className="mx-auto mt-6 flex max-w-4xl flex-wrap items-center justify-center gap-3">
          <a href={ics} download={`${booking.id}.ics`} className={cn(buttonVariants({ size: 'lg' }), 'gap-2')}>
            <CalendarPlus className="size-4" />
            Add to calendar
          </a>
          <Link to="/trips" className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'gap-2')}>
            <ArrowRight className="size-4" />
            View in My Trips
          </Link>
          <button type="button" onClick={copy} className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'gap-2')}>
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            {copied ? 'Reference copied' : 'Copy reference'}
          </button>
          <button type="button" className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'gap-2')}>
            <Share2 className="size-4" />
            Share trip
          </button>
        </div>
      </Container>

      {/* ---------------------------------------------------------- trip detail */}
      <Section tone="white">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <SectionHead eyebrow="Your trip" title="What is in this booking" />
            <div className="mt-6 wf-card p-5">
              <div className="flex items-start gap-4">
                <img
                  src={photoUrl(stay?.photos[0] ?? 'hero-world')}
                  alt=""
                  className="size-20 shrink-0 rounded-[10px] object-cover"
                />
                <div className="min-w-0">
                  <p className="wf-h3">{stay?.name}</p>
                  <p className="wf-small mt-1 text-[var(--wf-muted)]">
                    {city?.name}, {city?.country} · {booking.nights} nights
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Chip tone="violet">{booking.guests.adults} adults</Chip>
                    {booking.guests.children > 0 && <Chip tone="violet">{booking.guests.children} children</Chip>}
                    {booking.guests.infants > 0 && <Chip tone="violet">{booking.guests.infants} infants</Chip>}
                  </div>
                </div>
              </div>

              {experiences.length > 0 && (
                <>
                  <div className="my-5 h-px w-full bg-[var(--wf-line)]" />
                  <p className="wf-eyebrow">Experiences in this booking</p>
                  <ul className="mt-3 space-y-3.5">
                    {experiences.map((exp) => (
                      <li key={exp!.id} className="flex items-center gap-3.5">
                        <img src={photoUrl(exp!.photo)} alt="" className="size-12 shrink-0 rounded-[9px] object-cover" />
                        <span className="min-w-0 flex-1">
                          <span className="wf-small block font-medium text-[var(--wf-ink)]">{exp!.title}</span>
                          <span className="wf-small block text-[var(--wf-muted)]">
                            {exp!.duration} · {exp!.group}
                          </span>
                        </span>
                        <span className="wf-mono text-[12.5px] font-semibold">
                          {formatMoney(exp!.price, currency)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>

          <div className="grid gap-4">
            <Note tone="info" title="Before you travel">
              The host will message you with directions and the door code 48 hours before check-in. If you have
              not heard anything by then, contact support — we will chase it for you.
            </Note>
            <div className="wf-card p-5">
              <p className="wf-eyebrow">Need to change something?</p>
              <ul className="mt-3 space-y-2.5">
                {[
                  'Change dates: free if the new dates cost the same or more.',
                  'Add a guest: update in My Trips, the host is told automatically.',
                  'Cancel: full refund until 48 hours before check-in on this stay.',
                ].map((line) => (
                  <li key={line} className="wf-small flex gap-2.5 text-[var(--wf-text)]">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-[var(--wf-plum)]" />
                    {line}
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <button type="button" className={cn(buttonVariants({ variant: 'outline' }), 'h-10 gap-2')}>
                  <MessageCircle className="size-4" />
                  Message the host
                </button>
                <Link to="/trips" className={cn(buttonVariants({ variant: 'outline' }), 'h-10 gap-2')}>
                  Manage booking
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section tone="sand">
        <Rail
          title="Worth knowing for this trip"
          blurb="Other stays and experiences guests book alongside this one."
        >
          {STAYS.filter((s) => s.id !== booking.stayId)
            .slice(0, 6)
            .map((s) => (
              <RailItem key={s.id}>
                <StayCard stay={s} layout="rail" />
              </RailItem>
            ))}
        </Rail>
      </Section>
    </>
  )
}
