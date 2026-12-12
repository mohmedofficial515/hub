# Review — web/traveller-form/v9-live-document   (2026-11-30)

Reviewer: independent UX critic (did not design this version). Scope: the v9 dialog and the kit's new
`appearance: 'document'` look (`../kit/field.tsx`, `text-field.tsx`, `select.tsx`, `date-field.tsx`, `country-select.tsx`).

**How this was tested**
- Lab frame `http://127.0.0.1:7320/lab/frame-web.html#/traveller-form/v9-live-document?…`, driven by my own headless
  Playwright Chromium scripts (the shared MCP browser was not used). Cairo loaded (`document.fonts.ready`).
- Matrix: 1440×900, 1366×768, 1280×800, 1024×768, 768×1024, 390×844 × `ar`/`en` × light/dark (22 captures `review/m-*`).
  Scenarios `add`, `edit`, `fail`; passport and ID card, front and back; reduced motion.
- Keyboard-only walks (Tab and the Enter path), focus tracking after every flip / list choice / paste / save,
  `ariaSnapshot()` of the dialog (1440) and the phone map (390), contrast computed from the computed colours,
  `getBoundingClientRect` for zone, popover and target sizes, a `PerformanceObserver` for layout shift on errors.
- Source read against the Vercel Web Interface Guidelines and the v7 review.
- Out of scope by owner decision: the *presence* of the age and validity chips on the paper (their look is judged).

## Scores (1–5)

| Area | Score | Verdict |
|---|---|---|
| Hierarchy | **4** | The document is unmistakably the form; the chrome is quiet and the footer always says what is next. Diluted by the issuing state printed five times (header code, header name, zone, Authority, MRZ) and chips parked far from their dates. |
| Clarity | **3** | Good guidance (subtitle, start pulse, "Next: Surname", short error pills, a real "why we ask"). But the paper prints an issuing state the customer never chose, a mistyped MRZ fills wrong data silently, and "Authority" is just the country again. |
| Accessibility | **2** | Named radiogroups, no-shift errors, first-error focus with flip, a sheet that now takes focus and returns it. But focus is dropped to `<body>` / the dialog after a successful MRZ paste, after changing Type on the paper, during save and after "keep editing"; the calendar cannot be reached by keyboard at all; phone map zones do not announce their values. |
| Responsiveness | **3** | True ratios everywhere, no horizontal overflow, no dialog scroll on any desktop size. But on the most common laptop sizes the document uses ~55 % of the dialog width with 300 px blank gutters and 9.7–11 px captions; on phones captions are 5.4 px and values 8.7 px. |
| Visual polish | **4** | Handsome, restrained, convincing in light and dark; MRZ exact with check digits; flip and morph are smooth and reduced motion crossfades. Slips: chips outsized on phones, a floating hint that covers the next row and hides behind the calendar, the paste box crossing the printed frame, `···` that reads as a menu. |

## Findings, ranked

### Blocker

**1. Keyboard focus is lost in four flows, twice to `<body>` (outside the modal).**
The owner asked for "focus never lost after flip or after choosing from a list". Verified at 1440 ar/en:

| Flow | Where focus lands | Cause |
|---|---|---|
| Paste or type valid MRZ lines in the passport back paste box | `<body>` | `page.tsx:184` turns the paper to the front 650 ms later; the textarea's face becomes `inert` while it holds focus. |
| ID back: "Try an example" / paste | the dialog container | `mrz-band.tsx:179` unmounts the textarea (`setPasting(false)`) and the face turns. |
| Choose "ID card" in the **Type** zone on the paper, Enter | the dialog container | `doc-bits.tsx:175` calls `next()` while `AnimatePresence` swaps the document; the query in `page.tsx:154` can hit the exiting page. |
| Save (`?scenario=fail`) | `<body>` while saving, the dialog after the failure | `page.tsx:521` disables the focused Save button; nothing refocuses "Try again". |
| Escape on "Discard changes?" | `<body>` | The AlertDialog has no trigger to return to. |

- **Why it matters:** WCAG 2.4.3. A keyboard or screen-reader user is thrown back to the start of the tab order
  right after the most "magic" moments (paste, morph), and lands *outside* the modal in two cases.
- **Evidence:** `review/mrz-1440-ar-filled.png`, `review/id-1440-ar-after-example.png`, `review/fail-1440-ar-failed.png`, `review/discard-1440-ar.png` (focus logs in the test notes).
- **Fix:**
  - After an MRZ fill, flip, then focus the first filled zone on the front, or the first zone still needing review, with `focusZone()`.
  - After a Type change, wait for the new face before focusing: run `focusZone` in a `useEffect` keyed on `documentType`, or query `[data-doc-frame]` after `onExitComplete`.
  - Keep Save focusable while saving (`aria-disabled` + ignore clicks instead of `disabled`), then focus "Try again".
  - Give `AlertDialog.Content` `onCloseAutoFocus={(e) => { e.preventDefault(); lastFocused.current?.focus(); }}`.

### Major

**2. The calendar cannot be reached by keyboard (a regression from v7).**
- **Where:** `kit/date-field.tsx:356-363`, in the dialog, document appearance (verified at 1440 ar). The phone sheet shows the same symptom (`phone-390-ar-sheet-calendar.png`, Escape returns to the trigger).
- **What happens:**
  - Alt+↓ in the date line opens the calendar, but focus stays in the input.
  - Enter on the calendar button opens it, but focus stays on the button; a second Enter closes it.
  - Tab closes the calendar and moves to the next zone. No year, month or day can be reached.
  - Pressing Enter "to pick" while it is open moves to the next zone (the Zone's Enter-to-next).
- **Cause (likely):** the grid's `focus()` runs in the child effect before the Popover's FocusScope has taken over
  from the Dialog's trap, so the trap pulls focus back.
- **Also:** the date's floating hint stays drawn and pokes out from behind the calendar (`cal-1440-ar-trigger-enter.png`).
- **Fix:**
  - Defer the focus with `requestAnimationFrame` (as `select.tsx:236` already does).
  - Hide the zone hint while the popover is open.

**3. The paper prints an issuing state the customer has not set.**
- **Where:** `passport.tsx:68,73,93` and `id-card.tsx:223` (`issuer = v.issuingCountry || v.nationality`); `mrz.ts` uses the same fallback.
- **What happens:** with only a nationality chosen, these show EGY, but the Issuing state zone still shows the `CODE` placeholder and the value saved is empty:
  - the header flag + `EGY` and the name `EGYPT`;
  - "Authority EGYPT";
  - MRZ line 1 `P<EGY…`.
- **Why it matters:** the customer reads "issuing state: Egypt" on their document and moves on. A dual national with a
  passport from the other country never notices the zone is empty, or wrong.
- **Evidence:** `review/kbd-1440-ar-dob-typed.png`.
- **Fix:** print the issuer only from `issuingCountry`. Until it is set, show the empty flag box and `<<<` in the MRZ, or
  show the nationality in the issuing zone as a *suggestion* chip ("EGY? · confirm") that one click accepts.

**4. A mistyped MRZ fills wrong data without a warning.**
- **Where:** `kit/traveller.ts:152-189` (`parseMrz` never checks the ICAO check digits); `parts/mrz-band.tsx:50-72`.
- **What happens:** I changed one birth digit (`880312` → `890312`) and left the check digits unchanged. The paste
  filled "12 MAR 1989" and said "filled". Typing 88 characters from a passport by hand is exactly where typos happen.
- **Why it matters:** a wrong date of birth or document number is found only at check-in.
- **Fix:**
  - Verify the document-number, birth, expiry and composite check digits (the builder in `parts/mrz.ts` already computes them).
  - On a mismatch, fill nothing and name the line and field ("line 2: date of birth does not match its check digit").
  - Also: two short lines of non-MRZ text get no message at all, because the reader keeps waiting for a third line (`mrz-1440-ar-invalid.png`). After 2 lines that start with neither `P`, `I`, `A` nor `C`, say "these are not document lines".

**5. On common laptop sizes the document is small and the dialog mostly empty.**

| View | Dialog width | Document width | Share | Captions | Values |
|---|---|---|---|---|---|
| 1366×768 add | 1316 | 739 | 56 % | 11.1 px | 18 px |
| 1366×768 edit | 1316 | 643 | 49 % | 9.7 px | 15.7 px |
| 1280×800 edit | 1232 | 690 | 56 % | 10.4 px | 16.8 px |

- **What happens:** gutters of 290–330 px on each side stay blank. The edit-mode saved bar alone costs ~60 px of height,
  which is ~85 px of document width.
- **Why it matters:** the owner wants "full width" and easy reading; the Arabic half of a caption at 9.7 px of Cairo is
  hard to read, and these are the most common laptop viewports.
- **Evidence:** `review/m-1366-ar-light.png`, `review/edit-1366-ar.png`, `review/edit-1280-ar-light-front.png`.
- **Fix (keep "no scroll"):** reclaim height.
  - Header 77 → ~60 px below 900 px height (title only, subtitle as the footer's first status).
  - Footer 74 → ~60 px.
  - Desk padding 24 → 12 px.
  - Move the saved-document bar into the footer status row or the header.
  - Together that gives ~+90 px of height at 1366×768, so ~+130 px of document width.
  - Optionally, at ≥1280 px wide and <900 px tall, show the passport as an open **spread** (data page + observations
    page side by side). That is a real passport, needs no flip, and uses the gutters.

**6. On phones the map cannot be read.**
- **Where:** `doc-bits.tsx:159,203` (`max(7px, …)` on the zone, then `text-[0.62em]` for the caption).
- **What happens:**
  - At 390 px, captions compute to **5.4 px** and values to 8.7 px. v7 finding 7 (7 px captions) is back and worse.
  - In the empty state the map shows only captions, because placeholders are not printed in map mode.
  - In edit mode the age and validity chips (`max(10px,…)`) are *bigger* than the date they annotate
    (`edit-390-ar-light-front.png`).
  - Under the CTA, ~300 px of the screen stays empty.
- **Why it matters:** the map's job is orientation and "check your name letter by letter". At 5–9 px it can do neither.
- **Evidence:** `review/m-390-ar-light.png`, `review/edit-390-ar-light-front.png`, `review/phone-390-ar-sheet-typing.png`.
- **Fix:**
  - Put the floors on the parts, not the zone: caption ≥ 8 px, value ≥ 11 px (the zone grows within its row).
  - On phones, print captions in the page language only (half the length).
  - Scale chips with the value (`0.55em`, no 10 px floor) below `md`.
  - Use the free space under the CTA for a short read-back of name, number and dates at 14 px. It is not a second form, only what the airline will read.

**7. Phone map zones do not announce what they hold.**
- **Where:** `doc-bits.tsx:194` (`aria-label={name}` on the map button).
- **What happens:** `aria-label` replaces the content, so VoiceOver/TalkBack read "اسم العائلة، زر" with no "ABDELRAHMAN",
  no "empty", and (on most readers) no invalid state. A blind user must open every sheet to learn what is filled.
- **Evidence:** the aria snapshot (test notes).
- **Fix:** `aria-label={`${name}: ${valueText || t.empty}`}` plus `aria-describedby` → the error text when invalid. Or drop
  `aria-label` and let the (page-language) content name the button.

### Minor

**8. Screen-reader names in the Arabic UI are English-first.**
- **Desktop zones:** named "Surname / اسم العائلة", "Date of birth / تاريخ الميلاد" (the label string has no `lang` runs).
- **The paper groups:** named `PASSPORT · front`, `IDENTITY CARD · back`.
- **Fix:** name controls in the page language via `aria-label` (keep the bilingual caption visible), and translate the group names.

**9. v7 finding 15 is back in the phone sheet.** Comboboxes are named "الجنسيةاختياري" and "الصلة بصاحب الحساباختياري"
(`kit/field.tsx:114`).
- **Fix:** a space or `sr-only "، "` before the optional pill, or move "optional" to `aria-describedby`.

**10. A floating hint covers the row below.**
- **Where:** `kit/field.tsx:99-104`.
- **What happens:** while the date of birth is focused, its readout ("الأحد، 18 يوليو 1993") sits over the expiry zone's
  calendar button and the Authority caption (`kbd-1440-ar-dob-typed.png`). Arabic hints anchor at the zone's *end*
  because `start-0` follows the hint's own `dir="auto"`.
- **Fix:** anchor with a physical `left-0` (the paper is LTR), and give the hint `pointer-events-none` with a small
  opacity, or place it above the zone when the next row is a zone.

**11. ID card: with an error, the Sex caption truncates to "Sex / …".**
- **Where:** `id-card.tsx:255` (11 mm zone) with the error pill in the caption row (`id-1440-ar-front-errors.png`, `id-1024-ar-front-errors.png`).
- **Fix:** on zones narrower than ~16 mm, show the pill only as the danger outline plus an icon, with the text in `title`
  and `aria-describedby`. Or widen Sex to 13 mm and take it from Nationality.

**12. "Authority / جهة الإصدار" just repeats the country.**
- **Where:** `passport.tsx:92`, `id-card.tsx:248`.
- **What happens:** a real page prints an issuing office there, not the state. With the header name, the issuing zone,
  the nationality and the MRZ, "EGYPT" appears five times on one page.
- **Fix:** drop the Authority zone. Its slot (93,52.6) is a good home for the validity chip, so the chip can sit next to
  its date instead of being pushed to the line's end.

**13. Chip placement and look.**
- **Desktop:** the chip is pinned to the far end of the date line, next to the calendar icon, ~150 px from the date it
  qualifies (`mrz-1440-ar-after-fill-front.png`).
- **Phones:** chips outgrow the value (finding 6).
- **Fix:**
  - Place the chip right after the printed date (`ms-[0.5em]` inside the value run).
  - Size it at 0.55em with no px floor inside `document` appearance.
  - Keep the tones; they pass contrast (light 8.4:1 / 4.8:1, dark 11.1:1 / 9.7:1).

**14. Small document details read as UI.**
- **`···` for an unset issuer:** shown in the header (`passport.tsx:48`, `id-card.tsx:282`) next to an empty grey box, it
  reads as an overflow menu or a loader. Use `<<<` (MRZ filler), or leave it blank with the box dashed.
- **`A12345678` as the number placeholder:** it is the same colour as the captions (4.76:1) and looks like a real
  number. Use `PASSPORT NO.` or `—`, or `ink-subtle` for placeholders while keeping captions at `ink-muted`.

**15. Paste box crosses the printed frame.**
- **Where:** `mrz-band.tsx:313-318`. At 1440 the passport back textarea's outline ends at y 766, over the inner frame
  line at 765, and touches the paper's edge (`kbd-1440-ar-back-mrz-focus.png`).
- **Fix:** end it 1 mm above the band's bottom (`rows * (lineHeight + gap) - gap/2`), or inset the outline (`outline-offset: -0.12em`).

**16. Phone sheet details.**
- **Title repeated:** the sheet title repeats the field label right below it ("اسم العائلة" twice).
- **Picking does not advance:** picking from a list in the sheet keeps focus on the combobox, while desktop moves on
  after a pick. Make a pick advance, as Enter does.
- **"Why we ask" twice:** on the back it is printed inside the paper *and* repeated as a card under it
  (`edit-390-en-dark-back.png`). Keep the card and hide the printed one on the map.

**17. Tablet (768) discoverability and targets.**
- **No visible instruction:** the subtitle is `max-lg:sr-only`, so on an iPad portrait nothing says "type on the
  document". Only the footer "Next" helps. Show the subtitle from `md`.
- **Small inline targets:**

| Control | Size | With hit area |
|---|---|---|
| Typed lines | 24 px tall | the label raises the zone to 41 px |
| Calendar buttons | 22×22 | 30 px |
| Relationship clear | 24×24 | — |
| "Try an example" | 51×18 | 34 px |

- **Fix:** `before:-inset-2.5` on the calendar and clear buttons, and `before:-inset-y-3` on band buttons, so every
  target reaches 44 px.

**18. The "why we ask" box on the back is half empty.**
- **What happens:** in RTL the three lines fill the right ~60 % of a full-width dashed box, with gaps of ~60 px above
  and below (`kbd-1440-ar-after-flip.png`).
- **Fix:** size the box to its content (`w-fit`, centred), or set the reasons as three short columns with their icons on top.

## v7 findings: status

| v7 # | Topic | v9 |
|---|---|---|
| 1 | Sheet does not take focus | **Fixed.** The zone control takes focus; Escape returns to the zone on the map. |
| 2 | Escape discards the form | **Fixed.** "Discard changes?" prompt, and outside clicks do nothing. Focus after "keep editing" is lost (finding 1). |
| 3 | Radiogroups unnamed | **Fixed.** Named Segmented groups. |
| 4 | Calendar keyboard | **Worse:** not reachable at all (finding 2). |
| 5 | Tab trapped in open Select | **Fixed.** Tab closes and returns to the trigger. |
| 6 | Selected text 2.35:1 | **Fixed** in the list and switches. |
| 7 | Phone legibility | **Worse:** 5.4 px captions (finding 6). The landscape clip is gone (one scroller). |
| 8 | MRZ clear over text in RTL | **Fixed.** Clear lives in the caption row. |
| 9 | Date placeholder order in RTL | **Fixed.** Latin `DD / MM / YYYY` in an LTR line; `١٨٠٧١٩٩٣` and ISO paste work (`2030-07-18` → `18 / 07 / 2030`). |
| 10 | Date paste | **Fixed** for ISO. |
| 11 | Muted contrast | **Fixed** on the paper: captions 4.76:1 light / 6.25:1 dark. |
| 12 | Errors shift layout | **Fixed.** 0 px movement, CLS 0. |
| 13 | "اللقب" twice | **Fixed.** Surname / اسم العائلة, Title / اللقب. |
| 14 | English SR names | **Partly fixed:** bilingual English-first (finding 8). |
| 15 | Name runs into "optional" | **Back** in the sheet (finding 9). |
| 16 | ID mode says passport | **Fixed.** TD1 parse, neutral copy. |
| 17 | Flip aria-pressed + label | **Fixed.** Radiogroup. |
| 18 | Targets < 44 px | **Partly fixed:** chrome is 44 px, the document's small buttons are not (finding 17). |

## What is better than the baseline (`v1-baseline`)
- **The whole add flow works with Enter alone:** issuer → number → surname → given names → title (list) →
  nationality (search "egy", Enter) → date → sex (list) → expiry, which turns the paper over to relationship, then
  the MRZ paste box. That is 11 Enters and no mouse, where the baseline had six selects for two dates.
- **Errors:** no layout shift; short pills on the paper; the footer gives "Review 4 lines · Go to the first"; and Save
  from the back turns the paper over and focuses the first invalid zone (`err-1440-ar-light.png`).
- **The MRZ:** it is built live and is exact (check digits match the sample). The paste box sits on the printed pitch
  (textarea `scrollWidth = clientWidth`, no wrap), and TD1 and TD3 are both read, with ID-card morphing.
- **The dark paper:** `surface-2` on the `background` desk reads as an object. All document text passes AA (captions
  6.25:1, values 11.3:1).
- **Popovers** stay anchored to their zones and inside the viewport at 1366, 1024 and 768. The calendar flips above the
  expiry line when there is no room below. Escape closes one layer at a time.
- **Reduced motion:** no pulse, and the flip becomes a 0.2 s crossfade.

## Owner's open questions (reviewer's view)
- **Number in the header row:** keep the printed order. The pulse and the footer start the customer at Surname anyway.
- **The relationship stamp:** make it a button (turn over and open the list). It is the most visible relationship on
  the front, and people will click it.
- **The MRZ placeholder:** keep `ink-subtle` while empty (it is teaching filler), but print the caption row's "paste
  your lines here" hint in `ink-muted`. On the edit scenario the faint filler on the back can look like a missing real
  MRZ.

## Test notes (raw)
- **Tab at 1440 ar:** dialog → type switch → side switch → close → Type → Issuing state → Passport No. → Surname →
  Given names → Title → Nationality → DOB → calendar → Sex → Expiry → calendar → footer "Next" → Cancel → Save
  (wraps). Every stop shows a ring or the zone halo.
- **Focus logs:**
  - MRZ fill → `BODY`.
  - ID example → `DIV[role=dialog]`.
  - Type → ID card + Enter → `DIV[role=dialog]` at 150 ms and at 1050 ms.
  - Saving → `BODY`; failed → `DIV[role=dialog]`.
  - Discard prompt Escape → `BODY`.
- **Calendar:**
  - Alt+↓ → popover open, focus on `INPUT`.
  - Tab → calendar button (still open), Tab → Sex (closed).
  - Enter on the button → open, focus on the button; Enter → closed.
- **Phone 390:**
  - Tap Surname → focus in the sheet input. Enter → Given names. Enter → Title.
  - Picking a title keeps focus on Title.
  - Next ×5 reaches Relationship "11 of 12 · on the back" with the paper turned.
  - Escape → focus back on the map's relationship zone.
  - The sheet's top is at y 567 and the document's bottom at y 385, so the document stays in view.
- **Measures:**
  - Zones are never under 41 px tall from 768 up; there is no horizontal overflow anywhere.
  - Dialog `scrollHeight = clientHeight` from 1024 to 1440.
  - Captions: 13.98 px at 1440, 11.1 px at 1366/1024, 10.1 px at 768, 5.4 px at 390.

## Screenshots (`review/`)
- **Matrix:** `m-{1440,1366,1280,1024,768,390}-{ar,en}-{light,dark}.png` (22)
- **Keyboard:** `kbd-1440-ar-*.png`, `cal-1440-ar-altdown.png`, `cal-1440-ar-trigger-enter.png`
- **Errors and save:** `err-1440-{ar,en}-light.png`, `err-390-ar-light*.png`, `fail-1440-ar-{saving,failed,saved-toast}.png`, `discard-1440-ar.png`
- **ID card:** `id-{1440,1024}-ar-{front-empty,front-errors,back,back-paste,back-example,after-example}.png`
- **MRZ:** `mrz-1440-{ar,en}-{typing,invalid,filled,after-fill-front}.png`
- **Edit:** `edit-1440-ar-dark-*.png`, `edit-1440-en-light-*.png`, `edit-1366-ar.png`, `edit-1280-ar-light-*.png`, `edit-1024-en.png`, `edit-768-ar*.png`, `edit-390-*.png`
- **Phone sheet:** `phone-390-ar-*.png`
- **Popovers:** `pop-{1366,1024,768}-*.png`
- **Motion and hover:** `hover-1440-ar-given.png`, `flip-mid-1440-ar.png`, `reduced-flip-mid-1440-ar.png`, `reduced-id-back-1440-ar.png`, `1440-ar-light-add.png`
