---
version: v3-date-first
title: Date first
status: review
base: none (no baseline: the site has no flight-number page yet)
created: 2026-12-05
tokens: override
touches-components: []
ported:
---

# Date first

## Idea
Same facts, different centre of gravity: the one input that changes the price is the **date**, so the page is built
around it. A short navy block, then a **ticket card** over its edge: the flight on the left (times, codes, duration, terminals), and on
the right a **stub** split by a dashed hairline with the chosen date, its fare with the date it was seen, and the pre-filled "Search this
flight" CTA. Sticky **section chips** (Dates, Schedule, Details, Similar, FAQ) follow the reader; the first section is the 14-day **date
strip** (a 7-column grid on desktop, a snap scroller on phones). Picking a date rewrites the stub (price cross-fades, 180 ms).
Days with no flight stay in the strip, greyed and disabled, so the week keeps its shape and "why can't I pick Tuesday" is answered visually.

## Key decisions
- The CTA and price always describe the selected date; with no fare for that date the stub says "No fare yet" and keeps the CTA.
- Schedule is a short vertical timeline (leave, in the air, arrive) next to the operating-days strip: a different reading from v2's board.
- On-time becomes a large percentage with basis and caveat, shown beside aircraft/baggage only when data exists; otherwise that row is a single column.
- Similar flights are compact pills (number, departure, from-price with seen date) in a scroller, lighter than v2's cards.
- Section chips mark the current section by scroll position (`aria-current="location"`), jump with smooth scroll unless reduced motion.
- Radio semantics on the date strip (`role=radio`, disabled days), 44px+ targets, visible focus ring.

## Key limits
- Interaction needs JS for the stub swap (the page itself and all facts are in the HTML; the first date is the default).
- Ticket is wider (80rem) than the content column (56rem); intentional on desktop, invisible on phones.

## Open questions
- Should the selected date live in the URL (`?date=`) so the shared link keeps it? Probably yes for the port.
- Is a 14-day window right, or should the strip load further weeks?
- Same data questions as v2 (schedule/aircraft/on-time source, per-date seen date).
