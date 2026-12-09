# Wayfarer — credits and licence

**Design, artwork, copy and build: Niroj Prashath.** The information architecture, every screen design,
the compass-needle mark, the plum-and-sunflower palette, the ticket motif, the date-range calendar with
price hints, the schematic map and all written copy in this project are original work.

**Fiction notice:** Wayfarer is a design prototype of a fictional travel company. The destinations are
real, but every listing, host, review, price, availability and booking in this project is invented.
No payment is taken anywhere and no personal data is transmitted — the card step validates in the browser
and stops there.

## Third-party components

`src/components/ui/` is vendored source rather than hand-written. It is derived from the **better-design**
component registry (MIT), Copyright (c) 2026 Marvin Kaunda —
<https://github.com/marvkr/better-design> — specifically the `airbnb` system, which supplies the
marketplace structure and component behaviour. Those files retain the upstream MIT permission notice; keep
it intact if you redistribute this project, or replace the directory with your own primitives.

The generated token layer (`src/tokens.css`, `src/themes.css`, `src/theme-map.css`) is produced by
`npm run gen:theme` from the same corpus. Those files are scaffolding: `src/brand/tokens.css` is
Wayfarer's own token file and is what governs the design.

No vendored file was modified for this project.

## Elsewhere

- Typefaces are self-hosted via Fontsource: **Outfit** (display), **Inter** (interface and body) and
  **JetBrains Mono** (prices, references, dates), each under the SIL Open Font Licence.
- Icons are [Lucide](https://lucide.dev) (ISC licence), imported as a component library — no icon fonts
  and no external requests at runtime.
- Photography: ten images **generated for this project**. They depict generic destinations and interiors;
  no photograph was taken from any booking site or third party, and no person is identifiable in any image.
