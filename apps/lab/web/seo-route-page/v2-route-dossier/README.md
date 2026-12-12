---
version: v2-route-dossier
title: Route dossier
status: review
base: none
created: 2026-12-05
tokens: override
touches-components: [components/shared/airport-picker, features/home/flight-search-form, breadcrumbs, price-stamp, faq-list, month-strip]
ported:
---

# Route dossier

## Idea
The route page reads like a dossier. A navy block (same surface as the approved home) holds breadcrumbs, the H1, the intro and the dated "from" price beside the gold route arc; the pre-filled search card overlaps its edge. A fact bar (flight time, distance, nonstop, airlines, weekly flights) gives the answer at a glance, then a main column (airlines table, best time, FAQ) with a sticky rail of nearby routes and help. Most conventional of the two, strongest for scanning and for SEO structure.

## Key decisions
- The price is the hero's focal point and always carries its date and "n days ago"; stale or missing fares become a plain note, never a price.
- The home page's gold arc is reused, fixed on the real route, so route pages feel like the same brand.
- Airlines are a table on desktop and a two-line list on phones (same DOM); demand strip uses text + colour, never colour alone.
- Price-by-month bars sit in their own card with an "Indicative" badge and a sentence on how they were derived.
- Sections without data (airlines, months) are removed; the page keeps intro, form, FAQ and related routes.

## Verification
Lab frame `#/seo-route-page/v2-route-dossier`, 390 / 768 / 1440 px, AR-RTL and EN-LTR, light and dark: 12 full-page screenshots in `shots/`, plus
`scenario-nodata-*` and `scenario-stale-*` (empty states). Horizontal overflow measured 0 in all 12 modes. Lab typecheck passes
(`tsc -p tsconfig.core.json` and this version's `tsconfig.check.json`). Interactions tested with Playwright.

## Open questions
- Which wording for the fare note ("lowest fare found in a recent search") satisfies legal/marketing?
- Should the rail's help box show the real support phone as on the home page?
