---
version: v9-live-document
title: Live document
status: draft # draft | review | approved | rejected | ported
base: v7-true-document
created: 2026-11-29
tokens: inherit # inherit | override (see tokens.css)
touches-components: [features/account/travellers/traveller-dialog.tsx, features/account/travellers/passport-form.tsx, features/account/travellers/mrz-fill.tsx, features/account/travellers/date-parts-field.tsx, components/shared/dynamic-select.tsx, components/shared/dynamic-input.tsx, components/ui/dialog.tsx, apiEndpoint/countries/options.ts]
ported:
---

# Live document

Scenarios: `#/traveller-form/v9-live-document?lang=ar` (add) · `…?scenario=edit` (saved spouse, passport under 6
months, saved-document note + remove) · `…?scenario=fail` (the first save fails, then "Try again" succeeds).

## Idea
The dialog body **is** the travel document, full width, at its true ICAO shape and as large as the dialog allows.
There is no side form: every printed line of the data page is the field itself (the kit's controls in a new
`document` appearance: Latin capitals on a dotted baseline under a bilingual caption), the back of the document
holds what the model knows beyond the data page and the machine-readable band you paste into, and the header
switches Passport ↔ ID card (the document morphs) and Front ↔ Back (it turns over). The customer fills the object
they hold in their hand, line for line, and watches the MRZ an airline will read being built as they type.

## Key decisions
- **One surface, two appearances of the same kit.** `TextField`, `Select`, `CountrySelect` and `DateField` take an
  optional `appearance?: 'field' | 'document'` (default `field` = exactly the old look and behaviour). In `document`
  the control fills the zone the document gives it, sizes from the zone's font (`em`), keeps the kit's ARIA and
  popovers, and is named in the page language only (the visible caption stays bilingual, English first). The error
  is a pill at the end of the caption row plus a danger outline; in a narrow zone (under 6.5 em, e.g. the card's Sex)
  the pill keeps only its icon so the caption never clips. The hint is never drawn over the document: it is read with
  the control (`aria-describedby`) and shown in the footer while the zone has focus.
- **True geometry** (same research as v7): TD3 125 × 88 mm, TD1 85.6 × 53.98 mm (radius 3.18 mm), laid out in mm and
  converted to `cqw`. The frame is measured with a `ResizeObserver` and sized `min(width, height × ratio)`, and morphs
  when the type changes while the pages crossfade.
- **Laptop sizes.** The dialog keeps a 12 px margin, the header is one 44 px row (title over a one-line instruction,
  both switches, progress, close), the footer one 44 px row (status, the saved-document note, Cancel, Save), the desk
  a 12 px padding. The document takes the full desk height at every laptop size (captions ≥ 11 px, values ≥ 16 px).
- **Nothing printed that the customer did not choose.** The issuing state appears where a real page has it — the
  header code, its own zone, the MRZ — and only from the issuing-state value: until one is chosen the header prints
  `<<<` with a dashed flag box and the MRZ `<<<`. With a nationality set, the empty zone offers it as one explicit tap
  ("استخدم EGY?" / "Use EGY?"). The automatic "issuer = nationality" default and the Authority line are gone; no
  country name is repeated on the same page.
- **Title is a suggestion until confirmed**: empty (placeholder `MR · MRS`, row "Empty · optional") until a sex is
  chosen; then `suggestedTitle()` fills it with a "مقترح / Suggested" mark on the paper and in the phone row (no done
  check); picking from the list, even the same title, confirms it and removes the mark.
- **Chips** (owner: they stay on the paper): right after the date they describe, at 0.6 of the value size.
- **The back**: passport = "Observations / ملاحظات" (holder line, relationship zone, nationality against the issuing
  state, a "why we ask" box sized to its words and centred, the MRZ band as a paste box on the true 2.54 mm pitch,
  ending inside the printed frame). ID card = relationship, nationality, why we ask, and the live 3 × 30 band that
  turns into a paste box on "Paste the lines".
- **MRZ reading** (kit `parseMrz` now checks the ICAO digits): while typing the band shows "9 / 44"; characters other
  than A–Z, 0–9, `<` → "these are not machine lines"; wrong line count or length → "neither a passport's 2 × 44 nor a
  card's 3 × 30"; a check-digit mismatch → "these lines don't match their check digits: retype them carefully", and
  nothing is filled. The full sentence goes to the footer and its live summary, the band keeps a short pill.
- **Focus is never dropped**: after a valid paste (passport or card) the page turns to the face and focuses the
  first line the paste filled (the card's paste box stays mounted until then); a document-type change waits for the
  new document before focusing the next zone (`[data-doc-kind]` + a layout effect); Save stays focusable while saving
  (`aria-disabled`) and keeps focus as "Try again"; "Keep editing"/Escape on the discard prompt returns to what opened
  it; Save on errors focuses the first invalid zone, turning the paper if needed.
- **One polite live summary** in the footer (saving, failure, "n lines to check", the MRZ result); per-field alerts
  are gone (kit).
- **Phones (< 768 px)**: no miniature form. A compact true-ratio picture of the document (decorative to screen
  readers; tap opens a full-screen viewer turned 90° on portrait screens), "Fill the next line", then the document's
  lines as large rows in document order (front, then back): caption in the page language, the value as it prints or
  "Empty" (· optional), and its state (error text, check). Each row's name reads caption + value/"empty" + error.
  A row opens the bottom-sheet editor (kit full-size field, "6 of 12 · on the front", Previous/Next, Enter = Next, a
  pick from a list moves on by itself); closing returns focus to the row. "Why we ask" appears once, under the rows.
- **Tablet (768)**: the instruction line shows under the title; the switches sit on a second header row; the status
  takes its own footer row. Calendar, clear and band buttons reach 44 px hit areas.
- **Flip**: 3D `rotateY` 0.7 s; reduced motion → crossfade; the hidden face is `inert`.
- **Dark**: the paper is the raised `surface-2` on the `background` desk, security lines in `brand-ink` at 7 %.

## Kit changes (non-breaking, `../kit`; the coordinator's own kit fixes kept)
- `field.tsx`: `export type Appearance = 'field' | 'document'`, `documentValue`, `Field({ appearance })`; in
  `document`: page-language accessible name for "EN / AR" captions, caption at 0.66 em, icon-only error pill in
  narrow zones (`@container`), hint as an `sr-only` note marked `data-doc-hint`.
- `text-field.tsx`, `select.tsx`: `appearance?: Appearance`.
- `country-select.tsx`: `appearance?: Appearance`, `renderValue?: (option) => ReactNode`.
- `date-field.tsx`: `appearance?: Appearance`, `placeholder?: string`, `formatValue?: (iso) => string`; in
  `document` the input sizes to its text (`field-sizing: content`) so `describe` sits right after the date, and the
  calendar button's hit area is at least 44 px.
- `index.ts`: exports `documentValue`, `Appearance`.

## Open questions
- On the passport the number is in the header row (as printed), so Tab reaches it before the names. Keep it?
- Should the relationship stamp on the face also be a button (turn over and open the list)? It is decoration now.
- At 1366 × 657 the passport fills the desk height but only ~52 % of the dialog width. A passport **spread**
  (data page + observations side by side) on wide, short screens would use the gutters and need no flip — worth a v10?
- Zone positions inside the TD3 / TD1 layouts are nominal (as in v7); check against the ICAO drawings before port.

## Verification (2026-11-30)
`npx tsc --noEmit -p tsconfig.json | grep traveller-form` prints nothing (v2–v9 compile). Headless Chromium, Cairo
loaded, `getBoundingClientRect` / computed styles. Screenshots taken outside the lab tree and copied in at the end
(a new file in a version folder reloads the frame; other agents' writes caused two reloads, those cases were re-run).

| Viewport | Document (px) | Ratio | Share of dialog width / desk height | Caption / value px | Smallest zone | MRZ | Dialog scroll = client |
|---|---|---|---|---|---|---|---|
| 1440×789 passport (add / edit) | 876.4 × 617 / 873.6 × 615 | 1.4204 | 0.66 / 1.00 | 14.1 / 21.3 | 53 px | 2 × 44, 781.8 px, one row each, inside | 763 = 763 |
| 1440×789 ID card | 978.4 × 617 | 1.5857 | 0.74 / 1.00 | 16.9 / 25.7 | 72 px | back 3 × 30, inside | 763 = 763 |
| 1366×657 passport (add / edit) | 688.9 × 485 / 686.1 × 483 | 1.4204 | 0.52 / 1.00 | 11.1 / 16.8 | 42 px | 2 × 44, 614.1 px | 631 = 631 |
| 1366×657 ID card | 769.1 × 485 | 1.5858 | 0.58 / 1.00 | 13.3 / 20.2 | 56 px | — | 631 = 631 |
| 1280×689 passport (add / edit) | 734.4 × 517 / 731.5 × 515 | 1.4205 | 0.58 / 1.00 | 11.8 / 17.9 | 44 px | 2 × 44, 654.8 px | 663 = 663 |
| 1280×689 ID card | 819.8 × 517 | 1.5858 | 0.65 / 1.00 | 14.2 / 21.5 | 60 px | — | 663 = 663 |
| 1440×900 passport / ID | 1011.4 × 712 / 1129.1 × 712 | 1.4204 / 1.5858 | 0.77 / 0.86 width | 16.3 / 24.6 | 61 px | 2 × 44, 902.4 px | 858 = 858 |
| 768×1024 edit | 718 × 505.5 | 1.4205 | 0.97 width | 11.5 / 17.5 | 44 px | 2 × 44, 640.2 px | 858 = 858 |
| 390×844 (picture + rows) | thumbnail 300 × 211.2 | 1.4205 | — | rows: caption 12 px, value 15 px | rows 64 px | 2 × 44 in the picture | one scroller (desk) |

Passport paste box (back): `scrollWidth = clientWidth` at every size (no wrap), its bottom 16–24 px above the
paper's edge, inside the printed frame. No horizontal overflow anywhere; no console errors.

**Keyboard and focus** (1366×657 unless noted):
- Tab path: type switch → side switch → close → Type → Issuing state → Passport No. → Surname → Given names → Title →
  Nationality → Date of birth (input, calendar) → Sex → Expiry (input, calendar) → footer → Cancel → Save.
- Enter path: issuer (search, Enter) → number → surname → given names → title → nationality → birth → sex → expiry →
  relationship (turns to the back) → MRZ paste box.
- Passport back, "Try an example" → the face, focus on `issuingCountry` (the first line the paste filled).
- ID back, "Paste the lines" → focus in the paste box; example → focus stays in the box, then `issuingCountry` on the face.
- Type zone → "ID card" + Enter → the card is swapped in and focus lands on its `issuingCountry`.
- Save with `?scenario=fail`: focus stays on the button while "Saving…", then on "Try again"; live summary
  "تعذّر الحفظ…".
- Cancel → "Discard changes?" → Escape → focus back on Cancel.
- Save on an empty form → focus `familyName`, live summary "راجع 4 من الأسطر", the focused line's full error in the footer.
- Date of birth: Alt+↓ opens the calendar with focus on the chosen day (kit); its spelled-out date shows in the
  footer, nothing floats over the next line.
- MRZ: "P<EGYHASS" → "9 / 44"; text that is not MRZ → "neither a passport's 2 × 44 nor a card's 3 × 30"; one birth
  digit changed → "these lines don't match their check digits…", nothing filled.
- Issuing state: nationality EGY only → header `<<<`, MRZ `P<<<<<`, "استخدم EGY?" in the empty zone; one tap → `P<EGY`.
- Phone: rows named "caption، value/empty، error"; a pick in the sheet (Title) moves to the next line (Nationality);
  Escape → focus back on the row.

Screenshots (`shots/`): `1280x689-rtl-light-edit-back`, `1280x689-rtl-light-edit`, `1280x689-rtl-light-empty`, `1366x657-rtl-light-after-mrz`, `1366x657-rtl-light-discard`, `1366x657-rtl-light-edit-back`, `1366x657-rtl-light-edit`, `1366x657-rtl-light-empty`, `1366x657-rtl-light-errors-focus`, `1366x657-rtl-light-errors`, `1366x657-rtl-light-failed`, `1366x657-rtl-light-mrz-check`, `1366x657-rtl-light-mrz-filled`, `1366x657-rtl-light-saving`, `1440x789-ltr-light-edit`, `1440x789-rtl-dark-edit`, `1440x789-rtl-dark-id-back`, `1440x789-rtl-dark-id-front`, `1440x789-rtl-light-calendar`, `1440x789-rtl-light-dob-hint`, `1440x789-rtl-light-edit-back`, `1440x789-rtl-light-edit`, `1440x789-rtl-light-empty`, `1440x789-rtl-light-id-errors`, `1440x789-rtl-light-issuer-suggestion`, `1440x900-rtl-light-edit-back`, `1440x900-rtl-light-edit`, `1440x900-rtl-light-empty`, `390-ltr-dark-edit`, `390-rtl-light-edit`, `390-rtl-light-rows`, `390-rtl-light-sheet`, `390-rtl-light-viewer`, `390-rtl-light-rows-title-suggested`, `1440x789-rtl-light-title-suggested`, `390-rtl-light`, `768-rtl-light-edit`.
