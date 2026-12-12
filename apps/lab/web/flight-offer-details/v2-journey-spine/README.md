---
version: v2-journey-spine
title: Journey spine
status: review
base: v1-baseline
created: 2026-12-05
tokens: override # tokens.css: develop's semantic roles (same as flights-results v3) + the owner's dark surfaces
touches-components: [features/flights/card/details-panel.tsx, features/flights/card/book-panel.tsx, features/flights/fare/facts.ts, features/flights/fare/details.tsx, new app/[locale]/flights/offer/[offerId]/page.tsx, new features/flights/offer-details/*]
ported:
---

# Journey spine

## Idea
The page reads top to bottom like the trip itself. **Flights** are drawn as a vertical spine per direction: time at the
reading start, a rail with a dot at every take-off and landing, the airline / flight number / aircraft / cabin on the
other side. Between two flights the rail turns dashed and carries the wait with its warnings in words (airport change
with the two codes, overnight, short connection). Then **fares side by side** as one aligned table (one native radio per
fare column, same six questions per row), **baggage per flight and the change / refund rules in sentences**, and the
**price ledger** per traveller type. The **booking panel** is sticky beside it (total, base / taxes / Goteav fee, price
hold with its end time, the one teal button, price alert, trust facts); on phones it becomes a bottom bar whose "Price
details" opens a sheet. Best for the traveller who wants to verify before paying and reads in order.

## Key decisions
- Detail comes before choice: the traveller sees the exact itinerary (with the warnings) before comparing fares.
- Warnings use a soft neutral-warm surface plus an icon and a sentence; never colour alone, never a stripe.
- Fare comparison is a real grid (subgrid) on md+, stacked radio cards on phones where only the chosen fare lists all
  six rows. Unknown rules show "Airline did not say" in neutral, never as "no" (L-13).
- Goteav's own fee is a visible line in the panel and in the ledger (L-38). Total always says "all taxes and fees
  included" and what currency it is charged in.
- Price hold shows an end clock time and a live countdown; amber below 2 minutes; at 0 the page becomes "expired".
- Share / Save in the header, Price alert next to the price (it is about price). Share opens a dialog with the real
  URL, copy, and the system share sheet when available.
- States: price changed (banner with old, new and the increase; the button waits until accepted; old total struck
  through in the panel), expired (page replaced by a notice + search again with the same trip; flights stay out), sold
  out (notice + two similar offers). Loading keeps the final frame; error says nothing was booked or charged.
- Motion: the selection outline slides between fares (framer layoutId), totals slide in on change; all of it off with
  reduced motion. No gradients, no shadows at rest.
- Lab-only: the dashed "Page state" bar (`&state=changed|expired|soldout|loading|error` in the hash) is not part of the design.

## Open questions
- Is the panel's price alert enough, or should alert also be offered from the results card?
- Mixed carriers on one offer (TK + PC here) need a sentence about separate baggage rules per airline; is that wording
  for the support team to approve?
- Should "Continue to booking" keep the fare in the URL (`?fare=`) so a shared link opens on the same fare? (assumed yes)
- NEEDS BACKEND: aircraft, sibling fare families, `heldUntil`, `serviceFee`, similar offers (see `../_shared/mock.ts`).

## Verification (2026-12-05)
- Lab frame, Playwright (own Chromium): 390 / 768 / 1440 x RTL / LTR x light / dark = 12 full-page shots in `shots/`
  (`<width>-<rtl|ltr>-<light|dark>.png`); states `changed`, `expired`, `soldout`, `loading`, `error` in 4 modes each
  (`state-*.png`). Fixed bar/dock appears mid-page in full-page shots (screenshot artefact).
- Automated checks per shot: no horizontal overflow, no tap target under 44px (lab state bar excluded), no text under
  12px, no console errors. Lab typecheck + this version's `tsconfig.check.json` clean.
- Tab/focus: native radios and buttons, visible focus rings, dialogs trap focus and return it.
- Known: Turkish strings not yet written (labels kept short); copy-to-clipboard may be blocked inside the lab iframe.
