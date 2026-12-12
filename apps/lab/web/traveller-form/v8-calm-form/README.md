---
version: v8-calm-form
title: Calm form
status: draft # draft | review | approved | rejected | ported
base: v7-true-document
created: 2026-11-29
tokens: inherit # inherit | override (see tokens.css)
touches-components: [features/account/travellers/traveller-dialog.tsx, features/account/travellers/passport-form.tsx, features/account/travellers/mrz-fill.tsx, features/account/travellers/date-parts-field.tsx, components/shared/dynamic-select.tsx, components/shared/dynamic-input.tsx, components/ui/dialog.tsx, apiEndpoint/countries/options.ts]
ported:
---

# Calm form

Scenarios: `#/traveller-form/v8-calm-form?lang=ar` (add) · `…?scenario=edit` (saved spouse, passport ends in under
6 months) · `…?fail=1` (the first save fails as if the network dropped; combine with `scenario=edit`).

## Idea
The owner's ask for v8: v7's width, without the preview, without a scroller, with more air between the fields. With
the preview gone, the width becomes the layout: the whole form is one view. The two groups, "The traveller" and
"Travel document", sit side by side on a three-column grid from `lg` (1024 px) (two columns for the traveller, one for the document)
with a hairline between them instead of cards. Every field keeps a fixed cell with its note line reserved, so the
form never jumps and never grows into a scroller, even with every error showing. The passport-lines fast lane moves
into the header as one button that opens a small popover, so it costs the form no height.

## Key decisions
- **One grid, two groups, rows that line up.** From `lg` (1024 px) the body is a 4-track grid
  (`1fr 1fr 1px 1fr`, 24 px column gap, 32 px from `xl`) and each section is a `subgrid` over 5 shared rows, so
  "Given names / Family name / Passport number" sit on one line, "Date of birth / Gender / Issuing country" on the
  next, and so on. The 1 px track is the divider. `md` stacks the groups as 2-column grids; phones get 1 column.
  (Review #7: the 2 + 1 layout now starts at 1024 px, cells are 279 px there, so the document group is never below
  the fold.)
- **One rhythm.** Every cell, chip rows included, has `min-height: var(--slot)` (98 px = label 20 + 6 + control 48 +
  the 24 px note line) from `md`, so a hint or an error fills space that is already there and every row is separated
  the same way (review #8). All 7 errors change the body height by −3 px at most, never upwards.
- **No scroller from 650 px tall (the browser viewport, not the screen).** Every vertical step is a `clamp()` on `vh`:
  - row gap `--row: clamp(12px, 5vh − 19px, 30px)` → 14 px at 657, 20 px at 789, 26 px at 900, 29 px at 955;
  - body padding `clamp(12px, 7vh − 34px, 40px)`, header / footer padding `clamp(8px, 2vh − 4px, 20/18px)`,
    dialog margin `clamp(8px, 4vh − 18px, 24px)`;
  - below 770 px tall the two section hints and the under-6-months reason become screen-reader text (the badge stays),
    and the footer buttons are 44 px; below 860 px the header subtitle does the same (the traveller hint says it).
  The dialog hugs its content (`height: auto`, `max-height` = viewport − margins). Below 650 px the body is the one
  scroll region and the footer stays put.
- **Sections are words, not boxes.** A 16 px bold heading and one line of why; no icon tiles, cards or stripes.
- **Placeholders are hints, not values** (review #4): "كما في الجواز" / "As in the passport" (ID mode "كما في
  البطاقة" / "As on the ID card"), "حروف وأرقام فقط" / "Letters and digits", in normal case so they never read as
  an entered capital-letter value; a field in error shows no placeholder at all.
- **Counters only near the limit:** "n / 50" and "n / 20" appear from 80 % (the field's `max` is passed only then;
  the cap itself is kept by slicing the value).
- **ID-card mode never says passport** (review #9): the subtitle, the traveller hint, the name errors, the name
  placeholders, the MRZ title / lead / example / error all switch with the document type.
- **MRZ fast lane as a header action.** "Fill from passport lines" (icon-only on phones, 44 px) opens a 32 rem
  popover with the lead, the textarea (2 × 44 or 3 × 30), "Try an example". A fill closes the popover at once, so
  the filled cells glow where the customer can see them (review #13), and the footer says "Filled in: name, …"
  until the next edit. Lines of the right shape whose check digits fail (the kit's `parseMrz` now returns null)
  get "The check digits in these lines do not match, so a character was probably mistyped…"; anything else gets
  the "these are not a passport's lines" message.
- **One motion moment:** the 1.6 s `action-soft` glow on the cells a paste filled; none with reduced motion (the
  footer note lists the fields instead).
- **Focus never drops** (review #5): "Keep editing" → back to the field that had focus (else the close button);
  discard, close and a successful save → the page's "Add traveller" button; "Remove passport" → the Document type
  radio; Save is `aria-disabled` while saving, so focus stays on it through "Saving…" → "Try again".
- **One live region:** the footer (polite) says "7 fields need attention", the fill summary, or the failed-save
  alert; the field notes are linked by `aria-describedby` and silent (the kit dropped their `role=alert`).
- **Expired document:** the expiry keeps `min={today}` (the calendar greys past days) and passes the kit's
  `minMessage`, so a typed past date shows "This document has expired and cannot be used to travel" (ID mode: "This
  ID card has expired…") instead of the generic range message (review #15).
- **"Other…" keeps the relationship** until one is picked in "Which relationship", and says so under the chips
  ("“Spouse” stays until you pick another").
- **Dark mode:** the chosen segment sits on `surface-3` with a stronger ring instead of the darker `background`
  that read as a hole (review #15).
- **Edit mode:** "Remove passport" on the document heading line (44 px, no extra row); the number's note says
  "Saved passport ending in ••8402" (bidi-isolated).
- **Kept from v7:** validate on save with focus on the first error, discard confirm when dirty, outside clicks never
  close, title auto-suggested from gender + age ("السيدة (MRS)"), nationality optional with suggestions, issuer from
  nationality once the document is started, saving / saved toast, `?scenario=edit`, `?fail=1`.
- **Phones (390):** full-height sheet, slim one-line header, the body is the only scroller, footer fixed; no
  reserved note lines there (they matter only where the form must not scroll).

## Verification
`npx tsc --noEmit -p tsconfig.json | grep v8-calm-form` prints nothing. Measured 2026-11-30 in headless Chromium
(Playwright, Cairo loaded, reduced motion unless noted), lab on 7320. Sizes are browser **viewports** (a maximised
window on that screen), not screen resolutions. "Body" is the dialog's only scroll region; it does not scroll when
`scrollHeight == clientHeight`. Shots in `shots/` are named `<viewport>-<dir>-<theme>-<state>.png`.

| Viewport | Add (dialog · body) | Edit (under-6-months) | All 7 errors | Scrolls? |
|---|---|---|---|---|
| 1920×955 | 1320×786 · 622/622 | 1320×812 · 648/648 | 1320×785 · 621/621 | no |
| 1440×900 | 1320×763 · 603/603 | 1320×789 · 629/629 | 1320×762 · 602/602 | no |
| 1440×789 | 1320×708 · 565/565 | 1320×734 · 591/591 | 1320×707 · 564/564 | no |
| 1366×768 | 1318×674 · 536/536 | 1318×676 · 539/539 | 1318×673 · 535/535 | no |
| 1366×657 | 1318×627 · 498/498 | 1318×629 · 501/501 | 1318×626 · 497/497 | no |
| 1280×800 | 1232×713 · 569/569 | 1232×739 · 595/595 | 1232×712 · 568/568 | no |
| 1280×689 | 1232×640 · 509/509 | 1232×643 · 512/512 | 1232×639 · 508/508 | no |
| 1024×768 | 976×674 · 536/536 | 976×676 · 539/539 | 976×673 · 535/535 (en too) | no |
| 1024×650 | 976×625 · 497/497 | 976×628 · 500/500 | 976×624 · 496/496 | no |
| 768×1024 | 720×978 · 970/808 | | | yes (md stacks the groups) |
| 390×844 | sheet · 1368/718 | | 1471/666 | yes, the one region |

- Also without a scroller at 1440×789: MRZ fill (`-filled`, `-filled-flash` with motion), dark filled and edit,
  LTR add and errors, MRZ popover open, save failed; 1366×657 LTR dark edit; 1280×689 "Other…" + its select.
- No horizontal overflow at any size. Rows line up across the groups (same `top` per row).
- Version-owned controls are all ≥ 44 px. Still under 44 (kit): calendar trigger 36×36, clear buttons 24 px (44 px
  pseudo hit area), segmented options 42 px tall in their 52 px track.
- Behaviour (scripted, `ar`): Escape on a dirty form → "Keep editing" focused → Enter → focus back in Given names;
  Discard → focus on the page's "Add traveller"; Remove passport → focus on the "Passport" radio; `fail=1` → focus
  stays on Save through "Saving…" → "Try again" → success → "Add traveller"; MRZ example closes the popover and
  focus returns to its trigger, footer says what was filled; a wrong check digit → the "check digits do not match"
  note (`mrz-bad-digits.png`); typed 01/01/2020 expiry → "This document has expired…" via the kit's `minMessage`, with `min` back so the calendar greys past days (`1440x789-rtl-light-errors-expired.png` 564/564, `1366x657-rtl-light-errors-expired.png` 497/497, no scroll); after a failed save the
  name fields show no placeholder and the footer says "7 fields need attention"; "Other…" in edit keeps Spouse
  (`other-keeps-spouse.png`); ID mode shows "passport" only as the Passport option label. No console errors.
- Lab note: Tailwind picked up new classes only after `lab/src/styles/web.css` was touched (mtime only).

## Open questions
- Below 770 px tall the section hints and the under-6-months reason are visually hidden (still read by screen
  readers) so the form fits; acceptable, or keep them and let short windows scroll?
- Kit targets still under 44 px (not this version's to change): the calendar trigger (36 × 36), the clear buttons
  (24 px with a 44 px pseudo hit area), the segmented options (42 px inside the 52 px track).
