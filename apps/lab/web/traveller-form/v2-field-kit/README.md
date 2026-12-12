---
version: v2-field-kit
title: Field kit specimen
status: draft
base: v1-baseline
created: 2026-11-29
tokens: inherit
touches-components: [components/shared/dynamic-select.tsx, components/shared/dynamic-input.tsx, components/shared/dynamic-date-picker.tsx, features/account/travellers/date-parts-field.tsx, components/shared/phone-country-picker.tsx]
ported:
---

# Field kit specimen

## Idea
Not a layout: the sheet of every control the three layouts (v3–v5) and, after approval, every site form will use.
The kit lives in `../kit/` so all versions share one implementation.

## Key decisions
- **One surface**: 48 px, `rounded-xl`, strong border, `ring-4 ring-action/15` focus halo, the same for inputs,
  selects and the date field. Label row on top (with an "Optional" tag instead of `*` on required ones), one line
  under the control that is the hint or the error (never both), so the layout never jumps by two lines.
- **DateField**: typed `DD / MM / YYYY`, slashes added, leading zero added when a digit cannot start a day/month,
  Arabic-Indic digits accepted, backspace over a slash works. The line under it spells the date out in the page
  language ("Thursday 18 July 1993") so a swapped day/month is seen at once; a `describe` slot adds e.g. the age
  category. Calendar button opens year → month → day (birth starts on years). Min/max both typed and in the grid.
- **Select**: one component replaces both modes of `DynamicSelect`. Options may carry `leading` (flag/icon),
  `description`, `trailing` (code/badge), `group`. Short lists open on the options with type-ahead; 8+ open with a
  search box that folds Arabic letter forms and diacritics and ranks prefix hits first. Clear button when
  `clearable`. ARIA combobox + listbox with `aria-activedescendant`.
- **CountrySelect**: enabled-only per `use` (nationality | document | phone) from the admin list, flags from
  `country-flag-icons` (already in web), name in the page language + English name as the second line, ISO code
  (or dial code for phone) as a chip; "Suggested" group on top; a saved value whose country was switched off
  stays shown and greyed.
- **ChoiceChips**: 2–4 choices become a segmented bar (gender, document type), 5+ wrap as pills (relationship).
- **TextField** `mode`: `passport-name` upper-cases and drops non-Latin letters as you type with a note why;
  `document-number` keeps letters and digits only.

## Open questions
- On phones, should long selects open as a bottom sheet (Drawer) instead of a popover?
