---
version: v2-departure-board
title: Departure board
status: review
base: none (no baseline: the site has no flight-number page yet)
created: 2026-12-05
tokens: override
touches-components: []
ported:
---

# Departure board

## Idea
The page reads like a reference page, the way travellers know it from flight-status sites, in Goteav's current look.
A flat navy block carries the breadcrumbs, the H1 ("Saudia SV 301: Riyadh to Cairo") and a **departure-board row**: big local
departure and arrival times, IATA codes, city, airport and terminal, joined by one gold hairline that draws once (700 ms,
skipped under reduced motion). Under it the facts follow in reading order (details, operating days, upcoming dates,
baggage, on-time, similar flights, FAQ) and **one sticky booking card** sits beside them on desktop; on phones the same card
comes right under the hero, so price and CTA are never below the fold of the facts.

## Key decisions
- One focal point per zone: the board (what and when) and the card (what it costs and how to book). Nothing else is loud.
- Price = "From" + amount + "Seen 4 Dec 2026" + "indicative, per adult, one way". With no fare the card says so and the CTA still works.
- Upcoming dates list **only days the flight operates**, each row with its indicative fare (or "No fare yet") and its own
  pre-filled search link. Fares carry the seen date in the section note.
- The operating-days strip (Mon to Sun) states "operates / no flight" in text for screen readers, not only by fill.
- On-time is its own block labelled "Optional", with the basis (90 days, 38 flights) and a caveat; it is not drawn when there is no data.
- Missing facts read "Not published yet" (terminal, aircraft, distance); baggage section disappears when unknown, FAQ falls back to a generic answer.
- FAQ is native `<details>`: answers are in the HTML, no JS needed (good for indexing).
- Airline mark is a neutral monogram box, never a logo.

## Key limits
- Reads as a long single column; the date list is the densest part and can feel like a table on a phone.
- Scheduled-times-only: no live status (it is an SEO schedule page, not a tracker).

## Open questions
- Where do operating days, aircraft and on-time come from (supplier schedule feed or our own FlightDailyStat)? Block set depends on it.
- Fare per date: do we have a seen-date per date, or one seen-date for the strip? The mock uses one.
- Slug shape (`/flights/saudia/sv-301` vs route-first) and whether the empty state returns 404 or noindex.
- Currency: mock shows SAR; real page should follow the market/currency of the visitor.
