import * as React from 'react'
import { DEFAULT_CURRENCY, type CurrencyCode, bookingReference, nightsBetween } from '@/lib/format'
import { stayById, EXPERIENCES, STAYS } from '@/lib/data'

/** stayId → cityId, so starting a booking also narrows the destination context */
const STAYS_CITY: Record<string, string> = Object.fromEntries(STAYS.map((s) => [s.id, s.cityId]))

export type Guests = { adults: number; children: number; infants: number }

export type SearchDraft = {
  cityId: string | null
  /** the stay the traveller is booking — set when they press Reserve on a listing */
  stayId: string | null
  from: Date | null
  to: Date | null
  guests: Guests
  /** experiences the traveller has added to the trip being built */
  experienceIds: string[]
}

export type Booking = {
  id: string
  stayId: string
  from: string
  to: string
  guests: Guests
  nights: number
  currency: CurrencyCode
  totalUsd: number
  lines: { label: string; detail?: string; usd: number }[]
  experienceIds: string[]
  createdAt: string
  status: 'upcoming' | 'cancelled'
}

export type Breakdown = {
  nights: number
  subtotal: number
  cleaning: number
  service: number
  extras: number
  total: number
  lines: { label: string; detail?: string; usd: number }[]
}

type Ctx = {
  currency: CurrencyCode
  setCurrency: (c: CurrencyCode) => void

  wishlist: string[]
  toggleWish: (id: string) => void
  isWished: (id: string) => boolean

  draft: SearchDraft
  setDraft: (patch: Partial<SearchDraft>) => void
  setGuests: (patch: Partial<Guests>) => void
  toggleExperience: (id: string) => void
  resetDraft: () => void
  /** true when there is enough of a draft to price a stay */
  canCheckout: (stayId?: string) => boolean
  startBooking: (stayId: string, from?: Date | null, to?: Date | null, guests?: Guests) => void

  breakdownFor: (stayId: string, from: Date | null, to: Date | null, experienceIds?: string[]) => Breakdown
  priceStayUsd: (stayId: string, from: Date | null, to: Date | null) => number

  bookings: Booking[]
  confirmBooking: (stayId: string) => Booking | null
  cancelBooking: (id: string) => void
}

const WayfarerContext = React.createContext<Ctx | null>(null)

const STORE_KEY = 'wayfarer.v1'

const EMPTY_GUESTS: Guests = { adults: 2, children: 0, infants: 0 }

function emptyDraft(): SearchDraft {
  return { cityId: null, stayId: null, from: null, to: null, guests: { ...EMPTY_GUESTS }, experienceIds: [] }
}

/** 12% service fee, rounded to the nearest dollar — the only fee maths in the app */
export function breakdownFor(stayId: string, from: Date | null, to: Date | null, experienceIds: string[] = []): Breakdown {
  const stay = stayById(stayId)
  const nights = from && to ? Math.max(1, nightsBetween(from, to)) : 3
  if (!stay) {
    return { nights, subtotal: 0, cleaning: 0, service: 0, extras: 0, total: 0, lines: [] }
  }
  const subtotal = stay.price * nights
  const cleaning = stay.cleaning
  const service = Math.round(subtotal * 0.12)
  const extras = experienceIds.reduce((sum, id) => {
    const exp = EXPERIENCES.find((e) => e.id === id)
    return sum + (exp ? exp.price : 0)
  }, 0)

  const lines: { label: string; detail?: string; usd: number }[] = [
    { label: 'Nightly rate', detail: `${stay.price} × ${nights} nights`, usd: subtotal },
    { label: 'Cleaning fee', detail: 'One-off', usd: cleaning },
    { label: 'Service fee', detail: '12% of the stay', usd: service },
    ...experienceIds.map((id) => {
      const exp = EXPERIENCES.find((e) => e.id === id)
      return { label: exp ? exp.title : 'Experience', detail: 'Added by you', usd: exp ? exp.price : 0 }
    }),
  ]

  return { nights, subtotal, cleaning, service, extras, total: subtotal + cleaning + service + extras, lines }
}

export function WayfarerProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = React.useState<CurrencyCode>(DEFAULT_CURRENCY)
  const [wishlist, setWishlist] = React.useState<string[]>([])
  const [draft, setDraftState] = React.useState<SearchDraft>(emptyDraft)
  const [bookings, setBookings] = React.useState<Booking[]>([])
  const [hydrated, setHydrated] = React.useState(false)

  /* ---- persistence: read once on mount, so SSR and first paint agree ---- */
  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as {
          currency?: CurrencyCode
          wishlist?: string[]
          bookings?: Booking[]
        }
        if (parsed.currency) setCurrencyState(parsed.currency)
        if (Array.isArray(parsed.wishlist)) setWishlist(parsed.wishlist)
        if (Array.isArray(parsed.bookings)) setBookings(parsed.bookings)
      }
    } catch {
      /* private mode, or nothing stored yet — defaults are fine */
    }
    setHydrated(true)
  }, [])

  React.useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify({ currency, wishlist, bookings }))
    } catch {
      /* storage full or blocked: the session still works in memory */
    }
  }, [currency, wishlist, bookings, hydrated])

  const value: Ctx = {
    currency,
    setCurrency: setCurrencyState,

    wishlist,
    toggleWish: (id) =>
      setWishlist((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id])),
    isWished: (id) => wishlist.includes(id),

    draft,
    setDraft: (patch) => setDraftState((d) => ({ ...d, ...patch })),
    setGuests: (patch) => setDraftState((d) => ({ ...d, guests: { ...d.guests, ...patch } })),
    /** Reserve on a listing: commits the stay, dates and party in one move */
  startBooking: (stayId, from, to, guests) =>
    setDraftState((d) => ({
      ...d,
      stayId,
      cityId: stayId ? (STAYS_CITY[stayId] ?? d.cityId) : d.cityId,
      from: from ?? d.from,
      to: to ?? d.to,
      guests: guests ?? d.guests,
    })),

  toggleExperience: (id) =>
      setDraftState((d) => ({
        ...d,
        experienceIds: d.experienceIds.includes(id)
          ? d.experienceIds.filter((x) => x !== id)
          : [...d.experienceIds, id],
      })),
    resetDraft: () => setDraftState(emptyDraft()),
    canCheckout: (stayId) => Boolean(stayId) && Boolean(draft.from) && Boolean(draft.to),

    breakdownFor: (stayId, from, to, experienceIds = []) => breakdownFor(stayId, from, to, experienceIds),
    priceStayUsd: (stayId, from, to) => breakdownFor(stayId, from, to).total,

    bookings,
    confirmBooking: (stayId) => {
      const stay = stayById(stayId)
      if (!stay) return null
      const b = breakdownFor(stayId, draft.from, draft.to, draft.experienceIds)
      const booking: Booking = {
        id: bookingReference(),
        stayId,
        from: (draft.from ?? new Date()).toISOString(),
        to: (draft.to ?? new Date()).toISOString(),
        guests: draft.guests,
        nights: b.nights,
        currency,
        totalUsd: b.total,
        lines: b.lines,
        experienceIds: draft.experienceIds,
        createdAt: new Date().toISOString(),
        status: 'upcoming',
      }
      setBookings((list) => [booking, ...list])
      return booking
    },
    cancelBooking: (id) =>
      setBookings((list) => list.map((b) => (b.id === id ? { ...b, status: 'cancelled' as const } : b))),
  }

  return <WayfarerContext.Provider value={value}>{children}</WayfarerContext.Provider>
}

export function useWayfarer() {
  const ctx = React.useContext(WayfarerContext)
  if (!ctx) throw new Error('useWayfarer must be used inside <WayfarerProvider>')
  return ctx
}

/* --------------------------------------------------------------- small helpers */

export function guestSummary(g: Guests) {
  const parts = [`${g.adults} adult${g.adults === 1 ? '' : 's'}`]
  if (g.children) parts.push(`${g.children} child${g.children === 1 ? '' : 'ren'}`)
  if (g.infants) parts.push(`${g.infants} infant${g.infants === 1 ? '' : 's'}`)
  return parts.join(' · ')
}

export function totalGuests(g: Guests) {
  return g.adults + g.children
}
