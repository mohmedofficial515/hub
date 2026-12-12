---
version: v2-city-guide
title: City guide
status: review
base: none
created: 2026-12-05
tokens: override
touches-components: [features/home/flight-search-form, route-card, airport-card, tips-list, month-strip, faq-list]
ported:
---

# City guide

## Idea
The destination page as a guide, in reading order: a navy hero with the H1, intro and a four-fact card (airports, time zone, currency, language), the pre-filled search card (To = Istanbul), popular routes into the city as link cards with dated fares, the two airports, airlines, a demand strip, five numbered tips, FAQ and other destinations. Most content-rich and the safest for SEO; the traveller scans rather than steers.

## Key decisions
- Each route card shows city, code, usual time and a dated fare; a fare older than 30 days becomes "Search to see current fares" (the Dammam card in the default fixture shows this state on purpose).
- Airports get one card each, written so the choice is about the trip to town, not the fare.
- Tips are numbered and two-column on desktop; no icons, no coloured card edges.
- Hideable: routes, airlines and the month strip vanish when empty.

## Verification
Lab frame `#/seo-city-page/v2-city-guide`, 390 / 768 / 1440 px, AR-RTL and EN-LTR, light and dark: 12 full-page screenshots in `shots/`, plus
`scenario-nodata-*` and `scenario-stale-*` (empty states). Horizontal overflow measured 0 in all 12 modes. Lab typecheck passes
(`tsc -p tsconfig.core.json` and this version's `tsconfig.check.json`). Interactions tested with Playwright.

## Open questions
- Which cities get the same template (Dubai, Cairo, Jeddah...) and who writes their airport/tips copy?
- Tips must be reviewed by a person before shipping (they are editorial claims).
