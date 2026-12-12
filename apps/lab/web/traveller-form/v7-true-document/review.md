# Review — web/traveller-form/v7-true-document   (2026-11-29)

Reviewer: independent UX critic (did not design this version). Scope: the v7 dialog **and** the shared field kit in
`../kit/` (DateField, Select, CountrySelect, ChoiceChips, TextField, Field), since the kit is to be ported to every form.

**How this was tested**
- Lab frame `http://127.0.0.1:7320/lab/frame-web.html#/traveller-form/v7-true-document?…`, driven by my own headless
  Playwright Chromium scripts (the shared MCP browser was left alone). Cairo font loaded (`document.fonts.ready`).
- Matrix: 1440×900, 1280×800, 768×1024, 390×844 × `ar`/`en` × light/dark (16 captures, `review/m-*`), plus 360×640
  and 844×390 (landscape phone) for the bottom sheet. Scenarios: add, `scenario=edit`, ID card front/back, reduced motion.
- axe-core 4.14 (WCAG 2.0/2.1/2.2 AA + best practice) on 1440 and 390, both themes. A contrast probe of my own for the
  document captions, which axe skips because of the guilloche SVG background.
- Keyboard-only walks, a CDP accessibility tree dump, and layout-shift and box measurements with `getBoundingClientRect`
  and a `PerformanceObserver`.
- Source read against the Vercel Web Interface Guidelines.
- Out of scope, as asked: the age/validity badges on the document and the ID-mode saved note. Another agent was changing
  both during this review.

## Scores (1–5)

| Area | Score | Verdict |
|---|---|---|
| Hierarchy | **4** | Form first, document second, one quiet line under it: calm and well ordered at 1280/1440. The pane leaves ~90 px dead space above and below the document, and the MRZ lane still opens the form as the loudest block. |
| Clarity | **3** | Strong ideas: the spelled-out date, the "next: …" footer, and errors that say what to do. Undermined by "اللقب" meaning Title in the form but Surname on the document, a date placeholder whose order is the reverse of what gets typed in RTL, passport wording in ID mode, and a "press Esc" hint on phones. |
| Accessibility | **2** | Good basics: labelled inputs, `aria-invalid` + `aria-describedby`, focus moves to the first error, visible focus rings, `inert` hidden card face. But the bottom sheet does not take or trap focus, the three radiogroups have no name, the calendar drops focus to `<body>`, Tab is swallowed in open selects, and selected-state text is 2.35:1 in light mode. |
| Responsiveness | **3** | No horizontal overflow in any of the 16 captures. The document keeps its exact ratio and the desktop pane never scrolls. On phones the document text is 7–9 px, and on a landscape phone the sheet clips the document with no way to scroll. |
| Visual polish | **4** | The data page and ID card are convincing and restrained, the MRZ is exact (check digits match the sample line for line), and the dark document is handsome. The polish slips in places: a clear button sits on the MRZ text in RTL, muted greys fail contrast, and chips are 38–40 px. |

## Findings, ranked

### Blocker

**1. The phone/tablet bottom sheet never receives focus, and Tab walks the hidden form behind the scrim.**
- **Where:** `parts/preview-pane.tsx:763` (`onOpenAutoFocus={(e) => e.preventDefault()}`). Seen at 390×844 ar/en, 768, 360×640.
- **What happens:** I opened the strip with Enter. Focus stayed on the strip trigger *behind* the sheet. The next 16 Tabs
  went to the MRZ toggle, the relationship chips, the name inputs, the date, the selects… all `inSheet=false`, all
  covered by the sheet and scrim, and all `aria-hidden` by Radix. Radix's trap only reacts once focus has been inside
  the scope, so with auto-focus cancelled it never engages. Escape still closes the sheet.
- **Why it matters:** this breaks WCAG 2.4.3, 2.4.7 and 2.4.11. A keyboard or switch user cannot reach the sheet's
  close, "why" or flip buttons, and edits fields they cannot see. The owner asked for "focus trapped" in the sheet.
- **Evidence:** `review/390-ar-light-edit-sheet.png`, `review/390-en-dark-edit-sheet.png` (tab log in the test notes below).
- **Fix:** drop the `preventDefault`, or focus the sheet's title/close in `onOpenAutoFocus`
  (`e.preventDefault(); closeRef.current?.focus()`). Keep `onCloseAutoFocus` returning focus to the strip, as it does now.

### Major

**2. Escape or a click on the backdrop discards the whole form, with no warning.**
- **Where:** `page.tsx:137` (`onOpenChange … setOpen(false), reset()`). All widths.
- **What happens:** I typed a name and pressed Escape: the dialog closed (`dialogs=0`). Reopening it showed an empty
  form. A click on the overlay does the same. Escape is also the key people press to close a Select or calendar, and
  one press too many wipes everything.
- **Fix:** when `values` differ from `initial`, intercept `onEscapeKeyDown` / `onPointerDownOutside` and ask
  "Discard changes?" with keep editing as the default. Or keep a draft until Cancel is pressed explicitly.

**3. ChoiceChips radiogroups have no accessible name** (Relationship, Gender, Document type).
- **Where:** `kit/field.tsx:51` renders `<label htmlFor={id}>`, and `kit/choice-chips.tsx:50` puts that `id` on a `<div role="radiogroup">`.
- **What happens:** a `<label for>` cannot name a div. The CDP tree shows `radiogroup ""` three times, so a screen
  reader announces "ذكر, radio button, 1 of 2" with no "الجنس". The required gender error is still linked by
  `aria-describedby`, but the question itself is never read.
- **Fix:** give `Field` a `labelId` and set `aria-labelledby={labelId}` on the radiogroup. Or render a
  `<fieldset><legend>` for group controls. This is a kit fix, so it lands on every form.

**4. DateField calendar: keyboard focus is lost on each drill-down, and the grid is not a grid.**
- **Where:** `kit/date-field.tsx:322-407`.
- **What happens:** Alt+↓ opens the calendar with focus on "السابق" (not on the selected or current year). Tabbing to
  "1983" and pressing Enter moved focus to `<body>`, because the year buttons unmount when the month view replaces
  them. Arrow keys then do nothing.
- **Further problems:**
  - `role="grid"` wraps the buttons with no `row`/`gridcell`.
  - Day buttons are named only "18", with no month or year.
  - The calendar has no arrow-key navigation.
- **Evidence:** `review/kbd-calendar-open-1440-ar.png` and the keyboard notes.
- **Fix:**
  - After each view change, focus the selected cell, or the first enabled one.
  - Use a real grid (roving `tabIndex`, arrows, Home/End, PageUp/PageDown), or drop `role="grid"` and keep plain buttons.
  - Name the days with `aria-label={long.format(date)}`.

**5. Select / CountrySelect: Tab does nothing while the list is open.**
- **Where:** `kit/select.tsx` (the Radix Popover inside the modal Dialog).
- **What happens:** Title opened, Tab → focus stays on the `listbox` and `aria-expanded` stays true. A second Tab
  gives the same result. On the nationality search box, Tab also stays put. A keyboard user is stuck until Escape or
  Enter. And per finding 2, one Escape too many deletes the form.
- **Fix:** on Tab, close the popover and return focus to the trigger, so the browser's own Tab then moves on. This is
  the native `<select>` behaviour; optionally commit the active option first.

**6. Selected-state text is 2.35:1 in light mode.**
- **Where:** `text-action-ink` used as text on `bg-action-soft` or near-white:
  - selected chips (`kit/choice-chips.tsx:90,97`);
  - the "جرّب مثالًا" link (`parts/mrz-lane.tsx:77`);
  - the "المعاينة" eyebrow, 2.45:1 (`parts/preview-pane.tsx:700,743`);
  - the selected Select option (`kit/select.tsx:291`).
- **Cause:** `--action-ink` is `teal-500 #2db2b9`, inherited from web `globals.css:196`. The site moved the filled
  button to teal-700 but kept action-ink at 500. Dark mode is fine (7.9:1).
- **Why it matters:** the chosen gender, relationship and document type are exactly the states a user checks. WCAG 1.4.3 fails.
- **Fix:**
  - In the kit, draw selected text with `text-action` (teal-700, 5.4:1 on white), or `text-brand-ink`, and keep teal-500 for borders and icons only.
  - Raise the global token separately with the owner (teal-700 in light).

**7. The document is barely legible on phones, and the landscape sheet clips it.**
- **Where:** `parts/doc-bits.tsx:89-92` (`max(7px, …)`); `parts/preview-pane.tsx:778` (`max-h-[92dvh] overflow-hidden`).
- **What happens:**
  - Captions are 7 px at 360 and 390. Values (names, dates, number) are 8 px at 360×640 and 8.7 px at 390. Desktop is
    fine: 9.1 px captions and 13.5 px values at 1440.
  - At 844×390 (a landscape phone, below `lg`, so the strip and sheet are used) the sheet is 359 px tall and its
    content is 732 px. With `overflow-hidden`, the lower half of the passport, the MRZ, the quiet line and the ID flip
    button cannot be reached.
- **Why it matters:** the preview's whole job is "check your name letter by letter", and at 8 px it cannot do it.
- **Evidence:** `review/390-ar-light-edit-sheet.png`, `review/sheet-360x640-ar-light.png`, `review/sheet-844x390-ar-light.png`.
- **Fix:**
  - Give the sheet `overflow-y-auto` (and keep the handle sticky).
  - On narrow screens, set the value floor at ≥12 px (let the value overflow into its row rather than shrink), or add
    tap-to-zoom on the document.
  - Repeat the name and number large in the quiet line, which is already 12 px.

**8. In RTL, the MRZ textarea's clear button sits on top of the first characters.**
- **Where:** `parts/mrz-lane.tsx:99` (`pe-11` on a `dir="ltr"` textarea) vs `:109` (`absolute end-1` in an RTL parent).
- **What happens:** in Arabic the button is at x 708–744 while the text starts at 718. "P<EGY…" renders with the X
  over the P. In English the padding and the button are on the same side, so it is fine.
- **Evidence:** `review/mrz-textarea-clear-ar.png`, `review/mrz-example-1440-ar.png`.
- **Fix:** put `dir="ltr"` on the wrapper `div.relative` too (then `end-1` is right and `pe-11` is right), or use
  physical `right-1` + `pr-11` for this always-LTR control.

**9. DateField in RTL: the placeholder's order is the reverse of what typing produces.**
- **Where:** `kit/date-field.tsx:165,169`. Arabic placeholder `'يوم / شهر / سنة'` in a `dir="ltr"` input. Seen at all widths, `ar`.
- **What happens:** the Arabic run renders right to left, so the placeholder shows يوم on the **right** and سنة on the
  left. Typing 18071993 then shows `18 / 07 / 1993` with the day on the **left**. The baseline also had the day
  on the right.
- **Why it matters:** the field tells Arabic users one spatial order and then fills the other. That invites
  year-first typing and a second look at every date.
- **Evidence:** `review/date-placeholder-rtl.png`, `review/date-typed-rtl.png`.
- **Fix:** isolate each word so it lays out LTR like the digits: `'⁦يوم⁩ / ⁦شهر⁩ / ⁦سنة⁩'`.
  Or use a neutral mask `‎__ / __ / ____`, with the format in the hint line.

**10. DateField can silently change a date while it is edited or pasted.**
- **Where:** `kit/date-field.tsx:49-58,124-134` (all digits re-laid out on every change).
- **What happens:**
  - Pasting `1993-07-18` (ISO, a common clipboard format) gives `19 / 09 / 3071` plus an error.
  - With `18 / 07 / 1993` filled, Home then Delete gives `08 / 07 / 1993`. That is a valid, different date with no
    error: the leading-zero rule re-inserted a 0 and the year digits shifted.
- **Why it matters:** a wrong date of birth is caught only at check-in.
- **Fix:**
  - Recognise `YYYY-MM-DD`, `YYYY/MM/DD` and `DD.MM.YYYY` on paste.
  - Edit by segment: keep each segment's digits in place and only auto-pad on forward typing at the end, or use
    three segment inputs inside one control.
  - Keep the caret position after re-formatting.

### Minor

**11. Muted text below AA in light mode.** Dark mode passes everywhere (≥5.4:1).

| Element | Where | Ratio |
|---|---|---|
| Character counter ("0 / 50") | `kit/text-field.tsx:70` | 2.56:1 (11 px) |
| Select placeholder "اختر…", a real `<span>` that is not exempt | `kit/select.tsx:104` | 2.56:1 |
| "اختياري" pill | `kit/field.tsx:54` | 4.34:1 at 11 px |
| "PHOTO / الصورة" | `parts/doc-bits.tsx:148` | 2.45:1 |
| Caption slash | `parts/doc-bits.tsx:90` | 2.56:1 |

- The document captions themselves pass at 4.76:1, but they are 8.4–9.1 px on desktop and 7 px on phones (see finding 7).
- **Fix:** use `text-ink-muted` (#64748b, 4.76:1) for anything meant to be read; keep `ink-subtle` for decorations only.
  Put the pill on `surface-2`, or bump its text to the ink colour. Also consider dropping the counters: a 50-char limit
  on a passport name is never reached, and the counters add noise to a "calm" form.

**12. Errors shift the layout.**
- **Where:** `kit/field.tsx:62-71`.
- **What happens:** on submit, the name fields grow 74→96 px and the DOB field shrinks 100→96. Everything below moves
  18 px at 1440 and up to 62 px at 390 (CLS 0.003 / 0.009). The Field comment promises "the layout never jumps".
- **Evidence:** `review/errors-1440-ar.png`, `review/errors-390-ar.png`.
- **Fix:** always render the note row (`min-h-5`, empty when there is nothing to say), or overlay the error in a
  reserved line.

**13. "اللقب" means two things.**
- **Where:** the form field Title (MR/MRS) is labelled "اللقب" (`i18n.ts` `title`), while the document caption
  `Surname / اللقب` (`i18n.ts:346`) jumps to the family-name field.
- **Related:** "Given names / الاسم" vs the form's "الاسم الأول والأوسط".
- **Fix:** use `Surname / اسم العائلة` and `Given names / الاسم الأول والأوسط` on the document, so captions match the form labels.

**14. The document's field buttons.**
- **Arabic labels:** in Arabic the buttons are named in English ("تعديل: Surname", "تعديل: Date of birth") because
  `label(caption.en)` is used (`parts/passport-page.tsx:185`, `parts/id-card.tsx:349`). Use the caption in the page language.
- **Extra tab stops:** they add 9 tab stops (10 with the quiet line) that duplicate the form. Since each one only
  focuses a field the user just passed, consider `tabIndex={-1}` (pointer shortcut) or a single "edit" entry.

**15. A combobox name runs into its "optional" tag.**
- **What happens:** the name is computed as `"الجنسيةاختياري"` / `"NationalityOptional"` (`kit/field.tsx:51-57`).
- **Fix:** add a space or an sr-only "، " before the pill, or exclude the pill from the label and expose it via `aria-describedby`.

**16. ID-card mode still talks about the passport.**
- **What happens:** with "بطاقة هوية" selected, the expiry warning reads "…على انتهاء **الجواز**…"
  (`review/id-back-1440-ar-light.png`). The MRZ lane ("املأ من سطري الجواز") only parses TD3 (`kit/traveller.ts`
  `parseMrz` needs 2×44 starting with P), so a pasted ID card's 3×30 lines get "these are not passport lines".
- **Fix:** document-type-aware strings. Either parse TD1 (the builder already exists in `parts/mrz.ts`), or hide or
  rename the lane in ID mode.

**17. The flip toggle has both `aria-pressed` and a changing label.**
- **Where:** `parts/preview-pane.tsx:677-681`.
- **What happens:** after flipping, a screen reader hears "إظهار الوجه, pressed".
- **Fix:** keep one constant label ("الوجه الخلفي") with `aria-pressed`, or drop `aria-pressed` and keep the swapping label.

**18. Touch targets below the 44 px goal.** All pass WCAG 2.5.8 (24 px) but miss the brief's 44 px.

| Control | Where | Size |
|---|---|---|
| ClearButton | `kit/field.tsx:83` | 24×24 |
| Calendar trigger | `kit/date-field.tsx:200` | 36×36 |
| Calendar previous/next | `kit/date-field.tsx:314` | 36×36 |
| Relationship chips | `kit/choice-chips.tsx:87` | 40 px tall |
| Segmented chips | `kit/choice-chips.tsx:58` | 38 px tall |

- **Fix:** extend the hit area with an `::after` inset, or `size-11` with a smaller visual. Use `h-11` for chips.

**19. Fixed chrome on phones.**
- **What happens:** header 101 + strip 57 + footer 129 = 287 px. At 360×640 the form gets 353 px (55 %).
- **Fix:** the footer's status row duplicates the strip's ring, so hide it below `sm`, or fold it into the strip.
  Reduce the header subtitle to one line.

**20. Smaller issues.**
- **Phone sheet hint:** says "اضغط Esc للإغلاق" (`i18n.ts` `sheetHint`). Show the Esc part only for fine pointers.
- **`transition-all`:** `kit/choice-chips.tsx:85` (guideline anti-pattern). Use `transition-[color,background-color,box-shadow]`.
- **Announcements on submit:** five announcements at once (4 `role="alert"` + the footer `aria-live`). Since focus moves
  to the first invalid field, which announces its own description, give the inline notes `aria-live="off"` and keep the
  footer summary as the single live message.

## What is better than the baseline (`v1-baseline/owner-1920-rtl-light.png`)
- **The date:** one typed field with a spelled-out readout ("الأحد، 18 يوليو 1993 · بالغ") replaces six selects. Arabic
  digits work: `١٨٠٧١٩٩٣` → `18 / 07 / 1993`. Invalid days are caught ("31/02/2000 → هذا التاريخ غير موجود").
- **The MRZ lane:** "جرّب مثالًا" fills 7 fields and the note names them. Invalid text gets a clear, actionable error.
  The live MRZ built from the form matches the sample exactly (both lines, all check digits).
- **The country picker:** flags, a "suggested" group, and a search that finds مصر by `مصر`, `egy`, `EG` and `+20`,
  and السعودية by `السعوديه` (normalised).
- **Saving with empty fields:** inline errors, focus on the first invalid field, and a footer count.
- **A real preview:** the name exactly as the airline reads it, with a two-way link (row ↔ field) and a live highlight.
- **Layout:** one scroller, hidden scrollbar, fade edges. No horizontal overflow in any of the 16 captures, and no
  console errors or warnings.

## Owner goals: check
| Goal | Result |
|---|---|
| Wider dialog and form | Met: 1320×852 at 1440, 1232×752 at 1280. |
| True-to-life TD3 / TD1 with MRZ, flip | Met: ratios 1.4205 / 1.586, MRZ 2×44 / 3×30 inside, flip works, hidden face `inert`, reduced motion crossfades. |
| No "More" section | Met. |
| One scroll region, hidden scrollbar | Met: 1 scroller, `scrollbar-width: none`. |
| Calm and uncluttered | Mostly. Counters, the "optional" pills and a 129 px phone footer add noise (findings 11, 19). |
| Mobile preview as a bottom sheet | Built, but focus is not trapped (1), it clips in landscape and the text is too small (7). |
| Cairo, Arabic RTL first | Cairo is loaded. RTL slips: date order (9), MRZ clear button (8), English SR names (14), "اللقب" (13). |

## Test notes (raw)
- **Tab order at 1440 ar:** close → MRZ toggle → relationship → given → family → DOB → calendar → gender → title →
  nationality → doc type → number → issuer → expiry → calendar → why → 9 doc fields → on-ticket → footer next →
  cancel → save → (wraps to close). The order is logical and every stop shows a ring, either its own or the
  control's `focus-within` halo.
- **Sheet, after Enter on the strip at 390:** focus stays on the strip, then the Tabs go to: MRZ toggle, spouse chip,
  given, clear, family, clear, DOB, clear, calendar, female, title, nationality, remove passport, passport chip,
  number, clear. None of these is inside the sheet.
- **Escape layering:** Select popover → 1 dialog left, correct. Sheet → 1, correct. A second Escape → 0, and the form
  is reset (finding 2).

## Screenshots (`review/`)
- **Matrix:** `m-{1440,1280,768,390}-{ar,en}-{light,dark}.png`
- **Errors:** `errors-1440-ar.png`, `errors-1440-en.png`, `errors-390-ar.png`
- **MRZ:** `mrz-example-1440-{ar,en}.png`, `mrz-example-unmasked-1440-{ar,en}.png`, `mrz-textarea-clear-{ar,en}.png`
- **ID card:** `id-front-1440-ar-{light,dark}.png`, `id-back-1440-ar-light.png`, `id-back-1440-ar-dark-reduced.png`
- **Sheet:** `390-ar-light-sheet.png`, `390-ar-light-edit-sheet.png`, `390-en-dark-edit-sheet.png`,
  `sheet-360x640-ar-light.png`, `sheet-768x1024-ar-light.png`, `sheet-844x390-ar-light.png`
- **Phone form:** `390-ar-light-form.png`, `390-ar-light-edit-form.png`, `390-en-dark-edit-form.png`
- **Keyboard and popovers:** `kbd-title-open-1440-ar.png`, `kbd-nationality-open-1440-ar.png`, `kbd-calendar-open-1440-ar.png`,
  `390-ar-light-country-open.png`, `390-ar-light-calendar-open.png`
- **Date field:** `date-placeholder-rtl.png`, `date-typed-rtl.png`, `date-arabic-digits-1440-ar.png`
- **Focus rings:** `focus-chip-1440-ar-dark.png`, `focus-docfield-1440-ar-dark.png`
