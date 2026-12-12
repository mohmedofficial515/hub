---
app: web
page: traveller-form
route: /[locale]/account/profile (dialog) · /[locale]/account/travellers (dialog)
live-url: https://goteav.com/ar/account/profile
sources:
  - src/features/account/travellers/traveller-dialog.tsx
  - src/features/account/travellers/date-parts-field.tsx
  - src/features/account/travellers/passport-form.tsx
  - src/features/account/travellers/mrz-fill.tsx
  - src/components/shared/dynamic-select.tsx
  - src/components/shared/dynamic-input.tsx
  - src/components/shared/dynamic-date-picker.tsx
  - src/apiEndpoint/countries/options.ts
status: designing
---

# Add / edit traveller + the site-wide field kit

## Purpose
A signed-in customer saves the people they travel with (self, spouse, children…) so checkout fills in one tap.
The dialog is also the testbed for a **unified field kit** the owner wants on every form of the site:
one date field, one advanced select, one nationality / country field fed by the API.

## Problems with the current page
- A date is three separate selects (day, month, year): 3 popups for one answer, 31/12/120-row lists, no typing.
- The select is a plain list: no option icons or descriptions, no keyboard type-ahead on short lists, no
  clear button, inconsistent heights between the Radix select and the combobox variant.
- Nationality and issuing country are text-only lists of ~200 names: no flags, no "suggested" group
  (the profile nationality, the country of residence), no search by ISO code or by the English name in Arabic UI.
- The form is a flat grid: no sense of progress, no help on *why* each field matters, no preview of what
  will print on the ticket.
- Rich API fields are unused: `title`, `relationship`, `nickname`, `nativeGivenName`/`nativeFamilyName`,
  `document.type` (PASSPORT | NATIONAL_ID), `frequentFlyerNumbers`, MRZ parse (`TravellerMrzController_parse`).
- No smart help: Latin-only names are refused after typing instead of being guided, passports expiring within
  6 months are not flagged, the age category (adult/child/infant) is not shown from the date of birth.

## Goals
- A premium, clearly structured dialog with explanation where it helps.
- `DateField`: one input, typed with an automatic mask (DD/MM/YYYY, digits only, Arabic-Indic digits accepted),
  plus a calendar popover that jumps year → month → day. Min/max, error text, clear.
- `Select` (advanced): one control for short and long lists — icons, descriptions, groups, search, type-ahead,
  clear, same 48 px height, full keyboard + ARIA combobox.
- `CountrySelect`: flags, enabled-only countries from `GET /countries` (`useCountryOptions(use)`), suggested
  group, search by local name / English name / ISO code / dial code; `use` = nationality | document | phone.
- Then roll the kit out to every form on the site (owner: all at once).

## Constraints
- RTL + LTR, light + dark; logical utilities only; tokens only, no gradients (GTV-472), no coloured side stripes
  on cards (owner rule).
- Data available: `CreateTravellerDto` (see sources), countries list with `nationality|document|phone` flags.
- Flags: `country-flag-icons` is already a dependency of web.

## Versions
| Version | Idea | Status |
|---|---|---|
| v1-baseline | current dialog (owner screenshot 1920 RTL light) | reference |
| v2-field-kit | field kit specimen (shared by v3–v5 via ../kit) | draft |
| v3-passport-sheet | A — form + live passport preview | draft |
| v4-guided-steps | B — three steps + review | review |
| v5-sectioned-index | C — section cards + scroll-spy index | draft |
| v6-passport-sheet | v3 round 2: one scroll region, tighter form | draft |
| v7-true-document | true ICAO passport / ID preview, wider, no "More" | ported (2026-11-30, web feat/advanced-form-fields@7b6f31aa, v7 layout, not merged) |
| v8-calm-form | v7 width, no preview, no scroll, airy 3-col grid | draft |
| v9-live-document | the dialog is the document: inline editing, front/back | draft |
| v10-true-document | v7 refined: rewritten copy, 3-column form beside the true document, no scroller from 650 px, focus never dropped | draft |
