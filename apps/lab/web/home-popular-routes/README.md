---
app: web
page: home-popular-routes
route: /[locale] (home page, new "Popular flights" section)
live-url:
sources:
  - none yet (new section; routes and prices come from dashboard-managed SEO content, plan GTV-579)
status: designing
baseline: v1-baseline (added with v5)
---

# Home page: "Popular flights" section

Hub task GTV-588, SEO plan GTV-579. A new section for the public home page that links to the route content pages
(`/{locale}/flights/<slug>`, slug in the page language, see `F:/Goteav/research/seo-2026-11/01-keywords.md`).

**No baseline exists:** the section is new, so there is no `v1-baseline/`. Versions start at v2. Look and tokens follow
the approved `../home/v3-departure-line`.

## Owner decisions (binding)
- Tabs by origin country: Saudi Arabia, UAE and Gulf, Egypt, Turkey.
- Under each tab, short VISIBLE link chips ("Riyadh -> Cairo"); every chip links to a full content page.
- No hidden text, no keyword stuffing.
- A "from" price may show only as an optional variant and only with the date it was seen ("from 1,240 SAR, seen 3 Dec").
- Current site look: teal CTA with white text, no decorative gradient, no coloured side or top stripes on cards.

## Versions
| Version | Idea | Prices | Status |
|---|---|---|---|
| v2-chip-tabs | pill tabs over a wrap of route chips | optional switch, off | review |
| v3-route-ledger | country list beside a two-column ledger of rows | always shown, with date | review |
| v4-from-here | navy band, big origin headline with a route arc, routes grouped by destination country | optional switch, off | rejected |
| v5-destination-routes | the home Destinations band rebuilt: origin tabs over the photo band, route photo cards, chips | per card, with date, absent when no fresh fare | review |

## Shared files
`routes-data.tsx` holds the MOCK routes (20, from keyword batch priority A and B), bilingual city names, the price
text helper, the tab keyboard hook and the price switch. `verify-matrix.js` is the Playwright matrix run.
Prices and dates are invented fixtures; production must read the stored lowest fare and its seen date per route.

## Open questions for the owner
- Gulf tab mixes origins (Dubai, Kuwait, Doha) and so mixes currencies; with prices on, is that acceptable?
- Egypt (4) and Turkey (3) have few routes in the first keyword batch; add more routes or accept short tabs?
- Prices: ship without them first (v2/v4 default) or include them (v3)?
