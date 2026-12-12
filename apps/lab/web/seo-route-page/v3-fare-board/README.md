---
version: v3-fare-board
title: Fare board
status: review
base: none
created: 2026-12-05
tokens: override
touches-components: [components/shared/airport-picker, features/home/flight-search-form, breadcrumbs, price-stamp, faq-list, month-picker, departure-board]
ported:
---

# Fare board

## Idea
A flat editorial page that answers the traveller's questions in the order they ask them: how much (dated fare card beside the H1), then the search card straight under it (no overlap), who flies (a navy departure board with weekly operating-day dots), when to go (a month picker: choose a month to read its note and how it compares with the yearly average), the FAQ with a sticky title, and a related-routes band. More interactive and more distinctive; less hero impact than v2.

## Key decisions
- No large hero: the price and the form are above the fold on 1440 and on a phone the form follows the fare card immediately.
- The departure board (navy, gold airline code) is the memorable element and doubles as the airlines table; dots show how many days a week a carrier operates.
- Month picker is a real tablist (arrow keys, Home/End, RTL-aware); every month shows demand label + indicative comparison, flagged Indicative.
- FAQ title is sticky next to the accordion on desktop so long answers keep their context.

## Verification
Lab frame `#/seo-route-page/v3-fare-board`, 390 / 768 / 1440 px, AR-RTL and EN-LTR, light and dark: 12 full-page screenshots in `shots/`, plus
`scenario-nodata-*` and `scenario-stale-*` (empty states). Horizontal overflow measured 0 in all 12 modes. Lab typecheck passes
(`tsc -p tsconfig.core.json` and this version's `tsconfig.check.json`). Interactions tested with Playwright.

## Open questions
- Operating-day dots are derived from flights per week (fixture); real data would need the schedule feed.
- Is the month picker worth the extra JS for a page whose main job is SEO? A static strip is in v2.
