---
app: web # web | dashboard
page: group-pay
route: /[locale]/pots/[token]   # plus the short link /g/[code], the checkout payment step card, /[locale]/account/group-pays (+ /[id])
live-url:
sources:
  - src/features/flights/reservation/steps/payment-form.tsx             # where the new card sits (beside HoldOffer)
  - src/features/flights/reservation/steps/payment/hold-offer.tsx       # card look, guest sign-in offer (BookingAuthLinks)
  - src/features/flights/reservation/parts.tsx                          # StepCard, Notice, FormError
  - src/features/flights/reservation/price-lock-bar.tsx
  - src/features/flights/reservation/price-change-dialog.tsx            # model for the "price changed" window
  - src/features/account/trip/trip-share-dialog.tsx                     # share window (copy + fallback, stop link)
  - src/features/shared-trip/index.tsx                                  # public page pattern, gone state (Link2Off)
  - src/features/manage-booking/panel.tsx                               # Panel
  - src/features/manage-booking/manage-styles.ts                        # PRIMARY, ACTION, CARD
  - src/components/shared/otp-code-dialog.tsx                           # code boxes (step-up, guest e-mail code)
  - src/components/shared/form/                                         # field kit (Field, TextField, ChoiceChips)
  - src/components/shared/turnstile.tsx
  - src/components/ui/progress.tsx                                      # see v1 key decisions (RTL fill)
  - src/features/account/wallet/quick-amounts.tsx                       # amount chips
  - src/features/account/account-shell.tsx + account-sections.ts        # owner pages, new menu entry
  - src/features/checkout/outcome-card.tsx                              # thank-you page through the signed outcome link
  - src/components/layout/sandbox-payment-note.tsx + src/lib/payment-pages.ts
  - src/app/b/[code]/page.tsx                                           # model for /g/[code]
  - src/lib/contact-links.ts                                            # whatsappHref; new wa.me/?text= helper
status: designing # brief | researching | designing | decided | ported
---

# Group pay («الدفع الجماعي», Hub GTV-676)

Plan (approved by the owner 2026-12-08): `F:/Goteav/research/group-pay/00-plan.ar.md`; web survey `02-web.md`;
API contract `05-api-contract.md`; approved mockups `mockups/web/01–09` (HTML + PNG).

## Purpose
A customer who is booking a flight lets friends pay part of the price. The owner starts "group pay" from the
payment step, shares a short link (WhatsApp first), and follows the money from the account. Friends open a public
page with no account, chip in any amount within limits, choose what happens to their money if the trip is not
completed, and pay on the gateway's page. When the amount is complete the tickets are issued (HOLD) or the owner
books at the price of that moment (WINDOW).

## Problems with the current page
- Nothing exists: payment is for the booking owner only, in full, in one gateway session.
- No share-to-WhatsApp, no `navigator.share`, no public pay page.

## Goals (owner decisions ق1–ق5, 2026-12-07)
- Model 1 first: group pay for one specific trip. Two modes: HOLD (price held by the airline until the deadline)
  and WINDOW (24 h collection, then booking at the current price with a "price changed" window).
- Friends may contribute as guests: e-mail code + Turnstile, 3DS always.
- Each friend chooses at payment time: give my money back (default; to the same card, or to the wallet when signed
  in) or leave it as a gift (travel credit, not withdrawable). Gifts stay switched off until the lawyer answers.
- The owner can ask for gifts after a cancel; the friend decides.

## Constraints
- Current site look is the reference: teal `bg-action` CTA with white text, navy `text-brand-ink` headings, neutral
  surfaces, soft success/warning/info tones, small gold `highlight` accents. No gradients, no coloured side or top
  stripes on cards, no new visual language.
- RTL + LTR (logical classes only), light + dark, 390 / 768 / 1440, ar first-class + en (tr at port time).
- Latin digits in Arabic; amounts in `dir="ltr"` spans.
- Data only from the contract in `05-api-contract.md` (`GroupPayPublicView`, `GroupPayOwnerView`,
  `OwnerContribution`, `TripSummary`); the public view has no traveller names and no contributor messages.

## Versions
| Version | Idea | Status |
|---|---|---|
| v1-site-look | the nine approved mockups as a storyboard, in the current site look | review |
