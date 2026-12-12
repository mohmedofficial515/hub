---
version: v3-origin-switcher
title: Origin switcher
status: review
base: none
created: 2026-12-05
tokens: override
touches-components: [features/home/flight-search-form, origin-panel, comparison-table, month-strip, faq-list]
ported:
---

# Origin switcher

## Idea
The destination page led by one question, where are you flying from? A navy panel lists the departure cities; choosing one redraws the gold arc, shows that route's dated fare, usual flight time and airlines, and fills the From field of the search card right under it (typing a city in the card moves the panel too). Below it an airport comparison table, airlines as links, demand strip, tips and FAQ side by side. Boldest idea: turns a generic page into a personal one without leaving it.

## Key decisions
- The panel is a native radio group, so keyboard, screen reader and no-JS semantics come for free; the live region announces the new route.
- Prices appear only in the panel, with their date; the list itself shows only time, so no price is ever undated.
- Search card and panel stay in sync both ways; stale or missing fare shows the same fallback as the other pages.
- Airports as a comparison table (IST vs SAW) because the decision is a comparison.

## Verification
Lab frame `#/seo-city-page/v3-origin-switcher`, 390 / 768 / 1440 px, AR-RTL and EN-LTR, light and dark: 12 full-page screenshots in `shots/`, plus
`scenario-nodata-*` and `scenario-stale-*` (empty states). Horizontal overflow measured 0 in all 12 modes. Lab typecheck passes
(`tsc -p tsconfig.core.json` and this version's `tsconfig.check.json`). Interactions tested with Playwright.

## Open questions
- Should the first origin be chosen from the visitor's country/IP, or always the market's top route?
- On phones the origin list is 2 columns of 6; for 10+ origins it needs a scroll or a picker.
