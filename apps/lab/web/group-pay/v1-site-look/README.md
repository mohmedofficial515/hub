---
version: v1-site-look
title: Group pay in the current site look (approved mockups 01–09)
status: review # draft | review | approved | rejected | ported
base: none # new feature; mockups in research/group-pay/mockups/web are the source
created: 2026-12-08
tokens: inherit # inherit | override (see tokens.css)
touches-components:
  - flights/reservation/steps/payment-form.tsx (new GroupPayOffer slot under the methods)
  - new features/group-pay/* (offer card, create dialog, share dialog, public page, contribute form, outcome, owner pages, price window)
  - account/account-sections.ts (new "Group pay" entry under payment info, "New" badge)
  - lib/contact-links.ts (new wa.me/?text= helper next to whatsappHref)
  - lib/payment-pages.ts PAYMENT_PATHS (pot pages get the sandbox payment note)
  - components/ui/progress.tsx (only if the RTL fill is fixed there; see key decisions)
ported: # branch / commit once ported
---

# Group pay in the current site look

## Idea

No new layout principle: the owner approved the plan together with nine HTML mockups, and this version draws them
faithfully inside the current site (develop) so they can be judged next to the real pages. Every surface reuses a
neighbour: the checkout card is a HoldOffer sibling, the share window is trip-share-dialog with WhatsApp added, the
public page is SharedTripPage's Panel world with the pot's progress, the code steps are OtpCodeDialog's boxes, the
amount chips are wallet quick-amounts, the owner pages sit in AccountShell. Status is always text plus a dot; cards
are neutral with a coloured icon only.

## Storyboard

The bar on top picks the piece, its scenario and the switches; the choice is kept in the hash
(`&piece=6&s=signedIn&o=gifts,sandbox`). Pieces link the way people move: "Start group pay" opens piece 2, confirming
the code opens piece 3, "Contribute now" opens piece 6, paying opens piece 7, "Book now" opens piece 9.

| # | Piece (mockup) | Scenarios | Switches |
|---|---|---|---|
| 1 | Checkout card under the payment methods (01) | HOLD · WINDOW · guest | — |
| 2 | Create dialog (02) | HOLD · WINDOW · step-up code (type `000000` for the wrong-code state) | gifts |
| 3 | Share window (03) | link ready · stop link (confirm) | — |
| 4 | Public page, desktop (04) | open · open (24 h window) · funded/closed · expired · cancelled · link stopped/not found · loading | sandbox |
| 5 | Public page, phone (05) | open · funded · expired · stopped (inside a 390 px frame) | sandbox |
| 6 | Contribution form (06) | guest filled in · guest empty · signed in · amount above remaining | gifts, sandbox |
| 7 | Thank-you page (07) | paid · still confirming · failed | sandbox |
| 8 | Owner pages (08) | list · empty list · detail collecting · detail funded (WINDOW, Book now) · detail cancelled | gifts |
| 9 | Price changed (09) | price up · price down | — |

## Key decisions

- **Data follows the contract, not every mockup field.** The create dialog has only the message (≤280, no links): the
  contract's `POST /group-pays` takes `{ checkoutId, message }`, so mockup 02's "your share now" and "show names"
  toggle are left out (the owner pays the rest later from the detail page; anonymity is each friend's own choice).
  The 140-character counter of the mockup became 280 like the contract.
- **Public page shows no messages.** Mockup 04/05 shows "Contributors' messages"; plan §5.2 and the contract say
  messages are seen by the owner only and `recent` has no message. The public list is "Recent contributions" (last 5,
  name or "a friend", amount, time). Messages appear in the owner's contributions table and in the thank-you text.
- **HOLD vs WINDOW is always said in words.** HOLD: "Price guaranteed until …" chip (success icon) and "Trip held at
  the airline". WINDOW: "24 h to collect · the price may change" (warning tone) on the card, in the dialog hint, on the
  public page and on the owner page; "Book now" leads to piece 9.
- **Step-up before create** is the second step of the same dialog (back link, six boxes over one real input with
  `one-time-code`, resend countdown), not a second modal.
- **Share window**: WhatsApp is a real `https://wa.me/?text=` link with the message and the short link; "More…" calls
  `navigator.share` where it exists. Stopping asks in place (danger outline + "Keep it" focused), then the link is
  struck through and WhatsApp/More are disabled. The chat preview beside it is neutral (no photo, no WhatsApp brand
  colours beyond the site's success green); it hides on phones.
- **Contribution form**: chips 25/50/100/200 + other; chips above what is left are disabled; one error line names the
  binding limit (min, max for guests 300 / signed in 500, or what is left). Name is replaced by "a friend" when
  anonymous. REFUND is the default; refund to CARD by default, WALLET disabled with "(needs sign-in)" for guests. The
  GIFT option is not rendered at all when gifts are off. Guest: e-mail + send code → code boxes → "Verified" pill,
  Turnstile placeholder. The Pay button stays disabled and the line under it lists what is missing; the 30-minute
  seat and "card data never on our site" are said under it. Sandbox note on pieces 4–7.
- **Progress bar** is the Radix Progress look (`h-3`, `bg-action` indicator) but drawn with a logical width: the real
  `components/ui/progress.tsx` moves its indicator with `translateX(-x%)`, which fills from the left in Arabic too.
  Porting must either use this local bar or fix the primitive for RTL.
- **Owner pages**: status pills with text + dot (OPEN success, FUNDED/BOOKING info, FROZEN/SETTLING warning, others
  neutral) and a separate mode chip (price held / 24 h window). The detail page has copy link, Pay the rest, Remind
  friends (toast, then disabled "Next reminder in 12 h"), Cancel (confirm dialog that says a code follows), and the
  info line about gift requests. Cancelled + gifts on: "Ask friends to make it a gift" with the 7-day rule and the
  counts. The contributions table becomes stacked rows under `md`; it never shows e-mail, phone or card.
- **Phone public page** uses container queries (`@container`, `@4xl:`), so the same component is piece 4 at any width
  and piece 5 inside the 390 px frame; on phones the contributions come right after the progress (mockup 05) and a
  sticky bar carries "Contribute now" with what is left.
- **Motion**: progress grows once on open, dialog steps slide, the paid check draws itself; all still under
  `prefers-reduced-motion`. The countdown ticks every second (information, not decoration).
- Copied, not imported: the field kit, Notice, Panel, HoldOffer card and OtpCodeDialog boxes are copied by class
  (the real ones read next-intl). Only `@web/components/ui/skeleton` and `@web/apiEndpoint/shared/money`
  (`formatMoney`) are imported.

## Lab simplifications

- Hero photos are not available to the lab: heroes are the flat deep brand surface; the stepper has no picture.
- Dialogs are drawn in place (no Radix portal/focus trap) so the storyboard bar stays usable; on phones they sit at
  the bottom like the site's Drawer. Toasts stay until replaced.
- Turnstile is a placeholder box; the gateway redirect is simulated (Pay → piece 7 after 1.2 s).
- All amounts are mock USD values; Arabic uses Latin digits.

## Checks (2026-12-08)

- `pnpm lab:check`: 100 versions compile. `tsc --noEmit` on this version with `noUnusedLocals`: clean.
- Playwright at 390 / 768 / 1440, ar-RTL and en-LTR, light and dark, every scenario: no horizontal overflow.
  Screenshots in `shots/` (`<width>-<rtl|ltr>-<theme>-<piece>-<scenario>.png`).
- Fixed during the check: logo and active nav item unreadable in dark (now the deep brand ink on white), WhatsApp
  button text contrast in dark (`text-success-foreground`), share window close button over the preview, public
  hero subtitle under the sandbox note, account hero subtitle hidden on phones, «لـأحمد» → «لأحمد».

## Open questions

1. **Public messages**: the mockups show friends' messages on the public page; the plan and contract keep them for the
   owner only. Keep them private (this version), or show them publicly with moderation?
2. **Recent contributions amounts**: the contract returns the amount of each of the last 5; is showing amounts next
   to names on a public page acceptable, or amounts only for the owner?
3. **Create dialog**: drop "your share now" and "show names to each other" from mockup 02 (this version), or add them
   to the contract?
4. **WhatsApp button colour**: the site's success green stands in for WhatsApp green; acceptable, or a neutral
   outlined button with the WhatsApp icon?
5. **Phone layout of the public page**: contributions before the trip card (mockup 05, this version) while desktop
   puts the trip first; keep the different order?
6. **Progress primitive**: fix `components/ui/progress.tsx` for RTL at port time (touches the traveller preview pane
   too), or keep a group-pay-only bar?
7. **Remind friends**: the contract's `remind` sends to whom (contributors only, or a WhatsApp share again)? This
   version shows a toast "Reminder sent to 4 friends" and a 12 h wait.
