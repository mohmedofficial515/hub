---
version: v4-guided-steps
title: Guided steps
status: review # draft | review | approved | rejected | ported
base: v2-field-kit
created: 2026-11-29
tokens: inherit # inherit | override (see tokens.css)
touches-components: [features/account/travellers/traveller-dialog.tsx, features/account/travellers/mrz-fill.tsx, features/account/travellers/passport-form.tsx, features/account/travellers/date-parts-field.tsx, components/shared/dynamic-select.tsx, components/shared/dynamic-input.tsx, components/ui/dialog.tsx]
ported: # branch / commit once ported
---

# Guided steps

## Idea
The traveller dialog as one decision at a time: **1 Who · 2 Personal details · 3 Travel document**, then a review
card before saving. Each step is short, has a plain-language lead that says *why* it is asked, and a small passport
drawing that lights up where the asked-for fact is printed. A fast lane on step 1 takes the passport's two MRZ lines,
fills every step and jumps straight to the review, listing what it filled. Compared with the baseline's flat grid of
12 controls, the customer always sees progress, never faces more than ~5 fields at once, and on a phone the dialog
becomes a full-height sheet with a sticky footer.

## Key decisions
- **Dialog shell**: `max-w-2xl`, fixed height `min(800px, 100dvh - 2rem)` with only the body scrolling, so moving
  between steps never resizes the dialog. Phones (< 640 px): full-height sheet, no rounded corners, footer respects
  the safe-area inset.
- **Stepper**: tablet+ shows three named steps joined by a line that fills in success colour; done steps show a check
  and are buttons (44 px) that reopen the step. Phones show "Step 2 of 3 · Personal details" over a thin progress bar.
  Going forward through the stepper still validates the step being left.
- **Step 1**: the relationship is a 3×3 grid of icon tiles (all nine `Relationship` values of the DTO) acting as one
  radio group with arrow-key movement (rows on up/down, RTL-aware). Relationship is required here (the DTO allows
  empty; see open questions). The MRZ card auto-submits on paste of two lines; "Try an example" uses `SAMPLE_MRZ`.
- **Step 2**: names in `passport-name` mode next to the "where is the name" drawing; `DateField` opens on years,
  `describe` shows the age-category badge, and an info note appears for child/infant; gender is a segmented pair;
  title is suggested from gender + age (`suggestedTitle`) until the customer picks one; nationality suggests the
  profile nationality and residence and is marked optional (as `validate()` treats it).
- **Step 3**: Passport | National ID segmented; issuing country *shows* the nationality as its default but is only
  stored once a document is started (`withDefaults`), so an untouched document stays optional. Expiry `min` today
  with a validity chip (valid / under 6 months / expired). "Skip for now" only appears while the document is empty,
  so nothing typed is thrown away. "More (optional)" collapses native-script names, nickname and one frequent-flyer
  number.
- **Review**: identity card ("name on the ticket" as the airline prints it, initials, relationship, age badge) then
  Personal / Document / Extras groups, each with an "Edit" that opens its step; while editing from the review the
  primary button reads "Back to review" so a returning user makes two clicks, not three steps.
- **Validation**: `validate()` filtered to the step's fields (`validateStep`) before Next; messages are per field
  and per error type (ar + en); the first invalid control gets focus and scrolls into view; a count line shows when
  more than one field fails. Save re-validates everything and opens the first failing step.
- **States**: saving (spinner, disabled), save failed (`&save=fail`: danger line + "Try again"), saved (success
  panel with "Add another traveller" / "Done"). Close and reopen from the backdrop's "Add traveller".
- **Motion**: steps slide 36 px along the reading direction (flipped in RTL) with a short fade; under
  `prefers-reduced-motion` they only cross-fade. Progress bars use a spring, disabled with reduced motion.
- **Focus**: each new step focuses its heading (not the first field) so screen readers announce the step;
  the dialog does not auto-focus a field on open, so the keyboard does not pop on phones before the customer chooses.
- Lab URLs: `?scenario=edit` (saved traveller, opens on the review), `&step=personal|document|summary`, `&save=fail`.

## Verification
- `tsc --noEmit -p tsconfig.json`: no errors in this version.
- Playwright (own headless Chromium) at 390 / 768 / 1440, ar-RTL + en-LTR, light + dark: no element leaves the
  dialog, no page-level horizontal scroll, dialog stays 672×800 on every step (full 390×844 sheet on phones).
  Keyboard: tiles move with arrows (RTL-aware), errors focus the first invalid field. Shots in `shots/`.

## Open questions
- Should relationship stay required? The DTO accepts no relationship; the step makes it the one choice of step 1.
- Edit mode opens on the review. Should "Edit" from the traveller list instead open the step of the field the
  customer tapped (e.g. tapping the passport row opens step 3)?
- MRZ: the real form calls `useParseMrz` (backend check digits). Should a failed check-digit open the summary with
  the doubtful fields flagged, or refuse the paste?
- One frequent-flyer number here; the DTO takes a list. Is one enough for the dialog, with the list managed elsewhere?
