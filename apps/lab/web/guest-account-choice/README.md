---
app: web
page: guest-account-choice
route: /[locale]/flights/reservation/[id]   # the guest card of the checkout gate, after the code
live-url:
sources:
  - src/features/flights/reservation/guest-checkout.tsx        # GuestCheckout (the card this changes)
  - src/features/flights/reservation/checkout-gates.tsx        # SignInOrGuestGate, SignInGate perks, GuestBanner
  - src/features/auth/email-code-form.tsx                      # EmailCodeForm (the code step)
  - src/features/flights/constants/reservation.ts              # GATE_* / GUEST_PRIMARY_CLASS
status: decided
---

# A guest whose e-mail has an account: "continue signed in" or "continue as a guest"

Plan GTV-660, step 9 (owner decisions 2026-12-06). Backend done: `POST /auth/guest/verify` answers
`accountSignIn { ticket, expiresAt }`, `POST /auth/guest/sign-in` trades it for a customer session.

## Purpose
A visitor at the flight checkout types an e-mail that already has a Goteav account and continues as a
guest. After the code is confirmed (never before: nothing may tell whether an address has an account)
the same card offers to continue with the account, using the code alone, no password.

## Problems with the current page
- The guest books without the saved travellers, wallet and points of the account they own.
- The booking only joins the account after a later sign-in.

## Goals (owner decisions 2026-12-06)
- Two choices after the code: continue signed in / continue as a guest.
- The code alone signs in.
- Choosing guest says that a booking made as a guest earns **no loyalty points** (it still shows in
  the account once paid).
- Build on the current guest card exactly (owner rule: current site look is the reference): same
  card, icon tile, title, buttons, banner. Only the content after the code is new.

## Constraints
- RTL + LTR, light + dark; logical classes only.
- The ticket lives 10 minutes and is single use: an expired ticket falls back to guest or password.
- An e-mail without an account (or a staff / suspended one) sees today's flow unchanged.

## Versions
| Version | Idea | Status |
|---|---|---|
| v2-same-card | the choice is two buttons in the same guest card, perks above | rejected |
| v3-two-options | two option tiles side by side in the same card, one button | approved (owner 2026-12-06), ported to web c4b109e6 |
