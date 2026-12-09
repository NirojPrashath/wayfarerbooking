/**
 * SSR smoke test for the booking app.
 *
 * Renders every route through Vite's SSR pipeline and asserts the things that
 * actually matter in a booking flow: the routes resolve, the credit reaches the
 * markup, prices are formatted rather than dropped, the currency maths only
 * produces real numbers, and no photograph resolves to an empty src.
 */
import { createServer } from 'vite'
import { renderToString } from 'react-dom/server'
import React from 'react'

const ROUTES = [
  { hash: '#/', label: 'discover', expect: ['Book the world', 'Where next', 'Why book here', 'Experiences'] },
  { hash: '#/search', label: 'search', expect: ['Filters', 'Every stay on Wayfarer', 'on the map', 'Hide map', 'Price per night'] },
  { hash: '#/experiences', label: 'experiences', expect: ['Experiences', 'How an experience works', 'Add to trip'] },
  { hash: '#/stay/alfama-terrace-loft', label: 'stay detail', expect: ['Alfama Terrace Loft', 'What this place offers', 'Where you will be', 'Nightly rate', 'Check availability'] },
  { hash: '#/checkout', label: 'checkout (empty)', expect: ['Nothing on the checkout yet'] },
  { hash: '#/trips', label: 'my trips (empty)', expect: ['No upcoming trips', 'Saved', 'History'] },
  { hash: '#/nope', label: '404', expect: ['This page went travelling'] },
]

const EVERY_ROUTE = ['Niroj Prashath', 'Wayfarer']

let failures = 0

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const appModule = await server.ssrLoadModule('/src/App.tsx')
const App = appModule.default ?? appModule.App

globalThis.window = {
  location: { hash: '#/', href: 'http://localhost:5178/' },
  addEventListener() {}, removeEventListener() {}, scrollTo() {}, print() {}, setTimeout, clearTimeout,
  matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
}

function check(label, ok, detail = '') {
  if (!ok) failures++
  console.log(`${ok ? '✓' : '✗'} ${label}${detail ? ` — ${detail}` : ''}`)
}

try {
  for (const route of ROUTES) {
    window.location.hash = route.hash
    const html = renderToString(React.createElement(App))

    const missing = route.expect.filter((n) => !html.includes(n))
    const missingGlobal = EVERY_ROUTE.filter((n) => !html.includes(n))
    const emptyImages = (html.match(/src=""/g) ?? []).length
    const nan = html.includes('NaN')
    const undefinedText = html.includes('undefined')

    console.log(`\n${route.hash} (${(html.length / 1024).toFixed(1)} kb)`)
    check(`  ${route.label}: content present`, missing.length === 0, missing.join(', '))
    check('  credit + wordmark on page', missingGlobal.length === 0, missingGlobal.join(', '))
    check('  every photograph resolved', emptyImages === 0, `${emptyImages} empty src`)
    check('  no NaN rendered', !nan)
    check('  no stray "undefined"', !undefinedText)
  }

  /* ---- the money: every currency formats, none of them lose precision ---- */
  const { CURRENCIES, formatMoney, convert, nightsBetween } = await server.ssrLoadModule('/src/lib/format.ts')
  console.log('\ncurrency formatting:')
  for (const c of CURRENCIES) {
    const out = formatMoney(128, c.code)
    const ok = out.length > 1 && !out.includes('NaN') && !out.includes('undefined')
    if (!ok) failures++
    console.log(`  ${ok ? '✓' : '✗'} ${c.code.padEnd(4)} 128 USD → ${out}`)
  }

  /* ---- the pricing model: subtotal + cleaning + 12% service ---- */
  const { breakdownFor } = await server.ssrLoadModule('/src/lib/store.tsx')
  const from = new Date(2026, 2, 12)
  const to = new Date(2026, 2, 17)
  const nights = nightsBetween(from, to)
  const b = breakdownFor('alfama-terrace-loft', from, to, ['tile-painting-workshop'])
  const expectedService = Math.round(128 * nights * 0.12)
  const expectedTotal = 128 * nights + 46 + expectedService + 44

  console.log(`\npricing model (${nights} nights, 1 experience):`)
  check(`  nights correct`, nights === 5, String(nights))
  check('  service fee is 12% of the stay', b.service === expectedService, `${b.service} vs ${expectedService}`)
  check('  total adds up', b.total === expectedTotal, `${b.total} vs ${expectedTotal}`)
  check('  breakdown has a line per charge', b.lines.length === 4, `${b.lines.length} lines`)

  /* ---- no data references a photograph that does not exist ---- */
  const data = await server.ssrLoadModule('/src/lib/data.ts')
  const photos = new Set()
  for (const s of data.STAYS) s.photos.forEach((p) => photos.add(p))
  for (const e of data.EXPERIENCES) photos.add(e.photo)
  data.CITIES.forEach((c) => photos.add(c.photo))
  photos.add('hero-world')

  const { readdirSync } = await import('node:fs')
  const onDisk = new Set(
    readdirSync(new URL('../src/assets/', import.meta.url)).map((f) => f.replace(/\.jpg$/, '')),
  )
  const missingPhotos = [...photos].filter((p) => !onDisk.has(p))
  console.log('\nphotography:')
  check('  every referenced photograph exists on disk', missingPhotos.length === 0, missingPhotos.join(', '))
  console.log(`  ${photos.size} references across ${onDisk.size} files (reused across listings by design)`)
} catch (err) {
  failures++
  console.log('\n✗ render failed:', err.message.split('\n')[0])
  if (process.env.VERBOSE) console.log(err.stack)
}

await server.close()
console.log(failures === 0 ? '\nall routes render · priced · credited' : `\n${failures} check(s) failed`)
process.exit(failures === 0 ? 0 : 1)
