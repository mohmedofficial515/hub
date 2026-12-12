---
version: v2-fact-sheet
title: Fact sheet
status: review
base: none (new page, no baseline)
created: 2026-12-05
tokens: override
touches-components: [features/airlines/airline-page.tsx (new), features/airlines/facts-panel.tsx (new), features/airlines/route-list.tsx (new), components/shared/faq-list.tsx (new), components/shared/breadcrumbs.tsx, components/shared/search-form (compact variant)]
ported:
---

# Fact sheet

## Idea
An airline page laid out like a reference sheet. The navy block carries the monogram, H1, intro and the update date. Under it
a sticky rail (at the inline end on desktop, first on phones) holds the pre-filled search form and the facts panel, so the two
things a visitor needs are always on screen while the long page (routes, baggage, FAQ, other airlines) scrolls beside them.
Routes are a ruled list, not cards: route, duration and stops on one side, "From" price with the date it was seen on the other.

## Key decisions
- A price never appears without its date. Fares seen 5 or more days ago say "Seen N days ago, may have changed" in the warning ink.
- The facts panel is a definition list. A fact with no data (alliance, fleet) drops its row; it never shows "N/A".
- The airline logo is a neutral monogram box with the IATA code. No real logos.
- Sections hide when empty: no baggage data hides the baggage section, no FAQ hides the FAQ, no routes shows one dashed empty state with a search button.
- Prices have loading (skeleton), error (inline alert, routes still link to search) and ready states.
- Colours as fixed by the owner (navy block, teal CTA with white text, gold only for the active-nav underline). No gradient, no shadow, no stripes on cards.
- Native `<details>` FAQ and native selects/dates in the form: keyboard and screen readers work, 44 px targets everywhere.
- Strings are short (Turkish headroom): longest labels are two words.

## Verification
24 modes (390 / 768 / 1440 x RTL / LTR x light / dark) screenshots in `shots/`; scenario shots (`sparse`, `loading`, `error`) at 390 LTR and 1440 RTL.
Measured per mode: no horizontal overflow or clipped element, no interactive element under 44 px, no text under AA contrast except white on teal (owner-accepted 2.57:1), no box-shadow, no console errors.

## Open questions
- Should the search form really be limited to the airline (chip shows it), or only prefer it?
- Is "seen N days ago" at 5 days the right threshold for a price to stop looking current?
- Logo: neutral monogram until a licence for airline logos exists. Owner decision.
- Schema.org markup (BreadcrumbList, FAQPage) is not part of the design; the porter adds it.

