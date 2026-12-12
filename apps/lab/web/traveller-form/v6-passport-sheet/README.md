---
version: v6-passport-sheet
title: Passport sheet, refined (one scroll)
status: draft # draft | review | approved | rejected | ported
base: v3-passport-sheet
created: 2026-11-29
tokens: inherit # inherit | override (see tokens.css)
touches-components: [features/account/travellers/traveller-dialog.tsx, features/account/travellers/passport-form.tsx, features/account/travellers/mrz-fill.tsx, features/account/travellers/date-parts-field.tsx, components/shared/dynamic-select.tsx, components/shared/dynamic-input.tsx, components/ui/dialog.tsx, apiEndpoint/countries/options.ts]
ported:
---

# Passport sheet, refined (one scroll)

Scenarios: `#/traveller-form/v6-passport-sheet?lang=ar` (add) · `…?scenario=edit` (saved spouse, passport ends in
under 6 months).

## Idea
v3's concept (form beside a live passport data page) after the owner's 1440×900 review: "make the scrolling
disappear or handle it, and design the dialog better". The dialog now has exactly one scroll region, the form,
with no scrollbar chrome. Header and footer are fixed. The preview column is sized to fit 1280×800 without
scrolling, so the passport card always stays in view as the focal point.

## Key decisions
- **One scroller** (`parts/scroll-area.tsx`): `scrollbar-width: none` + hidden WebKit scrollbar. An alpha mask
  (`mask-image`, transparent→black, no colour stops) fades the top or bottom 28 px edge only while there is more
  content that way (measured on scroll + ResizeObserver). A small "More below" pill sits on the footer's top
  edge (never over a field) and pages down. Verified: the only element with `overflow-y:auto` and overflow is the
  form; the preview `aside` scrollHeight equals its height at 1440×900 (684 px) and 1280×800 (584 px).
- **Dialog**: `h-[min(860px,100dvh-48px)]`, `max-w-5xl`, rounded 24 px. Header = icon tile, title, subtitle,
  progress ring (desktop), close. Footer = what's next ("Next: Date of birth →", jumps to it) / "ready to save" /
  error count on the start side, Cancel + Save on the end side. 24 px padding throughout.
- **Shorter form**: the MRZ fast lane is one row ("Fill from the passport lines") that expands inline and, once
  used, says what it filled. Relationship is one chip row without a section heading. Identity is a tight 2-column
  grid (names / birth + gender / title + nationality). Section titles are quiet text + hairline instead of icon
  tiles. The document is its own group on `bg-surface-2/60`. "More" is always collapsed on open.
- **Preview fits**: the card is tighter (64 px photo, 44 px rows, validity as a coloured dot plus a one-line band
  only when under 6 months / expired, MRZ caption moved to screen-reader text). The checklist is a wrapping row of
  tick pills. "Why we ask" is an info-button popover.
- **Kit updates applied**: nationality is optional (shown with the "Optional" tag, not in the checklist, `completion()`
  counts 4–5 facts). Titles in Arabic read "السيدة (MRS)" (English keeps the code as a trailing tag).
- **Phones (< lg)**: full-height sheet, the preview strip sits above the scroller (not inside it), so there is
  still only one scroll. The footer is sticky and shows "n of m · Next: …".
- Two-way linking and live highlight kept from v3: preview rows / ticks jump to fields, the focused field lights
  its row, the document number unmasks only while its field has focus.

## Open questions
- Phones: when the strip is opened the form keeps only a sliver of height until the strip is closed. Acceptable,
  or should the open strip become a bottom sheet over the form?
- Keep the "More below" pill, or rely on the fade alone?
- Should the MRZ lane open by default for customers who have no saved travellers yet?

## Verification (2026-11-29)
`tsc` clean for this folder. Screenshots in `shots/`: 1440×900 rtl light / dark (filled), 1280×800 rtl light,
1440 ltr light (edit), 1440 rtl light filled (scrolled), 1440 rtl errors, 1440 ltr dark edit, 390 rtl light,
390 rtl strip open (edit), 390 ltr dark (edit). Every capture reports one scroller with `scrollbar-width: none`, no
horizontal overflow.

Lab note: Tailwind in the lab did not pick up class changes in edited version files until
`lab/src/styles/web.css` was touched (mtime only); new arbitrary classes were missing from the CSS before that.
