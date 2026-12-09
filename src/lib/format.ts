/**
 * Money, dates and durations — one place, so a price is formatted the same way
 * whether it appears on a card, in a filter, on a ticket or in a total.
 *
 * Rates are fixed demo values, not live FX. The switcher exists to prove the
 * layout survives multi-currency: symbols move, digit groups change, and the
 * three-letter code stays visible wherever a bare number could be misread.
 */

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'AUD' | 'JPY' | 'INR'

type Currency = {
  code: CurrencyCode
  label: string
  symbol: string
  /** demo rate: units of this currency per 1 USD */
  perUsd: number
  /** currencies where the local convention is to round to whole numbers */
  whole?: boolean
  flag: string
  blurb: string
}

export const CURRENCIES: Currency[] = [
  { code: 'USD', label: 'US dollar', symbol: '$', perUsd: 1, flag: '🇺🇸', blurb: 'Prices shown in US dollars' },
  { code: 'EUR', label: 'Euro', symbol: '€', perUsd: 0.92, flag: '🇪🇺', blurb: 'Prices shown in euros' },
  { code: 'GBP', label: 'Pound sterling', symbol: '£', perUsd: 0.79, flag: '🇬🇧', blurb: 'Prices shown in pounds' },
  { code: 'AUD', label: 'Australian dollar', symbol: 'A$', perUsd: 1.52, flag: '🇦🇺', blurb: 'Prices shown in Australian dollars' },
  { code: 'JPY', label: 'Japanese yen', symbol: '¥', perUsd: 152, whole: true, flag: '🇯🇵', blurb: 'Prices shown in yen, rounded' },
  { code: 'INR', label: 'Indian rupee', symbol: '₹', perUsd: 84, whole: true, flag: '🇮🇳', blurb: 'Prices shown in rupees, rounded' },
]

export const DEFAULT_CURRENCY: CurrencyCode = 'USD'

export function currencyByCode(code: CurrencyCode) {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0]
}

/** USD (the base every price is stored in) → the active currency */
export function convert(usd: number, code: CurrencyCode) {
  const c = currencyByCode(code)
  const value = usd * c.perUsd
  return c.whole ? Math.round(value / 100) * 100 : value
}

export function formatMoney(usd: number, code: CurrencyCode, opts: { cents?: boolean } = {}) {
  const c = currencyByCode(code)
  const value = convert(usd, code)
  const cents = opts.cents ?? !c.whole
  try {
    return new Intl.NumberFormat('en', {
      style: 'currency',
      currency: c.code,
      minimumFractionDigits: cents ? 2 : 0,
      maximumFractionDigits: cents ? 2 : 0,
    }).format(value)
  } catch {
    return `${c.symbol}${Math.round(value).toLocaleString('en')}`
  }
}

/** the number alone — for layouts that set the symbol themselves */
export function formatAmount(usd: number, code: CurrencyCode, cents = false) {
  const value = convert(usd, code)
  return new Intl.NumberFormat('en', {
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  }).format(value)
}

/* --------------------------------------------------------------------- dates */

export function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

export function addDays(d: Date, n: number) {
  const out = new Date(d)
  out.setDate(out.getDate() + n)
  return out
}

export function nightsBetween(from: Date, to: Date) {
  const ms = startOfDay(to).getTime() - startOfDay(from).getTime()
  return Math.max(0, Math.round(ms / 86_400_000))
}

export function sameDay(a: Date | null, b: Date | null) {
  if (!a || !b) return false
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

export function inRange(d: Date, from: Date | null, to: Date | null) {
  if (!from || !to) return false
  const t = startOfDay(d).getTime()
  return t > startOfDay(from).getTime() && t < startOfDay(to).getTime()
}

/** "12 – 17 Mar" · "28 Feb – 3 Mar" · "30 Dec – 2 Jan" */
export function formatRange(from: Date | null, to: Date | null) {
  if (!from) return 'Add dates'
  const day = (d: Date) => d.toLocaleDateString('en', { day: 'numeric' })
  const month = (d: Date) => d.toLocaleDateString('en', { month: 'short' })
  if (!to) return `${day(from)} ${month(from)}`
  const crossMonth = from.getMonth() !== to.getMonth()
  const crossYear = from.getFullYear() !== to.getFullYear()
  const left = crossMonth || crossYear ? `${day(from)} ${month(from)}` : day(from)
  const right = crossYear ? `${day(to)} ${month(to)} ${to.getFullYear()}` : `${day(to)} ${month(to)}`
  return `${left} – ${right}`
}

export function formatLong(d: Date) {
  return d.toLocaleDateString('en', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })
}

export function formatShort(d: Date) {
  return d.toLocaleDateString('en', { day: 'numeric', month: 'short' })
}

export function monthLabel(d: Date) {
  return d.toLocaleDateString('en', { month: 'long', year: 'numeric' })
}

/** "in 23 days" / "tomorrow" / "starts today" / "2 weeks ago" */
export function relativeDays(target: Date, from = new Date()) {
  const days = Math.round((startOfDay(target).getTime() - startOfDay(from).getTime()) / 86_400_000)
  if (days === 0) return 'today'
  if (days === 1) return 'tomorrow'
  if (days === -1) return 'yesterday'
  if (days > 1 && days < 21) return `in ${days} days`
  if (days > 0) return `in ${Math.round(days / 7)} weeks`
  const past = Math.abs(days)
  if (past < 45) return `${past} days ago`
  return `${Math.round(past / 30)} months ago`
}

export function plural(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`
}

/** short booking reference in the house style: WF-7K3QP9 */
export function bookingReference() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let out = ''
  for (let i = 0; i < 6; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)]
  return `WF-${out}`
}

export function digitsOnly(s: string) {
  return s.replace(/\D/g, '')
}
