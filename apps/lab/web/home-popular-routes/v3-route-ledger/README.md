---
version: v3-route-ledger
title: Route ledger
status: rejected
base: none
created: 2026-12-05
tokens: override
touches-components: [features/home (new popular-routes section)]
ported:
---

# Route ledger

No baseline exists for this section (it is new).

## Idea
The price variant. On desktop the departure countries are a vertical list beside a two-column ledger; each row is one big link with the city pair, airport codes, and 'from price / seen date' at the end. On phones the countries become a scrolling tab strip over one column. Scannable like a timetable, and a price never appears without its date.

## Key decisions
- Prices always on in this version; it is the way to judge the price variant.
- Rows separated by hairlines only; selection is a soft navy fill, no stripe.
- Airport codes in a mono line under the names add real, honest text that supports search.
- Vertical tab list on desktop (up/down plus left/right accepted).

## Verified
390 / 768 / 1440 px x AR-RTL / EN-LTR x light / dark (36 screenshots across the three versions, in `shots/`; the
price switch is on in the shots). No overflow, no shadows, no console errors, all interactive targets >= 44 px.
Tabs: proper roles, roving tabindex, arrow keys follow visual direction (RTL swapped), Home / End; panel is labelled
by the tab.

## Open questions
- Rows are longer than chips; with only 3 or 4 routes in a tab the panel looks sparse.
