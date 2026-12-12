---
version: v2-same-card
title: Same card, two buttons
status: rejected # draft | review | approved | rejected | ported
base: v1-baseline
created: 2026-12-06
tokens: inherit # inherit | override (see tokens.css)
touches-components:
  - flights/reservation/guest-checkout.tsx (a third state after the code)
  - flights/reservation/checkout-gates.tsx GuestBanner (loyalty line) + a signed-in banner
ported: # branch / commit once ported
---

# Same card, two buttons

## Idea
After the code, the same guest card (same frame, icon tile, title, buttons) turns into the choice: the
title says the e-mail has an account, the three perks of today's sign-in card say what the account brings,
then "continue signed in" (primary, with "no password needed" under it) and "continue as a guest"
(secondary, with the loyalty line right under it). Closest to the live page: only content changes.

## Key decisions
- Nothing before the code changes (no hint that the address has an account).
- The loyalty line ("a booking made as a guest earns no loyalty points") sits under the guest button and
  stays under the guest banner afterwards.
- An expired or refused sign-in falls back to guest, or to the password sign-in, in the same card.
- An e-mail without an account sees today's flow unchanged.

## Open questions
- Should "continue signed in" also be offered again later from the guest banner? (today's "sign in
  instead" link stays.)
