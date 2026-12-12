---
app: web
page: booking-drafts
route: /[locale]/flights/reservation/[id]   # plus /flights/drafts/[id] (new), account section (new), home + results banner
live-url:
sources:
  - src/features/flights/reservation/index.tsx
  - src/features/flights/reservation/reservation-content.tsx
  - src/features/flights/reservation/booking-dialogs.tsx      # LeaveConfirmDialog, OfferGoneDialog
  - src/features/flights/reservation/use-leave-guard.ts
  - src/features/flights/reservation/price-change-prompts.tsx  # PriceChangeDialog
  - src/features/flights/reservation/parts.tsx                 # Notice
  - src/features/account/booking/booking-actions.tsx           # "Continue booking"
  - src/features/home/pill-search-bar.tsx                       # RecentSearches
  - src/features/flights/results/results-message.tsx
status: researching
---

# Booking drafts: save a flight booking and resume it later

Full plan: `F:/Goteav/research/booking-drafts-plan/plan.md`.

## Purpose
A traveller half-way through booking a flight must be able to step away and come back later, on any
device, without retyping anything, and be told honestly what changed while they were away.

## Problems with the current page
- Leaving offers only "leave and lose the details" or "stay".
- Typed passenger data lives in the tab only; the checkout dies after 30 minutes.
- When the flight is gone the customer starts a blank search; filters and sort are lost.
- After sign-up the verification link lands on the account, not back on the flight.

## Goals (owner decisions 2026-11-30)
- Leave dialog with three choices: stay / save and leave / leave without saving.
- A permanent "save for later" control in every step; quiet autosave once saved.
- Resume states: checking the flight · same as you left it · changed (info notice listing every change,
  price rise needs approval, other fare brand on the same flights needs approval) · gone (results with the
  original search, filters and sort, with an explanation).
- Account "unfinished bookings" list: route, dates, passengers, last price, saved time, expiry, continue,
  delete. Max 5 drafts, kept until departure or 30 days.
- Dismissible banner on home and results for the newest draft.
- Guest variant: saved on this device, no passport numbers, invite to sign in to keep it everywhere.

## Constraints
- Must sit inside the existing checkout look (preserve-design rule): reuse the wizard's cards, Notice,
  dialogs and buttons; new pieces styled like their neighbours. Current checkout baseline:
  `../flights-checkout/v1-baseline/`.
- No coloured side or top stripes on cards (owner rule).
- RTL + LTR, light + dark, 390 / 768 / 1440, ar / en (tr in the real port).

## Versions
| Version | Idea | Status |
|---|---|---|
| v1-baseline | current leave dialog and gone state (see flights-checkout/v1-baseline) | reference |
| v2-same-parts | Concept A: existing components, new copy, a third button | building |
| v3-changes-receipt | Concept B: one saved-booking card everywhere; changes as a before/after list with one accept | building |
| v4-quiet-autosave | Concept C: saving is a status, autosave, undo toast; changes marked in place | building |

Owner notes 2026-11-30: build inside the current site look (checkout lab v3-live-ticket was approved by
mistake, no ticket/boarding-pass styling); account section sits above the "My trips" tabs; names
«حجوزات لم تكتمل» and «حجز محفوظ».
