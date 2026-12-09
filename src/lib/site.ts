/**
 * Product-level constants. Kept separate from the catalogue so the credit, the
 * promise list and the demo wording live in one reviewable place.
 */

export const APP = {
  name: 'Wayfarer',
  tagline: 'Book the world, one good night at a time.',
  description:
    'Stays and experiences in more than 90 countries, priced in the currency you think in.',
  countries: 94,
  cities: 1240,
  stays: 128_400,
  supportLanguages: 12,
} as const

export const designedBy = 'Niroj Prashath'

/** shown wherever a reader could otherwise mistake the demo for a real service */
export const DEMO_NOTE =
  'Wayfarer is a design prototype. Listings, prices, hosts and reviews are invented, and no payment is taken.'

export const HOST_PROMISE = [
  'List in about ten minutes, with a calendar you control.',
  'One payouts dashboard, paid three days after check-in.',
  'Damage protection and liability cover included on every booking.',
]
