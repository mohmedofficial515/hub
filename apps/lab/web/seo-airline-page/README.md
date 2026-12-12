---
app: web
page: seo-airline-page
route: /[locale]/flights/{airline-slug}   # e.g. /ar/flights/الخطوط-السعودية, /en/flights/saudia-flights
live-url:
sources: []   # new page, no source yet
status: designing
---

# SEO airline landing page (GTV-589, plan GTV-579)

## Purpose
A traveller (or Google) lands on "Saudia flights" and must see, without scrolling far: what the airline is, a search form
already set to a likely route, honest "from" prices per route, and the practical facts (baggage, check-in).

## Baseline
None: this is a new page, so `v1-baseline/` holds only a note. Nothing existing is being replaced.

## Content the page must hold
H1 + intro, facts panel (IATA code, hub airports, alliance, fleet, baggage), pre-filled search form limited to the airline,
popular routes with a "from" price that always carries the date it was seen, baggage and check-in notes, collapsible FAQ,
other airlines on the same routes as link chips, breadcrumbs. Every section except the header, the form and the routes
must be able to disappear when the airline has no data (`?scenario=sparse` shows this).

## Scenarios
`?scenario=sparse` (new airline: no routes, baggage, fleet, FAQ), `loading` (prices skeleton), `error` (prices failed, routes still link to search).

## Versions
| Version | Idea | Status |
|---|---|---|
| v2-fact-sheet | reference sheet: sticky rail with search + facts, long page beside it | review |
| v3-route-board | search first, facts ledger, sticky section bar, filterable/sortable route board | review |

Mock data: `shared/mocks/seo.ts` (all figures are invented for layout work). `verify-matrix.js` reruns the 12-mode check.
