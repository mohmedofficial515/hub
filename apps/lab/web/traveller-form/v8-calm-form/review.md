# Review — web/traveller-form/v8-calm-form   (2026-11-30)

Reviewer: independent UX critic (did not design this version). Scope: the v8 dialog and the shared field kit in
`../kit/` (it will be ported to every form of the site, so kit findings count double).

**How this was tested**
- Lab frame `http://127.0.0.1:7320/lab/frame-web.html#/traveller-form/v8-calm-form?…`, driven by my own headless
  Playwright Chromium scripts (the shared MCP browser was not touched). Cairo loaded (`document.fonts.ready`), machine
  time zone Africa/Cairo.
- Matrix: 1440×900, 1366×768, 1280×800, 1024×768, 768×1024, 390×844 × `ar`/`en` × light/dark (`review/m-*`).
- Real-browser heights: the same widths at the heights a maximised Chrome actually gets on those screens
  (1440×789/741, 1366×657/625, 1280×720/689/657, 1536×864/730), plus 1920×1080 and 2560×1440 (`review/h-*`).
- Scenarios: add, `scenario=edit`, `fail=1`, all 7 errors, MRZ TD3 and TD1 (example, invalid, bad check digits),
  "Other…" relationship, remove passport, discard confirm, save / saving / failed / saved toast.
- Keyboard-only walks, focus-ring crops, axe-core 4.14 (WCAG 2.0/2.1/2.2 AA + best practice) on the dialog in
  ar/en and light/dark, my own contrast probe (placeholders, counters, pills, borders), target-size sweep at 390.
- Source read against the Vercel Web Interface Guidelines.

## Scores (1–5)

| Area | Score | Verdict |
|---|---|---|
| Hierarchy | **4** | Calm and well ordered. Two word-headed groups, a hairline, and rows that truly line up across the groups (names / number, birth / gender / issuer, title / nationality / expiry). Header and footer are balanced. Small rhythm wobble from un-reserved chip rows. |
| Clarity | **3** | Good guidance: "Next: Given names", the error count, the spelled-out date, the saved-passport note, and the retry copy. Undermined by example placeholders that read as filled values, "passport" wording in ID mode, and a UTC "today". |
| Accessibility | **2** | Text contrast now passes everywhere (axe: 0 violations, all muted text ≥4.55:1). But the chips have no visible focus at all, the calendar can't be reached by keyboard, and focus falls to `<body>` after four common actions. |
| Responsiveness | **3** | No horizontal overflow anywhere, and a good phone sheet. "No scroll" holds only when the viewport equals the screen resolution; real 1366×768 and 1280×800 laptops scroll and clip the last row. From 1024 to 1279 the document group is entirely below the fold. |
| Visual polish | **4** | Premium and restrained in both themes, good RTL with mixed Latin, a neat MRZ popover and fill highlight. A few rough spots: 1.5:1 field borders, a "hole"-style selected segment in dark mode, 36–40 px targets. |

## Previous v7 findings: status
| v7 # | Topic | Now |
|---|---|---|
| 1, 7, 17, 19 | Bottom sheet / preview | Gone with the preview. |
| 2 | Escape / backdrop discards the form | **Fixed.** Asks "Discard changes?" with Keep editing focused; outside clicks do nothing; Esc inside a popover closes only the popover. |
| 3 | Radiogroups unnamed | **Fixed** (`aria-labelledby`). |
| 4 | Calendar focus lost | **Not fixed in practice.** See finding 3. |
| 5 | Tab trapped in an open Select | **Fixed.** Tab closes the list and returns to the trigger. |
| 6, 11 | Selected / muted text contrast | **Fixed.** Selected text is 12.6:1. Counters, pills, hints and placeholders are 4.76:1 light / ≥6.95:1 dark. |
| 8 | MRZ clear button over text in RTL | **Fixed.** |
| 9 | RTL date placeholder order | **Fixed.** يوم sits where the day digits land. |
| 10 | Date silently changed on edit or paste | **Fixed.** ISO paste → `18 / 07 / 1993`; a mid-edit no longer re-pads. |
| 12 | Errors shift layout | **Fixed.** −1 to −3 px only. |
| 13 | "اللقب" ambiguity | Gone with the preview. |
| 15 | "الجنسيةاختياري" name | **Still open** (finding 12). |
| 16 | ID mode talks about the passport | **Partly.** The MRZ popover is ID-aware and parses TD1; the rest is not (finding 9). |
| 18 | Targets under 44 px | **Still open** (finding 10). |
| 20 | `transition-all`, 5 simultaneous announcements | **Still open** (finding 12). |

## Findings, ranked

### Blocker

**1. ChoiceChips have no visible keyboard focus.** This is a kit bug that will ship to every form.
- **Where:** `kit/choice-chips.tsx:86-87`. Relationship chips, Gender and Document type, at every width, in both themes.
- **What happens:**
  - Tabbing onto "أنا" / "ذكر" / "Me" / "Male" draws nothing. The computed style is `outline-style: none; outline-color: rgb(2,118,123)`.
  - In Tailwind v4, `outline-none` sets `--tw-outline-style: none`, and `focus-visible:outline-2` then reads that variable, so the outline never appears.
  - The selected Document type segment has a `ring-1` for *selection*, which only looks like focus by accident.
- **Why it matters:** WCAG 2.4.7 / 2.4.11. A keyboard user lands on 3 of the 13 tab stops with no idea where they are, and arrow keys there *change the answer*.
- **Evidence:** `review/focus-chip-ar-light.png`, `review/focus-gender-ar-dark.png`, `review/focus-gender-ar-light.png`. Compare an input or select: `review/focus-title-ar-light.png`.
- **Fix:** use the same language as the other controls.
  - Replace `outline-none` with `outline-hidden`, or drop it.
  - Use `focus-visible:ring-2 focus-visible:ring-action/50 focus-visible:ring-offset-2 focus-visible:ring-offset-card`.
  - Then re-check the radios in both variants.

**2. "No scroll on desktop" only holds when the viewport equals the screen resolution.**
- **Where:** `page.tsx:38-41` (`RHYTHM`) and `:187-228` (vertical clamps). Measured in `ar`, add mode unless noted.
- **What happens:** 1366×768 and 1280×800 are *screen* sizes. With the Windows taskbar and Chrome's tab strip and
  omnibox, a maximised window gets roughly 1366×640–660 and 1280×670–690. There the body scrolls, and the last row
  (Title / Nationality / Expiry) is cut by the footer edge with no scroll cue.

| Viewport | Body scrollHeight / clientHeight |
|---|---|
| 1440×900 / 789 | 581/581 · 554/554, no scroll |
| 1440×741 edit | 569/561, scrolls |
| 1366×657 | 529/488, **scrolls 41 px** |
| 1366×625 | 529/460, **scrolls 69 px** |
| 1280×689 | 532/515, scrolls 17 px |
| 1280×657 | 529/488, scrolls 41 px |
| 1536×730 edit | 566/551, scrolls |

- **Evidence:** `review/h-1366x657.png`, `review/h-1366x625.png`, `review/h-1280x689.png`, `review/h-1440x741-edit.png`.
- **Fix:** first confirm with the owner whether the sizes are screens or viewports. If screens (the usual meaning),
  budget for about 1366×630 and recover 70–80 px. Below `max-height: 700px`:
  - drop the two section hints (≈44 px; the header subtitle already says "as in the passport");
  - drop the always-on "type the digits only…" hint, and keep it only as `aria-describedby` / on focus;
  - clamp the header and footer padding to 8 px;
  - lower `--row` to `clamp(12px, 2.4vh, 28px)`.
  Re-measure add, edit and 7 errors at 1366×630.
- **Severity:** if the owner meant viewports, downgrade this to major. Either way, add a visible scroll cue (a fade
  above the footer) for when it does scroll.

### Major

**3. The calendar popover never gets keyboard focus.**
- **Where:** `kit/date-field.tsx:274` (`onOpenAutoFocus` prevented) and `:355-362` (the focus effect inside `Calendar`).
- **What happens:**
  - In a freshly opened dialog, Alt+↓ on the input or Enter on "فتح التقويم" opens the calendar but focus stays on the input or button. This held in 8 of 8 attempts (ar and en, birth and expiry).
  - The next Tab moves to Gender and closes the calendar. The grid's arrow / PageUp / Enter handling is never reachable.
  - Only once, after other popovers had been opened earlier in the session, did focus land on "1981".
- **Cause:** the calendar's mount effect runs before the popover's FocusScope has paused the Dialog's trap, so the trap pulls focus back.
- **Evidence:** `review/pop-expcal-ar-1366x768.png` (open, focus still on the input), `review/cal-kbd-tab-ar.png`.
- **Fix:** move the focus into `Popover.Content onOpenAutoFocus` with `requestAnimationFrame`, as `kit/select.tsx:233-242` already does. Keep the effect for view changes only.

**4. The example placeholders look like filled-in values.**
- **Where:** `parts/form-body.tsx:183, 196, 295` (`OMAR KHALED`, `HASSAN`, `A12345678`) with `rtl:text-end` uppercase styling.
- **What happens:**
  - On an empty form the three fields read as completed. They use the same size, uppercase and tracking as a value, at 4.76:1 in light and **7.46:1 in dark** (brighter than the hints).
  - After a failed save, the given-names field shows "OMAR KHALED" in a red box under "Enter the given names as in the passport", which reads like a contradiction.
- **Why it matters:** this is a known source of skipped fields, and it fights the "calm, nothing to doubt" goal.
- **Evidence:** `review/errors-1440-ar-light.png`, `review/m-768x1024-ar-dark.png`, `review/m-1440x900-en-dark.png`.
- **Fix:** remove the example placeholders. If an example helps, put it in the note line ("مثال: OMAR KHALED"), or make placeholders clearly non-values (normal case, `ink-subtle`, prefixed "مثال").

**5. Focus is dropped after four common actions.**
- **Where:** `page.tsx`.
- **What happens:**
  - **Keep editing** (Enter or Esc) in the discard confirm: focus goes to `<body>`. The next Tab re-enters at Close. (`:311-330`, no `onCloseAutoFocus`, controlled with no trigger.)
  - **Successful save:** the dialog closes and focus goes to `<body>`, not to "إضافة مسافر" or the toast. (`:153`)
  - **Remove passport:** the button unmounts and focus falls to the dialog root. (`:239-243`)
  - **Save fails:** the Save button is `disabled` while saving, so it loses focus. After the failure, focus is on the dialog root, not on "إعادة المحاولة". (`:297`)
- **Why it matters:** WCAG 2.4.3. A screen reader user loses their place each time.
- **Evidence:** test log below; `review/discard-1440-ar-light.png`, `review/failed-1440-ar-light.png`.
- **Fix:**
  - Discard confirm: restore the previously focused element in the AlertDialog `onCloseAutoFocus`.
  - After save: focus the page's add button, or the toast's "فتح النموذج".
  - After remove: focus the Document type radiogroup.
  - While saving: use `aria-disabled` plus a guard in `save()` instead of `disabled`, so focus stays on the button through "جارٍ الحفظ…" → "إعادة المحاولة".

**6. The kit's "today" is the UTC date, not the local date.** This affects every form that uses `min`/`max` = today.
- **Where:** `kit/traveller.ts:69` (`new Date().toISOString().slice(0,10)`), also `:77`. The calendar uses local time (`kit/date-field.tsx:312`).
- **What happens:**
  - At 01:01 Cairo time on 30 Nov, an expired expiry date gets "The date must be on or after November 29, 2026".
  - The `expired` check (`<= todayIso()`) treats yesterday as today.
  - For UTC+2/+3 markets (EG, SA, AE, TR) this happens every night between 00:00 and 02:59. Ported to trip dates, it would allow departing yesterday.
- **Evidence:** `review/errors-all-1440-en-light.png` (expiry message).
- **Fix:** build the ISO string from local parts (`getFullYear/getMonth/getDate`), or use `toLocaleDateString('en-CA')`. Share one helper with the calendar.

### Minor

**7. 1024–1279 px: the whole document group sits below the fold.**
- **Where:** `parts/form-body.tsx:89, 130` (the subgrid only from `xl`).
- **What happens:** at 1024×768 the body is 861/584 and only the heading "وثيقة السفر" peeks above the footer. iPad
  landscape, half-screen windows and 125 % scaling on 1366 screens all land here. The README raises this as an open
  question; my measurements support doing it.
- **Evidence:** `review/m-1024x768-ar-light.png`.
- **Fix:** start the 2+1 subgrid at `lg`, with `gap-x-6` and 24 px dialog margins (cells ≈ 290 px, enough for 48 px controls), then re-measure.

**8. The vertical rhythm is uneven.**
- **Where:** `parts/form-body.tsx:135, 276` (`reserve={false}` on the chip rows) vs `Slot` `--slot: 98px`. Measured at 1440 in an empty form.
- **What happens:**
  - The gap from a control's bottom to the next label is 40 px after the chip rows but 54–55 px everywhere else.
  - The widest blank band sits right under the two name fields, which have nothing reserved to show.
  - The eye reads the names row as detached.
- **Evidence:** `review/m-1440x900-ar-light.png`.
- **Fix:** give the chip rows the same bottom reserve as the other cells (`pb-[calc(var(--slot)-74px)]`), or give the names a standing hint so the band is used.

**9. ID-card mode still says "passport".**
- **What happens:** after switching to "بطاقة هوية" or "National ID" (or filling TD1), these still name the passport:
  - the header subtitle ("…كما تظهر في جواز السفر");
  - the traveller hint;
  - the name errors ("Enter the given names as in the passport").
- **Evidence:** `review/mrz-td1-filled-en-1280.png`.
- **Fix:** strings aware of `documentType`, or neutral wording ("as printed on the travel document").

**10. Touch targets are below the 44 px goal.** All of these pass WCAG 2.5.8 (24 px), but the brief asks for 44.

| Control | Where | Size |
|---|---|---|
| Relationship chips | `kit/choice-chips.tsx:94` | 40 px tall |
| Segmented options | `kit/choice-chips.tsx:65` | 38 px tall, in a 48 px track |
| Calendar trigger | `kit/date-field.tsx:260` | 36×36 |
| Calendar prev / next | `kit/date-field.tsx:412` | 36×36 |
| Calendar heading | `kit/date-field.tsx:398` | 36 px tall |

- **Fix:** `h-11` chips; extend the 36 px buttons' hit area with a `before:-inset-1` pseudo, as `ClearButton` already does.

**11. Field borders are 1.48:1 in light and 1.92:1 in dark against the card.**
- **Where:** `border-border-strong` on all controls and chips; the segmented track border is 1.23:1.
- **Why it matters:** for an empty white-on-white input the border is the only boundary (WCAG 1.4.11 asks for 3:1).
  The meter's empty segments are 1.48:1, which is fine because the text carries the count.
- **Fix:** a control-border token ≥3:1 on `card`, for controls only, so hairlines stay soft. Verify in both themes.

**12. Screen-reader noise, carried over from v7.**
- **Burst on save:** a failed save fires 4 (or 7) `role="alert"` notes plus the footer live region at once
  (`kit/field.tsx:124`, `page.tsx:250`), while focus also moves to the first field. Give the inline notes no live
  role (they are read via `aria-describedby`) and keep the footer as the single announcement.
- **Run-together name:** the accessible name "الجنسيةاختياري" / "NationalityOptional" runs together
  (`kit/field.tsx:115`). Add a separator, or move the pill to `aria-describedby`.
- **`transition-all`:** still on the chips (`kit/choice-chips.tsx:86`).

**13. The MRZ fill highlight mostly plays behind the popover.**
- **What happens:** at ≥1280 the 32 rem popover covers the document column, and the 1.6 s glow runs while it is open.
  The number, issuer and expiry highlight is gone before "تم" is pressed.
- **Evidence:** `review/mrz-td3-filled-ar-1440.png`, `review/mrz-td1-filled-en-1280.png`.
- **Fix:** start the flash on popover close, or close the popover automatically after a successful fill and keep the "filled: …" note in the footer status.

**14. The lab MRZ parser accepts wrong check digits.**
- **What happens:** line 2 with document, birth and expiry check digits all wrong (`…0EGY8803127M3105218…00`) still "fills 7 fields" (`kit/traveller.ts:152-190`). An OCR or typing slip fills wrong data silently.
- **Fix:** for the port, make sure the backend parse validates ICAO check digits and the popover says which part failed. The lab could validate with the `check()` already written in `parts/mrz.ts`.

**15. Smaller items.**
- **Expired expiry message:** a typed expired date shows the range message ("on or after 29 Nov 2026"), not the
  existing `errors.expired` "This document has expired…" (`kit/date-field.tsx:155`). Let the caller pass the
  out-of-range message.
- **"Other…" clears the relationship:** it wipes an existing primary relationship (SPOUSE → empty) before anything
  is chosen in "Which relationship" (`parts/form-body.tsx:143-146`). Keep the old value until a new one is picked.
  Evidence: `review/other-relation-1280-en-dark.png`.
- **Dark selected segment:** in dark mode the selected segment (`bg-background`) is darker than the track, so the
  choice reads as a hole (`review/edit-1280x800-en-dark.png`). Use an elevated surface or `action-soft` there.
- **Counters:** the "0 / 50" counters add six small numbers to a calm form for limits nobody reaches. Show them only
  from 80 % (the README's open question; I agree).

## What is better than v7 and the baseline
- **One calm view:** one view at 1440×900 and at viewport-sized 1366×768 / 1280×800. With all 7 errors the dialog
  even shrinks by 1–3 px. Errors are inline, focus goes to the first, the footer gives a count, and nothing scrolls
  (`review/errors-all-1440-en-light.png`).
- **Rows line up across the groups:** the subgrid works (same `top` per row), and the hairline divider replaces
  cards with no stripes.
- **Bilingual MRZ fast lane:** it costs no form height, parses TD3 and TD1, gives a clear invalid note, has a green
  check on the trigger, and the clear button sits correctly in RTL.
- **Expiry within 6 months:** a compact badge and one-line reason that still fits at 1366×768 in edit mode
  (`review/edit-1366x768-ar-light.png`).
- **Saving states:** saving / failed (copy keeps the data, button becomes "إعادة المحاولة") / saved toast with the
  printed name and a way back.
- **Discard confirm:** works with Keep editing as the default.
- **Text contrast:** passes everywhere; axe finds 0 violations in ar and en, light and dark.
- **Phone:** a full-height sheet with one scroller, icon-only MRZ, a status line only for errors, and the first
  error in view (`review/errors-390-ar-light.png`).
- **Baseline comparison:** against `v1-baseline` (six date selects, flat grid, no guidance), the task is clearly
  faster. Example fill to "ready to save" took one popover; typing a date is one field.

## Test notes (raw)
- **Tab order at 1440 ar:** MRZ → Close → relationship → given → family → DOB → calendar → gender → title →
  nationality → doc type → number → issuer → expiry → calendar → "Next: …" → Cancel → Save → wraps. The order is
  logical. Rings are visible on all stops except the three radiogroups (finding 1).
- **Popovers:** Title, Nationality, Issuer and both calendars open upward near the footer at 1366×768, 1280×800 and
  1440×900, with none clipped. The DOB calendar opens downward at 1440 (bottom 851 < 900). At 390, the issuer list
  (358×371) opens above the field inside the sheet.
- **Escape layering:** Select or calendar → closes only the popover. A clean form → closes the dialog. A dirty form →
  discard confirm, and Esc there means Keep editing (focus to `<body>`, finding 5).
- **Save with `fail=1`:** "جارٍ الحفظ…", disabled, `aria-busy` on the body → after 0.8 s a footer `role=alert` and
  "إعادة المحاولة" → retry closes the dialog with the toast "حفظنا MRS SARA MAHMOUD ABDELRAHMAN".
- **Console:** no errors (only the framer-motion reduced-motion notice).

## Screenshots (`review/`)
- **Matrix:** `m-{1440x900,1366x768,1280x800,1024x768,768x1024,390x844}-{ar,en}-{light,dark}.png`
- **Real heights:** `h-1366x657*.png`, `h-1366x625*.png`, `h-1280x689*.png`, `h-1280x657*.png`, `h-1280x720-edit.png`, `h-1440x741-edit.png`, `h-1536x730-edit.png`
- **Focus:** `focus-{chip,gender,doctype,input,title,cal}-ar-{light,dark}.png`
- **Errors:** `errors-1440-ar-light.png`, `errors-all-1440-en-light.png`, `errors-390-ar-light.png`
- **MRZ:** `mrz-{open,invalid,td3-filled,td3-form-flash,td3-form,td1-open,td1-filled}-{ar-1440,en-1280,ar-390}.png`
- **Popovers:** `pop-{title,nat,issuer,expcal,expcal-days,dobcal,dobcal-tabfocus}-*.png`, `cal-kbd-tab-ar.png`, `phone-issuer-open-ar.png`, `phone-cal-open-ar.png`
- **States:** `discard-1440-ar-light.png`, `saving-1440-ar-light.png`, `failed-1440-ar-light.png`, `saved-toast-1440-ar-light.png`, `edit-*.png`, `other-relation-1280-en-dark.png`, `saved-number-hint-ar.png`
