import { CalendarDays, Check, Download, MapPin, Plane, QrCode } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatLong, formatMoney, formatRange, plural, type CurrencyCode } from '@/lib/format'
import type { Booking, Guests } from '@/lib/store'
import { cityName, stayById } from '@/lib/data'
import { Chip, Divider } from '@/components/app/Bits'
import { NeedleGlyph } from '@/components/app/Mark'

/**
 * The ticket: a boarding-pass motif used for confirmations and My Trips — two
 * panels separated by a perforation with punched notches, a mono reference, and
 * the stay's key facts set like a departure card.
 */
export function Ticket({
  booking,
  className,
  showActions = true,
  onCancel,
}: {
  booking: Booking
  className?: string
  showActions?: boolean
  onCancel?: () => void
}) {
  const stay = stayById(booking.stayId)
  const from = new Date(booking.from)
  const to = new Date(booking.to)
  const cancelled = booking.status === 'cancelled'

  return (
    <article className={cn('wf-ticket overflow-hidden', cancelled && 'opacity-70', className)}>
      <div className="flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Chip tone={cancelled ? 'plain' : 'green'} className="gap-1.5">
              {cancelled ? null : <Check className="size-3" />}
              {cancelled ? 'Cancelled' : 'Confirmed'}
            </Chip>
            <span className="wf-mono text-[11px] text-[var(--wf-muted)]">{booking.id}</span>
          </div>

          <h3 className="wf-h3 mt-3 text-[1.15rem]">{stay?.name ?? 'Stay'}</h3>
          <p className="wf-small mt-1 flex items-center gap-1.5 text-[var(--wf-muted)]">
            <MapPin className="size-3.5" />
            {cityName(booking.stayId ? (stay?.cityId ?? '') : '')}
            {stay ? `, ${stay.cityId === 'mexico-city' ? 'Mexico' : ''}` : ''}
          </p>

          <dl className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-3">
            <div>
              <dt className="wf-eyebrow">Check-in</dt>
              <dd className="wf-small mt-1 font-medium text-[var(--wf-ink)]">{formatLong(from)}</dd>
              <dd className="wf-mono text-[11px] text-[var(--wf-muted)]">from 15:00</dd>
            </div>
            <div>
              <dt className="wf-eyebrow">Check-out</dt>
              <dd className="wf-small mt-1 font-medium text-[var(--wf-ink)]">{formatLong(to)}</dd>
              <dd className="wf-mono text-[11px] text-[var(--wf-muted)]">by 11:00</dd>
            </div>
            <div>
              <dt className="wf-eyebrow">Nights & guests</dt>
              <dd className="wf-small mt-1 font-medium text-[var(--wf-ink)]">
                {plural(booking.nights, 'night')}
              </dd>
              <dd className="wf-mono text-[11px] text-[var(--wf-muted)]">
                {booking.guests.adults + booking.guests.children} travellers
              </dd>
            </div>
          </dl>
        </div>

        {/* the stub */}
        <div className="flex w-full shrink-0 flex-col items-start gap-2 rounded-[calc(var(--radius)-4px)] bg-[var(--wf-violet-50)] p-4 sm:w-[13rem]">
          <NeedleGlyph className="size-7" />
          <p className="wf-eyebrow mt-1">Total paid</p>
          <p className="wf-price text-2xl">{formatMoney(booking.totalUsd, booking.currency)}</p>
          <p className="wf-mono text-[10.5px] text-[var(--wf-muted)]">
            {booking.currency} · {plural(booking.nights, 'night')}
          </p>
          <Divider className="my-1" />
          <p className="wf-small text-[var(--wf-muted)]">
            {booking.lines.length} line items. Full breakdown on the confirmation page.
          </p>
        </div>
      </div>

      {booking.experienceIds.length > 0 && (
        <>
          <div className="wf-perforation mx-5 sm:mx-6">
            <span className="wf-notch wf-notch-left" />
            <span className="wf-notch wf-notch-right" />
          </div>
          <div className="px-5 py-4 sm:px-6">
            <p className="wf-eyebrow">Added to this trip</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {booking.experienceIds.map((id) => (
                <li key={id}>
                  <Chip tone="violet">{id.replace(/-/g, ' ')}</Chip>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      {showActions && (
        <>
          <div className="wf-perforation mx-5 sm:mx-6">
            <span className="wf-notch wf-notch-left" />
            <span className="wf-notch wf-notch-right" />
          </div>
          <div className="flex flex-wrap items-center gap-2.5 px-5 py-4 sm:px-6">
            <a
              href={`#/stay/${booking.stayId}`}
              className="wf-small inline-flex items-center gap-1.5 rounded-full border border-[var(--wf-line)] px-3.5 py-2 font-medium hover:border-[var(--wf-line-strong)]"
            >
              <CalendarDays className="size-3.5" />
              View the stay
            </a>
            <a
              href={`#/confirmation?ref=${booking.id}`}
              className="wf-small inline-flex items-center gap-1.5 rounded-full border border-[var(--wf-line)] px-3.5 py-2 font-medium hover:border-[var(--wf-line-strong)]"
            >
              <Download className="size-3.5" />
              Ticket
            </a>
            {!cancelled && onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="wf-small ml-auto inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-medium text-[var(--wf-red)] hover:bg-[#fdf1ef]"
              >
                Cancel booking
              </button>
            )}
          </div>
        </>
      )}
    </article>
  )
}

/** a compact route strip: destination → nights → destination */
export function RouteStrip({
  from,
  to,
  label,
  className,
}: {
  from: string
  to: string
  label: string
  className?: string
}) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <Plane className="size-4 shrink-0 text-[var(--wf-plum)]" />
      <span className="wf-mono text-[11px] font-medium text-[var(--wf-ink)]">{from}</span>
      <span className="relative h-px flex-1 bg-[var(--wf-line-strong)]">
        <span className="absolute left-1/2 top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--wf-plum)]" />
      </span>
      <span className="wf-mono text-[11px] font-medium text-[var(--wf-ink)]">{to}</span>
      <span className="wf-mono text-[11px] text-[var(--wf-muted)]">{label}</span>
    </div>
  )
}

export function PriceLines({
  lines,
  total,
  currency,
  nights,
  className,
}: {
  lines: { label: string; detail?: string; usd: number }[]
  total: number
  currency: CurrencyCode
  nights: number
  className?: string
}) {
  return (
    <div className={cn('wf-small', className)}>
      <ul className="space-y-2.5">
        {lines.map((line) => (
          <li key={line.label} className="flex items-baseline justify-between gap-4">
            <span className="text-[var(--wf-text)]">
              {line.label}
              {line.detail && <span className="block text-[11px] text-[var(--wf-muted)]">{line.detail}</span>}
            </span>
            <span className="wf-mono shrink-0 text-[var(--wf-ink)]">{formatMoney(line.usd, currency)}</span>
          </li>
        ))}
      </ul>
      <Divider className="my-4" />
      <div className="flex items-baseline justify-between gap-4">
        <span className="font-semibold text-[var(--wf-ink)]">Total ({plural(nights, 'night')})</span>
        <span className="wf-price text-xl">{formatMoney(total, currency)}</span>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------- confirmation */

export function ConfirmationTicket({
  booking,
  stayName,
  city,
  onCopy,
  copied,
}: {
  booking: Booking
  stayName: string
  city: string
  onCopy: () => void
  copied: boolean
}) {
  return (
    <div className="wf-ticket wf-shadow overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-4 bg-[var(--wf-plum)] p-6 text-white sm:p-8">
        <div>
          <p className="wf-eyebrow text-white/70">Booking confirmed</p>
          <p className="wf-display mt-3 text-3xl text-white sm:text-4xl">{stayName}</p>
          <p className="wf-small mt-2 text-white/80">
            {city} · {formatRange(new Date(booking.from), new Date(booking.to))}
          </p>
        </div>
        <button
          type="button"
          onClick={onCopy}
          className="wf-small rounded-full bg-white/15 px-4 py-2 font-medium text-white backdrop-blur hover:bg-white/25"
        >
          {copied ? 'Reference copied' : `Reference ${booking.id}`}
        </button>
      </div>

      <div className="wf-perforation">
        <span className="wf-notch wf-notch-left" />
        <span className="wf-notch wf-notch-right" />
      </div>

      <div className="grid gap-6 p-6 sm:grid-cols-[1fr_auto] sm:p-8">
        <div>
          <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
            <div>
              <dt className="wf-eyebrow">Check-in</dt>
              <dd className="wf-body mt-1 font-medium text-[var(--wf-ink)]">{formatLong(new Date(booking.from))}</dd>
            </div>
            <div>
              <dt className="wf-eyebrow">Check-out</dt>
              <dd className="wf-body mt-1 font-medium text-[var(--wf-ink)]">{formatLong(new Date(booking.to))}</dd>
            </div>
            <div>
              <dt className="wf-eyebrow">Guests</dt>
              <dd className="wf-body mt-1 font-medium text-[var(--wf-ink)]">
                {booking.guests.adults} adults
                {booking.guests.children ? `, ${booking.guests.children} children` : ''}
                {booking.guests.infants ? `, ${booking.guests.infants} infants` : ''}
              </dd>
            </div>
            <div>
              <dt className="wf-eyebrow">Paid</dt>
              <dd className="wf-body mt-1 font-medium text-[var(--wf-ink)]">
                {formatMoney(booking.totalUsd, booking.currency)} in {booking.currency}
              </dd>
            </div>
          </dl>

          <div className="mt-6 rounded-[var(--radius)] bg-[var(--wf-sand)] p-4">
            <p className="wf-eyebrow">What happens next</p>
            <ul className="mt-2 space-y-2">
              {[
                'The host confirms within 24 hours — you will get a message either way.',
                'Directions and the door code appear in My Trips 48 hours before check-in.',
                'Free cancellation until 48 hours before, unless the listing says otherwise.',
              ].map((line) => (
                <li key={line} className="wf-small flex gap-2.5 text-[var(--wf-text)]">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-[var(--wf-plum)]" />
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* the stub, with a scannable-looking block */}
        <div className="flex flex-col items-start gap-3 sm:w-[11rem]">
          <div className="grid size-28 place-items-center rounded-[var(--radius)] border border-[var(--wf-line)] bg-white">
            <QrCode className="size-16 text-[var(--wf-ink)]" strokeWidth={1.1} />
          </div>
          <p className="wf-mono text-[11px] text-[var(--wf-muted)]">Show this at check-in</p>
          <div className="wf-card w-full p-3">
            <p className="wf-eyebrow">Reference</p>
            <p className="wf-mono mt-1 text-sm font-semibold text-[var(--wf-ink)]">{booking.id}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export function GuestChips({ guests, className }: { guests: Guests; className?: string }) {
  return (
    <span className={cn('flex flex-wrap gap-2', className)}>
      <Chip tone="violet">{guests.adults} adults</Chip>
      {guests.children > 0 && <Chip tone="violet">{guests.children} children</Chip>}
      {guests.infants > 0 && <Chip tone="violet">{guests.infants} infants</Chip>}
    </span>
  )
}
