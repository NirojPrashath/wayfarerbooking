import * as React from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CreditCard,
  Info,
  Lock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Link, navigate } from '@/lib/router'
import { cityById, EXPERIENCES, stayById } from '@/lib/data'
import { CURRENCIES, currencyByCode, formatMoney, nightsBetween } from '@/lib/format'
import { useWayfarer } from '@/lib/store'
import { buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Separator } from '@/components/ui/separator'
import { Chip, Container, Divider, EmptyState, Note, Stars } from '@/components/app/Bits'
import { photoUrl } from '@/components/app/SearchBar'
import { PriceLines } from '@/components/app/Ticket'
import { APP, DEMO_NOTE } from '@/lib/site'

const COUNTRIES = [
  'Australia', 'Brazil', 'Canada', 'China', 'France', 'Germany', 'India', 'Indonesia', 'Italy', 'Japan',
  'Kenya', 'Mexico', 'Morocco', 'Netherlands', 'New Zealand', 'Nigeria', 'Portugal', 'Singapore',
  'South Africa', 'Spain', 'Sweden', 'Switzerland', 'Türkiye', 'United Arab Emirates', 'United Kingdom',
  'United States', 'Other',
]

export function Checkout() {
  const { draft, toggleExperience, currency, setCurrency, breakdownFor, confirmBooking } = useWayfarer()
  const stay = draft.stayId ? stayById(draft.stayId) : null

  const [traveller, setTraveller] = React.useState({ first: '', last: '', email: '', phone: '', country: '' })
  const [arrival, setArrival] = React.useState('')
  const [notes, setNotes] = React.useState('')
  const [card, setCard] = React.useState({ number: '', name: '', expiry: '', cvc: '' })
  const [agree, setAgree] = React.useState(false)
  const [touched, setTouched] = React.useState(false)

  const nights = draft.from && draft.to ? Math.max(1, nightsBetween(draft.from, draft.to)) : 0
  const breakdown = stay ? breakdownFor(stay.id, draft.from, draft.to, draft.experienceIds) : null

  const errors = {
    first: !traveller.first.trim() ? 'First name is required' : '',
    last: !traveller.last.trim() ? 'Last name is required' : '',
    email: !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(traveller.email) ? 'A valid email is required' : '',
    phone: traveller.phone.replace(/\D/g, '').length < 7 ? 'A valid phone number is required' : '',
    country: !traveller.country ? 'Choose a country' : '',
    cardNumber: card.number.replace(/\s/g, '').length < 15 ? 'Enter a 16-digit card number' : '',
    cardName: !card.name.trim() ? 'Name on card is required' : '',
    expiry: !/^\d{2}\s?\/\s?\d{2}$/.test(card.expiry) ? 'Use MM/YY' : '',
    cvc: card.cvc.replace(/\D/g, '').length < 3 ? '3 or 4 digits' : '',
    agree: !agree ? 'Please accept the house rules to continue' : '',
  }
  const valid = Object.values(errors).every((e) => !e)
  const show = (k: keyof typeof errors) => (touched ? errors[k] : '')

  /* no stay or no dates → nothing to price, so say so instead of showing an empty form */
  if (!stay || !breakdown || !draft.from || !draft.to) {
    return (
      <Container className="py-16">
        <EmptyState
          title="Nothing on the checkout yet"
          body="Choose a stay and pick your dates — the price breakdown, the fees and the currency all appear here before you pay anything."
          action={
            <Link to="/search" className={cn(buttonVariants({ size: 'lg' }), 'gap-2')}>
              Find a stay
              <ArrowRight className="size-4" />
            </Link>
          }
        />
        {draft.experienceIds.length > 0 && (
          <div className="mx-auto mt-6 max-w-[52ch]">
            <Note tone="sun" title="You have experiences waiting">
              {draft.experienceIds.length} experience{draft.experienceIds.length === 1 ? '' : 's'} are attached to
              this trip. Pick a stay and they will be added to the same booking.
            </Note>
          </div>
        )}
      </Container>
    )
  }

  const city = cityById(stay.cityId)
  const currencyMeta = currencyByCode(currency)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (!valid) {
      document.getElementById('checkout-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    const booking = confirmBooking(stay!.id)
    if (booking) navigate(`/confirmation?ref=${booking.id}`)
  }

  return (
    <>
      <Container className="py-8">
        <Link to={`/stay/${stay.id}`} className="wf-small inline-flex items-center gap-2 font-medium text-[var(--wf-muted)] hover:text-[var(--wf-ink)]">
          <ArrowLeft className="size-3.5" />
          Back to the listing
        </Link>

        <h1 className="wf-h1 mt-4 text-[clamp(1.6rem,3.4vw,2.2rem)]">Confirm and pay</h1>
        <p className="wf-lead mt-3 max-w-[58ch]">
          Everything is shown here before you commit — the nightly rate, the fees, the added experiences and
          the total in {currencyMeta.label.toLowerCase()}.
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12">
          {/* ------------------------------------------------------------ form */}
          <form id="checkout-form" onSubmit={submit} className="min-w-0 space-y-6">
            {/* trip summary */}
            <section className="wf-card overflow-hidden">
              <div className="flex flex-col gap-4 p-5 sm:flex-row">
                <img
                  src={photoUrl(stay.photos[0])}
                  alt={stay.name}
                  className="h-32 w-full rounded-[10px] object-cover sm:h-28 sm:w-44"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip tone="violet">{stay.type}</Chip>
                    {stay.instantBook && <Chip tone="green">Instant book</Chip>}
                  </div>
                  <h2 className="wf-h3 mt-2.5">{stay.name}</h2>
                  <p className="wf-small mt-1 flex items-center gap-1.5 text-[var(--wf-muted)]">
                    <MapPin className="size-3.5" />
                    {city?.name}, {city?.country}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5">
                    <span className="wf-small inline-flex items-center gap-1.5 text-[var(--wf-text)]">
                      <CalendarDays className="size-3.5 text-[var(--wf-plum)]" />
                      {draft.from.toLocaleDateString('en', { day: 'numeric', month: 'short' })} →{' '}
                      {draft.to.toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                    <span className="wf-small inline-flex items-center gap-1.5 text-[var(--wf-text)]">
                      <Users className="size-3.5 text-[var(--wf-plum)]" />
                      {draft.guests.adults} adults
                      {draft.guests.children ? `, ${draft.guests.children} children` : ''}
                      {draft.guests.infants ? `, ${draft.guests.infants} infants` : ''}
                    </span>
                  </div>
                </div>
                <Stars rating={stay.rating} reviews={stay.reviews} className="sm:self-start" />
              </div>
              <div className="flex flex-wrap items-center gap-3 border-t border-[var(--wf-line)] bg-[var(--wf-sand)] px-5 py-3">
                <Link to={`/stay/${stay.id}`} className="wf-small font-medium text-[var(--wf-plum)]">
                  Change dates or guests
                </Link>
                <span className="wf-small text-[var(--wf-muted)]">
                  {nights} night{nights === 1 ? '' : 's'} · sleeps {stay.guests}
                </span>
              </div>
            </section>

            {/* add experiences */}
            <section className="wf-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="wf-h3 flex items-center gap-2">
                    <Sparkles className="size-4 text-[var(--wf-plum)]" />
                    Add something to do
                  </h2>
                  <p className="wf-small mt-1 text-[var(--wf-muted)]">
                    In {city?.name}. Prices are per person and cancel free up to 24 hours before.
                  </p>
                </div>
                {draft.experienceIds.length > 0 && (
                  <Chip tone="green" className="gap-1.5">
                    <Check className="size-3" />
                    {draft.experienceIds.length} added
                  </Chip>
                )}
              </div>

              <ul className="mt-4 space-y-3">
                {EXPERIENCES.filter((e) => e.cityId === stay.cityId).map((exp) => {
                  const added = draft.experienceIds.includes(exp.id)
                  return (
                    <li key={exp.id}>
                      <label
                        className={cn(
                          'flex cursor-pointer items-center gap-3.5 rounded-[var(--radius)] border p-3 transition-colors',
                          added ? 'border-[var(--wf-plum)] bg-[var(--wf-violet-50)]' : 'border-[var(--wf-line)] hover:border-[var(--wf-line-strong)]',
                        )}
                      >
                        <Checkbox checked={added} onCheckedChange={() => toggleExperience(exp.id)} />
                        <img src={photoUrl(exp.photo)} alt="" loading="lazy" className="size-12 shrink-0 rounded-[9px] object-cover" />
                        <span className="min-w-0 flex-1">
                          <span className="wf-small block font-medium text-[var(--wf-ink)]">{exp.title}</span>
                          <span className="wf-small block text-[var(--wf-muted)]">
                            {exp.duration} · {exp.group} · rated {exp.rating.toFixed(2)}
                          </span>
                        </span>
                        <span className="wf-mono shrink-0 text-[12.5px] font-semibold text-[var(--wf-ink)]">
                          {formatMoney(exp.price, currency)}
                        </span>
                      </label>
                    </li>
                  )
                })}
                {EXPERIENCES.filter((e) => e.cityId === stay.cityId).length === 0 && (
                  <li className="wf-small text-[var(--wf-muted)]">
                    No experiences listed in this city yet — we add them as we find hosts worth vouching for.
                  </li>
                )}
              </ul>
            </section>

            {/* traveller */}
            <section className="wf-card p-5">
              <h2 className="wf-h3">Who is travelling</h2>
              <p className="wf-small mt-1 text-[var(--wf-muted)]">
                This goes on the booking and to the host — nothing else.
              </p>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <Field label="First name" error={show('first')}>
                  <Input value={traveller.first} onChange={(e) => setTraveller({ ...traveller, first: e.target.value })} placeholder="As on your passport" autoComplete="given-name" />
                </Field>
                <Field label="Last name" error={show('last')}>
                  <Input value={traveller.last} onChange={(e) => setTraveller({ ...traveller, last: e.target.value })} autoComplete="family-name" />
                </Field>
                <Field label="Email" error={show('email')} hint="The confirmation goes here">
                  <Input type="email" value={traveller.email} onChange={(e) => setTraveller({ ...traveller, email: e.target.value })} placeholder="you@example.com" autoComplete="email" />
                </Field>
                <Field label="Phone" error={show('phone')} hint="Only used if the host needs to reach you">
                  <Input type="tel" value={traveller.phone} onChange={(e) => setTraveller({ ...traveller, phone: e.target.value })} placeholder="+00 000 000 000" autoComplete="tel" />
                </Field>
                <Field label="Country of residence" error={show('country')}>
                  <Select value={traveller.country} onValueChange={(v) => setTraveller({ ...traveller, country: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a country" />
                    </SelectTrigger>
                    <SelectContent className="max-h-[18rem]">
                      {COUNTRIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Arrival time" hint="Optional — helps the host plan">
                  <Select value={arrival} onValueChange={setArrival}>
                    <SelectTrigger>
                      <SelectValue placeholder="I will tell the host later" />
                    </SelectTrigger>
                    <SelectContent>
                      {['Before 15:00', '15:00 – 17:00', '17:00 – 19:00', '19:00 – 21:00', 'After 21:00'].map((t) => (
                        <SelectItem key={t} value={t}>
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              </div>

              <div className="mt-5">
                <Label htmlFor="notes" className="wf-small font-medium">
                  Anything the host should know
                </Label>
                <Textarea
                  id="notes"
                  className="mt-2"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Late arrival, dietary needs, travelling with children…"
                />
              </div>
            </section>

            {/* payment */}
            <section className="wf-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="wf-h3 flex items-center gap-2">
                  <CreditCard className="size-4 text-[var(--wf-plum)]" />
                  Payment
                </h2>
                <Select value={currency} onValueChange={(v) => setCurrency(v as typeof currency)}>
                  <SelectTrigger className="h-9 w-[11rem]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CURRENCIES.map((c) => (
                      <SelectItem key={c.code} value={c.code}>
                        {c.flag} {c.code} — {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Note tone="sun" className="mt-4">
                {DEMO_NOTE} Card fields are validated in the browser and nothing is transmitted, stored or
                charged. In production this step would hand off to a payment provider.
              </Note>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <Field label="Card number" error={show('cardNumber')} className="sm:col-span-2">
                  <Input
                    value={card.number}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 16)
                      setCard({ ...card, number: digits.replace(/(.{4})/g, '$1 ').trim() })
                    }}
                    placeholder="4242 4242 4242 4242"
                    inputMode="numeric"
                    className="wf-mono"
                  />
                </Field>
                <Field label="Name on card" error={show('cardName')}>
                  <Input value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} autoComplete="cc-name" />
                </Field>
                <div className="grid grid-cols-2 gap-5">
                  <Field label="Expiry" error={show('expiry')}>
                    <Input
                      value={card.expiry}
                      onChange={(e) => {
                        const d = e.target.value.replace(/\D/g, '').slice(0, 4)
                        setCard({ ...card, expiry: d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d })
                      }}
                      placeholder="MM/YY"
                      inputMode="numeric"
                      className="wf-mono"
                    />
                  </Field>
                  <Field label="CVC" error={show('cvc')}>
                    <Input
                      value={card.cvc}
                      onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                      placeholder="123"
                      inputMode="numeric"
                      className="wf-mono"
                    />
                  </Field>
                </div>
              </div>

              <label className="mt-5 flex cursor-pointer items-start gap-3">
                <Checkbox checked={agree} onCheckedChange={(v) => setAgree(Boolean(v))} className="mt-0.5" />
                <span className="wf-small text-[var(--wf-text)]">
                  I have read the house rules{stay.rules.length ? ` (${stay.rules.join(' · ')})` : ''} and the
                  cancellation policy, and I accept the{' '}
                  <span className="wf-link">booking conditions</span>.
                </span>
              </label>
              {show('agree') && <p className="wf-small mt-2 text-[var(--wf-red)]">{errors.agree}</p>}
            </section>

            <div className="flex flex-wrap items-center gap-4">
              <button type="submit" className={cn(buttonVariants({ size: 'lg' }), 'wf-press h-12 gap-2 px-7 text-[15px]')}>
                <Lock className="size-4" />
                Confirm and pay {formatMoney(breakdown.total, currency)}
              </button>
              <p className="wf-small text-[var(--wf-muted)]">
                You will not be charged twice — this prototype never charges at all.
              </p>
            </div>
          </form>

          {/* -------------------------------------------------------- summary */}
          <aside>
            <div className="lg:sticky lg:top-[6.5rem]">
              <div className="wf-card wf-shadow p-5">
                <p className="wf-eyebrow">Price details</p>
                <Divider className="my-4" />
                <PriceLines lines={breakdown.lines} total={breakdown.total} currency={currency} nights={breakdown.nights} />

                <Divider className="my-4" />

                <div className="space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="size-4 shrink-0 text-[var(--wf-green)]" />
                    <p className="wf-small text-[var(--wf-text)]">
                      {stay.freeCancellation ? 'Free cancellation until 48 hours before check-in' : 'Strict cancellation policy — details at the bottom'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Info className="size-4 shrink-0 text-[var(--wf-plum)]" />
                    <p className="wf-small text-[var(--wf-text)]">
                      {currencyMeta.blurb}. Rates are fixed for this prototype.
                    </p>
                  </div>
                </div>

                <Separator className="my-4" />

                <p className="wf-small text-[var(--wf-muted)]">
                  Guests keep {APP.countries} countries’ worth of options in one place; hosts see the same
                  price you do, minus our fee. Nothing is added after this page.
                </p>
              </div>

              <div className="wf-card mt-4 p-5">
                <p className="wf-eyebrow">Cancellation</p>
                <ul className="mt-3 space-y-2.5">
                  {[
                    stay.freeCancellation
                      ? 'Cancel free up to 48 hours before check-in — full refund, including fees.'
                      : 'Cancel within 24 hours of booking for a full refund.',
                    'Experiences cancel free up to 24 hours before they start.',
                    'Refunds return to the card you paid with, in the original currency.',
                  ].map((line) => (
                    <li key={line} className="wf-small flex gap-2.5 text-[var(--wf-text)]">
                      <Check className="mt-0.5 size-3.5 shrink-0 text-[var(--wf-plum)]" />
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </Container>
    </>
  )
}

function Field({
  label,
  hint,
  error,
  children,
  className,
}: {
  label: string
  hint?: string
  error?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('grid gap-2', className)}>
      <Label className="wf-small font-medium">{label}</Label>
      {children}
      {error ? (
        <p className="wf-small text-[var(--wf-red)]">{error}</p>
      ) : hint ? (
        <p className="wf-small text-[var(--wf-muted)]">{hint}</p>
      ) : null}
    </div>
  )
}
