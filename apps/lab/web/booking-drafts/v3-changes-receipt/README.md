---
version: v3-changes-receipt
title: Changes receipt (Concept B adapted)
status: approved # draft | review | approved | rejected | ported
base: v1-baseline
concept: B stub-receipt, adapted (no boarding-stub language)
created: 2026-11-30
tokens: inherit # inherit | override (see tokens.css)
touches-components:
  - web/src/features/flights/reservation/booking-dialogs.tsx        # LeaveConfirmDialog: three choices + saved-booking card
  - web/src/features/flights/reservation/wizard-footer.tsx          # save slot beside Next
  - web/src/features/flights/reservation/parts.tsx                  # Notice gains an optional close button
  - web/src/features/flights/reservation/price-change-prompts.tsx   # resume price rise moves into the changes card (resume only)
  - web/src/features/flights/reservation/itinerary-summary.tsx      # "was" total after an accepted change
  - web/src/features/flights/reservation/mobile-total-bar.tsx       # struck old total after an accepted change
  - web/src/features/account/transactions-settings.tsx              # Unfinished bookings section above the tabs
  - web/src/features/flights/results/                               # gone notice + reminder slot above the list, "closest" tag
  - web/src/features/home/pill-search-bar.tsx                       # reminder row under the search form
  - new: reservation/saved-booking-card.tsx, reservation/changes-receipt.tsx, reservation/resume-check-card.tsx
ported: # branch / commit once ported
---

# Changes receipt

A storyboard of the seven pieces of "Unfinished bookings", each drawn inside the current site look: the checkout
page, the results page, My trips and the home hero (simplified). A compact switcher on top picks the piece and its
scenario; `?piece=…&change=…` in the frame hash opens a given state directly (`piece`: leave · save · checking ·
changes · gone · account · banner; `leave`, `save`, `check`, `change`, `card`, `place`, `who`).

## Idea

One consistent object stands for a saved booking everywhere: the **saved-booking card**, built from the existing
TripPass of My trips (airline chip + status pill with text and dot, the IATA route with its dashed path, the
`surface-2` footer strip with date, travellers, "stopped at" and the last price with "not held"). The leave dialog
shows it as "what will be saved", My trips lists it, the gone notice shows it muted, and on resume it opens into a
**receipt of differences**: each change on its own row, the old value struck through beside the new one, "Needs your
OK" written as a pill with text (not colour only), what did not change in one line, and one accept button in the
card's footer. While an approval is needed the step under it is `inert` and dimmed with a line saying why; after
acceptance the card folds into one line ("3 changes accepted · total now SAR 1,310 · Show") and the trip summary
keeps the struck old total. Price down, time changes and removed extras need no approval, only "Got it".

Compared with the baseline, the customer can leave without losing anything, finds the booking again in one known
shape, and reads every change in one place with one decision, instead of two stacked modals on resume.

## Key decisions

- **No boarding-stub language** (owner, 2026-11-30): no perforations, torn stubs or notches; the card is TripPass,
  the receipt is a plain bordered list. No coloured side/top stripes, no gradients; teal CTA (`bg-action` /
  `bg-secondary`) as today.
- **Leave dialog**: today's Dialog shell (centred title and text, rounded-lg, p-6), three verbs: *Save and leave*
  (primary), *Stay on this booking* (outline, initial focus, Esc and backdrop = stay), *Leave without saving* (text,
  danger ink, never default). The card inside says "Will be saved", the kept-until date and what is kept. Guest: "On
  this device", passport numbers not saved, sign-in invite. On review/payment a warning Notice says the airline price
  hold ends and is not carried over, so "price held" and "a saved booking holds nothing" never contradict.
- **Save control**: a text button beside Next in every step footer (under the footer row on phones), never a second
  filled button. Idle → Saving… → "Saved · just now" (stays as a link to Unfinished bookings) or "Not saved · Try
  again"; one polite status region. The first save shows one info Notice with the kept-until date and "doesn't hold
  the price or the seat".
- **Checking**: in the step column, not a modal: the saved card on top, then a GateCard-style panel listing what is
  checked, all waiting on one indeterminate bar (no fake per-row progress). Failure: danger GateCard tone, "Try
  again" and "Results for this trip"; details kept.
- **Changes**: replaces `PriceChangeDialog` on resume only (mid-booking price changes keep the dialog). Fare type
  on the same flights lists only the conditions that differ. Both approvals together use one button ("Continue with
  Economy Value at SAR 1,295").
- **Gone → results**: warning-tone Notice above the original search's results (same sort and filters shown as
  active), the muted card with "No longer sold", "Passengers kept", *Delete saved booking* with undo, and a neutral
  "Closest to your saved flight" label on the nearest result (sort unchanged).
- **Account**: a section above the My trips tabs, "2 of 5", with the not-held line once in its subtitle. Card states:
  ready · price up (struck then/now) · no longer available (muted route, "Search the same trip") · removed in 2 days.
  Delete collapses to an inline "Saved booking deleted · Undo".
- **Reminder**: home = a glass row under the search form (RecentSearches look) with "View all (2)"; results = a card
  row above the list that names the flight on the same route. The ✕ says "Hide reminder (your booking stays saved)"
  and leaves an inline undo.
- **Copy**: «حجوزات لم تكتمل» / "Unfinished bookings", «حجز محفوظ» / "Saved booking"; never «مسودة» / "draft"; changes
  attributed to the airline; no urgency.
- **Motion**: piece fade, save-label crossfade, receipt fold (220 ms), dialog scale-in; all instant under
  `prefers-reduced-motion`.

## Deviations from Concept B as written

- Stub, tear lines and notches removed everywhere (owner correction); the save row is not on a ticket tear line but
  in the step footer, because the approved checkout v3 frame is not the target.
- The mobile total bar does not carry the save control (kept to total + price details as today).
- Checking rows wait on one bar and do not resolve one by one in the lab (no fake answer timing).

## Open questions

1. Resume price rise inside the changes card instead of `PriceChangeDialog` (resume only): agreed?
2. Guests: where does "View all" lead without an account page — a small device page, or only the reminder?
3. Results on another route: show the generic reminder, or only on home and on the same route?
4. Expired cards: keep "Removed in 2 days" and then hide, or show "No longer kept" until the daily cleanup?
5. Should the leave dialog appear at all for a booking that is already saved and autosaving (two choices: leave /
   stay, plus delete)? Not drawn here.
