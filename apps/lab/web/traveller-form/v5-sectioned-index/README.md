---
version: v5-sectioned-index
title: Sectioned sheet with index
status: draft
base: v2-field-kit
created: 2026-11-29
tokens: inherit
touches-components: [features/account/travellers/traveller-dialog.tsx, features/account/travellers/mrz-fill.tsx, features/account/travellers/passport-form.tsx, features/account/travellers/date-parts-field.tsx, components/shared/dynamic-select.tsx, components/shared/dynamic-input.tsx, components/ui/dialog.tsx]
ported:
---

# Sectioned sheet with index (concept C)

## Idea
Everything stays on one scrolling sheet, but the sheet is cut into three named sections (Identity, Travel document,
Extras) and an index on the inline-start side shows where you are and how far each section is. A returning customer
who edits one field never clicks "Next"; a first-time customer still sees the form as three small jobs instead of
one long grid. Each section says in one line why we ask, and the optional parts (document, extras) look optional.

Scenarios (hash query): `?scenario=edit` loads `SAMPLE_TRAVELLER` ("Edit traveller", saved-document row);
`?save=fail` makes the first save fail to show the error state and "Try again".

## Key decisions
- **Progress ring per section** (signature): the rail, the mobile chips and each card header share one mark: a ring
  that fills as facts come in, a check when complete, a red "!" when the section holds an error after Save. Optional
  empty sections draw a dashed ring and say "Optional", never "0 of 3".
- **Scroll-spy rail** (md+, 188 px): clicking scrolls smoothly (instantly with reduced motion) and focuses the
  section heading; the active item slides with a shared `layoutId` highlight. Below md the rail becomes a row of three
  chips under the header and the dialog becomes a full-height sheet.
- **Header meter** from the kit's `completion()`; turns success-coloured at 100 %. The footer repeats it in words
  ("2 required facts left" → "Ready to save" → "Fix 3 errors" after a failed Save).
- **MRZ fast lane** is a slim banner inside Identity, not a separate step: it opens an inline monospace `ltr`
  textarea, "Try an example" uses `SAMPLE_MRZ`; on success the area folds back, the banner says how many fields were
  filled, and those fields glow `bg-success-soft` for 1.8 s (colour only, so identical with reduced motion).
- **Title auto-suggested** from gender + age (`suggestedTitle`) until the customer taps one; the hint says so.
  Gender and title are segmented chips; relationship is the kit Select with descriptions.
- **Issuer default**: the issuing country is filled from nationality only when a document number or expiry is
  typed, not when nationality is picked; otherwise the kit would count an untouched optional document as started
  (see Open questions).
- **Edit mode document**: the saved document is a row (type, `•••• 8402`, issuer flag, expiry, validity chip) with
  Replace (clears number + expiry, keeps issuer, focuses the number) and Remove (with Undo until saved).
- **Expiry**: validity chip in the date read-out (ok / under 6 months / expired) plus a warning line when < 6 months.
- **Extras** collapsed by default; the header shows "n added". Native-script names use `dir="auto"`; frequent flyer
  rows are airline Select (searchable, IATA chip) + number, up to 5, removable.
- **Save**: runs `validate()`; on errors scrolls to the first wrong field in visual order and focuses it; rail and
  chips turn to error. On success the dialog closes and the account page shows a success line.
- Dialog: `max-w-3xl` (`52rem` from lg), fixed height `min(880px, 100dvh - 3rem)`, sticky header/footer, body scrolls;
  Escape and overlay click close; the page behind is `inert`. Autofocus on the first name on desktop only, so phones
  do not open the keyboard over the form.

## Open questions
- `completion()` counts **nationality** as a required fact but `validate()` (and the production form) treat it as
  optional, so the footer can say "1 required fact left" while Save succeeds. Should nationality become required,
  or should `completion()` drop it?
- Is "Optional" the right word for the whole document section, given that most international bookings need it at
  checkout anyway? An alternative is "Needed for international trips".
- Should a section the customer has not reached yet (Extras) be allowed to auto-open when Save fails inside it?
  Today nothing in Extras is validated, so it never does.
- Title chips in Arabic (السيد / السيدة / الأستاذة / الآنسة / د.) vs printing the Latin codes (MR/MRS/MS/MISS/DR) on
  the chips themselves: which does the owner prefer?
