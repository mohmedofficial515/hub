---
app: web
page: seo-flight-number-page
route: /[locale]/flights/<airline>/<flight-number>   # proposed; final slugs follow research/seo-2026-11/01-keywords.md rules
live-url:
sources: []
status: designing
---

# SEO flight-number page (Hub plan GTV-579, owner addition 2026-12-05)

An indexable public page for ONE flight number, e.g. "Saudia SV 301 Riyadh to Cairo", in the spirit of FlightAware,
Flightradar24 and Google Flights flight pages, drawn in Goteav's current look.

**There is no baseline:** the site has no such page today, so there is no `v1-baseline/`. Versions start at v2 so the
numbering matches the other pages.

## Data the page needs (all optional except the first group)
- Always: flight designator (airline + number), origin and destination (IATA, city, airport), scheduled local
  departure and arrival (+ day offset), duration, stops, operating days.
- May be missing: terminals, aircraft, distance, baggage, on-time record, "from" fare (+ the date it was seen),
  fares per upcoming date, similar flights.
- Rules: a price never appears without the date it was seen and the word "indicative"; the on-time block is
  labelled optional and is not drawn when there is no data; every missing fact reads "Not published yet" instead
  of disappearing or being invented.

## Scenarios (add `?scenario=` to the lab URL)
`default` (everything), `partial` (no terminals, aircraft, distance, baggage, on-time, date fares, one similar flight),
`noprice` (no fares anywhere), `empty` (flight not found), `loading`, `error` (with retry).

## SEO notes for the port
- One `<h1>` (airline + number + route), real `<nav><ol>` breadcrumbs (add `BreadcrumbList` JSON-LD), FAQ as native
  `<details>` so the answers are in the HTML without JS (add `FAQPage` JSON-LD), all facts as text, not images.
- Suggested `<title>`: "Saudia SV 301: Riyadh to Cairo, schedule and fares | Goteav".
- `empty` should return a 404 or a noindex page in production, not a 200.
- Shared code of both versions is in `_shared/` (tokens, mock data, strings, small parts). It has no README on
  purpose so the lab does not list it as a version.

## Versions
| Version | Layout principle |
|---|---|
| `v2-departure-board` | Reference page: a departure-board row in the navy block, facts in reading order, one sticky booking card beside them. |
| `v3-date-first` | Task page: a ticket card with the price stub, the date strip as the first section, sticky section chips, timeline schedule. |
