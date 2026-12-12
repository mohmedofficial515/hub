# References — Booking drafts (save a flight booking and resume later)

Research date: 2026-11-30. Scope: Goteav public site (`web`), Arabic RTL + English, teal brand.
Screenshots in this folder were taken headless at 1440x900 and 390x844 with no sign-in, no cookies accepted
and no personal data entered. Results pages were opened by URL only (no form was submitted).

## Job to be done

> A traveller who is part-way through the flight booking wizard (passengers, extras, review, payment) can stop
> without losing anything, find the same booking again later on any device, and learn honestly what changed
> before they pay.

Six pieces are covered: (1) the leave dialog, (2) the permanent "save for later" control, (3) the
"unfinished bookings" list, (4) the home/results banner, (5) the resume notice for changes or a flight that no
longer exists, (6) recovery after a sign-in or sign-up interrupts the booking.

---

## Reference table

| # | Product / source | Pattern | Why it works | Fit for Goteav |
|---|---|---|---|---|
| R1 | **Trip.com flights home** (EN + AR, verified live) — `ref-tripcom-flights-home-recent-desktop.png`, `ref-tripcom-flights-home-recent-ar-desktop.png`, `ref-tripcom-flights-home-recent-mobile.png` — https://www.trip.com/flights/?locale=ar-XX | After one search, the flights home shows a **"Recent searches" card** under the search box: route with arrow, trip type, date, current price in large type, "Last search US$101" beneath it, a close (x), the line "Prices change frequently. Don't miss the best deal!" and a "Book now" button. Arabic version mirrors fully ("عمليات البحث الأخيرة", "آخر بحث SAR 376", "احجز الآن"). On mobile the card does not appear; the search form is only prefilled. | Shows **then vs now price** in one glance, is dismissible, sits where the eye already is (under the search box), and the RTL arrow direction is correct. | Strong template for piece 4 (banner) and the card in piece 3. Drop the urgency line (mild pressure copy). Goteav should show it on mobile too, not only desktop. |
| R2 | **Almosafer (Arabic-first, verified live)** — `ref-almosafer-home-recent-desktop.png`, `ref-almosafer-home-recent-mobile.png` — https://www.almosafer.com/ar | Returning to home after a search keeps the **last search prefilled** (RUH, IST, travellers). No explicit "continue" card. On first visit two overlays stack: a country/currency modal in the middle and a cookie bar at the bottom. | Prefill is a quiet, zero-UI resume. The stacked overlays show what to avoid: on mobile the page is almost fully covered before the user does anything. | Prefill is a cheap win for the results banner. The stacked overlays are an anti-pattern: Goteav's resume banner must never be a modal and must not stack with other overlays. |
| R3 | **GOV.UK One Login — "Save and complete later"** (verified) — `ref-govuk-onelogin-save-progress-desktop.png` — https://sign-in.service.gov.uk/documentation/design-recommendations/save-progress | A **"Save and complete later" link on every page, under the primary action**. Clicking it goes through sign-in or sign-up, then returns to a task list with a **success panel** confirming the save; an email explains how to resume. If a signed-in user signs out with unsaved work, an interruption screen offers **"Save my progress"** or **"Sign out"**. | The save control is permanent but secondary (a link, not a competing button). Saving is acknowledged in place and by email, so the user trusts it. Sign-out guard uses verb labels, not Yes/No. | Directly maps to pieces 2 and 6. The "success panel on return" is the model for "Saved · 2 min ago". |
| R4 | **UK Ministry of Justice forms — save for later** (verified) — https://mojdigital.blog.gov.uk/2023/10/26/balancing-security-and-usability-to-add-save-for-later-to-moj-forms/ | Guests save with **email + one security answer**; a resume link is emailed. Email link alone was rejected because "anyone with access to your email could use it"; full accounts were rejected as too heavy. Over 1,000 applications saved and resumed. | Shows a middle path between "must have an account" and "anyone with the link". Shared-device risk is taken seriously. | Relevant if Goteav lets guests save: a resume link must not expose passenger passport data on its own. Prefer OTP to the contact the guest typed (Goteav already has an OTP code dialog). |
| R5 | **Nielsen Norman Group — Confirmation dialogs** (verified) — https://www.nngroup.com/articles/confirmation-dialog/ | Use dialogs only for serious or irreversible consequences; "provide response options that summarize what will happen for each possible response"; avoid a default Yes; "If you warn people too much, they stop paying attention"; prefer undo where possible. | Evidence base for the 3-choice leave dialog: verb labels, no default destructive button, undo instead of a second confirm. | Core rule set for piece 1. |
| R6 | **NN/g — Modal and nonmodal dialogs** (verified) — https://www.nngroup.com/articles/modal-nonmodal-dialog/ | Modal is justified "whenever there is a chance that users' work be lost"; "Do not use modal dialogs for nonessential information that is not related to the current user flow"; nonmodal dialogs "are less offensive". | Separates piece 1 (modal is fine: real loss risk) from piece 4 (must be nonmodal: not part of the current flow). | Leave dialog = modal; home/results reminder = inline banner. |
| R7 | **Australian Agriculture Design System — Warn before leaving** (verified) — https://design-system.agriculture.gov.au/patterns/warn-before-leaving | Show a modal when leaving a multi-step form "that doesn't autosave or can't be resumed later"; triggers: nav links, progress steps, browser back, tab close; tab close needs `beforeunload` (browser-native text only). Example copy: "Are you sure you want to cancel?" / "If you cancel, you will lose all information entered." | Explicit about **when not to warn**: if work autosaves, the warning is unnecessary. Also lists every exit trigger. | If Goteav autosaves drafts, the leave dialog can become a light "keep or discard" choice rather than a loss warning. Its example copy is a generic "Are you sure", which NN/g advises against. |
| R8 | **Baymard — Delayed account creation** (verified) — https://baymard.com/blog/delayed-account-creation | Interrupting guests with account creation early made participants hesitate and stop; recommendation: offer it after checkout, and "all of the guest user's information can be automatically saved for the next time they return". Related: 24% abandoned at least one cart due to forced account creation (https://baymard.com/research-articles/make-guest-checkout-prominent). | Sign-in must never be a wall in front of "save"; when it is needed, typed data must survive it. | Piece 6: if saving needs an account, ask for the lightest identity (OTP to the email/phone already typed in the passenger step) and keep every field. |
| R9 | **NN/g — Login walls** (video summary, verified) — https://www.nngroup.com/videos/login-walls/ | Forced registration before access "is only justified in rare cases"; people usually leave rather than climb the wall. | Same lesson as R8 from a different evidence base. | Piece 6. |
| R10 | **Airbnb wishlists** (help article, verified) — https://www.airbnb.com/help/article/338/how-do-i-save-a-favorite-experience-or-place-to-stay | Heart to save; "Wishlist entries are saved with the dates you originally searched"; dates editable later; shared lists with notes and votes; for unbookable saves, check if it is "still available for the same dates". | The saved object keeps its **search context** (dates, guests), so resuming is one tap. Sharing makes the save useful to a family deciding together. | Pieces 3 and 5: a draft must store the full search (route, dates, cabin, passengers, filters) so "back to results with the same search" is exact. Sharing idea feeds Bold idea B. |
| R11 | **Google Flights — Track prices / Tracked flights** (help, verified) — https://support.google.com/travel/answer/6235879?hl=en | Saved routes live on one page (`/travel/flights/saves`); per-item notification toggle and remove; emails when price drops significantly or is "likely to go up", with "an estimate of how much prices are likely to go up and our confidence". | Saved items stay **alive** (they watch price), and changes are explained with numbers, not hype. | Piece 3 "last-seen price" and Bold idea C. Note: Google does not describe the tracked card's in-page price-change display (unverified). |
| R12 | **Expedia Trip Planner — saved items** (help text via search results; page returned 429, partly unverified) — https://www.expedia.com/why/trip-planning , https://www.expedia.com/why/price-tracking | Under Trips, "Saved items" shows what was selected but not booked, next to booked items ("your booked and saved items are all in one place"); a toggle watches price and alerts on change. | Unfinished things live next to real trips, where users already look. | Piece 3 placement: "Unfinished bookings" as a section of "My trips", not a hidden page. |
| R13 | **Emirates "Hold My Fare" / Qatar Airways "Hold my booking"** (official pages via search; Emirates text varies by market, partly unverified) — https://www.emirates.com/kw/arabic/book/about-booking-online/hold-my-fare , https://www.qatarairways.com/en/payment-options/hold-my-booking.html , https://www.emirates.com/media-centre/need-more-time-to-decide-emirates-introduces-hold-my-fare/ | A hold is chosen **at checkout**; Emirates market pages describe a free 24-hour hold (2015 launch: up to 48 h for a fee); Qatar offers 24/48/72 h for a non-refundable fee and cancels if unpaid. | Airlines separate "keep my seat and price" (a hold, time-boxed, sometimes paid) from "remember my choices". | Goteav's draft is the second kind. Copy must say clearly that **a draft does not hold the price or seat**, or it will be confused with these holds. |
| R14 | **Hopper Price Freeze** (third-party press, unverified against official terms) — https://techcrunch.com/2022/06/07/hopper-launches-offerings-more-flexibility-before-during-trips/ , https://help.hopper.com/en_us/price-freeze-for-flights-how-to-redeem-your-price-freeze-ry2fKOtv , FTC complaint context https://www.ftc.gov/node/333933 | Paid lock on a price for days; fee credited to the purchase. FTC complaint alleges the fee was not always credited as promised. | Shows demand for "decide later at this price", and the trust risk when promises are fuzzy. | Out of scope now; a possible later upsell inside the draft card. |
| R15 | **Skyscanner on price changes** (verified article) — https://www.skyscanner.net/flights/advice/do-flight-prices-go-up-the-more-you-search | Prices come live from each provider; when a fare moves, it moved for everyone; Skyscanner says it will clearly display unforeseen changes. | Honest framing of why prices move, without blame. | Tone for piece 5 copy: "The airline changed the fare since you saved", not "Hurry". |
| R16 | **Deceptive patterns: confirmshaming** — https://blog.mozilla.org/en/internet-culture/mozilla-explains/deceptive-design-patterns/ , https://builtin.com/design-ux/confirmshaming , FTC report https://www.ftc.gov/system/files/ftc_gov/pdf/P214800%20Dark%20Patterns%20Report%209.14.2022%20-%20FINAL.pdf | Decline options written to shame ("No thanks, I hate saving money"). | Defines the line Goteav's leave and discard copy must not cross. | Anti-pattern list below. |
| R17 | **ui-ux-pro-max** (local skill data, `--design-system` "travel booking checkout save draft resume", `--domain ux`) | Funnel pattern with progress indicator; "Confirm successful actions — brief success message, not silent success"; "Confirm before delete/irreversible actions"; toasts auto-dismiss in 3–5 s; async status via one `role="status"` atomic message, no focus move; back button must keep history (`pushState`, not `replace`). | Concrete accessibility rules for the saved indicator and the resume notice. | Its colour/typography suggestion (blue + orange, Atkinson) does not apply: Goteav keeps its own teal tokens. |

Not verified live (blocked headless, wrong market, or sign-in required): Booking.com flights (not offered in the
capture location), Kayak and Wego home "recent searches" (redirected to another country site), Google Flights
results (did not load headless), Skyscanner, Expedia, and every in-checkout leave dialog of the airlines. No claim
below relies on what those pages show.

---

## Takeaways for the six pieces

### 1. "Leave this booking?" dialog (stay / save and leave / leave and discard)
- **Show it only when something would actually be lost or needs a decision** (R5, R7). If the draft is already
  autosaved, the dialog is a choice, not a warning; it should not appear at all for exits that keep the draft (e.g.
  opening "My trips" in a new tab).
- **Verb labels that say the outcome** (R5, R3): "Save and leave" (primary, teal), "Stay on this booking"
  (secondary), "Discard booking" (plain text button, neutral or red text, never the default focus).
  No "Yes/No", no "Are you sure?".
- **Name what is being saved** in the body: "RUH → IST · 20 Jan · 2 adults · SAR 1,240. We'll keep your
  passenger details and extras in *Unfinished bookings* for 7 days." (expiry is a product decision).
- **State what a draft does not do**: "Prices and seats aren't held" (R13). This prevents a wrong expectation that
  becomes an angry resume later.
- **Discard is reachable but deliberate**: one click, then an **undo toast** ("Booking discarded · Undo") rather
  than a second confirm (R5).
- **Triggers** (R7): logo, top nav, account menu, step bar going backward is fine (inside the wizard),
  browser back on step 1 of the wizard, tab close. Tab close can only use the browser's native `beforeunload`
  text, so autosave must already have happened before it.
- **Focus**: initial focus on "Stay" or on the dialog title, Esc = stay; RTL order mirrors (primary on the
  inline-end side as elsewhere in Goteav).

### 2. Permanent "save for later" control inside the wizard
- **Secondary, always in the same place** (R3): a text-style button next to or under the primary "Continue"
  in the sticky summary/footer; on mobile inside the sticky bottom bar, not in a kebab menu.
- **Label**: "Save for later" / "احفظ لوقت لاحق". After the first save it becomes a **status + action pair**:
  "Saved · 2 min ago" with a small check icon, still clickable to open "Unfinished bookings".
- **Autosave on every step change**, and on field blur in the passenger step. The manual button then
  means "I'm leaving now", and is followed by a short confirmation panel (R3 success panel) with the link to
  find it again and "Sent to your email/WhatsApp" if a contact exists.
- **Feedback rules** (R17): a single `role="status"` region announces "Saved"; no toast spam on each autosave;
  relative time updates silently; an error state "Not saved · Retry" is shown in the same spot.
- Avoid making it a competing teal button: it would split the primary action on every step.

### 3. "Unfinished bookings" list in the account
- **Lives inside "My trips"** as its own section or tab next to upcoming trips (R12), with a count badge.
- **Card content** (R1, R10, R11): route with direction-aware arrow, dates, cabin, passenger count, airline
  logos, step reached ("Stopped at: Extras"), **last-seen price and current price** ("SAR 1,240 when saved ·
  now SAR 1,310"), saved time, expiry ("Kept until 7 Dec").
- **Status chip** (text + icon, never colour alone, and no coloured side stripes on cards):
  - Valid — "Ready to continue"
  - Price changed — "Price up SAR 70" / "Price down SAR 45"
  - Details changed — "Times or baggage changed"
  - No longer available — "This flight is no longer offered"
  - Expired — "Draft expired"
- **Actions**: primary "Continue booking" (or "See similar flights" when unavailable), secondary "Delete" with
  undo toast. Expired or unavailable cards keep a "Search again" action that rebuilds the original search.
- **Check status lazily**: the price check runs when the list opens; show a skeleton "Checking price…" per card
  instead of blocking the whole list.
- Empty state: one line + "Search flights". No illustration needed.

### 4. "You have an unfinished booking" banner (home + results)
- **Inline, nonmodal, dismissible** (R6, R1). Place it directly under the search box on home and above the
  results list on results pages. Never a modal, never stacked with cookie or currency overlays (R2 anti-pattern).
- **Content** (R1): route, date, passengers, step reached, last-seen price; buttons "Continue" and a close (x).
  If more than one draft: "You have 2 unfinished bookings · View all".
- **Dismiss = hide for this draft on this device**, not delete. Say it in the tooltip/aria-label:
  "Hide reminder (your booking stays saved)".
- **On results for the same route** the banner can be specific: "You were booking the 15:45 flynas flight on
  this route. Continue". On a different route it should be calmer or hidden.
- Mobile must show it too (Trip.com drops it on mobile, R1); make it a compact one-line strip.
- Avoid R1's urgency line ("Don't miss the best deal!").

### 5. Resume: what changed, and the flight that no longer exists
- **Re-price and re-validate before showing the step**, then show **one info notice at the top of the step**
  (not a modal unless the total went up, which needs explicit acceptance before payment).
- **List changes as a small diff** (old → new) grouped by type: price (with direction and amount), times,
  baggage allowance, fare brand/conditions, extras no longer available (and that they were removed from the
  total). Unchanged items are not listed. Tone per R15: "The airline changed…", no blame, no urgency.
- **Price down** is good news: say it plainly and update the total; no action needed.
- **Price up / conditions worse**: require one deliberate "Continue with new price" before the payment step;
  offer "See other flights" with the same search.
- **Flight gone**: full-width state in place of the wizard: "This flight is no longer available" + one
  sentence why (sold out / schedule change / fare withdrawn, if known) + primary "See flights for the same
  search" that opens results **with the same search and filters** (R10 stores search context), and a note
  "Your passenger details are kept; you won't have to type them again". Secondary: "Delete draft".
- Passenger details, contact and passports must survive a re-selection of another flight on the same search.

### 6. Recovery after sign-in / sign-up interrupts the booking
- **Never wall the save** (R8, R9). If saving needs an identity, use the lightest one: an OTP to the email or
  phone the user already typed in the passenger step, inside a dialog over the wizard (R6: modal allowed to
  collect info needed to continue).
- **Return to the exact step and scroll position**, with every field and selected extra intact; confirm with
  the R3 success panel ("Signed in · your booking is saved").
- **Merging**: if the account already has a draft for the same flight, keep the newer one and say so.
- **Guest resume from another device**: emailed/WhatsApp link that opens a code check before showing
  passenger data (R4: link alone is not enough on shared devices).
- Keep browser history sane (R17): sign-in steps use history entries that "Back" can leave without dropping
  the user on step 1.

---

## Recurring patterns (ranked by evidence)

1. **Save is secondary and always in the same place, success is confirmed in place** — R3, R4, R17.
2. **Saved things keep their full search context and resume in one tap** — R1, R2, R10, R11.
3. **Then vs now price shown together, honest change wording** — R1, R11, R15.
4. **Dialogs only for real loss, verb-labelled outcomes, undo over double confirm** — R5, R6, R7.
5. **Identity is asked late and lightly; typed data survives sign-in** — R3, R8, R9, R4.
6. Unfinished items live next to real trips — R12, R10.

## Bold ideas worth testing

**A. "Nothing to lose" exit: autosave first, then make leaving quiet.**
Because the draft autosaves at every step, leaving needs no warning for signed-in users. Replace the modal with a
small bottom sheet that appears after they leave the wizard: "Booking saved · Continue · Discard" with undo.
The 3-choice dialog stays only for guests whose draft would not follow them to another device. Why for Goteav:
fewer modals in an Arabic mobile-first audience that already meets currency and cookie overlays on competitor
sites (R2), and NN/g's warning-fatigue finding (R5).

**B. "Send this booking to…" — finish on another device or by someone else.**
In the save confirmation, offer "Send to my WhatsApp" and "Send to someone to pay". The link opens the draft
after a code check (R4). Gulf and Egyptian bookings are often decided or paid by a family member; Airbnb shows
the value of shared saves (R10). Goteav already has the WhatsApp booking card and short links, so this reuses
existing parts rather than adding a channel.

**C. The draft is also a price watch.**
Every unfinished booking quietly tracks its own fare. The card shows a tiny "since you saved" line
(SAR 1,240 → 1,190, down 4%) and, with permission, a single notification when it drops or is about to
disappear — never on every move (Google and Expedia both use thresholds, R11, R12). This turns a passive list
into a reason to come back, without countdown pressure.

**D. "What changed" as a receipt diff, not an alert.**
On resume, render the changes as the booking receipt itself with old values struck through and new values
beside them (times, baggage, fare brand, total). One line on top summarises ("2 changes since 26 Nov"), and the
user accepts once. It matches Goteav's boarding-stub/receipt visual language from the e-mail redesign and makes
changes impossible to miss without red banners.

## Anti-patterns to avoid

- **Guilt or shame copy** on discard or leave ("No thanks, I'll pay more") — confirmshaming (R16).
- **Urgency stuck to reminders** ("Prices change frequently. Don't miss the best deal!", R1) — reads as
  pressure, and wrong when the price dropped.
- **Hidden or disguised discard** (only in a kebab, or styled like body text without a target), or making
  "Save and leave" the only visible exit.
- **"Are you sure?" with Yes/No** — no outcome named (R5, R7 example copy).
- **Modal reminders on page load**, or stacking a reminder with cookie and currency overlays (R2 mobile capture).
- **Account wall before saving** (R8, R9), or losing typed passenger data after sign-in.
- **Implying a draft holds price or seat** — confuses it with airline holds (R13) and breaks trust on resume.
- **Silent repricing**: changing the total on resume without listing what changed (Baymard: changes must
  appear instantly and close to their cause, https://baymard.com/blog/apply-changes-instantly-and-close-by).
- **Colour-only status chips** and coloured side or top stripes on draft cards (Goteav owner rule).

## Screenshots in this folder

| File | What it shows |
|---|---|
| `ref-tripcom-flights-home-recent-desktop.png` | Trip.com "Recent searches" card with current and last-search price, close (x), "Book now" |
| `ref-tripcom-flights-home-recent-ar-desktop.png` | Same card in Arabic RTL (correct arrow direction, SAR) |
| `ref-tripcom-flights-home-recent-mobile.png`, `ref-tripcom-flights-home-recent-ar-mobile.png` | Mobile: no card, only the prefilled search form |
| `ref-tripcom-results-desktop.png` | Trip.com results opened from the same search (context for the card) |
| `ref-almosafer-home-recent-desktop.png` | Almosafer Arabic home with last search prefilled, plus currency modal and cookie bar |
| `ref-almosafer-home-recent-mobile.png` | Same on mobile: two stacked overlays covering the page (anti-pattern) |
| `ref-almosafer-results-desktop.png`, `ref-almosafer-results-mobile.png` | Almosafer Arabic results for the same search (RTL reference) |
| `ref-govuk-onelogin-save-progress-desktop.png` | GOV.UK One Login "Save and complete later" pattern page (full page) |

## Sources

- Trip.com flights home (AR): https://www.trip.com/flights/?locale=ar-XX&curr=SAR
- Trip.com flights home (EN): https://www.trip.com/flights/?locale=en-XX&curr=USD
- Trip.com results: https://www.trip.com/flights/showfarefirst?dcity=ruh&acity=ist&ddate=2027-01-20&triptype=ow&class=y&quantity=1
- Almosafer (AR): https://www.almosafer.com/ar , results https://www.almosafer.com/ar/flights/RUH-IST/2027-01-20/Economy/1Adult
- GOV.UK One Login, save progress: https://sign-in.service.gov.uk/documentation/design-recommendations/save-progress
- MOJ Digital, save for later: https://mojdigital.blog.gov.uk/2023/10/26/balancing-security-and-usability-to-add-save-for-later-to-moj-forms/
- NN/g, Confirmation dialogs: https://www.nngroup.com/articles/confirmation-dialog/
- NN/g, Modal and nonmodal dialogs: https://www.nngroup.com/articles/modal-nonmodal-dialog/
- NN/g, Login walls: https://www.nngroup.com/videos/login-walls/
- Agriculture Design System, Warn before leaving: https://design-system.agriculture.gov.au/patterns/warn-before-leaving
- Baymard, Delayed account creation: https://baymard.com/blog/delayed-account-creation
- Baymard, Guest checkout prominence: https://baymard.com/research-articles/make-guest-checkout-prominent
- Baymard, Apply changes instantly and close by: https://baymard.com/blog/apply-changes-instantly-and-close-by
- Airbnb wishlists help: https://www.airbnb.com/help/article/338/how-do-i-save-a-favorite-experience-or-place-to-stay
- Google Flights price tracking help: https://support.google.com/travel/answer/6235879?hl=en
- Expedia trip planning: https://www.expedia.com/why/trip-planning (429 at fetch; text via search snippet, unverified)
- Expedia price tracking: https://www.expedia.com/why/price-tracking
- Emirates Hold My Fare (AR, Kuwait): https://www.emirates.com/kw/arabic/book/about-booking-online/hold-my-fare
- Emirates press release: https://www.emirates.com/media-centre/need-more-time-to-decide-emirates-introduces-hold-my-fare/
- Qatar Airways Hold my booking: https://www.qatarairways.com/en/payment-options/hold-my-booking.html (403 at fetch; terms via search snippet)
- Hopper Price Freeze: https://help.hopper.com/en_us/price-freeze-for-flights-how-to-redeem-your-price-freeze-ry2fKOtv , https://techcrunch.com/2022/06/07/hopper-launches-offerings-more-flexibility-before-during-trips/ , https://www.ftc.gov/node/333933
- Skyscanner on price changes: https://www.skyscanner.net/flights/advice/do-flight-prices-go-up-the-more-you-search
- Confirmshaming: https://blog.mozilla.org/en/internet-culture/mozilla-explains/deceptive-design-patterns/ , https://builtin.com/design-ux/confirmshaming
- FTC dark patterns report: https://www.ftc.gov/system/files/ftc_gov/pdf/P214800%20Dark%20Patterns%20Report%209.14.2022%20-%20FINAL.pdf
- ui-ux-pro-max local data: `search.py "travel booking checkout save draft resume" --design-system`, `--domain ux` queries on save progress, confirmation dialog, notification banner/autosave
