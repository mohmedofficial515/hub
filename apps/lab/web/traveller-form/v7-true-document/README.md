---
version: v7-true-document
title: True document (passport data page / ID card)
status: ported # draft | review | approved | rejected | ported
base: v6-passport-sheet
created: 2026-11-29
tokens: inherit # inherit | override (see tokens.css)
touches-components: [features/account/travellers/traveller-dialog.tsx, features/account/travellers/passport-form.tsx, features/account/travellers/mrz-fill.tsx, features/account/travellers/date-parts-field.tsx, components/shared/dynamic-select.tsx, components/shared/dynamic-input.tsx, components/ui/dialog.tsx, apiEndpoint/countries/options.ts]
ported: feat/advanced-form-fields@7b6f31aa (web; v7 form layout restored in 7a383e90; not merged, see port-impact.md)
---

# True document (passport data page / ID card)

Scenarios: `#/traveller-form/v7-true-document?lang=ar` (add) · `…?scenario=edit` (saved spouse, passport ends in
under 6 months). Switch "Document type" to see the ID card; "Show the back" turns it over.

## Idea
The preview is no longer a "passport-like card" but the document itself, drawn to scale: the TD3 passport data
page (125 × 88 mm) or the TD1 national ID card (85.6 × 53.98 mm), laid out in millimetres and printed left to
right with bilingual captions, as the real object is, whatever the page language. The dialog is wider so the page
renders at about 560 px, the form is shorter (the "More" section is gone), and the preview pane holds only the
document and one quiet line, so nothing competes with it.

## Research
- ICAO Doc 9303 (machine-readable travel documents): Part 3 (common specs: check digits 7-3-1, `<` = 0,
  A–Z = 10–35; OCR-B, 10 characters per inch → 2.54 mm pitch), Part 4 (TD3 / passport data page, 125 × 88 mm,
  zones I header, II personal data, V portrait on the left, VII MRZ at the foot: 2 lines × 44), Part 5 (TD1,
  ID-1 card: 3 lines × 30 on the back; line positions as below). The official PDFs
  (icao.int/publications/Documents/9303_p4_cons_en.pdf, …_p5_…) returned 404 to the fetch tool, so the
  field positions were checked against the summary in
  [Machine-readable passport (Wikipedia)](https://en.wikipedia.org/wiki/Machine-readable_passport) (TD3 line 2:
  1–9 number, 10 check, 11–13 nationality, 14–19 birth, 20 check, 21 sex, 22–27 expiry, 28 check, 29–42
  personal number, 43 check, 44 composite; TD1 line 1: 1–2 code, 3–5 state, 6–14 number, 15 check, 16–30
  optional; line 2: 1–6 birth, 7 check, 8 sex, 9–14 expiry, 15 check, 16–18 nationality, 19–29 optional, 30
  composite over L1 6–30 + L2 1–7, 9–15, 19–29; line 3 the name), plus the effective reading zone of 17 mm with
  3 mm edge margins.
- ISO/IEC 7810 ID-1: 85.60 × 53.98 mm, corner radius 3.18 mm.
- Positions inside zones I, II and V (portrait 32 × 41 mm at 4 mm from the left, data column from 40 mm,
  7.6 mm rows) and the 23.2 mm MRZ band are nominal values from memory of Part 4's layout drawings, not
  measured from the spec; they look right against real data pages but should be checked against the paid
  spec if exactness matters beyond the preview.

## Key decisions
- **Millimetre layout** (`parts/doc-bits.tsx`): each document is a CSS container; `mm(n)` converts mm to `cqw`
  of the document, so the whole page (text, rows, portrait, MRZ) scales as one piece and the ratio is locked by
  `aspect-ratio`. The desktop pane sizes the document with `min(100cqw, (100cqh − 56px) × ratio)`, the largest that
  fits both ways, so it never scrolls at 1280×800.
- **MRZ as a character grid**: each line is a 44 / 30-cell grid at the 2.54 mm OCR-B pitch, centred, so it spans
  its true printed width (111.76 / 76.2 mm) with any monospace font and can never wrap. Built from the data with
  correct check digits (`parts/mrz.ts`: `buildTd3`, `buildTd1`); the number part is masked like the visual zone
  until the number field has focus.
- **Always `dir="ltr"`** for the document; captions "English / العربية"; values in Latin capitals; dates
  `12 MAR 1988`; the age category and validity as small chips next to the dates (not printed on real pages, kept
  because they are the useful part of the preview).
- **ID card**: front (portrait left, data right, 3.18 mm radius) and back (issuing state + 3 MRZ lines). The flip is
  a 3D `rotateY`; with reduced motion a crossfade. The hidden face is `inert`.
- **Calm pane**: heading, an info button for "why we ask", the document, and one quiet line (progress ring, the
  name as the ticket prints it with its title, the flip toggle for ID cards). No checklist pills.
- **Wider**: dialog `min(1320px, 100vw − 48px)`, preview column `min(46%, 620px)`, form keeps a comfortable
  2-column grid. One scroller (the form), hidden scrollbar, fade edges, as in v6.
- **Removed**: the "More (optional)" section (native-script names, nickname, frequent flyer) and its strings.
- **Phones**: the strip opens a bottom sheet over the form (scrim, drag handle with drag-to-dismiss, close button,
  focus trapped by Radix Dialog, Escape closes), the document full width at its true ratio inside it.
- Kept: two-way link (document field ↔ form control), live highlight of the field being typed, titles "السيدة (MRS)",
  nationality optional.

## Open questions
- The age / validity chips on the document are not printed on real passports; keep them, or move them under the
  document?
- Should the ID card view also be offered for passports' "back" (the observations page)? Not planned.
- Data-page zone positions are nominal (see Research); worth a check against the official Part 4 drawing before port.

## Verification (2026-11-29)
`tsc` clean for this folder. Measured in Chromium with `getBoundingClientRect` (Cairo font, lab on 7320):

| View | Document box (px) | Ratio (target) | MRZ lines | Preview pane scroll/client | Scrollers |
|---|---|---|---|---|---|
| 1440×900 rtl light / dark, ltr, errors | TD3 557.3 × 392.3 | 1.4205 (1.4205) | 2 × 44 cells, 496.4 px each, inside, no overflow | 684 / 684 | 1 (form, `scrollbar-width: none`) |
| 1440×900 ID front / back | TD1 557.3 × 351.4 | 1.5858 (1.586) | back: 3 × 30 cells, 494.3 px each, inside, no overflow | 684 / 684 | 1 |
| 1280×800 passport | TD3 516.8 × 363.8 | 1.4205 | 2 × 44, 460.3 px | 584 / 584 | 1 |
| 1280×800 ID | TD1 516.8 × 325.9 | 1.5858 | — | 584 / 584 | 1 |
| 390×844 bottom sheet, passport | TD3 358.0 × 252.0 | 1.4205 | 2 × 44, 318.3 px | (no pane) | 1 |
| 390×844 bottom sheet, ID | TD1 358.0 × 225.8 | 1.5858 | — | (no pane) | 1 |

The MRZ width equals 44 × 2.54 / 125 (or 30 × 2.54 / 85.6) of the document's inner width, i.e. the true
printed band. No horizontal overflow at any width. Dialog: 1320 × 852 at 1440×900, 1232 × 752 at 1280×800.

Screenshots (`shots/`): `1440-rtl-light`, `1440-rtl-light-filled`, `1440-rtl-dark-filled`, `1440-ltr-light`,
`1440-rtl-light-id-front`, `1440-rtl-light-id-back`, `1440-rtl-light-errors`, `1440-rtl-light-passport-zoom` (2×),
`1280x800-rtl-light`, `1280x800-rtl-light-id`, `390-rtl-light`, `390-rtl-light-sheet`, `390-rtl-light-sheet-id`.

Lab note: as in v6, Tailwind only picked up new classes after `lab/src/styles/web.css` was touched (mtime only).

## Review fixes (2026-11-29, from `review.md`)
- Sheet: focus moves to its close button on open (arms the Radix trap), Escape closes, focus returns to the strip;
  the sheet body scrolls on short screens (844×390: 399/286 px, flip button and MRZ reachable).
- Viewer: tapping the document in the sheet opens a full-screen viewer, document at true ratio, turned 90° on
  portrait phones (390×844: 508 × 358 px, ~1.4× the sheet size), Close focused, Escape closes.
- Closing with unsaved changes (×, Cancel, Escape) asks "Discard changes?" (Keep editing is focused); outside
  clicks never close.
- Contrast: no `text-action-ink` text left in the version (eyebrows, links, menu item → `text-brand-ink` /
  `text-ink-muted`); readable text uses `ink-muted`, `ink-subtle` only for decoration.
- MRZ lane: the clear button no longer covers the first character (LTR wrapper, 44 px button, reserved padding);
  ID mode reads TD1 (3 × 30) with its own title and a TD1 example built with real check digits.
- Wording: "Surname / اسم العائلة", "Given names / الاسم الأول والأوسط"; ID-mode warning, saved note and
  heading speak of the ID card.
- Document lines: not tab stops (`tabIndex=-1`, the form fields are the keyboard path), Arabic aria-labels in
  the Arabic UI; non-interactive inside the sheet and the viewer. Flip toggle: swapping label, no `aria-pressed`.
- Phone chrome: header one line (subtitle kept for screen readers), strip 48 px, footer shows the status row only
  for errors. 360×640: form scroller 465 px (was 353).
