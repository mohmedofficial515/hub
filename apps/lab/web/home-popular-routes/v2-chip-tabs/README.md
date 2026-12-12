---
version: v2-chip-tabs
title: Chip tabs
status: rejected
base: none
created: 2026-12-05
tokens: override
touches-components: [features/home (new popular-routes section)]
ported:
---

# Chip tabs

No baseline exists for this section (it is new).

## Idea
Four pill tabs for the origin country, and under them the routes as plain link chips that wrap. The most direct reading of the brief: you see all routes of a country at once, every chip is visible text and a real link. An optional switch adds the lowest fare seen with its date inside each chip.

## Key decisions
- Chip = rounded rectangle, hairline border, neutral surface; the only colour is the teal-700 arrow.
- Selected tab is the navy brand pill; the tab shows its route count.
- Prices are OFF by default, behind a role=switch; a note under the chips says the fare is the lowest seen on the date shown.
- Chips stagger in on tab change; reduced motion shows them at once.
- In the lab the links do not navigate (preventDefault); the real hrefs are `/{locale}/flights/<slug>`.

## Verified
390 / 768 / 1440 px x AR-RTL / EN-LTR x light / dark (36 screenshots across the three versions, in `shots/`; the
price switch is on in the shots). No overflow, no shadows, no console errors, all interactive targets >= 44 px.
Tabs: proper roles, roving tabindex, arrow keys follow visual direction (RTL swapped), Home / End; panel is labelled
by the tab.

## Open questions
- Should the price switch exist on the real page, or ship prices only when data is fresh?
