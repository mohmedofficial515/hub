---
version: v3-route-board
title: Route board
status: review
base: none (new page, no baseline)
created: 2026-12-05
tokens: override
touches-components: [features/airlines/airline-page.tsx (new), features/airlines/facts-ledger.tsx (new), features/airlines/route-board.tsx (new), features/airlines/section-bar.tsx (new), components/shared/faq-list.tsx (new), components/shared/breadcrumbs.tsx, components/shared/search-form (bar variant)]
ported:
---

# Route board

## Idea
Search first, like the home page. The navy block holds the H1 and intro and one wide search card overlaps its lower edge. Directly
under the card the airline's facts sit as a one-line ledger of cells. A sticky section bar (with scroll-spy) lets the visitor jump
to Routes, Baggage, FAQ and Other airlines. Routes are a departures board: a full-width ruled table with filter chips by origin
airport and a Cheapest / Shortest sort. Baggage and check-in sit side by side; the FAQ is a two-column block; other airlines are grouped per route.

## Key decisions
- The board is the page's centre: a visitor who knows the airline but not the route can filter by origin and sort, with no page change.
- Same price rules as v2: a date next to every price, stale fares flagged. On phones each row becomes price + route, then duration, then a full-width Search button.
- The facts ledger closes up when a fact is missing (grid flows by column on desktop, last odd cell spans two columns on phones).
- The section bar only renders when there are at least two sections.
- Other airlines are listed per route (not one pooled list) so the chips answer "who else flies this?".
- Motion: rows fade in with a short stagger and re-layout when filtered; everything honours prefers-reduced-motion.
- Same token and no-shadow, no-stripe rules as v2.

## Verification
Same as v2: 24 modes in `shots/`, scenario shots, measured overflow / targets / contrast / shadows / console.

## Open questions
- Is a filterable board worth the extra code on a page whose main job is SEO landing? v2 is simpler to port.
- Should "Search" on a row prefill the top form (current idea) or go straight to results?
- Sort and filter are client-side only; the route list is small. Does the real API return all routes at once?

