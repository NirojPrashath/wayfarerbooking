# Wayfarer — travel booking app design

A complete booking flow for stays and experiences, **anywhere in the world**: search → results with
filters → listing → checkout → confirmation → My Trips, plus saved stays and a cancellation path.

**Designed by Niroj Prashath.**

```bash
npm install
npm run dev              # http://localhost:5178
npm run build
node scripts/smoke.mjs   # every route, plus the pricing model and the currency maths
```

---

## What it is

**Universal by design.** No country is the default, no currency is the default assumption, and no copy
assumes where the reader lives. Eight destinations across five continents, six currencies, and support
"in 12 languages" — the product is the same whether you are booking from Lagos, Lisbon or Lima.

Decisions taken (the brief left them open, so they are stated rather than hidden):

| | |
| --- | --- |
| **Surface** | A responsive web app that becomes app-like on a phone — bottom tab bar, bottom sheets for filters and menus, sticky booking rail on desktop. |
| **Scope** | The whole funnel, end to end, plus My Trips: upcoming, saved and history, with a real cancellation path. |
| **Money** | A currency switcher — **USD, EUR, GBP, AUD, JPY, INR** — with every price in the app flowing through one function. Payment is modelled generically and clearly labelled a demo. |
| **Brand** | Plum and sunflower on a warm sand canvas, Outfit for display, Inter for UI, JetBrains Mono for anything numeric. Photography does the colour work. |

## The flow, and what is actually interactive

| Route | What works |
| --- | --- |
| `/` | Hero search, destination rail, four curated collections, promises, experiences, reviews, host section, FAQ |
| `/search` | **Working filters** (price slider, rating, eight property types, eight amenities, superhost / instant book / free cancellation), five sort orders, active-filter chips, removable one by one, a **shimmer skeleton** while "searching", an empty state that tells you which filter to drop, and a **map with price pins** that highlights the listing you hover |
| `/experiences` | Category filter, add-to-trip toggles with a running total, and a **trip-builder bar** that appears the moment anything is added |
| `/stay/:id` | **Gallery with a lightbox**, date picker **with nightly prices under every date**, guest stepper capped at what the stay sleeps, live price breakdown, amenity and review breakdowns, host card, schematic map, nearby experiences addable in place |
| `/checkout` | Stay summary, **experiences addable at checkout**, traveller details, arrival time, card fields with formatting and **full client-side validation**, currency chosen at payment time, sticky price panel, and an honest empty state if you arrive without a trip |
| `/confirmation` | Boarding-pass **ticket with perforation, notches and a stub**, a real **`.ics` calendar download** built as a data URI, copyable reference, trip breakdown including every experience |
| `/trips` | Tabs for upcoming / saved / history, a **countdown to the next trip**, a day-by-day itinerary, price paid in the booking's original currency, management actions, and a **cancel flow** that moves the booking to history |
| `/nope` | A 404 that offers six destinations and two ways back |

## The bits worth clicking

- **The price hint under every date.** The calendar shows the cheapest stay in the city for each night,
  with a weekend uplift — the thing travellers actually scan for. It is a real computation, not a mock-up.
- **The currency switcher.** Change it anywhere — the header, the mobile sheet, the footer or the payment
  step — and every price in the app re-formats: $128.00 becomes €117.76, £101.12, A$194.56, ¥19,500 (rounded
  to the nearest 100, as yen is written) or ₹10,800.
- **Add an experience from three different places** — its card, the listing page or the checkout — and the
  total updates everywhere, including the ticket.
- **The ticket.** A boarding-pass motif with punched notches, a mono reference (`WF-7K3QP9`), check-in and
  check-out set like a departure card, and the experiences listed on the same document.
- **Cancel a booking in My Trips** and watch the ticket move to history with its status intact.

## Verified

```
✓ 7 routes render, 16–51 kb each: discover, search (with filters + map), experiences,
  stay detail, empty checkout, empty trips, 404
✓ credit and wordmark on every route · 0 empty img src · no NaN · no stray "undefined"
✓ currency formatting, all six: 128 USD → $128.00 · €117.76 · £101.12 · A$194.56 · ¥19,500 · ₹10,800
✓ pricing model: 5 nights, 1 experience → subtotal 640 + cleaning 46 + service 77 + extras 44 = 807
✓ service fee is exactly 12% of the stay subtotal
✓ every photograph referenced in the data exists on disk (10 references / 10 files)
✓ tsc -b exit 0 · npm run build ✓ · dev server 200 on all routes, assets and the preview Host header
```

**Two assertion failures caught during verification, both mine rather than the app's:** Radix `Select`
renders its selected value only after hydration, so asserting on "Recommended" in SSR output can never
pass; and "Price details" is a checkout heading, not a listing one. The assertions now check what SSR
actually emits.

## Honest limits

- **No headless browser here.** The flow is asserted through SSR renders, the pricing model and the
  compiled CSS — not observed. I can tell you the numbers are right and every route renders; I cannot tell
  you the date picker feels good under a thumb without your eyes on it.
- **Ten generated photographs, reused across twelve listings.** A real catalogue has 20–40 photos per
  stay. Galleries therefore run 1–3 images, and the layout adapts to that length — but the repetition is a
  prototype limitation, not a design choice. Image generation hit its per-turn cap twice, which is why
  there are no bathroom, kitchen or terrace detail shots.
- **The map is schematic.** Abstract streets, pins positioned from data, honest about being "not to scale".
  A production build would swap in a tile layer; the pin, selection and layout components survive the swap.
- **Rates are fixed, not live.** No FX feed, no payment provider, no availability calendar, no messaging
  between guests and hosts. The reviews, hosts and listings are invented.
- **No test coverage of the client-side interactions** (keyboard navigation in the calendar, focus traps in
  sheets) — those need a browser.
- Third-party component provenance: see [NOTICE.md](NOTICE.md).
