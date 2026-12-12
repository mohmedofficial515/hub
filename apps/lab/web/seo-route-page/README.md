---
app: web
page: seo-route-page
route: /[locale]/flights/{riyadh-to-cairo-flights | طيران-من-الرياض-إلى-القاهرة | riyad-kahire-ucak-bileti}
live-url:
sources: []
status: designing
---

# SEO route landing page (GTV-589, plan GTV-579)

New page: **there is no baseline** (`v1-baseline` does not exist). Example drawn: Riyadh to Cairo (keywords file
`F:/Goteav/research/seo-2026-11/01-keywords.md`, route #1; slug rules in its table).

## Purpose
A traveller (or a search engine) lands on a route page from a query such as "flights from Riyadh to Cairo" and must be
able to start a search for that route at once, trust what they read, and find related routes.

## Binding content (approved plan)
H1 + original intro paragraph (visible, not stuffed) · pre-filled search form (the home page's card) · "from" price
with the date it was seen (never without the date, never older than 30 days; fallback otherwise) · airlines with typical
duration and frequency · best time to travel (month strip) · indicative price-by-month bars (labelled indicative) ·
collapsible FAQ (6 real questions) · related-route chips · breadcrumbs · structure that maps to JSON-LD
(BreadcrumbList, FAQPage, Offer with a date) with no code for it. Every data section can be hidden when its data is missing.

## Data the page needs (to be exposed by the API at port time)
Route catalogue (origin, destination, airlines with duration/frequency, distance), lowest recent fare per route
(`amount, currency, seenAt` from search stats, e.g. FlightDailyStat), per-month demand/fare index, editorial copy per
locale (dashboard-managed, see GTV-579).

## Shared files (both versions)
`common/route.ts` (fixtures + all copy), `common/data.ts` (freshness rule, scenario switch), `common/ui.tsx`
(breadcrumbs, price stamp, FAQ, month strip, price bars, chips), `common/i18n.ts`. The search card, header and arc are
reused from the approved `web/home/v3-departure-line` (imported, not copied).

## Scenarios (hash query)
`?scenario=stale` (fare older than 30 days: fallback card) and `?scenario=nodata` (no fare, airlines or months: those sections disappear).

## Versions
| Version | Idea | Status |
|---|---|---|
| v2-route-dossier | navy hero with dated price and gold arc, fact bar, main column + sticky rail | review |
| v3-fare-board | flat editorial page, fare card first, departure-board airlines, month picker tabs | review |
