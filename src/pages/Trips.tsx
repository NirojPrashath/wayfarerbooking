import { ArrowRight, CalendarClock, Heart, MapPin, Receipt, Sparkles, Ticket as TicketIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Link } from '@/lib/router'
import { cityById, EXPERIENCES, stayById, STAYS } from '@/lib/data'
import { formatLong, formatMoney, formatRange, nightsBetween, relativeDays } from '@/lib/format'
import { useWayfarer } from '@/lib/store'
import { buttonVariants } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Chip, Divider, EmptyState, Section, SectionHead } from '@/components/app/Bits'
import { Ticket, RouteStrip, PriceLines } from '@/components/app/Ticket'
import { PageHeader } from '@/components/app/Shell'
import { StayCard } from '@/components/app/Cards'

export function Trips() {
  const { bookings, cancelBooking, wishlist, currency } = useWayfarer()

  const upcoming = bookings.filter((b) => b.status === 'upcoming')
  const cancelled = bookings.filter((b) => b.status === 'cancelled')
  const saved = wishlist.map((id) => STAYS.find((s) => s.id === id)).filter(Boolean)

  const next = upcoming
    .slice()
    .sort((a, b) => new Date(a.from).getTime() - new Date(b.from).getTime())[0]

  return (
    <>
      <PageHeader
        eyebrow="My trips"
        title="Everything you have booked, and everything you saved"
        lead="Tickets, dates, what is included and what to do if plans change. Nothing here needs a phone call."
        action={
          <div className="flex flex-wrap gap-2">
            <Chip tone="violet">
              <TicketIcon className="size-3.5" />
              {upcoming.length} upcoming
            </Chip>
            <Chip>
              <Heart className="size-3.5" />
              {saved.length} saved
            </Chip>
          </div>
        }
      />

      {/* the next trip, pulled out with a countdown */}
      {next && (
        <Section tone="white" tight>
          <div className="wf-card overflow-hidden">
            <div className="grid gap-0 sm:grid-cols-[1fr_auto]">
              <div className="p-5 sm:p-6">
                <p className="wf-eyebrow flex items-center gap-2">
                  <CalendarClock className="size-3.5 text-[var(--wf-plum)]" />
                  Next trip · starts {relativeDays(new Date(next.from))}
                </p>
                <h2 className="wf-h2 mt-3 text-[1.5rem]">{stayById(next.stayId)?.name}</h2>
                <p className="wf-small mt-2 flex items-center gap-1.5 text-[var(--wf-muted)]">
                  <MapPin className="size-3.5" />
                  {cityById(stayById(next.stayId)?.cityId ?? '')?.name} ·{' '}
                  {formatRange(new Date(next.from), new Date(next.to))} ·{' '}
                  {nightsBetween(new Date(next.from), new Date(next.to))} nights
                </p>

                <div className="mt-5 max-w-md">
                  <RouteStrip
                    from={new Date(next.from).toLocaleDateString('en', { day: 'numeric', month: 'short' })}
                    to={new Date(next.to).toLocaleDateString('en', { day: 'numeric', month: 'short' })}
                    label={`${nightsBetween(new Date(next.from), new Date(next.to))} nights`}
                  />
                </div>

                <div className="mt-6 flex flex-wrap gap-2.5">
                  <a
                    href={`#/confirmation?ref=${next.id}`}
                    className={cn(buttonVariants({ size: 'lg' }), 'h-10 gap-2 px-5')}
                  >
                    <TicketIcon className="size-4" />
                    Open ticket
                  </a>
                  <Link to={`/stay/${next.stayId}`} className={cn(buttonVariants({ variant: 'outline' }), 'h-10 gap-2')}>
                    View the stay
                  </Link>
                </div>
              </div>

              <div className="border-t border-[var(--wf-line)] bg-[var(--wf-violet-50)] p-5 sm:border-l sm:border-t-0 sm:p-6">
                <p className="wf-eyebrow">Countdown</p>
                <p className="wf-price mt-2 text-4xl">
                  {Math.max(0, Math.round((new Date(next.from).getTime() - Date.now()) / 86_400_000))}
                </p>
                <p className="wf-small text-[var(--wf-muted)]">days to go</p>
                <Divider className="my-4" />
                <p className="wf-mono text-[11px] text-[var(--wf-muted)]">{next.id}</p>
                <p className="wf-small mt-2 text-[var(--wf-text)]">
                  {formatMoney(next.totalUsd, next.currency)} paid in {next.currency}
                </p>
              </div>
            </div>
          </div>
        </Section>
      )}

      <Section tone="sand">
        <Tabs defaultValue={upcoming.length ? 'upcoming' : saved.length ? 'saved' : 'upcoming'}>
          <TabsList>
            <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
            <TabsTrigger value="saved">Saved ({saved.length})</TabsTrigger>
            <TabsTrigger value="history">History ({cancelled.length})</TabsTrigger>
          </TabsList>

          {/* ------------------------------------------------------- upcoming */}
          <TabsContent value="upcoming" className="mt-6">
            {upcoming.length === 0 ? (
              <EmptyState
                title="No upcoming trips"
                body="When you book a stay it lands here with the ticket, the reference and everything you added to the trip."
                action={
                  <Link to="/search" className={cn(buttonVariants({ size: 'lg' }), 'gap-2')}>
                    Find somewhere to go
                    <ArrowRight className="size-4" />
                  </Link>
                }
              />
            ) : (
              <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
                <div className="space-y-6">
                  {upcoming.map((booking) => {
                    const stay = stayById(booking.stayId)
                    const city = stay ? cityById(stay.cityId) : null
                    const experiences = booking.experienceIds
                      .map((id) => EXPERIENCES.find((e) => e.id === id))
                      .filter(Boolean)

                    return (
                      <div key={booking.id}>
                        <Ticket
                          booking={booking}
                          onCancel={() => cancelBooking(booking.id)}
                        />

                        {/* itinerary */}
                        <div className="wf-card mt-3 p-5">
                          <p className="wf-eyebrow">Itinerary</p>
                          <ol className="mt-4 space-y-5">
                            <li className="flex gap-4">
                              <span className="wf-mono mt-0.5 w-14 shrink-0 text-[11px] text-[var(--wf-muted)]">Day 1</span>
                              <div>
                                <p className="wf-small font-semibold text-[var(--wf-ink)]">
                                  Arrive · {formatLong(new Date(booking.from))}
                                </p>
                                <p className="wf-small mt-1 text-[var(--wf-muted)]">
                                  Check-in from 15:00. {stay?.host.name} will have left the door code and a note
                                  about the neighbourhood.
                                </p>
                              </div>
                            </li>

                            {experiences.map((exp, i) => (
                              <li key={exp!.id} className="flex gap-4">
                                <span className="wf-mono mt-0.5 w-14 shrink-0 text-[11px] text-[var(--wf-muted)]">
                                  Day {i + 2}
                                </span>
                                <div>
                                  <p className="wf-small font-semibold text-[var(--wf-ink)]">{exp!.title}</p>
                                  <p className="wf-small mt-1 text-[var(--wf-muted)]">
                                    {exp!.duration} · {exp!.group} · your host {exp!.host} confirms the meeting
                                    point the day before
                                  </p>
                                </div>
                              </li>
                            ))}

                            <li className="flex gap-4">
                              <span className="wf-mono mt-0.5 w-14 shrink-0 text-[11px] text-[var(--wf-muted)]">
                                Day {booking.nights + 1}
                              </span>
                              <div>
                                <p className="wf-small font-semibold text-[var(--wf-ink)]">
                                  Check out · {formatLong(new Date(booking.to))}
                                </p>
                                <p className="wf-small mt-1 text-[var(--wf-muted)]">
                                  By 11:00. Leave the keys on the table and pull the door shut.
                                </p>
                              </div>
                            </li>
                          </ol>

                          <Divider className="my-5" />

                          <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                              <p className="wf-eyebrow mb-3">What you paid</p>
                              <PriceLines
                                lines={booking.lines}
                                total={booking.totalUsd}
                                currency={booking.currency}
                                nights={booking.nights}
                              />
                            </div>
                            <div>
                              <p className="wf-eyebrow mb-3">Good to know</p>
                              <ul className="space-y-2.5">
                                {[
                                  `${city?.name} is ${city?.region}, so check the weather for the week before you pack.`,
                                  'The host replies in about two hours during the day.',
                                  'Free cancellation on this booking, as listed at checkout.',
                                ].map((line) => (
                                  <li key={line} className="wf-small flex gap-2.5 text-[var(--wf-text)]">
                                    <Sparkles className="mt-0.5 size-3.5 shrink-0 text-[var(--wf-plum)]" />
                                    {line}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>

                <aside className="space-y-4">
                  <div className="wf-card p-5">
                    <p className="wf-eyebrow">Manage</p>
                    <ul className="mt-3 space-y-3">
                      {[
                        { label: 'Change dates', hint: 'Free if the price is the same or higher' },
                        { label: 'Add a guest', hint: 'The host is told automatically' },
                        { label: 'Request a late checkout', hint: 'The host answers within a day' },
                        { label: 'Contact support', hint: '24/7, in your language' },
                      ].map((row) => (
                        <li key={row.label}>
                          <button
                            type="button"
                            className="w-full rounded-[10px] border border-[var(--wf-line)] p-3 text-left transition-colors hover:border-[var(--wf-line-strong)]"
                          >
                            <span className="wf-small block font-medium text-[var(--wf-ink)]">{row.label}</span>
                            <span className="wf-small block text-[var(--wf-muted)]">{row.hint}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {upcoming[0] && (
                    <Dialog>
                      <DialogTrigger asChild>
                        <button
                          type="button"
                          className={cn(buttonVariants({ variant: 'outline' }), 'w-full justify-center gap-2')}
                        >
                          <Receipt className="size-4" />
                          Cancellation policy
                        </button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>If you cancel {upcoming[0].id}</DialogTitle>
                          <DialogDescription>
                            This stay cancels free up to 48 hours before check-in. After that, the first night
                            is non-refundable and the rest of the stay is returned.
                          </DialogDescription>
                        </DialogHeader>
                        <ul className="space-y-2.5">
                          {[
                            'More than 48 hours before: full refund, including fees.',
                            'Within 48 hours: first night kept, remainder refunded.',
                            'Experiences: free cancellation up to 24 hours before they start.',
                          ].map((line) => (
                            <li key={line} className="wf-small text-[var(--wf-text)]">
                              • {line}
                            </li>
                          ))}
                        </ul>
                        <DialogFooter>
                          <Link to="/trips" className={cn(buttonVariants({ variant: 'outline' }), 'h-10')}>
                            Keep the booking
                          </Link>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  )}
                </aside>
              </div>
            )}
          </TabsContent>

          {/* ---------------------------------------------------------- saved */}
          <TabsContent value="saved" className="mt-6">
            {saved.length === 0 ? (
              <EmptyState
                title="Nothing saved yet"
                body="Tap the heart on any stay to keep it here. We will tell you if the price changes before you book."
                action={
                  <Link to="/search" className={cn(buttonVariants({ size: 'lg' }), 'gap-2')}>
                    Browse stays
                    <ArrowRight className="size-4" />
                  </Link>
                }
              />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {saved.map((stay) => (
                  <StayCard key={stay!.id} stay={stay!} />
                ))}
              </div>
            )}
          </TabsContent>

          {/* -------------------------------------------------------- history */}
          <TabsContent value="history" className="mt-6">
            {cancelled.length === 0 ? (
              <EmptyState
                title="No past or cancelled trips"
                body="Completed and cancelled bookings move here, with the refund status and a link to rebook the same place."
              />
            ) : (
              <div className="space-y-5">
                {cancelled.map((booking) => (
                  <Ticket key={booking.id} booking={booking} showActions={false} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </Section>

      <Section tone="white">
        <SectionHead
          eyebrow="Keep planning"
          title="Where the people who booked these are going next"
          lead="Based on stays with the same kind of traveller, at a similar price."
          action={
            <Link to="/search" className={cn(buttonVariants({ variant: 'outline' }), 'h-10 gap-2')}>
              Search again
              <ArrowRight className="size-4" />
            </Link>
          }
        />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {STAYS.slice(0, 3).map((s) => (
            <StayCard key={s.id} stay={s} />
          ))}
        </div>
        <p className="wf-small mt-6 text-[var(--wf-muted)]">
          Prices shown in {currency}. Cancelled bookings keep their reference for 12 months, so a rebook is one
          click.
        </p>
      </Section>
    </>
  )
}
