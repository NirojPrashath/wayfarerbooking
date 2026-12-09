import * as React from 'react'
import { Check, Info, Star, TriangleAlert } from 'lucide-react'
import { cn } from '@/lib/utils'

/* ------------------------------------------------------------------ container */

export function Container({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('wf-container', className)}>{children}</div>
}

export function Section({
  children,
  className,
  id,
  tone = 'sand',
  tight,
}: {
  children: React.ReactNode
  className?: string
  id?: string
  tone?: 'sand' | 'white' | 'ink' | 'violet'
  tight?: boolean
}) {
  const bg = tone === 'white' ? 'bg-white' : tone === 'ink' ? 'bg-[var(--wf-ink)]' : tone === 'violet' ? 'bg-[var(--wf-violet-50)]' : ''
  return (
    <section id={id} className={cn(tight ? 'py-8 sm:py-10' : 'py-12 sm:py-16', bg, className)}>
      <Container>{children}</Container>
    </section>
  )
}

export function SectionHead({
  eyebrow,
  title,
  lead,
  action,
  light,
  className,
}: {
  eyebrow?: string
  title: string
  lead?: string
  action?: React.ReactNode
  light?: boolean
  className?: string
}) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-5', className)}>
      <div className="max-w-[64ch]">
        {eyebrow && <p className={cn('wf-eyebrow', light && 'text-white/60')}>{eyebrow}</p>}
        <h2 className={cn('wf-h2 mt-2.5', light && 'text-white')}>{title}</h2>
        {lead && <p className={cn('wf-lead mt-3', light && 'text-white/70')}>{lead}</p>}
      </div>
      {action}
    </div>
  )
}

/* ---------------------------------------------------------------------- chips */

export function Chip({
  children,
  tone = 'plain',
  className,
}: {
  children: React.ReactNode
  tone?: 'plain' | 'violet' | 'sun' | 'green' | 'ink' | 'white'
  className?: string
}) {
  return <span className={cn('wf-chip', tone !== 'plain' && `wf-chip-${tone}`, className)}>{children}</span>
}

export function Stars({ rating, reviews, className }: { rating: number; reviews?: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-[13px]', className)}>
      <Star className="size-3.5 fill-[var(--wf-sun)] text-[var(--wf-sun)]" />
      <span className="font-semibold text-[var(--wf-ink)]">{rating.toFixed(2)}</span>
      {reviews !== undefined && <span className="text-[var(--wf-muted)]">({reviews})</span>}
    </span>
  )
}

export function Note({
  children,
  title,
  tone = 'info',
  className,
}: {
  children: React.ReactNode
  title?: string
  tone?: 'info' | 'sun' | 'warn'
  className?: string
}) {
  const map = {
    info: { wrap: 'border-[var(--wf-line)] bg-[var(--wf-violet-50)]', icon: <Info className="mt-0.5 size-4 shrink-0 text-[var(--wf-plum)]" /> },
    sun: { wrap: 'border-[#f2e2b8] bg-[var(--wf-sun-50)]', icon: <Info className="mt-0.5 size-4 shrink-0 text-[var(--wf-sun-800)]" /> },
    warn: { wrap: 'border-[#f0cfc9] bg-[#fdf1ef]', icon: <TriangleAlert className="mt-0.5 size-4 shrink-0 text-[var(--wf-red)]" /> },
  }[tone]

  return (
    <div className={cn('flex gap-3 rounded-[var(--radius)] border p-4', map.wrap, className)}>
      {map.icon}
      <div className="wf-small min-w-0">
        {title && <p className="mb-1 font-semibold text-[var(--wf-ink)]">{title}</p>}
        <div className="text-[var(--wf-text)]">{children}</div>
      </div>
    </div>
  )
}

export function CheckList({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn('space-y-2.5', className)}>
      {items.map((item) => (
        <li key={item} className="wf-small flex gap-2.5 text-[var(--wf-text)]">
          <Check className="mt-0.5 size-4 shrink-0 text-[var(--wf-plum)]" strokeWidth={2.4} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

export function Divider({ className }: { className?: string }) {
  return <div className={cn('h-px w-full bg-[var(--wf-line)]', className)} />
}

/* ------------------------------------------------------------- empty states */

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string
  body: string
  action?: React.ReactNode
}) {
  return (
    <div className="wf-card flex flex-col items-center gap-3 px-6 py-14 text-center">
      <div className="grid size-11 place-items-center rounded-full bg-[var(--wf-violet-50)]">
        <Info className="size-5 text-[var(--wf-plum)]" />
      </div>
      <p className="wf-h3">{title}</p>
      <p className="wf-small max-w-[46ch] text-[var(--wf-muted)]">{body}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}

/** skeleton block used by the results list while "searching" */
export function Shimmer({ className }: { className?: string }) {
  return (
    <div className={cn('animate-pulse rounded-[var(--radius)] bg-[var(--wf-line)]', className)} />
  )
}
