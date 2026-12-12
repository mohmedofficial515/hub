---
version: v4-quiet-autosave
title: Quiet autosave (Concept C)
status: draft # draft | review | approved | rejected | ported
base: v1-baseline
concept: C
created: 2026-11-30
tokens: inherit # inherit | override (see tokens.css)
touches-components:
  - reservation/booking-dialogs.tsx LeaveConfirmDialog
  - reservation/step-navigation.tsx save status slot
  - reservation/wizard-footer.tsx approval label and hint
  - reservation/steps/review-form.tsx change marks
  - reservation/itinerary-summary.tsx change marks
  - reservation/mobile-total-bar.tsx old total beside the new
  - account/transactions-settings.tsx section above the tabs
  - home/pill-search-bar.tsx reminder row
  - flights/results strip and card tags
  - providers sonner toast action and cancel
ported: # branch / commit once ported
---

# Quiet autosave

## Idea

Saving stops being a task and becomes a status. The first save is one press on a quiet control beside the steps
("Save for later"); from then on the booking keeps itself and the control reads "Saved to your account · just now".
Because nothing can be lost any more, a signed-in customer who leaves a saved booking gets no dialog, only an undo
toast on the page they went to. The three-choice dialog (stay / save and leave / leave without saving) stays for the
moments where something can still be lost: a booking not saved yet, and every guest. On resume nothing is listed in
a separate box: each change is marked where it lives (the new value highlighted once, with "was …" in words), one
line counts them with "Show where", and when an OK is needed the step's main button carries it
("Continue at SAR 1,310", "Continue with Economy Classic").

Built inside the current site look (develop), not the checkout v3 live ticket (owner correction 2026-11-30).

## Storyboard

The bar on top picks the piece and its scenario; the choice is kept in the hash (`&piece=4&s=priceUp`, `&o=hold,limit`)
so a link or screenshot names it. "Replay" restarts the piece.

| # | Piece | Scenarios | Page around it |
|---|---|---|---|
| 1 | Leave dialog | signed in, not saved · guest · already saved (no dialog, undo toast); add: price hold running, 5 already saved | checkout step 1 (step 3 with the hold); home after leaving |
| 2 | Save control | not saved · saved (autosave) · save failed · guest · at the limit | checkout step 1; edit a name to see autosave |
| 3 | Checking | checking · check failed | checkout step 3, inert |
| 4 | Changes | price up + time + seat removed · fare type changed · price down · same | checkout step 3, summary pane, phone total bar |
| 5 | Gone → results | one | results of the original search, filters, sort |
| 6 | Unfinished bookings | all four states · valid · price changed · no longer available · expiring soon · guest just signed in · empty | account, My bookings |
| 7 | Banner | home · home with 2 · home guest · results same route · results other route | home hero / results |

## Key decisions

- **Both leave behaviours are shown** (piece 1): the dialog for a booking not saved yet and for guests; no dialog for
  a saved, signed-in booking, with the sonner toast "Booking saved · Riyadh → Istanbul" + "Back to booking" + "Delete"
  (Delete has its own undo). This deviates from the owner rule "three-choice dialog on leave" and is the question this
  version asks.
- Dialog: the real `LeaveConfirmDialog` shell (centred IconBadge, title, text). The icon turns from the amber shield to
  a teal bookmark, because the dialog now offers something instead of warning. One line names what is kept (route,
  date, travellers, last price). "Stay" is the first focus and Esc / the close button stay; "Save and leave" is the
  teal primary; "Leave without saving" is a text button in danger ink, never the default. During a price hold a warning
  Notice says the hold ends and is not carried over; at 5 saved bookings one muted line names the one that goes.
- Save status: a pill beside the steps (under the vertical steps on wide screens, at the end of a one-line trip
  summary under the step icons below `xl`). Idle shows "Saving doesn't hold the price or the seat" under it. Saved opens
  a small card the first time (until when, autosave, not held, open the list, delete); later autosaves only change the
  time. One `role="status"` region speaks. Error: "Not saved · Try again" in the same place.
- Checking: no modal. A slim status card with an indeterminate bar above the step, which is already drawn from the
  saved booking and inert (`inert`, 60 % opacity), so nothing jumps when the answer arrives. Failed: a warning Notice
  with "Try again" and "See results for this trip"; the details stay.
- Changes: marks in the review step (leg times, fare type, baggage, seat row, total) and copies in the summary pane and
  the phone total bar ("was SAR 1,240"). A mark is a soft info highlight that fades once (1.2 s, static under reduced
  motion) plus a dotted underline and the "was …" text, so colour is never the only signal. "Show where" walks the
  marks: scrolls, focuses, replays the highlight, and becomes "Next change (2 of 3)".
- Approval: the Next button's label is the approval, with a one-line hint above the footer ("The price went up by SAR
  70 since you saved. Continuing accepts the new price; nothing is charged yet.") tied by `aria-describedby`, and "See
  other flights" next to it. Price down and "same" need no approval: the button stays "Continue to payment".
- Gone: a warning Notice above the original results (same search, filters, sort) with the reason, what was kept, and
  "Delete saved booking" (undo toast). The first card says in words "Closest to your saved flight"; the sort is not
  changed.
- Account: a section above the My bookings card (owner decision), with the count "2 of 5" and the "not held" line.
  Cards are TripPass: airline, status pill (text + dot), route with the dashed path, "Stopped at", "Saved … · kept
  until …", footer strip with day, travellers, price and Continue; delete is an icon button with an undo toast.
  States: Ready to continue · Price up SAR 70 (old struck, new "today") · No longer available (route dimmed, "Search
  the same trip") · Kept until tomorrow. The guest-just-signed-in state shows the import Notice. Empty keeps the section
  with one line, so the place is learnt before it is needed.
- Banner: on home a glass row under the search form, styled like Recent searches, with its own heading; "View all (2)"
  when there are more, "Saved on this device only" + sign-in for guests. On results a one-line card strip above the
  list; on the same route it names the flight and that flight's card is tagged "Your saved booking". Hiding says
  "your booking stays saved" (aria-label + toast with Undo).
- Not used: coloured side or top stripes, decorative gradients, the v3 ticket look, the word "draft" / «مسودة».

## Lab simplifications

- The site's hero photos and stepper illustration are not available to the lab: the hero is the flat deep brand
  surface and the stepper starts without its picture. The header is a simplified copy.
- The dialog is drawn in place (not a Radix portal) so the storyboard bar stays usable; the real one keeps Radix focus
  trapping. The toast stays until replaced (real: 6 s).
- Prices and dates are mock values; Arabic uses Latin digits as the site does.

## Open questions

1. **Dialog-free leave for saved bookings (piece 1)**: may a saved, signed-in booking leave with only the undo toast,
   or should the three-choice dialog show every time?
2. **Approval on the main button (piece 4)**: is "Continue at SAR 1,310" with the hint line deliberate enough, or should
   a price rise still open `PriceChangeDialog` first (mid-booking price changes keep the dialog either way)?
3. **Save status placement**: beside the steps (this version) adds one element to the stepper area on every step; is
   that acceptable on phones, where it sits in the trip line under the step icons?
4. **Empty section**: keep the one-line empty state above My bookings, or hide the section when there is nothing?
5. **Banner on results for another route**: show the general reminder (this version) or only on home and on the same
   route?
6. **Expiring soon**: "Kept until tomorrow" uses the warning pill; is that enough, or no special state at all?
