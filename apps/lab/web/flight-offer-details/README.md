---
app: web
page: flight-offer-details
route: /[locale]/flights/offer/[offerId]   # NEW page: one flight offer the traveller picked after searching
live-url:
sources:
  - src/features/flights/card/details-panel.tsx (today: the in-card "Fare details" tabs Baggage / Fare / Policy)
  - src/features/flights/card/book-panel.tsx
  - src/features/flights/fare/facts.ts, fare/details.tsx (shared with the checkout review step)
  - src/apiEndpoint/flights (useOffer, adapters)
status: designing
---

# Flight offer details (GTV-579, owner addition 2026-12-05)

## Purpose
After searching, the traveller picks one offer and wants to be sure before paying: every flight and connection,
what each fare includes, the full price and how long it is guaranteed. Today all of that lives in an expandable tab
strip inside the result card (see `v1-baseline/`): it has no URL, cannot be shared or bookmarked, and is cramped.
This is a dedicated page for ONE offer, with its own URL, opened from the card ("Details") and from a shared link.
Not indexed (`noindex`, no sitemap entry): it is a transactional page, not a landing page.

## Problems with the current fare details (baseline shots)
- No URL: cannot be shared, saved, bookmarked or reopened after the search expires.
- Itinerary shows times and a flight number only: no layover length, no airport change or overnight warning, no
  aircraft, no terminal, no operating carrier.
- Baggage is a per-segment text list with no comparison between fare families; refund and change rules sit in a third
  tab, and an unspecified rule is a red badge on the card (L-13).
- Price is a total on the card; base, taxes and Goteav's own fee are first seen at checkout (L-38); the price hold is
  invisible until the checkout timer.
- No "price changed", "offer expired" or "sold out" handling before checkout.

## Goals
- One page answers: where am I flying and how (timeline), which fare (compare), what do I pay (ledger), until when
  (hold), and what if plans change (rules).
- One primary button per screen: "Continue to booking", a real link.
- Share link, save for later and price alert are one tap away; trust facts (secure payment, e-ticket, support) are
  stated once, next to the button.
- Three failure states designed: price changed, offer expired, sold out.

## Constraints
- Current site look: teal CTA with white text, navy ink, flat surfaces with hairlines, no decorative gradients, no
  coloured side/top stripes on cards, neutral airline monograms (no logos).
- AR-RTL + EN-LTR, light + dark, 390 / 768 / 1440; 44px targets; Turkish-safe short labels.
- Data: `OfferDto` of `useOffer` (segments with carriers, flight numbers, terminals, per-passenger baggage). Missing
  today (NEEDS BACKEND): aircraft type, sibling fare families of one itinerary, `heldUntil`, Goteav `serviceFee`,
  similar offers for sold out. See `_shared/mock.ts`.

## Versions
| Version | Idea | Status |
|---|---|---|
| v1-baseline | current in-card fare details (audit shots) | reference |
| v2-journey-spine | one narrative column: flights as a spine, fares side by side, rules, ledger; sticky booking panel | review |
| v3-fare-first | fare-first workspace: fare cards on top, tabs (Flights / Bags / Rules / Price) with a to-scale route bar, one bottom booking dock | review |
