---
version: v10-true-document
title: True document, refined
status: draft # draft | review | approved | rejected | ported
base: v7-true-document
created: 2026-11-30
tokens: inherit # inherit | override (see tokens.css)
touches-components: [features/account/travellers/traveller-dialog.tsx, features/account/travellers/passport-form.tsx, features/account/travellers/mrz-fill.tsx, features/account/travellers/date-parts-field.tsx, components/shared/dynamic-select.tsx, components/shared/dynamic-input.tsx, components/ui/dialog.tsx, apiEndpoint/countries/options.ts]
ported:
---

# True document, refined

Scenarios: `#/traveller-form/v10-true-document?lang=ar` (add) · `…?scenario=edit` (saved spouse, passport ends in
under 6 months, saved-document note + Remove) · `…&fail=1` or `?scenario=fail` (the first save fails, "Try again"
succeeds). Switch "بطاقة هوية" in the document heading to see the ID card; "اقلب البطاقة" turns it over.

## Idea
v7's layout kept, with the content rewritten and the experience tightened. The dialog stays wide
(`min(1320px, 100vw − 48px)`): the form on the start side and the passport data page (TD3) or ID card (TD1) drawn to
scale on the end side, printed left to right with bilingual captions. What changes is everything around it: the form
is a three-column grid on laptops so the whole of it fits beside the document with no scroller down to 650 px tall;
every sentence is rewritten in calm Arabic first; the fast lane (the printed lines) lives in the header; nothing is
guessed and printed that the customer did not choose; and focus is never dropped.

## Key decisions
- **One view, no scroller, from 650 px tall.** The dialog hugs its content (`height: auto`, `max-height: 100dvh − 2 ×
  margin`) and every vertical step is a `clamp()` on `vh` (`--row`, `--section`, `--body-y`, `--chrome-y`, `--margin`,
  `--head-gap`, in `page.tsx` `RHYTHM`). The preview pane is positioned absolutely inside its grid cell, so it never
  decides the height and never scrolls; the document box is a size container, largest that fits both ways. From `xl`
  the body is at least `min(--body-min, window − chrome)` (540 px; 610 px on ≥ 1600 × 900), so a short form never
  squeezes the document. Below 650 px tall the form is the one scroll region (fade edges only: v7's "More below" pill
  covered the last notes and is gone), the pane still does not scroll.
- **Three columns from `lg`, the pane from `xl`.** `[1fr 1fr 1.15fr]` (the third column is a little wider for the
  longest notes: the expiry chip and the expired message). Rows: given names · family name · gender / date of birth ·
  title · nationality / number · issuing country · expiry. Pane width `min(41%, 560px)`; on ≥ 1600 × 900 the dialog
  is 1440 px and the pane 620 px (document 579 px at 1920 × 955). From `lg` to `xl` (1024–1279) the preview opens as
  v7's bottom sheet from a 44 px header button (ring + "عرض الوثيقة") and the subtitle is screen-reader only, so the
  form keeps its height; phones keep the strip.
- **Equal rhythm.** Every cell from `md` keeps `--slot: 100px` (label 20 + 6 + control 48 + 6 + one 20 px note line),
  so a hint or an error fills space that is already there: the dialog height is identical in add, edit and all-errors
  states (see Verification). Notes were written to fit one line in a 205 px cell.
- **Document type on the section heading.** A compact switch (36 px, 44 px hit area) beside "وثيقة السفر" costs no
  row; arrows move and choose; focus stays on the chosen option, and the number label, placeholders, errors, MRZ
  trigger and lead all follow it.
- **Relationship chips.** "من المسافر؟" with five radios and an "غير ذلك" chip on one wrapping row (the question
  inline from `lg`, `display: contents` on the radiogroup). "Other" opens a short list; opening it never clears the current answer, Escape returns focus to the
  chip, a pick shows on the chip ("صديق", named "صلة أخرى: صديق").
- **Title is a suggestion.** Empty with the note "نقترحه لك بعد اختيار الجنس." until a gender is chosen; then filled
  from gender and age with a "مقترح" pill in the trigger and the note "اقترحناه من الجنس والعمر، ويمكنك تغييره."
  (saving never asks to confirm it); picking from the list removes the pill. Titles read "السيدة (MRS)" in Arabic.
- **No phantom issuer.** The preview header, the Code zone and MRZ line 1 print the issuing country only from the
  issuing-country value (`<<<` and a dashed flag box until then; `mrz.ts` no longer falls back to the nationality). With
  a nationality and no issuer, the field's empty note line offers "اقتراح: مصر، مثل الجنسية" (flag + link-style button,
  24 px, 46 px hit area); the tap fills it and focus moves to the field.
- **Printed lines (MRZ) in the header.** "املأ من الجواز" / "املأ من البطاقة" opens a 32 rem popover; it reads a passport
  (2 × 44) or an ID card (3 × 30) whatever type is chosen (`readMrz` in `parts/mrz.ts`): other characters or a wrong
  start → "these are not the printed lines" at once; a line being typed → "السطر 1 من 2: 9 من 44 حرفًا"; complete
  lines with a failing check digit → nothing filled and a message naming the part when it can ("يبدو أن تاريخ الميلاد
  في السطر الثاني كُتب خطأ. صحّحه ثم الصقه مجددًا. لم نملأ شيئًا."; number / birth / expiry, else the final digit).
  The lead says to type the lines (a paper passport cannot be pasted) or paste them if they are text. A good read closes the
  popover, lights the filled cells once (1.6 s `action-soft`; none with reduced motion), focuses the first filled field
  and the footer says what was filled. "MRZ" appears only as a secondary hint ("تُعرف هذه السطور باسم MRZ.").
- **Expiry.** `min = today` with the kit's `minMessage` ("انتهت صلاحيتها، ولا تصلح للسفر." / "It has expired and is not
  valid for travel.", one line at 1280); `maxMessage` for a year too far ahead. Under 6 months, two mentions with two
  jobs: the "أقل من 6 أشهر" chip after the spelled-out date under the field, and one quiet line (icon + `warning-ink`, no
  fill) under the document: "كثير من الدول تشترط أن يبقى على انتهاء الجواز 6 أشهر على الأقل عند الدخول. جدّده قبل السفر
  إن استطعت." (ID: "قد لا تقبل بعض الدول بطاقة…"). The pane's validity chip is not shown in that state (the date is
  printed just above); it stays for valid and expired documents.
- **Placeholders are hints:** "كما في الجواز" / "كما في البطاقة", "حروف وأرقام فقط", "اختر البلد", "اختر الجنسية"; the
  date format line is the kit's ("بالأرقام، مثل 18 / 07 / 1993", bidi-isolated), then the line spells the date out. Counters appear only from 80 % of the limit.
- **Preview pane copy.** One job per place: the section line says how to write the name ("بالأحرف اللاتينية، كما في
  الجواز تمامًا."), the pane heading says what to do with the picture ("طابِقها مع وثيقتك حرفًا بحرف"), and only the info
  button "لماذا نطلب هذه البيانات؟" with three plain facts (airlines need them and match
  them at boarding; kept only to fill bookings; editable or deletable at any time). No certification or encryption
  claims, no threat wording. Under the document: "الاسم على التذكرة" (a button named "الاسم على التذكرة: MRS …" with a
  pen on hover/focus) with the name as it prints, the age chip, the validity chip; the ID flip ("اعرض الظهر" / "اعرض
  الوجه") sits in the pane header so it costs the card no height. The printed lines on the document are named by what
  they show ("Surname / اسم العائلة ABDELRAHMAN"), so the name starts with the visible caption.
- **Document legibility.** Captions `max(var(--doc-cap-min, 10px), mm)` and values `max(var(--doc-val-min, 11px), mm)`:
  10 / 11 px floors in the pane (12.4 px values at 1366 × 657), 12 / 14 px in the phone viewer where captions print in
  the page language only (`DocCaptions` context), 8 / 10 px in the sheet. TD3 header zones were re-spaced (Type 14 mm,
  Code 15 mm) so no caption truncates at 1280.
- **The line being edited** is lit (wash + hairline ring); tapping a line focuses its field (lines are not tab stops).
- **Focus is never dropped** (all verified by script, see below): after a fill from the printed lines, after the
  document-type switch, after "أكمل التعديل", while saving (`aria-disabled`, focus stays on Save → "أعد المحاولة"),
  after a successful save (the page's "إضافة مسافر"), after Remove (the checked document-type radio), sheet → strip,
  viewer → the document button in the sheet.
- **A Radix focus race fixed.** v7's `Live` faded each printed value with a keyed `AnimatePresence`; when focus moved
  (the number unmasks on focus) a node was removed while focus was in flight, and Radix FocusScope's mutation
  observer pulled focus back to the dialog root (Tab from the expiry input landed on the dialog root intermittently). Values
  now update in place.
- **One polite live summary** in the footer: saving, failure, "راجع 7 حقول قبل الحفظ." (Arabic plural forms via
  `Intl.PluralRules`), the fill summary, and (screen-reader text) the MRZ problem sentence. Save on errors focuses the
  first invalid field in reading order.
- **Remove saved document** sits at the end of the number's note line ("جواز محفوظ ينتهي بـ 8402 · إزالة"). After the tap
  the same line says "أزلنا الجواز المحفوظ · تراجع" for 8 s (the footer announces it), focus moves to the document-type
  radio, and Undo restores the three fields and focuses the number. Note-line actions are 24 px tall with a 46 px hit
  area growing 2 px up and 20 px down (the form root keeps ≥ 21 px of bottom padding and `overflow: clip`).
- **Copy after review:** "من المسافر؟" for the relationship; the edit subtitle "عدّل ما تغيّر، ونستخدم البيانات
  الجديدة في حجوزاتك القادمة."; the number error "اكتب الرقم، أو اترك بيانات الوثيقة فارغة."; the failure "تعذّر
  الحفظ. بياناتك ما زالت هنا، أعد المحاولة." (no assumed cause); the fill summary names the number as its label
  ("رقم الجواز" / "رقم الهوية").
- **Dark:** the paper is `surface-2` on a `background` desk (it read as a hole on `surface-2` in v7).
- **Kept from v7:** dialog width, true TD3 / TD1 geometry and MRZ grid, flip with reduced-motion crossfade, phone strip
  + bottom sheet + rotated viewer, discard confirm, outside click never closes, saved toast with a way back.

## Content: terminology (one word per idea)
| Idea | العربية | English |
|---|---|---|
| traveller | المسافر | traveller |
| given names | الاسم الأول والأوسط | given names |
| family name | اسم العائلة (caption: Surname / اسم العائلة) | family name |
| title | اللقب | title |
| nationality | الجنسية | nationality |
| issuing country | بلد الإصدار (also on the card back) | issuing country |
| document number | رقم الوثيقة (passport: رقم الجواز · ID: رقم الهوية) | document number (passport number · ID number) |
| expiry | تاريخ الانتهاء | expiry date |
| national ID | بطاقة هوية | national ID / ID card |
| passport | جواز سفر | passport |
| printed lines | السطور المطبوعة (MRZ only as a hint) | the printed lines (MRZ as a hint) |

## Open questions
- English errors stay short where the reviewer gave no copy ("Enter it as in the passport."): they lean on the label.
  The reviewer's longer lines ("Enter the number, or leave the document empty.", the title note) take two lines in a
  205 px cell at 1280–1366 wide; the cells grow (no scroll, see Verification).
- From `lg` to `xl` the 6-month sentence is only in the sheet (the form shows the chip). Enough for iPad landscape?
- The check-digit message names the part but does not highlight it in the textarea (selecting text while the customer
  types would replace their next character).

## Verification (2026-11-30, after review.md)
`npx tsc --noEmit -p tsconfig.json 2>&1 | grep v10-true-document` prints nothing. Headless Chromium (Playwright
1.64, own scripts), lab on 7320, Cairo loaded, reduced motion unless stated. "Body" is the form column, the dialog's
only possible scroll region; "pane" is the preview column. `scroll/client`: equal means no scroll. States measured in
`ar` and `en`: add, edit (under 6 months), all 7 errors, ID card (edit), typed expired date.

| Viewport | States | Dialog | Body | Pane | Document (px) · ratio | MRZ cells · width | Min caption |
|---|---|---|---|---|---|---|---|
| 1920×955 | add / edit / errors / expired | 1440×754.4 | 610/610 | 610/610 | 579×407.6 · 1.4205 | 2×44 · 515.9 | 10.2 px |
| 1920×955 | ID (edit) | 1440×754.4 | 610/610 | 610/610 | 579×365.1 · 1.5858 | 3×30 · 513.6 | 10.8 px |
| 1440×789 | add / errors / expired | 1320×671.1 | 540/540 | 540/540 | 499.4×351.5 · 1.4205 | 2×44 · 444.7 | 10 px |
| 1440×789 | edit (under 6 months) | 1320×671.1 | 540/540 | 540/540 | 487.8×343.4 · 1.4205 | 2×44 · 434.3 | 10 px |
| 1440×789 | ID (edit) | 1320×671.1 | 540/540 | 540/540 | 499.4×314.9 · 1.5858 | 3×30 · 442.8 | 10 px |
| 1366×657 | add / errors / expired | 1318×640.4 | 520/520 | 520/520 | 498.5×351 · 1.4205 | 2×44 · 443.9 | 10 px |
| 1366×657 | edit (under 6 months) | 1318×640.4 | 520/520 | 520/520 | 481.7×339.1 · 1.4205 | 2×44 · 428.9 | 10 px |
| 1366×657 | ID (edit) | 1318×640.4 | 520/520 | 520/520 | 498.5×314.4 · 1.5858 | 3×30 · 442 | 10 px |
| 1280×689 | all five (expired now one line) | 1232×663.1 | 540/540 | 540/540 | 463.3×326.2 · 1.4205 (ID 463.3×292.2 · 1.5858) | 2×44 · 412.4 | 10 px |
| 1024×700 | all five (preview in the header button + sheet) | 976×616 | 492/492 | — | — | — | — |
| 1366×600 | all five (below 650: one scroller) | 1318×584 | 477/468 | 468/468 | 483×340 (edit 417.6×294) | 2×44 | 10 px (edit: "Type" caption truncates) |

Same numbers in `en` at every size.

- Dialog height is identical across the five states at every size (errors never move the layout). The reviewer's
  extra state, a started document with no number + a suggested title, makes two notes wrap at 1280–1366 wide: the
  cells grow inside the body's reserved minimum (1366×657 en: body 520/520; 1280×689: 540/540): nothing scrolls.
- MRZ widths are 44 × 2.54 / 125 (TD3) and 30 × 2.54 / 85.6 (TD1) of the document width: the true printed band.
- Captions: 10 px floor at 1280–1440, 10.2 px at 1920 (values 14.4 px); none truncated at the five desktop sizes.
  Phone viewer (390×844, rotated): captions 12 px, values 14 px, document 509 × 358 px, none truncated.
- No horizontal overflow, no window scroll, no console errors. axe-core 4.14 (WCAG 2.0/2.1/2.2 AA + best practice) on
  the dialog: 0 violations in ar/en × light/dark (edit and all-errors), including `label-content-name-mismatch` (the
  first version's README claimed 0 while axe reported it ×9 on the document lines; fixed, re-run).
- ID mode copy: with "بطاقة هوية" chosen, after errors and an MRZ problem, the only text naming the passport is the
  "جواز سفر" switch option itself; the fill summary says "رقم الهوية".
- Hit areas by `elementFromPoint` (1366×657, 1280×689, 1440×789): Remove, Undo and the issuer suggestion 24 px visual,
  47 px hit. All chrome controls ≥ 44 px; the document-type switch 30 px visual with 44 px; the printed lines on the
  document are pointer shortcuts (not tab stops).

**Focus paths checked by keyboard / script (1440×789 ar unless noted):**
- Tab order (edit): MRZ trigger → close → relationship radio → "غير ذلك" → given names (+ clear) → family name
  (+ clear) → gender → date of birth (+ clear, calendar) → title → nationality → document type → number (+ clear,
  Remove) → issuing country → expiry (+ clear, calendar) → "لماذا نطلب…" → "الاسم على التذكرة: …" → Cancel → Save → wraps.
- Printed lines: trigger → focus in the textarea; "P<EGYHASS" → "السطر 1 من 2: 9 من 44 حرفًا"; garbage → invalid note at
  once; a birth digit changed → "يبدو أن تاريخ الميلاد في السطر الثاني كُتب خطأ…" (number → "رقم الجواز في السطر
  الثاني", expiry → "تاريخ الانتهاء…", final digit → the whole-lines message), given names still empty; "جرّب مثالًا" →
  popover closed, focus on given names, 9 cells lit, footer "ملأنا من الوثيقة: الاسم، …، رقم الجواز، …". ID lines (3 × 30)
  pasted in passport mode → "بطاقة هوية", focus on given names, summary says "رقم الهوية". Reduced motion: 0 lit cells.
- Document type: Arrow on the checked radio → "بطاقة هوية" checked and focused, number label "رقم الهوية".
- Empty Save → focus on given names, footer "راجع 4 حقول قبل الحفظ.". Escape on a dirty form → "أكمل التعديل" focused →
  Enter → back in given names.
- Title: before gender "اختر" + "نقترحه لك بعد اختيار الجنس."; after "أنثى" → "السيدة (MS)" + "مقترح" + "اقترحناه من
  الجنس والعمر، ويمكنك تغييره."; Enter in the list → pill gone, focus on the title trigger.
- Tapping the Surname line on the document → focus in family name, that line lit.
- `fail=1`: Enter on Save → "نحفظ…", `aria-disabled`, focus kept → focus on "أعد المحاولة", footer "تعذّر الحفظ. بياناتك
  ما زالت هنا، أعد المحاولة." → Enter → dialog closed, focus on "إضافة مسافر", toast "حدّثنا بيانات MRS SARA…" (one live
  region: the toast's own `role=status` was dropped).
- Remove → focus on the "جواز سفر" radio, note "أزلنا الجواز المحفوظ · تراجع", footer announces it; Undo → number, issuer
  and expiry back, focus in the number, footer "أعدنا الوثيقة المحفوظة.". Remove again → "اقتراح: مصر، مثل الجنسية" on
  the issuer's note line, MRZ line 1 `P<<<<ABDELRAHMAN…`, Code `<<<`; tap → issuer مصر, focus on its trigger, MRZ `P<EGY…`.
- "غير ذلك" → focus on the first option; Escape → Spouse still checked, focus on the chip; ArrowDown + Enter → "صديق" on
  the chip, focus on it. Typed 01/01/2020 expiry → "انتهت صلاحيتها، ولا تصلح للسفر.".
- 1024×700 (ar and en): header "عرض الوثيقة" → sheet, focus on its Close; Escape → back on the header button.
- 390×844: strip → sheet, focus on its close; document → viewer, focus on Close; Escape → the document button in the
  sheet; Escape → the strip.

Screenshots (`shots/`): `1440x789-rtl-light-empty`, `-filled`, `-errors`, `-mrz-success` (flash, motion on),
`-mrz-bad-digits`, `-id-front`, `-id-back`, `-issuer-suggest`, `-removed-undo`, `-saving`, `-failed`, `-saved-toast`;
`1440x789-rtl-dark-filled`, `-dark-edit`; `1440x789-ltr-light-filled`, `-edit`; `1366x657-rtl-light-filled`, `-edit`,
`-removed-undo`; `1280x689-rtl-light-empty`, `-edit`, `-number-required`, `1280x689-ltr-light-number-required`;
`1920x955-rtl-light-edit`; `1024x700-rtl-light-edit`, `1024x700-ltr-dark-add`; `1366x600-rtl-light-edit`;
`768-rtl-light-edit`; `390-rtl-light`, `-sheet`, `-viewer`; `390-rtl-dark`.

Lab note: as in v6–v9, Tailwind picked up new arbitrary classes only after `lab/src/styles/web.css` was touched (mtime).
