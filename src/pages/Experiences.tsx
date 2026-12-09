import * as React from 'react'
import { ArrowRight, Check, Sparkles, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Link, navigate } from '@/lib/router'
import { EXPERIENCE_CATEGORIES, EXPERIENCES } from '@/lib/data'
import { formatMoney } from '@/lib/format'
import { useWayfarer } from '@/lib/store'
import { buttonVariants } from '@/components/ui/button'
import { Container, EmptyState, Note, SectionHead } from '@/components/app/Bits'
import { ExperienceCard } from '@/components/app/Cards'
import { PageHeader } from '@/components/app/Shell'

export function Experiences() {
  const { draft, toggleExperience, currency } = useWayfarer()
  const [category, setCategory] = React.useState<string>('All')

  const list = EXPERIENCES.filter((e) => category === 'All' || e.category === category)
  const added = EXPERIENCES.filter((e) => draft.experienceIds.includes(e.id))
  const addedTotal = added.reduce((sum, e) => sum + e.price, 0)

  return (
    <>
      <PageHeader
        eyebrow="Experiences"
        title="Things to do, run by people who live there"
        lead="Small groups, honest durations, and a real start time on your ticket. Add any of them to a trip — they appear on your booking with the price built in."
        action={
          <div className="flex flex-wrap gap-2">
            {['All', ...EXPERIENCE_CATEGORIES].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
                className={cn(
                  'wf-press rounded-full border px-3.5 py-2 text-[13px] font-medium transition-colors',
                  category === c
                    ? 'border-transparent bg-[var(--wf-ink)] text-white'
                    : 'border-[var(--wf-line)] bg-white hover:border-[var(--wf-line-strong)]',
                )}
              >
                {c}
              </button>
            ))}
          </div>
        }
      />

      <Container className="py-8">
        {list.length === 0 ? (
          <EmptyState
            title="Nothing in this category yet"
            body="We add experiences city by city, as we find hosts we would vouch for. Try another category in the meantime."
            action={
              <button type="button" onClick={() => setCategory('All')} className={cn(buttonVariants({ size: 'lg' }), 'gap-2')}>
                <Sparkles className="size-4" />
                Show everything
              </button>
            }
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((exp) => (
              <ExperienceCard key={exp.id} exp={exp} />
            ))}
          </div>
        )}

        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          <div className="wf-card p-5 lg:col-span-2">
            <p className="wf-eyebrow">How an experience works</p>
            <div className="mt-4 grid gap-5 sm:grid-cols-3">
              {[
                { t: 'You add it to a trip', b: 'It sits alongside your stay with the price included in the total — no second checkout.' },
                { t: 'The host confirms', b: 'Most confirm the same day. You get the meeting point in My Trips.' },
                { t: 'Free to cancel', b: 'Experiences cancel free up to 24 hours before, whatever the stay’s policy says.' },
              ].map((step) => (
                <div key={step.t}>
                  <p className="wf-small font-semibold text-[var(--wf-ink)]">{step.t}</p>
                  <p className="wf-small mt-1.5 text-[var(--wf-muted)]">{step.b}</p>
                </div>
              ))}
            </div>
          </div>

          <Note tone="sun" title="Groups are small on purpose">
            No coach parties. Anything that lists “up to 8” means eight, and the host keeps that number.
          </Note>
        </div>

        <SectionHead
          className="mt-14"
          eyebrow="Hosting"
          title="Run something worth travelling for?"
          lead="Experiences are booked by people already in the city. If you guide, cook, sail or teach, we would like to hear from you."
          action={
            <button type="button" className={cn(buttonVariants({ size: 'lg' }), 'gap-2')}>
              Submit an experience
              <ArrowRight className="size-4" />
            </button>
          }
        />
      </Container>

      {/* the trip-builder bar: appears the moment anything is added */}
      {added.length > 0 && (
        <div className="fixed inset-x-0 bottom-[4.6rem] z-40 px-3 lg:bottom-6 lg:px-0">
          <Container className="!px-0">
            <div className="wf-card wf-shadow mx-auto flex max-w-[52rem] flex-wrap items-center gap-x-5 gap-y-3 p-4">
              <div className="flex items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--wf-green-50)]">
                  <Check className="size-4 text-[var(--wf-green)]" />
                </span>
                <div>
                  <p className="wf-small font-semibold text-[var(--wf-ink)]">
                    {added.length} experience{added.length === 1 ? '' : 's'} in this trip
                  </p>
                  <p className="wf-mono text-[11px] text-[var(--wf-muted)]">
                    {formatMoney(addedTotal, currency)} added
                    {draft.stayId ? ' to the total' : ' · choose a stay to complete the booking'}
                  </p>
                </div>
              </div>

              <ul className="hidden flex-1 flex-wrap gap-2 sm:flex">
                {added.map((e) => (
                  <li key={e.id}>
                    <span className="wf-chip gap-1.5">
                      {e.title.split(' ').slice(0, 3).join(' ')}…
                      <button
                        type="button"
                        aria-label={`Remove ${e.title}`}
                        onClick={() => toggleExperience(e.id)}
                        className="text-[var(--wf-muted)] hover:text-[var(--wf-red)]"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    </span>
                  </li>
                ))}
              </ul>

              <div className="ml-auto flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate('/checkout')}
                  className={cn(buttonVariants({ size: 'lg' }), 'h-10 gap-2 px-5')}
                >
                  {draft.stayId ? 'Review trip' : 'Choose a stay'}
                  <ArrowRight className="size-4" />
                </button>
              </div>
            </div>
          </Container>
        </div>
      )}

      <div className="py-10">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius)] bg-[var(--wf-violet-50)] p-5">
            <p className="wf-small max-w-[54ch] text-[var(--wf-text)]">
              Experiences can also be added at checkout, once you have chosen a stay — the total updates as you
              go, in whichever currency you are browsing in.
            </p>
            <Link to="/search" className={cn(buttonVariants({ size: 'lg' }), 'gap-2')}>
              Find a stay first
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </Container>
      </div>
    </>
  )
}
