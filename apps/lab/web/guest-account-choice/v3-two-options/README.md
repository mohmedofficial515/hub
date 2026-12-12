---
version: v3-two-options
title: Two option tiles, one button
status: ported # draft | review | approved | rejected | ported
base: v1-baseline
created: 2026-12-06
tokens: inherit # inherit | override (see tokens.css)
touches-components:
  - flights/reservation/guest-checkout.tsx (a third state after the code)
  - flights/reservation/checkout-gates.tsx GuestBanner (loyalty line) + a signed-in banner
ported: # branch / commit once ported
---

# Two option tiles, one button

## Idea
After the code, the same guest card shows two option tiles side by side (a radio group): "with my account"
(preselected, marked recommended, its gains listed inside, "no password needed") and "as a guest" (the
loyalty line inside). One primary button carries the pick and says what it will do. The two choices are
compared side by side, so the cost of the guest path is visible before pressing anything.

## Key decisions
- Same card, colours and buttons as the live page; the tiles reuse the perk tile style.
- Stacked on mobile (account first), side by side from 640 px.
- An expired or refused sign-in falls back to guest, or to the password sign-in, in the same card.

## Open questions
- Is "recommended" on the account tile wanted, or should the two be neutral?
