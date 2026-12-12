# Booking drafts: concepts

Date: 2026-11-30. Concepts step only, nothing built yet. Inputs: `README.md` (owner decisions), `research/references.md`,
`F:/Goteav/research/booking-drafts-plan/plan.md` (§7 resume outcomes, §8 web), `../flights-checkout/v1-baseline/`,
the approved checkout `../flights-checkout/v3-live-ticket/` (approved 2026-11-21, not ported yet) and the real code in
`F:/Goteav/web/src/features/flights/reservation/` and `F:/Goteav/web/src/features/account/`.

Wireframes are drawn LTR in English for legibility; every one mirrors in RTL (primary action on the inline-end, arrows
flipped with `rtl:rotate-180`, route reads origin → destination in reading order).

---

## 0. What every concept must support (from the real code and the plan)

### Data a draft carries (plan §5)
route + slices (origin, destination, dates, local times), carriers and flight numbers, cabin, fare brand, passenger
counts by type, passengers (no documents for guests), contact, extras by meaning (seat 14A, 23 kg bag outbound),
`stepReached` (passenger / extras / review / payment), `seenTotal` + currency, `savedAt`/`updatedAt`, `expiresAt`
(= min(first departure, saved + 30 days)), original search + `resultsQuery` (filters and sort). Max 5, oldest dropped.

### States per piece
| Piece | States |
|---|---|
| Leave dialog | signed-in unsaved · signed-in already saved · guest (device only, no passport numbers) · on review/payment while the airline price hold (`priceLock.held`) is running · at the 5-draft limit (the oldest will be dropped) |
| Save control | idle "Save for later" · saving · saved (relative time, silent autosave after) · error + retry · guest variant · limit warning |
| Resume | checking (re-search can take ~25 s) · `same` · `changed` (price down / price up / times / fare brand / baggage / conditions / extra or seat unavailable, several at once) · `gone` · check failed (timeout / network) · expired draft |
| Account list | loading · list (1–5) · per card: ready, price changed, expired · empty · delete + undo · guest (device list + sign-in invite) |
| Banner | one draft · several drafts · results page on the same route · on another route · dismissed (hidden for that draft on this device) |
| Gone → results | notice above the original search's results, same filters and sort, passengers kept, delete draft |

### Actions
stay · save and leave · leave without saving · save for later · open "Unfinished bookings" · continue (resume) ·
accept new price · accept other fare brand · see other flights (same search) · delete draft · undo delete ·
hide banner · sign in to keep it everywhere (guest).

### Neighbours a new piece must look like (real components)
| Need | Neighbour to copy | File |
|---|---|---|
| Modal with icon badge, centred title, two buttons | `LeaveConfirmDialog`, `OfferGoneDialog`, `OfferSearchingDialog` (`IconBadge`, `PRIMARY` = `bg-secondary`, `SECONDARY` outline) | `reservation/booking-dialogs.tsx` |
| Then → now price with approval | `PriceChangeDialog` (struck "was", arrow, bold "now", "Continue at {now}" on `bg-action`) | `reservation/price-change-dialog.tsx` |
| Inline note | `Notice` (info: `border-info/30 bg-info-soft/50`; warning: `border-warning/30 bg-warning-soft/60`, rounded-2xl, full border, no stripe) | `reservation/parts.tsx` |
| Full-width state in the step column | `GateCard` (icon disc + ring-8, title, text, buttons), `OfferGoneCard` (voided boarding pass: dashed path, tear line with two notches) | `reservation/checkout-gates.tsx`, `reservation/offer-gone-card.tsx` |
| Step footer | `WizardFooter` (Back · Next, `border-t pt-8`) | `reservation/wizard-footer.tsx` |
| Account trip card | `TripPass` (rounded-3xl, airline chip, status pill with text + dot, IATA route with dashed path, stub column `border-dashed bg-surface-2/60`) and the segmented tabs `upcoming · pending · past · cancelled` | `account/transactions-settings.tsx` |
| Row under the home search | `RecentSearches` `tone="glass"` rows (`border-white/15 bg-white/10`, "On this device only" label for guests) | `flights/history/recent-searches.tsx` |
| Results column message | `ResultsMessage` | `flights/results/results-message.tsx` |

### Copy rules shared by all concepts
- A draft never holds anything. Every surface that saves or lists a draft says so once, in plain words:
  **ar** "الحفظ لا يحجز السعر ولا المقعد" · **en** "Saving doesn't hold the price or the seat".
- On review/payment the airline hold timer is running (`checkout.priceLock.held`). Leaving there must say the hold
  ends and is not carried over, so "Price held for 12:30" and "a draft holds nothing" never contradict each other.
- The user-facing name is **"حجوزات لم تكتمل" / "Unfinished bookings"**; one item is **"حجز محفوظ" / "saved booking"**.
  "مسودة / draft" stays internal (it reads as paperwork in Arabic).
- No urgency, no shame: no "Hurry", "Don't miss", "No thanks, I'll pay more". Changes are attributed to the airline
  ("غيّرت شركة الطيران…") as the existing `priceChange.text` already does.
- Verbs on every button; never Yes/No; destructive action is never the default focus. Esc = stay.

### Base copy deck (used by all three; each concept adds or swaps a few strings)
| Key | ar | en |
|---|---|---|
| `leave.title` | مغادرة هذا الحجز؟ | Leave this booking? |
| `leave.text` | احفظه لتكمله لاحقًا من أي جهاز. الحفظ لا يحجز السعر ولا المقعد، وسنتحقق منهما من جديد عند عودتك. | Save it and finish later on any device. Saving doesn't hold the price or the seat; we check both again when you come back. |
| `leave.textGuest` | يُحفظ على هذا الجهاز فقط ومن دون أرقام الجوازات. سجّل الدخول ليبقى معك على كل أجهزتك. | Saved on this device only, without passport numbers. Sign in to keep it on all your devices. |
| `leave.holdEnds` | ينتهي حجز السعر الحالي خلال {time} ولا ينتقل إلى الحجز المحفوظ. | The current price hold ends in {time} and isn't carried over. |
| `leave.limit` | لديك 5 حجوزات محفوظة، وسيُحذف أقدمها ({route}). | You have 5 saved bookings; the oldest ({route}) will be removed. |
| `leave.save` | احفظ وغادر | Save and leave |
| `leave.stay` | ابقَ في الحجز | Stay on this booking |
| `leave.discard` | غادر دون حفظ | Leave without saving |
| `save.idle` | احفظ لوقت لاحق | Save for later |
| `save.saving` | جارٍ الحفظ… | Saving… |
| `save.saved` | محفوظ · {when} | Saved · {when} |
| `save.error` | لم يُحفظ · أعد المحاولة | Not saved · Try again |
| `save.done` | حُفظ في «حجوزات لم تكتمل» حتى {date}. التعديلات التالية تُحفظ تلقائيًا. | Saved to Unfinished bookings until {date}. Further changes save on their own. |
| `resume.checking` | نتحقق من رحلتك | Checking your flight |
| `resume.checkingText` | نسأل شركة الطيران عن الرحلة نفسها وسعرها اليوم. قد يستغرق ذلك نصف دقيقة. | We're asking the airline for the same flights and today's price. This can take up to half a minute. |
| `resume.same` | حجزك كما تركته. السعر {price} تحقّقنا منه الآن. | Your booking is as you left it. Price {price}, checked just now. |
| `resume.changedTitle` | تغيّرت أمور منذ حفظت هذا الحجز | Some things changed since you saved |
| `change.priceUp` | السعر: {before} ← {after} (+{diff}) | Price: {before} → {after} (+{diff}) |
| `change.priceDown` | انخفض السعر: {before} ← {after} | The price went down: {before} → {after} |
| `change.times` | إقلاع {flight}: {before} ← {after} | {flight} departure: {before} → {after} |
| `change.fareBrand` | فئة التذكرة على الرحلات نفسها: {before} ← {after} | Fare type on the same flights: {before} → {after} |
| `change.baggage` | الأمتعة المشمولة: {before} ← {after} | Included baggage: {before} → {after} |
| `change.extraGone` | {extra} لم يعد متاحًا وأُزيل من المجموع | {extra} is no longer available and was removed from the total |
| `approve.price` | المتابعة بسعر {now} | Continue at {now} |
| `approve.brand` | المتابعة بفئة {brand} | Continue with {brand} |
| `approve.other` | عرض رحلات أخرى | See other flights |
| `gone.title` | رحلتك المحفوظة لم تعد متاحة | Your saved flight is no longer available |
| `gone.text` | لم تعد شركة الطيران تبيع {flight} يوم {date}. هذه نتائج البحث نفسه بالفلاتر والترتيب نفسيهما، وبيانات المسافرين محفوظة لأي رحلة تختارها. | The airline no longer sells {flight} on {date}. These are results for the same search, filters and sort; your passenger details are kept for whichever flight you pick. |
| `gone.delete` | حذف الحجز المحفوظ | Delete saved booking |
| `list.title` | حجوزات لم تكتمل | Unfinished bookings |
| `list.saved` | حُفظ {ago} · يبقى حتى {date} | Saved {ago} · kept until {date} |
| `list.stopped` | توقفت عند: {step} | Stopped at: {step} |
| `list.seen` | آخر سعر رأيته {price} · غير محجوز | Last price you saw {price} · not held |
| `list.continue` | أكمل الحجز | Continue booking |
| `list.delete` | حذف | Delete |
| `list.deleted` | حُذف الحجز المحفوظ | Saved booking deleted |
| `list.undo` | تراجع | Undo |
| `list.expired` | انتهت مدة الحفظ | No longer kept |
| `list.searchAgain` | ابحث بالبحث نفسه | Search the same trip |
| `list.empty` | لا حجوزات لم تكتمل. احفظ أي حجز لتكمله لاحقًا وسيظهر هنا. | No unfinished bookings. Save any booking to finish it later and it shows up here. |
| `banner.one` | لديك حجز لم يكتمل: {route} · {date} · {pax} | You have an unfinished booking: {route} · {date} · {pax} |
| `banner.more` | و{count} غيره · عرض الكل | and {count} more · View all |
| `banner.continue` | أكمل | Continue |
| `banner.hide` | إخفاء التذكير (يبقى الحجز محفوظًا) | Hide reminder (your booking stays saved) |
| `check.failed` | تعذّر التحقق من رحلتك الآن. بياناتك محفوظة. | We couldn't check your flight right now. Your details are kept. |

---

## Concept A — `same-parts` (minimal: reuse the existing parts as they are)

### Layout principle
Nothing new to learn and nothing new to draw. Every draft moment is expressed with a component the checkout already
ships: the leave dialog is `LeaveConfirmDialog` with a third button, the checking state is `OfferSearchingDialog`, the
changes notice is `Notice`, a price rise or a fare-brand change goes through `PriceChangeDialog`, the gone state is a
`Notice` above the results, the account list is a new tab in "My trips" with `TripPass`-shaped cards, and the banner is a
`RecentSearches` glass row. The design work is copy, order and states; the visual language is unchanged by definition.
Modal where something can be lost or must be approved, inline everywhere else.

### 1. Leave dialog (mobile 390)
```
+--------------------------------------+
|                                      |
|              .------.                |
|              | (!)  |  IconBadge info |
|              '------'  (was warn)     |
|        Leave this booking?           |
|                                      |
|  Save it and finish later on any     |
|  device. Saving doesn't hold the     |
|  price or the seat; we check both    |
|  again when you come back.           |
|                                      |
|  [i] The current price hold ends in  |   <- only on review/payment
|      12:30 and isn't carried over.   |
|                                      |
| +----------------------------------+ |
| |         Save and leave           | |   PRIMARY (bg-secondary)
| +----------------------------------+ |
| +----------------------------------+ |
| |       Stay on this booking       | |   SECONDARY outline, initial focus
| +----------------------------------+ |
|          Leave without saving        |   text button, text-danger-ink
+--------------------------------------+
```
- Buttons stack full width below `sm`; from `sm` they sit in one row centred like today (`DialogFooter gap-3
  sm:justify-center`): `Leave without saving` · `Stay` · `Save and leave`.
- Icon changes from `ShieldAlert` (warn) to `BookmarkCheck` (info): the dialog is now an offer, not a threat.
- Already saved (signed in): body becomes "Your changes are saved. Leave now or stay?" and the buttons become
  `Leave` (primary) · `Stay`, plus `Delete saved booking` as the text button (the three-way choice stays honest).
- Guest: body = `leave.textGuest`; `Save and leave` saves to the device.
- At the limit: one extra muted line `leave.limit`.

### 2. Save control + saved state
```
desktop, step footer (WizardFooter)                  mobile 390, under the step footer
+------------------------------------------------+  +------------------------------------+
| [ Back ]          [bookmark] Save for later  [ Next ] |  | [ Back ]                  [ Next ]  |
+------------------------------------------------+  |       [bookmark] Save for later      |
after the first save:                               +------------------------------------+
| [ Back ]          [check] Saved · 2 min ago  [ Next ] |
```
- Text button (`text-secondary font-bold`, 44 px hit area), never a second filled button.
- First save shows an info `Notice` at the top of the step for the rest of the visit: `save.done` + link
  "Unfinished bookings". Later autosaves only change the footer text (one `role="status"` region, no toast).
- Error: footer text turns `text-danger-ink` "Not saved · Try again" (button).
- Approved v3 frame: same text button directly under the CTA in the ticket foot; on mobile under the step's own footer
  (the fixed bar stays total + details + CTA).

### 3. Resume: checking
`OfferSearchingDialog` (spinner badge, not dismissable) over `StepSkeleton`, with `resume.checking` /
`resume.checkingText`. After 25 s without an answer: `GateCard` danger tone with `check.failed`, buttons
`Try again` · `See results for this trip`.

### 4. Changes notice + approval (mobile 390)
```
  price rise or other fare brand: first the existing dialog
+--------------------------------------+
| [!] The price has changed            |
|  The airline changed the price of    |
|  this booking from SAR 1,240 to      |
|  SAR 1,310.                          |
| +----------------------------------+ |
| |   Was          ->       Now      | |
| | ~SAR 1,240~          SAR 1,310   | |
| +----------------------------------+ |
|  Nothing has been charged.           |
| [ See other flights ][Continue at   ]|
|                      [SAR 1,310     ]|
+--------------------------------------+

  then, at the top of the step, an info Notice that stays
+--------------------------------------+
| (i) Some things changed since you    |
|     saved                            |
|   - Price: 1,240 -> 1,310 (+70)      |
|   - XY 123 departure: 15:45 -> 16:20 |
|   - Seat 14A is no longer available  |
|     and was removed from the total   |
|   Nothing else changed.              |
+--------------------------------------+
| Passengers  (step card as today)     |
```
- Fare brand on the same flights: `PriceChangeDialog` with a "fare type" variant: title "Fare type changed",
  the was/now box shows brand names, and two lines under it with the conditions that differ (bag, change, refund).
- Price down or neutral changes: no dialog, only the `Notice`. `same`: a one-line info `Notice` `resume.same` that
  can be closed.

### 5. Gone → results (mobile 390)
```
+--------------------------------------+
| (!) Your saved flight is no longer   |   Notice tone=warning, above the list
|     available                        |
|  The airline no longer sells XY 123  |
|  on 20 Jan. These are results for    |
|  the same search, filters and sort;  |
|  your passenger details are kept.    |
|  Delete saved booking                |
+--------------------------------------+
| [filters chip row as in the URL]     |
| result card ...                      |
```

### 6. Account list (desktop 1440) — a fifth tab in "My trips"
```
+--------------------------------------------------------------------------------------------------+
| [doc] My trips (7)                                                    [ search trips...        ] |
| [ Upcoming ][ Unfinished 2 ][ Pending ][ Past ][ Cancelled ]                                     |
+--------------------------------------------------------------------------------------------------+
| +----------------------------------------------------------------+---------------------------+ |
| | [plane] flynas · Economy Light            ( . Ready to continue ) |                           | |
| |                                                                  |  Last price you saw       | |
| |  RUH  o- - - - (plane) - - - -o  IST                             |  SAR 1,240                | |
| |  20 Jan, 15:45        5h 10m        20 Jan, 19:55                |  not held                 | |
| |                                                                  |                           | |
| |  2 adults · Stopped at: Extras                                   |  [ Continue booking ]     | |
| |  Saved 2 hours ago · kept until 20 Jan                           |    Delete                 | |
| +----------------------------------------------------------------+---------------------------+ |
| (second card ... status pill "No longer kept" + [ Search the same trip ])                      |
+--------------------------------------------------------------------------------------------------+
```
- Exactly `TripPass`: same radius, header, IATA route, stub column; the status pill uses the existing `BADGE_STYLE`
  palette (text + dot, never colour alone).
- Delete → card collapses, toast `Saved booking deleted · Undo` (5 s).
- Guest: the tab shows the device copy with a line "On this device only" (same string as `RecentSearches`) and a
  sign-in button.

### 7. Banner (desktop 1440)
```
home hero, under the search bar (glass tone, like RecentSearches rows)
+------------------------------------------------------------------------------------------+
|  [bookmark] You have an unfinished booking: Riyadh -> Istanbul · 20 Jan · 2 travellers   |
|                                                       [ Continue ]  and 1 more · View all  (x)|
+------------------------------------------------------------------------------------------+
results page, above the list: the same row in card tone (border-border bg-card), one line
```
Mobile: the same row wraps to two lines; `(x)` keeps a 44 px target and its aria-label is `banner.hide`.

### Trade-offs
- Plus: lowest risk; the port is mostly copy and wiring; nothing can clash with the preserve-design rule; e2e ids stay.
- Plus: every piece is already accessible (Radix dialog focus trap, `role="status"`).
- Minus: two modals in a row on resume (checking dialog, then price dialog) on a phone; the research warns about modal
  fatigue (R5) and the owner already sees stacked overlays as a competitor anti-pattern (R2).
- Minus: the change list is a bulleted paragraph; with four changes it is easy to skim past the one that matters.
- Minus: a fifth tab on "My trips" overflows the segmented control at 390 (already scrolls horizontally).

### Shared components touched on port
`reservation/booking-dialogs.tsx` (LeaveConfirmDialog third action, OfferSearchingDialog copy prop),
`reservation/price-change-dialog.tsx` (fare-brand variant), `reservation/wizard-footer.tsx` (save slot),
`reservation/parts.tsx` (Notice list body, no style change), `account/transactions-settings.tsx` (tab + card variant),
`flights/history/recent-searches.tsx` (draft row), results page header slot. `messages/*/domains/flights.json`.

---

## Concept B — `stub-receipt` (the saved booking is a torn-off boarding stub; changes are a receipt diff) — RECOMMENDED

### Layout principle
Goteav already speaks in boarding passes: the approved checkout v3 is a "live ticket" with tear lines, the approved
e-mail (v8) is a boarding stub, and today's `OfferGoneCard` is a voided pass with a dashed path and two notches. This
concept makes **one object, the stub**, stand for a saved booking everywhere it appears: in the leave dialog (what
will be kept), at the tear line of the ticket (saved state), in the account list, in the banner, and on resume. On
resume the stub becomes a **receipt diff**: the same rows as the ticket, old values struck through next to new ones,
rows that need approval marked in words, and **one** accept button at the stub's foot. Changes are read where the
customer already reads the booking, in the shape they already trust, without red banners or a stack of modals. The
stub is built from existing parts only (card, dashed `border-t-2`, the two `bg-background` notch circles of
`OfferGoneCard`, `Notice` colours); it adds no gradients, no stripes.

### 1. Leave dialog (mobile 390)
```
+--------------------------------------+
|        Leave this booking?           |
|  Save it and finish later on any     |
|  device. Saving doesn't hold the     |
|  price or the seat.                  |
|                                      |
| +----------------------------------+ |   the stub of what will be kept
| | RUH -> IST  · Mon 20 Jan · 15:45 | |   (route, date, time, pax, price)
| | 2 adults · flynas · Economy Light| |
| |- - - - - - - - - - - - - - - - - | |   tear line with notches
| o  Keeps: passengers, contact,     o |
| |  seat 14A, bag 23 kg             | |
| |  Last price SAR 1,240 · not held | |
| +----------------------------------+ |
|  [i] Price hold ends in 12:30, not   |   review/payment only
|      carried over.                   |
| +----------------------------------+ |
| |         Save and leave           | |   PRIMARY
| +----------------------------------+ |
| +----------------------------------+ |
| |       Stay on this booking       | |   SECONDARY, initial focus
| +----------------------------------+ |
|          Leave without saving        |   text, danger-ink
+--------------------------------------+
```
- Same `Dialog` shell and button classes as `booking-dialogs.tsx`; the icon badge is replaced by the stub (the stub
  *is* the picture, so the dialog is no taller than today's plus the stub).
- Guest: the "Keeps" line reads "Keeps: names, contact, extras · passport numbers are not saved on this device" and
  under the buttons "Sign in to keep it on all your devices" (link that keeps the booking, `KEEPS_BOOKING_ATTRIBUTE`).
- Already saved: the stub shows "Saved · 2 min ago" in its tear row; buttons `Leave` · `Stay` · `Delete saved booking`.

### 2. Save control + saved state (lives on the ticket)
```
desktop: ticket pane (ItinerarySummary today / live ticket v3)
+--------------------------------+
| RUH -> IST          Economy L. |
| ... legs ...                   |
o- - - - - - - - - - - - - - - - o   tear line already in the ticket
|  [bookmark] Save for later     |   <- idle (text button)
|  Price and seat are not held   |
+--------------------------------+
after save:
o- - - - - - - - - - - - - - - - o
|  [check] Saved 14:02           |   status + action
|  Kept until 20 Jan · Unfinished bookings >   |
+--------------------------------+

mobile 390: the fixed bottom bar's top line
+--------------------------------------+
| [bookmark] Save for later   (clock 12:30) |   save at inline-start, hold timer (if any) at inline-end
| SAR 1,240  Price details ^  [ Next  ]|
+--------------------------------------+
```
- First save: the stub row does a short "tear" (the row slides 4 px down along the dashed line and the check fades in,
  180 ms); reduced motion = instant swap. Autosave after that only updates the time.
- Error: the row text turns danger-ink "Not saved · Try again".
- Limit: before the first save at 5 drafts, the row reads "Saving replaces Cairo -> Jeddah (oldest)".

### 3. Resume: checking (mobile 390)
```
+--------------------------------------+
|  Complete your booking               |
|  RUH -> IST · 20 Jan · 2 travellers  |
| +----------------------------------+ |
| |  Checking your flight            | |   full-width card in the step column
| |  We're asking the airline for    | |   (no modal)
| |  the same flights and today's    | |
| |  price. Up to half a minute.     | |
| |- - - - - - - - - - - - - - - - - | |
| o  ( ) Same flights still sold     o |
| |  ( ) Price                       | |   rows wait with one shared
| |  ( ) Fare type and baggage       | |   indeterminate bar, then resolve
| |  ( ) Seat 14A, bag 23 kg         | |   together when the answer arrives
| |  [=====-------------]            | |
| +----------------------------------+ |
+--------------------------------------+
```
- The rows do not pretend to progress one by one; they all wait on one indeterminate bar (`role="progressbar"`,
  `aria-busy`), and when the response arrives they resolve with an 80 ms stagger (reduced motion: at once). This is
  the signature moment: the customer sees *what* was checked, and the same rows become the diff below.
- Failed: the card keeps the rows unresolved and shows `check.failed` with `Try again` · `See results for this trip`.

### 4. Changes notice + approval (mobile 390) — the receipt diff
```
+--------------------------------------+
| +----------------------------------+ |
| | 3 changes since you saved, 26 Nov| |   title (text-brand-ink, bold)
| | The airline changed these.       | |
| |- - - - - - - - - - - - - - - - - | |
| o  Price                            o|
| |  ~SAR 1,240~  ->  SAR 1,310      | |   struck old, bold new
| |  +SAR 70 · needs your OK         | |   tag in words (warning-ink), not colour only
| |                                  | |
| |  XY 123 departure                | |
| |  ~15:45~  ->  16:20 · same day   | |
| |                                  | |
| |  Seat 14A                        | |
| |  No longer available · removed   | |
| |  from the total                  | |
| |                                  | |
| |  Unchanged: flights, fare type,  | |   one muted line, so the list is complete
| |  baggage, passengers             | |
| |- - - - - - - - - - - - - - - - - | |
| o +------------------------------+ o|
| | |   Continue at SAR 1,310      | | |   bg-action (teal CTA)
| | +------------------------------+ | |
| |       See other flights          | |   text button
| +----------------------------------+ |
|  Passengers (step, inert + dimmed    |
|  until accepted when an OK is needed)|
+--------------------------------------+
```
- Rows that need approval: price up, other fare brand on the same flights (owner rule). Both together → one button
  "Accept 2 changes and continue at SAR 1,310". Fare-brand row shows brand names and, under them, only the conditions
  that differ ("Checked bag 23 kg → none", "Changes: free → SAR 150").
- No approval needed (price down, times, removed extras): the same card with a `Got it` text button and the step is
  live at once. Price down row: "~SAR 1,240~ → SAR 1,190 · lower".
- After acceptance the card collapses to one line "3 changes accepted · Show" at the top of the step; the ticket pane
  keeps the struck old price beside the new one for the rest of the visit (as `PriceLockBar`'s `ChangedPrice` does).
- `same`: the stub collapses straight to "As you left it · price checked 14:02".
- This replaces `PriceChangeDialog` **on resume only** (mid-booking price changes keep the dialog). See open question 4.

### 5. Gone → results (mobile 390) — the voided stub
```
+--------------------------------------+
| +----------------------------------+ |
| | (plane) - - - -( x )- - - - (plane)| |   OfferGoneCard's broken path, smaller
| | Your saved flight is no longer   | |
| | available                        | |
| | XY 123 · RUH -> IST · 20 Jan     | |   the old stub line, muted
| |- - - - - - - - - - - - - - - - - | |
| o  Passengers kept: pick any       o |
| |  flight below and they're filled | |
| |  in. Same search, filters, sort. | |
| |  Delete saved booking            | |
| +----------------------------------+ |
| [filter chips as in the URL]         |
| result card ...                      |
+--------------------------------------+
```

### 6. Account list (desktop 1440) — a section at the top of "My trips"
```
+--------------------------------------------------------------------------------------------------+
| Unfinished bookings  2 of 5                       Saving doesn't hold the price or the seat.     |
| +---------------------------------------------------------------+-o------------------------+    |
| | [plane] flynas · XY 123                 ( . Price up SAR 70 )  :                          |    |
| |                                                                :  Stopped at: Extras      |    |
| |  RUH  o- - - - (plane) - - - -o  IST                           :                          |    |
| |  Mon 20 Jan, 15:45     5h 10m     19:55                        :  ~SAR 1,240~             |    |
| |                                                                :  SAR 1,310 today         |    |
| |  2 adults · Economy Light · seat 14A, bag 23 kg                :                          |    |
| |  Saved 2 hours ago · kept until 20 Jan                         :  [ Continue booking ]    |    |
| |                                                                :     Delete               |    |
| +---------------------------------------------------------------+-o------------------------+    |
|   (vertical tear: dashed border-s with the two notches, exactly TripPass's stub column)            |
|                                                                                                  |
| My trips (5)                                                          [ search trips...        ] |
| [ Upcoming ][ Pending ][ Past ][ Cancelled ]                                                     |
+--------------------------------------------------------------------------------------------------+
```
- The section sits above the tabs and disappears when empty (empty state only inside its own route, see below).
- The stub column runs a lazy price check per card on open: "Checking today's price…" skeleton line, then
  then/now. Status pill text: `Ready to continue` · `Price up SAR 70` · `Price down SAR 45` · `No longer kept`.
- Mobile: the stub column drops under the route (TripPass already does `sm:flex-row`), the tear becomes horizontal.
- Guest: same section titled "Unfinished bookings on this device" with a `Sign in` button.

### 7. Banner (desktop 1440) — a mini stub
```
results page, above the list
+-------------------------------------------------------+-o--------------------------+--+
| [bookmark] You were booking RUH -> IST, Mon 20 Jan    :  2 adults · Extras         |  |
|            flynas XY 123 · 15:45                      :  [ Continue ]              |(x)|
+-------------------------------------------------------+-o--------------------------+--+
home hero: the same stub in glass tone under the search bar; "and 1 more · View all" under it
```
- On a results page for the same route the copy names the flight ("You were booking XY 123 at 15:45"); on another
  route it is the generic `banner.one`. Mobile: one row, the stub part collapses to the `Continue` button.

### Motion
Stub tear on first save (180 ms, translate 4 px + opacity); check rows resolve with an 80 ms stagger; diff card
collapses with a height animation after acceptance (200 ms). All three skip to the end state under
`prefers-reduced-motion` (`useReducedMotion`, as `StepMotion` does).

### Trade-offs
- Plus: one recognisable object for "saved booking" across five surfaces; customers learn it once.
- Plus: the receipt diff shows every change and the unchanged rest in one place, with a single acceptance; no modal
  chain on resume; matches Baymard's "show changes close to their cause".
- Plus: built from shapes the owner already approved (v3 ticket, v8 e-mail stub, `OfferGoneCard`), so it extends the
  checkout look instead of adding a new one.
- Minus: a new `DraftStub` component (and a `ReceiptDiff`) to build, test and keep in sync with the ticket.
- Minus: on resume the price approval leaves `PriceChangeDialog` for an in-page card; the e2e path
  `#price-change-continue` needs a twin id on the new button.
- Minus: the stub in the leave dialog makes it taller; at 390 × 667 the dialog must scroll inside (Radix already does).

### Shared components touched on port
New: `reservation/draft-stub.tsx`, `reservation/receipt-diff.tsx`, `reservation/resume-check-card.tsx`.
Changed: `reservation/booking-dialogs.tsx` (LeaveConfirmDialog body + third action), `reservation/itinerary-summary.tsx`
or the v3 ticket (save row at the tear line), `reservation/mobile-total-bar.tsx` (save in the top line),
`reservation/offer-gone-card.tsx` (compact variant for results), `account/transactions-settings.tsx` (section above
tabs, TripPass reused), `flights/history/recent-searches.tsx` (glass stub row), results page header slot.
`messages/*/domains/flights.json`.

---

## Concept C — `quiet-autosave` (save is a status, changes are marked where they happen)

### Layout principle
No new surfaces. Once the customer saves, the booking keeps itself, so saving stops being a task and becomes a
**status** that lives in the page frame next to the stepper ("Saved · 2 min ago"), and leaving a booking that is
already saved needs no warning: it shows an undo toast instead. The three-choice dialog stays for the moments where
something can still be lost (not saved yet, or a guest). On resume nothing is listed in a separate box: each change is
**marked at the place it lives** (the struck price on the total, "was 15:45" on the leg, a removed-seat note in the
extras step), a slim status line at the top counts them, and the approval is the step's primary button itself
("Continue at SAR 1,310"). Drafts sit where related things already live: as the first row of "Recent searches" on home,
as a strip on results, and as a "Continue where you left off" rail on the account home.

### 1. Leave dialog (mobile 390)
```
not saved yet (or guest): the three-choice dialog, compact
+--------------------------------------+
|  [bookmark]  Leave this booking?     |   title row with icon, start-aligned
|  Save it and finish later on any     |
|  device. Saving doesn't hold the     |
|  price or the seat.                  |
| [ Stay ]        [ Save and leave   ] |   one row: secondary + primary
|          Leave without saving        |
+--------------------------------------+

already saved (signed in): no dialog, the page changes and a toast appears
+--------------------------------------+
| (check) Booking saved · RUH -> IST   |   toast, 6 s, role=status
|         [ Undo leave ]  [ Discard ]  |
+--------------------------------------+
```
- "Discard" in the toast deletes the draft with its own undo; "Undo leave" goes back to the same step.
- The guest always gets the dialog (a device-only draft is easy to lose).

### 2. Save control + saved state
```
desktop: status chip on the stepper row (top of the step column, always visible)
  ( 1 Passengers )--( 2 Extras )--( 3 Review )--( 4 Payment )          [bookmark] Save for later
                                                                         [check] Saved · 2 min ago v
                                                    popover on click:  +------------------------------+
                                                                        | In Unfinished bookings until |
                                                                        | 20 Jan. Changes save on their|
                                                                        | own. Price and seat not held.|
                                                                        | Open list ·  Delete          |
                                                                        +------------------------------+
mobile 390: under the one-line trip summary
  RUH -> IST · 20 Jan · 2 travellers
  [check] Saved · 2 min ago
```
- Chip text crossfades "Saving…" → "Saved · now" (one `role="status"`). Error: "Not saved · Try again".
- The popover holds the "does not hold" line and the delete action, so the frame stays one line.

### 3. Resume: checking (mobile 390)
```
+--------------------------------------+
|  RUH -> IST · 20 Jan · 2 travellers  |
| +----------------------------------+ |
| | (spin) Checking your flight with | |   slim status line, role=status
| |        the airline...  [=====--] | |
| +----------------------------------+ |
| +----------------------------------+ |
| | Passengers (filled, inert,       | |   the step is already drawn with the
| | 60% opacity)                     | |   saved data; nothing jumps when the
| |  Mohammed Alharbi  ...           | |   answer arrives
| +----------------------------------+ |
+--------------------------------------+
```

### 4. Changes notice + approval (mobile 390)
```
+--------------------------------------+
| (i) 3 changes since you saved ·      |   status line becomes the summary
|     Show where                       |   "Show where" jumps through the marks
+--------------------------------------+
| Passengers ...                       |
| ...                                  |
| fixed bottom bar                     |
| +----------------------------------+ |
| | ~SAR 1,240~  SAR 1,310   was ^   | |   total marked in place
| | [ Continue at SAR 1,310        ] | |   the approval IS the primary button
| |   See other flights              | |
| +----------------------------------+ |
+--------------------------------------+
in the price details sheet / ticket pane:
|  XY 123  RUH 16:20 (was 15:45)  ->  IST 20:30     |   leg marked in place
|  Seat 14A  removed · no longer available           |
```
- Each mark is a soft `bg-info-soft` highlight on the changed value that fades once (1.2 s; static under reduced motion)
  plus the "was" text, so it never relies on colour.
- Fare brand: the fare line in the ticket shows "Economy Light → Economy Classic" and the button reads
  "Continue with Economy Classic".

### 5. Gone → results (mobile 390)
```
+--------------------------------------+
| (!) Your saved flight XY 123 is no   |   the banner strip in its "gone" state
|     longer sold. Same search and     |
|     filters below; passengers kept.  |
|     Delete saved booking        (x)  |
+--------------------------------------+
| [chips]                              |
| +----------------------------------+ |
| | Closest to your saved flight     | |   tag on results with the same airline
| | flynas XY 125 · 17:10 · SAR 1,290| |   or nearest departure; the original
| +----------------------------------+ |   sort is NOT changed
```

### 6. Account list (desktop 1440) — a rail on the account home and on "My trips"
```
+--------------------------------------------------------------------------------------------------+
| Continue where you left off                                               View all (2)  < >     |
| +-------------------------------+ +-------------------------------+ +--------------------------+ |
| | RUH -> IST       ( Ready )    | | CAI -> JED     ( Price up 70 )| |  (empty slot hidden)     | |
| | Mon 20 Jan · 2 adults         | | Fri 3 Jan · 1 adult           | |                          | |
| | Stopped at: Extras            | | Stopped at: Payment           | |                          | |
| | SAR 1,240 · not held          | | ~SAR 980~ SAR 1,050           | |                          | |
| | Saved 2 h ago · until 20 Jan  | | Saved yesterday · until 3 Jan | |                          | |
| | [ Continue ]            ...   | | [ Continue ]            ...   | |                          | |
| +-------------------------------+ +-------------------------------+ +--------------------------+ |
+--------------------------------------------------------------------------------------------------+
```
- Compact cards (rounded-2xl, `bg-card border-border`), delete in the `...` menu with an undo toast. "View all" opens
  `/account/unfinished` with the same cards in a grid and the empty state.
- Mobile: horizontal scroll with snap, 85 % card width.

### 7. Banner (desktop 1440)
```
home: the first row of the Recent searches block under the search bar (glass)
  RECENT SEARCHES                                                     See all
  +----------------------------------------------------------------------------------+
  | [bookmark] Unfinished · RUH -> IST · 20 Jan · 2 adults · Extras  [ Continue ] (x) |
  +----------------------------------------------------------------------------------+
  | RUH -> DXB · 12 Feb · 1 adult                                    SAR 640     (x)  |
results: a one-line strip above the list (card tone), same content
```

### Trade-offs
- Plus: fewest interruptions: one dialog only when needed, no modal on resume, no extra box to read.
- Plus: changes cannot be overlooked at the moment of paying, because the button says the new price.
- Plus: drafts reuse places people already look (recent searches, account home).
- Minus: it changes *when* the owner's three-choice dialog appears (not for an already-saved signed-in booking); this
  needs the owner's explicit OK.
- Minus: changes are spread across the page; on a phone the ticket is in a sheet, so "Show where" has to open it. A
  customer can accept a new price by pressing the button they always press, which is honest (the label says it) but
  less deliberate than a separate acceptance.
- Minus: the status chip adds an element to the stepper row of the approved v3 frame (the most crowded line).
- Minus: mixing drafts into Recent searches blurs "a search" and "a booking with my passengers".

### Shared components touched on port
`reservation/booking-dialogs.tsx`, `reservation/step-navigation.tsx` (chip slot), `reservation/itinerary-summary.tsx`
and `mobile-total-bar.tsx` (in-place marks, CTA label), each step for in-place marks (`steps/*`), a toast with actions
(`sonner` is already used for errors), `flights/history/recent-searches.tsx` (draft row), `account/account-shell` /
account home (rail), new `/account/unfinished` route, results card tag. `messages/*/domains/flights.json`.

---

## Comparison

| | A `same-parts` | B `stub-receipt` | C `quiet-autosave` |
|---|---|---|---|
| Principle | reuse existing parts verbatim | one stub object; changes as a receipt diff | save as status; changes marked in place |
| Modals on resume (worst case) | 2 (checking, price) | 0 | 0 |
| Leave dialog | 3 buttons, today's shell | 3 buttons + stub of what is kept | 3 buttons only when unsaved/guest; else undo toast |
| Change visibility | bullet list | every change + "unchanged" in one card | spread, marked where each lives |
| Approval | `PriceChangeDialog` | one accept button in the diff card | the primary button |
| Account | 5th tab in My trips | section above the tabs | rail on account home + own page |
| Banner | glass row / card row | mini stub | first row of Recent searches |
| New components | none | 3 | 1 (chip) + marks in many files |
| Port size | S | M | L (touches every step) |
| Owner decisions | all kept | all kept (resume approval moves into the page) | needs OK on when the dialog shows |

## Recommendation: B `stub-receipt`

1. **It is the checkout's own language.** The approved checkout (v3 live ticket), the approved e-mail (v8 boarding
   stub) and today's `OfferGoneCard` already draw bookings as passes with tear lines. B extends that; A ignores it and
   C spreads small marks that have no single shape.
2. **It solves the hardest moment best.** A resume with a price rise, a time change and a removed seat is one card with
   one decision in B, two modals and a bullet list in A, and five scattered marks in C.
3. **It keeps every owner decision exactly**, including the three-choice dialog, and adds the "what will be kept" stub
   that makes "save and leave" trustworthy, with "not held" written on the stub itself.
4. **Risk stays contained**: three new reservation-only components; shared primitives (Dialog, Notice, TripPass
   layout) are reused, not restyled.

Worth borrowing into B from the others: A's footer text-button fallback for the current (pre-v3) frame, and C's
"Closest to your saved flight" tag on results and the struck old price kept in the ticket after acceptance.

## Open questions for the owner

1. **Frame**: build the versions inside the approved checkout v3 (live ticket, not ported yet) or today's develop
   checkout? Recommended: v3, since drafts ship after it; B's save row then sits at the ticket's tear line.
2. **"Pending" tab**: My trips already has a "pending" tab for live unpaid checkouts. Should saved bookings live next
   to it (B: section above the tabs), replace what "pending" shows for unpaid checkouts, or be a separate tab (A)?
3. **C only**: may an already-saved booking leave without the dialog (undo toast instead)?
4. **B only**: on resume, may the price-rise approval sit in the changes card instead of `PriceChangeDialog`
   (mid-booking changes keep the dialog)?
5. **Name**: "حجوزات لم تكتمل / Unfinished bookings" and "حجز محفوظ / saved booking", never "مسودة"; agreed?
6. **Banner on results for another route**: show the generic banner, or show it only on the home page and on results
   for the same route?
7. **Expired cards**: keep showing "No longer kept" with "Search the same trip" until the daily cleanup, or hide them
   at once?
