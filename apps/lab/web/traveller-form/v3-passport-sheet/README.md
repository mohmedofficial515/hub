---
version: v3-passport-sheet
title: Passport sheet (live preview)
status: draft # draft | review | approved | rejected | ported
base: v2-field-kit
created: 2026-11-29
tokens: inherit # inherit | override (see tokens.css)
touches-components: [features/account/travellers/traveller-dialog.tsx, features/account/travellers/passport-form.tsx, features/account/travellers/mrz-fill.tsx, features/account/travellers/date-parts-field.tsx, components/shared/dynamic-select.tsx, components/shared/dynamic-input.tsx, components/ui/dialog.tsx, apiEndpoint/countries/options.ts]
ported:
---

# Passport sheet (live preview)

Scenarios: `#/traveller-form/v3-passport-sheet?lang=ar` (add, empty) · `…?scenario=edit` (edit a saved spouse whose
passport ends in under 6 months).

## Idea
The dialog shows the customer what the airline will read. A wide dialog (`max-w-5xl`) puts the form on one side
and a live passport data page on the other: surname and given names in a passport face (mono, tracked caps), title,
nationality flag, date of birth with the age category, the document number masked to its last four, the expiry
with its validity, and the two machine-readable lines the passport would carry, rebuilt from what was typed. Each
line of the preview is a button that jumps to its field, and the field with focus lights its line, so the two
sides read as one object. A "fast lane" at the top fills everything from the two MRZ lines in one paste. The
baseline is a flat grid with no sense of progress or consequence; here progress, the reason for strictness and
the result are all visible while typing.

## Key decisions
- **Preview as the focal point**: flat card on `bg-card` with a guilloche drawn as SVG strokes in `text-brand-ink`
  at 7–10 % opacity (theme-aware, no gradients, no hex). Empty values are dashed rules, never shimmer.
- **Live MRZ in the preview** (`parts/mrz.ts`): real TD3 layout with ICAO 7-3-1 check digits, so a customer who
  typed `OMAR KHALED` sees `HASSAN<<OMAR<KHALED` exactly as a reader would. The number part is masked like the
  number until the number field has focus. Hidden for a national ID.
- **Two-way link**: preview rows and checklist items jump to their field (scroll + focus); focus lights the row
  (`bg-action-soft`). The document number shows in full only while its field has focus.
- **Smart defaults with a visible reason**: the title follows gender + age until the customer picks one (hint says
  so); the issuing country takes the nationality the moment the document is started (not before, so choosing a
  nationality alone never makes the document "required"), with a hint.
- **Relationship**: five common chips plus "Other…", which opens a short select (relative, friend, colleague,
  other), instead of a 9-item list.
- **Validation**: `validate()` on save only, then live; errors map to field-specific sentences, the footer says how
  many fields to check, and the first one is scrolled to and focused.
- **Passport validity**: a warning note under the expiry when under 6 months; the preview chip says valid / under
  6 months / expired.
- **Phones and tablets (< lg)**: full-height sheet, one scroll; the preview collapses to a sticky strip (progress
  ring, flag, name in passport face) that expands to the full card + checklist. Footer: progress line above,
  Cancel + Save side by side.
- **Edit mode** (`?scenario=edit`): "Edit traveller", a saved-passport note with "Remove passport", "Save changes".
- **Save** shows a spinner, closes the dialog, adds the traveller to the account list behind and shows a
  confirmation toast with the printed name (in `<bdi>` so the Latin name sits right in Arabic text).
- Motion: value fade on the preview, height reveal for "More" / "Other…" / strip, ring fill; every one drops to an
  opacity-only 10 ms change with `prefers-reduced-motion`.

## Open questions
- Is the MRZ rebuild in the preview welcome, or too technical for most customers? (It can be folded behind a
  "show machine lines" toggle.)
- Should nationality count as required (the kit's `completion()` counts it; `validate()` does not block on it)?
- Native-script names: Arabic only (`dir="rtl"`), or any script for non-Arab customers?
- Frequent flyer: one programme as here, or a repeatable list as the DTO allows?
- On save: close + toast (as built), or keep the dialog open on a "saved" state with "Add another"?

## Verification (2026-11-29)
Lab typecheck clean for this folder. Screenshots in `shots/`: 1440 rtl/ltr × light/dark (empty, MRZ-filled, edit),
768 rtl edit, 390 rtl light (closed and open strip), 390 ltr dark edit, save errors, document section with the
under-6-months warning, and the saved toast. No horizontal overflow at any width; no console errors.

Kit note: `SAMPLE_MRZ` in `../kit/traveller.ts` carries wrong ICAO check digits (number `0` should be `4`, birth `7`
should be `6`, expiry `8` should be `6`); the lab parser ignores them, the real backend reader would refuse it.
The preview's rebuilt MRZ therefore differs from the pasted sample in those digits.
