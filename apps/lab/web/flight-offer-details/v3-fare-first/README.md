---
version: v3-fare-first
title: Fare first
status: review
base: v1-baseline
created: 2026-12-05
tokens: override
touches-components: [features/flights/card/details-panel.tsx, features/flights/card/book-panel.tsx, features/flights/fare/facts.ts, features/flights/fare/details.tsx, new app/[locale]/flights/offer/[offerId]/page.tsx, new features/flights/offer-details/*]
ported:
---

# Fare first

## Idea
The decision is the page. At the top the whole trip is drawn **to scale**: both directions as a bar where each flight is
a block as wide as its duration and the waits are the dashed gaps, with the warnings (airport change, overnight, short
connection) as chips under the bar, so the shape of the trip is seen in two seconds. Right under it the **three fares
as radio cards** (price, difference to the cheapest, checked bag, changes, refund). Below, one **tab area** (Flights,
Bags and rules, Price) that always describes the selected fare, so the page stays short on phones. There is **no side
rail**: a **booking dock** fixed to the bottom at every width holds the selected fare, total, price-hold time, "Price
details" (opens the Price tab) and the one teal button. Share, Save and Price alert sit together in the header.
Best for the traveller who already knows the flight and is choosing a fare.

## Key decisions
- Order is trip shape → fare → details; the details are one tap away instead of a long scroll.
- Same data, same warnings and same three states as v2 so the two can be compared fairly; wording shared in
  `../_shared/copy.ts`, version headings in `i18n.ts`.
- One dock instead of a rail: price and the primary button never leave the screen, including 768 where a rail does not fit.
- Tabs follow the WAI-ARIA pattern (roving tabindex, arrow keys, direction-aware in RTL).
- Selected fare outline slides between cards (reduced motion: no movement). The Price tab is a receipt, not a table.
- Expired / sold out / price changed / loading / error identical in behaviour to v2; the dock is removed while a notice owns the screen.

## Open questions
- To-scale bars make a short flight narrow (110 min of 740); acceptable because the details tab carries the text. Keep?
- Dock height on phones (hold line on its own row) is about 130px; is that too much screen for the dock?
- Tabs hide rules behind a tap; should refund / change facts stay in the fare cards only (as now) or also be pinned?
- NEEDS BACKEND: same list as v2.

## Verification (2026-12-05)
- Lab frame, Playwright (own Chromium): 390 / 768 / 1440 x RTL / LTR x light / dark = 12 full-page shots in `shots/`
  (`<width>-<rtl|ltr>-<light|dark>.png`); states `changed`, `expired`, `soldout`, `loading`, `error` in 4 modes each
  (`state-*.png`). Fixed bar/dock appears mid-page in full-page shots (screenshot artefact).
- Automated checks per shot: no horizontal overflow, no tap target under 44px (lab state bar excluded), no text under
  12px, no console errors. Lab typecheck + this version's `tsconfig.check.json` clean.
- Tab/focus: native radios and buttons, visible focus rings, dialogs trap focus and return it.
- Known: Turkish strings not yet written (labels kept short); copy-to-clipboard may be blocked inside the lab iframe.
