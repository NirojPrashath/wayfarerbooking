import * as React from 'react'
import {
  BedDouble,
  CalendarCheck,
  Check,
  ChevronDown,
  Compass,
  Globe,
  Heart,
  LifeBuoy,
  Menu,
  Sparkles,
  Ticket,
  User,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Link, navigate, useRoute } from '@/lib/router'
import { CURRENCIES } from '@/lib/format'
import { useWayfarer } from '@/lib/store'
import { buttonVariants } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Container } from '@/components/app/Bits'
import { Lockup, NeedleGlyph } from '@/components/app/Mark'
import { designedBy } from '@/lib/site'

export const NAV = [
  { to: '/', label: 'Explore', icon: Compass },
  { to: '/search', label: 'Stays', icon: BedDouble },
  { to: '/experiences', label: 'Experiences', icon: Sparkles },
  { to: '/trips', label: 'My trips', icon: Ticket },
]

/* ------------------------------------------------------- currency switcher */

export function CurrencyMenu({ compact }: { compact?: boolean }) {
  const { currency, setCurrency } = useWayfarer()
  const active = CURRENCIES.find((c) => c.code === currency) ?? CURRENCIES[0]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            'inline-flex items-center gap-2 rounded-full border border-[var(--wf-line)] px-3 py-2 text-[13px] font-medium transition-colors hover:border-[var(--wf-line-strong)]',
            compact && 'w-full justify-between',
          )}
          aria-label={`Currency: ${active.label}`}
        >
          <Globe className="size-3.5 text-[var(--wf-plum)]" />
          <span className="wf-mono text-[12px]">{active.code}</span>
          <span className="text-[var(--wf-muted)]">{active.symbol}</span>
          <ChevronDown className="size-3.5 text-[var(--wf-muted)]" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[17rem]">
        <DropdownMenuLabel className="wf-eyebrow">Show prices in</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {CURRENCIES.map((c) => (
          <DropdownMenuItem
            key={c.code}
            onSelect={() => setCurrency(c.code)}
            className="flex items-center justify-between gap-3"
          >
            <span className="flex items-center gap-2.5">
              <span aria-hidden="true">{c.flag}</span>
              <span className="flex flex-col">
                <span className="text-[13px] font-medium">{c.label}</span>
                <span className="wf-mono text-[10.5px] text-[var(--wf-muted)]">{c.code} · {c.symbol}</span>
              </span>
            </span>
            {c.code === currency && <Check className="size-4 text-[var(--wf-plum)]" />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <p className="px-2 py-1.5 text-[11px] leading-relaxed text-[var(--wf-muted)]">
          Rates are fixed for this prototype, so converted prices stay stable while you browse.
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/* ------------------------------------------------------------------- nav */

function TopNav() {
  const route = useRoute()
  const { wishlist, bookings } = useWayfarer()
  const upcoming = bookings.filter((b) => b.status === 'upcoming').length

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--wf-line)] bg-[var(--wf-sand)]/92 backdrop-blur-md">
      <Container className="flex items-center justify-between gap-4 py-3">
        <div className="flex items-center gap-6">
          <Link to="/" aria-label="Wayfarer — home" className="wf-press">
            <Lockup size={32} />
          </Link>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {NAV.map((item) => {
              const active = route === item.to || (item.to !== '/' && route.startsWith(item.to))
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'rounded-full px-3.5 py-2 text-[13.5px] font-medium transition-colors',
                    active
                      ? 'bg-white text-[var(--wf-ink)] shadow-[0_1px_0_rgb(36_26_51_/_0.06)]'
                      : 'text-[var(--wf-text)] hover:bg-white/70',
                  )}
                >
                  {item.label}
                  {item.to === '/trips' && upcoming > 0 && (
                    <span className="wf-mono ml-2 rounded-full bg-[var(--wf-plum)] px-1.5 py-0.5 text-[10px] text-white">
                      {upcoming}
                    </span>
                  )}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <CurrencyMenu />
          </div>

          <Link
            to="/trips"
            className="relative hidden size-10 place-items-center rounded-full border border-[var(--wf-line)] transition-colors hover:border-[var(--wf-line-strong)] sm:grid"
            aria-label={`Saved stays: ${wishlist.length}`}
          >
            <Heart className="size-4 text-[var(--wf-plum)]" />
            {wishlist.length > 0 && (
              <span className="wf-mono absolute -right-1 -top-1 rounded-full bg-[var(--wf-plum)] px-1.5 py-0.5 text-[10px] text-white">
                {wishlist.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            className={cn(buttonVariants({ size: 'lg' }), 'hidden h-10 gap-2 px-4 text-[13px] sm:inline-flex')}
          >
            <User className="size-3.5" />
            Sign in
          </button>

          {/* mobile menu */}
          <Sheet>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Open menu"
                className="grid size-10 place-items-center rounded-full border border-[var(--wf-line)] lg:hidden"
              >
                <Menu className="size-4" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[min(88vw,22rem)] bg-[var(--wf-sand)] p-6">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <div className="flex items-center justify-between">
                <Lockup size={30} />
                <SheetTrigger asChild>
                  <button type="button" aria-label="Close menu" className="grid size-9 place-items-center rounded-full border border-[var(--wf-line)]">
                    <X className="size-4" />
                  </button>
                </SheetTrigger>
              </div>

              <nav className="mt-8 flex flex-col" aria-label="Mobile">
                {NAV.map((item) => {
                  const Icon = item.icon
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="flex items-center gap-3 border-b border-[var(--wf-line)] py-3.5 text-[15px] font-medium last:border-0"
                    >
                      <Icon className="size-4 text-[var(--wf-plum)]" />
                      {item.label}
                    </Link>
                  )
                })}
              </nav>

              <div className="mt-6">
                <p className="wf-eyebrow mb-3">Currency</p>
                <CurrencyMenu compact />
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                <button type="button" className={cn(buttonVariants({ size: 'lg' }), 'h-11 gap-2 justify-center')}>
                  <User className="size-4" />
                  Sign in
                </button>
                <button type="button" className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'h-11 justify-center')}>
                  <LifeBuoy className="size-4" />
                  Help centre
                </button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </Container>
    </header>
  )
}

/* --------------------------------------------------------- mobile tab bar */

function BottomNav() {
  const route = useRoute()
  const { bookings } = useWayfarer()
  const upcoming = bookings.filter((b) => b.status === 'upcoming').length

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t border-[var(--wf-line)] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      aria-label="Primary"
    >
      <div className="mx-auto flex max-w-lg items-stretch">
        {NAV.map((item) => {
          const Icon = item.icon
          const active = route === item.to || (item.to !== '/' && route.startsWith(item.to))
          return (
            <Link
              key={item.to}
              to={item.to}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex flex-1 flex-col items-center gap-1 py-2.5 text-[10.5px] font-medium transition-colors',
                active ? 'text-[var(--wf-plum)]' : 'text-[var(--wf-muted)]',
              )}
            >
              <span className="relative">
                <Icon className="size-5" />
                {item.to === '/trips' && upcoming > 0 && (
                  <span className="absolute -right-2 -top-1 size-2 rounded-full bg-[var(--wf-plum)]" />
                )}
              </span>
              {item.label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

/* ----------------------------------------------------------------- footer */

function Footer() {
  const { currency } = useWayfarer()

  const columns = [
    {
      title: 'Book',
      links: [
        { label: 'Stays', to: '/search' },
        { label: 'Experiences', to: '/experiences' },
        { label: 'My trips', to: '/trips' },
        { label: 'Saved stays', to: '/trips' },
      ],
    },
    {
      title: 'Destinations',
      links: [
        { label: 'Lisbon', to: '/search' },
        { label: 'Kyoto', to: '/search' },
        { label: 'Cape Town', to: '/search' },
        { label: 'Mexico City', to: '/search' },
      ],
    },
    {
      title: 'Support',
      links: [
        { label: 'Help centre', to: '/' },
        { label: 'Cancellation options', to: '/' },
        { label: 'Safety & accessibility', to: '/' },
        { label: 'Contact us', to: '/' },
      ],
    },
  ]

  return (
    <footer className="mt-16 bg-[var(--wf-ink)] pb-20 pt-14 text-white/80 lg:pb-14">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Lockup size={34} light />
            <p className="wf-small mt-5 max-w-[34ch] text-white/70">
              Stays and experiences in more than 90 countries, priced in the currency you think in — with
              the fees shown before you pay, not after.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="wf-chip wf-chip-white">Free cancellation</span>
              <span className="wf-chip wf-chip-white">No hidden fees</span>
              <span className="wf-chip wf-chip-white">24/7 support</span>
            </div>
            <div className="mt-6">
              <CurrencyMenu />
            </div>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <p className="wf-eyebrow text-white/50">{col.title}</p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="wf-small text-white/75 transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-white/12 pt-6">
          <p className="wf-mono text-[11px] text-white/55">
            © {new Date().getFullYear()} Wayfarer · a fictional product, prices and bookings in this
            prototype are demonstrations · prices in {currency}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="wf-small inline-flex items-center gap-2 text-white/70">
              <NeedleGlyph className="size-4" color="#f7b500" />
              Designed by <span className="text-white">{designedBy}</span>
            </span>
            <a
              href="#/trips"
              className="wf-small inline-flex items-center gap-1.5 text-white/70 hover:text-white"
            >
              <CalendarCheck className="size-3.5" />
              Manage a booking
            </a>
          </div>
        </div>
      </Container>
    </footer>
  )
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--wf-sand)]">
      <TopNav />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Footer />
      <BottomNav />
    </div>
  )
}

/* -------------------------------------------------- simple page header block */

export function PageHeader({
  eyebrow,
  title,
  lead,
  action,
}: {
  eyebrow?: string
  title: string
  lead?: string
  action?: React.ReactNode
}) {
  return (
    <section className="border-b border-[var(--wf-line)] bg-white py-8 sm:py-10">
      <Container className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-[62ch]">
          {eyebrow && <p className="wf-eyebrow">{eyebrow}</p>}
          <h1 className="wf-h1 mt-3 text-[clamp(1.75rem,4vw,2.5rem)]">{title}</h1>
          {lead && <p className="wf-lead mt-3">{lead}</p>}
        </div>
        {action}
      </Container>
    </section>
  )
}

export { navigate }
