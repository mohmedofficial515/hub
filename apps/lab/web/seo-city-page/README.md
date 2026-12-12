---
app: web
page: seo-city-page
route: /[locale]/flights/{flights-to-istanbul | طيران-إلى-إسطنبول | istanbul-ucak-bileti}
live-url:
sources: []
status: designing
---

# SEO destination (city) landing page (GTV-589, plan GTV-579)

New page: **there is no baseline**. Example drawn: Flights to Istanbul (keywords file, cities #1). Shares its
building blocks with `web/seo-route-page` (`../seo-route-page/common/*`) and reuses the home search card, header and arc.

## Purpose
A traveller who knows where they want to go, not where from, lands here: they pick a departure city, see the usual
flight time and a dated fare, learn which airport suits them, and start a search.

## Binding content (approved plan)
H1 + original intro · pre-filled search (To = the city, From empty or chosen) · top routes into the city, each with a
dated "from" price (or "search to see fares" when older than 30 days / missing) · airlines · the city's airports ·
best time (month strip) · travel tips · collapsible FAQ (5) · other destinations as chips · breadcrumbs. Sections without
data are removed from the page.

## Data the page needs
Routes into the city with lowest recent fare (`amount, currency, seenAt`), duration and airlines; city airports and
facts (time zone, currency, language); per-month demand; editorial copy per locale.

## Scenarios (hash query)
`?scenario=stale` (every fare older than 30 days) and `?scenario=nodata` (no routes, airlines or months).

## Versions
| Version | Idea | Status |
|---|---|---|
| v2-city-guide | navy hero with city fact card, route cards, airports, airlines, tips, FAQ (guide order) | review |
| v3-origin-switcher | "where are you flying from?" panel drives arc, fare, airlines and the search card's From field | review |
