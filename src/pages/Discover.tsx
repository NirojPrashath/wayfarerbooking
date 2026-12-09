import * as React from 'react'
import {
  ArrowRight,
  CalendarCheck,
  Globe,
  Receipt,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Link } from '@/lib/router'
import { buttonVariants } from '@/components/ui/button'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { CITIES, COLLECTIONS, EXPERIENCES, FAQ, PROMISES, REVIEWS, STAYS } from '@/lib/data'
import { formatMoney } from '@/lib/format'
import { APP, HOST_PROMISE } from '@/lib/site'
import { useWayfarer } from '@/lib/store'
import { Chip, Container, Section, SectionHead } from '@/components/app/Bits'
import { SearchBar, photoUrl } from '@/components/app/SearchBar'
import {
  CityRail,
  ExperienceCard,
  Rail,
  RailItem,
  StayCard,
} from '@/components/app/Cards'

const PROMISE_ICONS: Record<string, React.ElementType> = {
  calendar: CalendarCheck,
  receipt: Receipt,
  star: Star,
  globe: Globe,
}

export function Discover() {
  const { currency } = useWayfarer()

  return (
    <>
      {/* ------------------------------------------------------------- hero */}
      <section className="relative overflow-hidden bg-white pb-14 pt-10 sm:pb-20 sm:pt-14">
        {/* a soft aurora behind the copy, drawn rather than illustrated */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -top-40 size-[42rem] rounded-full opacity-[0.5] blur-3xl"
          style={{ background: 'radial-gradient(circle at 30% 30%, #f7b50055, transparent 62%)' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 top-32 size-[34rem] rounded-full opacity-50 blur-3xl"
          style={{ background: 'radial-gradient(circle at 40% 40%, #4b2e8333, transparent 65%)' }}
        />

        <Container className="relative">
          <div className="grid items-center gap-12 lg:grid-cols-[1.08fr_0.92fr]">
            <div>
              <span className="wf-chip wf-chip-violet">
                <Sparkles className="size-3.5" />
                {APP.stays.toLocaleString('en')} stays · {APP.countries} countries
              </span>

              <h1 className="wf-h1 mt-5">
                Book the world,
                <br />
                one good night
                <br />
                at a time.
              </h1>

              <p className="wf-lead mt-6 max-w-[52ch]">
                Stays and experiences anywhere you are going — with the fees, the cancellation policy and
                the currency all visible before you commit to anything.
              </p>

              <div className="mt-7">
                <SearchBar />
              </div>

              <dl className="mt-8 grid max-w-[36rem] grid-cols-3 gap-4">
                {[
                  { label: 'Cities', value: APP.cities.toLocaleString('en') },
                  { label: 'Stays', value: `${Math.round(APP.stays / 1000)}k+` },
                  { label: 'Languages of support', value: APP.supportLanguages },
                ].map((stat) => (
                  <div key={stat.label}>
                    <dt className="wf-eyebrow">{stat.label}</dt>
                    <dd className="wf-price mt-1 text-2xl">{stat.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* photo cluster: one big, two small, overlapping on purpose */}
            <div className="relative">
              <div className="wf-shadow overflow-hidden rounded-[calc(var(--radius)+6px)]">
                <img
                  src={photoUrl('hero-world')}
                  alt="A harbour town at golden hour"
                  className="aspect-[5/4] w-full object-cover"
                />
              </div>
              <div className="absolute -bottom-8 -left-4 hidden w-[13rem] overflow-hidden rounded-[var(--radius)] border-4 border-white shadow-lg sm:block">
                <img src={photoUrl('stay-kyoto')} alt="A ryokan room facing a garden" className="aspect-[4/3] w-full object-cover" />
              </div>
              <div className="absolute -right-3 top-8 hidden w-[9.5rem] rotate-2 overflow-hidden rounded-[var(--radius)] border-4 border-white shadow-lg lg:block">
                <img src={photoUrl('exp-balloons')} alt="Balloons over a valley at dawn" className="aspect-[3/4] w-full object-cover" />
              </div>
              <div className="wf-card absolute -bottom-6 right-6 hidden items-center gap-3 p-3 shadow-md sm:flex">
                <div className="grid size-9 place-items-center rounded-full bg-[var(--wf-green-50)]">
                  <ShieldCheck className="size-4 text-[var(--wf-green)]" />
                </div>
                <div>
                  <p className="wf-small font-semibold text-[var(--wf-ink)]">Free cancellation</p>
                  <p className="wf-mono text-[10.5px] text-[var(--wf-muted)]">on most stays</p>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ------------------------------------------------------- destinations */}
      <Section tone="sand">
        <SectionHead
          eyebrow="Where next"
          title="Eight places to start"
          lead="Each one has stays we would book ourselves, and experiences run by people who live there."
          action={
            <Link to="/search" className={cn(buttonVariants({ variant: 'outline' }), 'h-10 gap-2')}>
              Browse every stay
              <ArrowRight className="size-3.5" />
            </Link>
          }
        />
        <div className="wf-rail -mx-4 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          {CITIES.map((c) => (
            <Link
              key={c.id}
              to="/search"
              className="group relative w-[13.5rem] shrink-0 snap-start overflow-hidden rounded-[var(--radius)]"
            >
              <div className="aspect-[3/4] overflow-hidden">
                <img
                  src={photoUrl(c.photo)}
                  alt={c.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.07]"
                />
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-4 text-white">
                <p className="wf-h3 text-white">{c.name}</p>
                <p className="wf-small text-white/80">{c.country}</p>
                <p className="wf-mono mt-1.5 text-[11px] text-white/90">
                  from {formatMoney(c.from, currency)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </Section>

      {/* -------------------------------------------------------- collections */}
      {COLLECTIONS.map((collection, i) => (
        <Section key={collection.id} tone={i % 2 === 0 ? 'white' : 'sand'} tight={i > 0}>
          <Rail
            title={collection.title}
            blurb={collection.blurb}
            action={
              <Link to="/search" className="wf-small inline-flex items-center gap-1.5 font-medium text-[var(--wf-plum)]">
                See more
                <ArrowRight className="size-3.5" />
              </Link>
            }
          >
            {collection.ids
              .map((id) => STAYS.find((s) => s.id === id))
              .filter(Boolean)
              .map((stay) => (
                <RailItem key={stay!.id}>
                  <StayCard stay={stay!} layout="rail" />
                </RailItem>
              ))}
          </Rail>
        </Section>
      ))}

      {/* ----------------------------------------------------------- promises */}
      <Section tone="white">
        <SectionHead
          eyebrow="Why book here"
          title="The four things that go wrong on other sites"
          lead="Every one of these is a complaint about travel booking, and every one of them is a design decision here."
        />
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PROMISES.map((p) => {
            const Icon = PROMISE_ICONS[p.icon] ?? Star
            return (
              <div key={p.title} className="wf-card p-5">
                <span className="grid size-10 place-items-center rounded-[10px] bg-[var(--wf-violet-50)] text-[var(--wf-plum)]">
                  <Icon className="size-4.5" />
                </span>
                <h3 className="wf-h3 mt-4">{p.title}</h3>
                <p className="wf-small mt-2 text-[var(--wf-muted)]">{p.body}</p>
              </div>
            )
          })}
        </div>
      </Section>

      {/* -------------------------------------------------------- experiences */}
      <Section tone="sand">
        <SectionHead
          eyebrow="Experiences"
          title="Do something you could not book from home"
          lead="Small groups, local hosts, and a real start time. Add any of them to a trip and they appear on your ticket."
          action={
            <Link to="/experiences" className={cn(buttonVariants({ variant: 'outline' }), 'h-10 gap-2')}>
              All experiences
              <ArrowRight className="size-3.5" />
            </Link>
          }
        />
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {EXPERIENCES.slice(0, 3).map((exp) => (
            <ExperienceCard key={exp.id} exp={exp} />
          ))}
        </div>
      </Section>

      {/* ------------------------------------------------------------ editorial */}
      <Section tone="white">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="order-2 lg:order-1">
            <p className="wf-eyebrow">Out of the city</p>
            <h2 className="wf-h2 mt-3">Somewhere with nothing on the calendar</h2>
            <p className="wf-lead mt-4">
              A glass wall, a hot tub, and the nearest other human a kilometre away. We keep a short list of
              stays where the point is the absence of things to do — and we tell you honestly how far the
              nearest shop is.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                'Distance to the nearest town, on every listing',
                'Whether the road is sealed, and whether you need a 4×4',
                'What the sky does at night, month by month',
              ].map((line) => (
                <li key={line} className="wf-small flex gap-2.5 text-[var(--wf-text)]">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--wf-sun)]" />
                  {line}
                </li>
              ))}
            </ul>
            <Link to="/search" className={cn(buttonVariants({ size: 'lg' }), 'mt-7 gap-2')}>
              See the quiet list
              <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="order-1 grid grid-cols-2 gap-4 lg:order-2">
            <img
              src={photoUrl('stay-iceland')}
              alt="A black cabin with a glass wall under a wide sky"
              loading="lazy"
              className="aspect-[3/4] w-full rounded-[var(--radius)] object-cover"
            />
            <img
              src={photoUrl('exp-alps')}
              alt="Two hikers on a high ridge trail"
              loading="lazy"
              className="mt-8 aspect-[3/4] w-full rounded-[var(--radius)] object-cover"
            />
          </div>
        </div>
      </Section>

      {/* ------------------------------------------------------------- reviews */}
      <Section tone="sand">
        <SectionHead
          eyebrow="Reviews"
          title="Written by people who actually stayed"
          lead="Only travellers who completed a booking can leave one — and the score is the average of everything, not a highlight reel."
        />
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {REVIEWS.slice(0, 6).map((r) => (
            <figure key={r.id} className="wf-card flex h-full flex-col p-5">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-[var(--wf-plum)] text-[13px] font-semibold text-white">
                  {r.initials}
                </span>
                <div className="min-w-0">
                  <p className="wf-small font-semibold text-[var(--wf-ink)]">{r.author}</p>
                  <p className="wf-small text-[var(--wf-muted)]">{r.from}</p>
                </div>
                <span className="ml-auto inline-flex items-center gap-1">
                  <Star className="size-3.5 fill-[var(--wf-sun)] text-[var(--wf-sun)]" />
                  <span className="wf-mono text-[11px]">{r.rating.toFixed(1)}</span>
                </span>
              </div>
              <blockquote className="wf-small mt-4 flex-1 text-[var(--wf-text)]">“{r.text}”</blockquote>
              <figcaption className="wf-small mt-4 text-[var(--wf-muted)]">{r.months}</figcaption>
            </figure>
          ))}
        </div>
        <CityRail />
      </Section>

      {/* --------------------------------------------------------------- hosts */}
      <Section tone="ink">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="wf-eyebrow text-white/55">Hosting</p>
            <h2 className="wf-h2 mt-3 text-white">If you have a spare room, it is probably worth more than you think</h2>
            <p className="wf-lead mt-4 text-white/70">
              A simple calendar, a payout you can predict, and guests who have already been verified. Hosts
              keep 86% of what the guest pays — the rest is our fee, and we show it to them openly.
            </p>
            <ul className="mt-7 space-y-3.5">
              {HOST_PROMISE.map((line) => (
                <li key={line} className="flex gap-3 text-white/85">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--wf-sun)]" />
                  <span className="wf-small">{line}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" className={cn(buttonVariants({ size: 'lg' }), 'gap-2')}>
                <Users className="size-4" />
                Start listing
              </button>
              <button
                type="button"
                className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'border-white/25 bg-transparent text-white hover:bg-white/10')}
              >
                How payouts work
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {['stay-lisbon', 'stay-marrakech'].map((p) => (
              <img
                key={p}
                src={photoUrl(p)}
                alt=""
                loading="lazy"
                className="aspect-square w-full rounded-[var(--radius)] object-cover"
              />
            ))}
            <div className="wf-card col-span-2 flex items-center gap-4 p-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--wf-violet-50)] text-[var(--wf-plum)]">
                <Receipt className="size-5" />
              </span>
              <div>
                <p className="wf-small font-semibold text-[var(--wf-ink)]">86% to the host</p>
                <p className="wf-small text-[var(--wf-muted)]">
                  Guest pays {formatMoney(100, currency, { cents: false })} → host receives{' '}
                  {formatMoney(86, currency, { cents: false })}, including the cleaning fee they set.
                </p>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* ----------------------------------------------------------------- faq */}
      <Section tone="white">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHead eyebrow="Questions" title="Before you book" lead="The short answers. Support will fill in the rest, in your language." />
          <Accordion type="single" collapsible className="w-full">
            {FAQ.map((item, i) => (
              <AccordionItem key={item.q} value={`faq-${i}`}>
                <AccordionTrigger className="text-left">{item.q}</AccordionTrigger>
                <AccordionContent>
                  <p className="wf-body text-[var(--wf-muted)]">{item.a}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </Section>

      <Section tone="violet" tight>
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-[52ch]">
            <h2 className="wf-h2 text-[1.4rem]">Not sure where yet?</h2>
            <p className="wf-small mt-2 text-[var(--wf-muted)]">
              Pick a fortnight and we will show you where the prices dip — that is usually how the best trips
              start.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/search" className={cn(buttonVariants({ size: 'lg' }), 'gap-2')}>
              Show me everywhere
              <ArrowRight className="size-4" />
            </Link>
            <Chip tone="violet">No booking fees on experiences</Chip>
          </div>
        </div>
      </Section>
    </>
  )
}
