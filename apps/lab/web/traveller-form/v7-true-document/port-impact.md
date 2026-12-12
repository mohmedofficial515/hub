---
version: v7-true-document
target: F:/Goteav/web
branch: feat/advanced-form-fields (from develop d1d7cef4, created by the orchestrator)
status: done (not merged)
---

# Port impact map: v7-true-document + field kit → web

Owner decision (2026-11-30): approve v7 "with improvements if there are any errors or UX/design problems", apply now,
and roll the field kit out to every form of the site at once. The look and layout are v7's (wide dialog, form pane +
true-to-life ICAO TD3 passport / TD1 ID card with flip, badges under the document, one scroll region, phone bottom
sheet + enlarged viewer, discard confirm). The behaviour and content fixes are the ones the v7–v10 reviews asked for
and v10 implemented and verified (see "Fixes carried").

## What the version changes

| Real component | Change | Kind |
|---|---|---|
| `features/account/travellers/traveller-dialog.tsx` | rebuilt: v7 dialog (form + document preview), react-hook-form + zod, real hooks | replaced |
| `features/account/travellers/date-parts-field.tsx` (+ test) | removed: every date is one `DateField` | removed |
| `features/account/travellers/mrz-fill.tsx` (+ test) | becomes the header popover of the dialog and of the passport card (`MrzPopover`), backend reader `useParseMrz` | replaced |
| `features/account/travellers/passport-form.tsx` | kit fields, kit MRZ popover | changed |
| `components/shared/dynamic-select.tsx` | removed; callers move to kit `Select` / `CountrySelect` | removed |
| `components/shared/dynamic-input.tsx` | thin wrapper over kit `TextField` with the same props (41 callers keep working) | changed |
| `components/shared/dynamic-date-picker.tsx` | kept for date + time, price calendars and booking ranges; the one plain single date (profile DOB) moves to `DateField` | unchanged |
| `components/shared/phone-country-picker.tsx` | its flag (`PhoneFlag`) and its search fold (`foldForSearch`) come from the kit (`Flag`, `foldForSearch`), picker behaviour unchanged | changed |
| `components/ui/calendar.tsx` | used behind `DateField`; the year/month panels now move focus into their grid when opened by keyboard (focus never drops) | changed (additive) |
| `components/ui/popover.tsx`, `components/ui/dialog.tsx` | reused as is | unchanged |
| `apiEndpoint/countries/options.ts` | options also carry the English name, dial code and an `off` flag (saved value switched off by the admin) for the kit | changed (additive) |
| `apiEndpoint/travellers/validations.ts` | dialog schema gains `title`, `relationship`, `documentType`; document change works for PASSPORT and NATIONAL_ID; MRZ result → form patch helper | changed |
| New: `components/shared/form/` | `field.tsx`, `text-field.tsx`, `select.tsx`, `country-select.tsx`, `date-field.tsx`, `choice-chips.tsx`, `search.ts`, `index.ts` | new |
| New: `features/account/travellers/traveller-form/` | the dialog's parts: form pane, preview pane / strip / sheet / viewer, passport page, ID card, doc bits, guilloche, MRZ builder, MRZ popover, scroll area | new |

## Shared components and every place that uses them

### DynamicSelect → kit `Select` / `CountrySelect` (23 files)

| File | Use | Plan | Check |
|---|---|---|---|
| `components/shared/filter-results-bar.tsx` | sort select, compact, label sr-only | `Select` with `hideLabel`, compact trigger class kept | visual check (hotels / results bars) |
| `features/account/preferences/quiet-hours-card.tsx` | start / end hour (2) | `Select`, error via `invalid`/`describedBy` as today | visual check + its test |
| `features/account/preferences/regional-card.tsx` | currency, language | `Select` | visual check |
| `features/account/profile/personal-fields.tsx` | gender, nationality, residence (+ DOB picker) | `Select`, `CountrySelect use="nationality"`, `CountrySelect use={null}`, `DateField` (DOB) | screenshot before/after |
| `features/account/travellers/date-parts-field.tsx` | day/month/year | removed | — |
| `features/account/travellers/passport-form.tsx` | issuer | `CountrySelect use="document"` | visual check |
| `features/account/travellers/traveller-dialog.tsx` | gender, nationality, issuer | rebuilt (v7) | screenshots |
| `features/account/wallet/top-up-card.tsx` | pay-in currency, method | `Select` | its test (`top-up-currency.test.tsx` mock updated) |
| `features/airport-transfer/airport-transfer-booking-form.tsx` | passengers | `Select` | visual check |
| `features/airport-transfer/airport-transfer-booking-modal.tsx` | passengers | `Select` | screenshot (booking modal) |
| `features/car-rental/car-rental-booking-modal.tsx` | 2 selects | `Select` | visual check |
| `features/contact/index.tsx` | category | `Select` | screenshot before/after |
| `features/destinations/destinations-filter-sidebar.tsx` | destination | `Select` | visual check |
| `features/esim/esim-modify-bar.tsx` | data amount, validity | `Select` | visual check |
| `features/flights/reservation/steps/passenger/passenger-card.tsx` | saved traveller, gender, title, nationality, lap, document type, issuer, loyalty (8) | `Select`, `ChoiceChips` not used (keep selects: e2e and tests drive them), `CountrySelect` ×2, `DateField` ×2 | screenshot before/after, e2e helpers |
| `features/flights/search/child-ages-field.tsx`, `infant-ages-field.tsx` | ages (small label) | `Select` with `labelClassName` | visual check (search form) |
| `features/packages/booking/package-booking-dialog.tsx` | travellers count | `Select` | visual check |
| `features/private-driver/booking/private-driver-booking-dialog.tsx` | registry count | `Select` | visual check |
| `features/private-driver/private-driver-modify-bar.tsx` | hours (trigger overrides) | `Select` | visual check |
| `features/trains/train-booking-modal.tsx` | travel class | `Select` | visual check |
| `features/account/travelers-settings.test.tsx`, `features/account/wallet/top-up-currency.test.tsx` | mock DynamicSelect | mocks removed; tests drive the real kit | tests |

### DatePartsField → kit `DateField` (4 files)
`traveller-dialog.tsx`, `passport-form.tsx`, `flights/.../passenger-card.tsx`, `flights/constants/passenger.ts` (type only).
Form values keep their day / month / year strings (checkout schema, draft store, backend error map and their tests are
untouched); `DateField` is bridged with `isoFromParts` / `partsFromIso`. e2e: `e2e/support/flights.ts` gets `fillDate`
and the four specs that picked `1 / 5 / 1990` from three selects type `01/05/1990` instead.

### DynamicInput → kit `TextField` (41 files)
`DynamicInput` keeps its props and becomes a wrapper over `TextField` (label, icon / adornment, textarea, error,
`inputClassName` still reaches the control, `id` and `${id}-error` kept). Callers migrated directly to `TextField`:
`traveller-dialog.tsx`, `passport-form.tsx`, `mrz-fill.tsx` (removed), `passenger-card.tsx` (names, number, loyalty).
Everyone else keeps `DynamicInput` and gets the kit's field look (border, focus halo, error line with icon):
auth (login, register, phone login, forgot / reset password, email code, magic link), account (contact / name fields,
redeem, email / password / sessions cards, top-up), booking modals (airport transfer, car rental, esim, packages,
private driver, trains, hotels step 3), modify bars (car, esim, private driver, trains), contact, document
verification, manage-booking lookup, footer subscribe, company invoice, guest checkout, flights contact card,
phone display. Visual check: login, register, contact, one booking modal, flights contact card.

### Country options (4 files) → `CountrySelect`
`traveller-dialog.tsx`, `passport-form.tsx`, `profile/personal-fields.tsx`, `flights/.../passenger-card.tsx`
(`profile-form.tsx` keeps `applyCountryRefusal`). Enabled-only from `GET /countries` (`useCountries` +
`countryOptionsFor`), a saved value switched off since stays shown and marked "not available now", suggested group,
search by local name / English name / ISO / dial code with Arabic folding; `applyCountryRefusal` kept on submit.

### Phone picker (11 files)
`phone-input.tsx`, `phone-country-picker.tsx`, `phone-display.tsx` and their callers (security phone verify, phone
login, booking modals, contact, flights contact card, hotels step 3): only the flag component and the search fold are
shared with the kit; the picker (popover / vaul sheet, cmdk, dial-code search) keeps its behaviour. Its tests stay.

### Dialog
`components/ui/dialog.tsx` is reused (`DialogContent` with the v7 classes); the discard confirm uses Radix
AlertDialog from `radix-ui` (there is no ui wrapper for it). Pages using the traveller dialog:
`features/account/profile-travellers.tsx` (profile page) and `features/account/travelers-settings.tsx`
(travellers page): needs visual check, same props.

## Classification of affected pages
- Needs its own redesign entry: none (the field look change is the owner's site-wide kit decision).
- Needs visual check: profile, travellers, flights passenger step, contact, one booking modal, login/register,
  preferences, wallet top-up, hotel / flight results bar, search forms (child ages).
- Unaffected: pages using `DynamicDatePicker` with time, price calendars, range calendars.

## i18n
- `messages/{en,ar,tr}/common.json` → new namespace `fieldKit` (kit strings).
- `messages/{en,ar,tr}/domains/account.json` → `travelersSettings.form.*` (v10 copy, Arabic first, real Turkish);
  old `travelersSettings.dialog.*` keys the new dialog no longer uses are removed in the cleanup commit.

## API fields used (all in `src/apiEndpoint/generated`)
`CreateTravellerDto` / `UpdateTravellerDto`: givenName, familyName, dateOfBirth, gender, type, title, relationship,
nationality, document {type PASSPORT | NATIONAL_ID, number, issuingCountry, expiresOn}; vault
`CreateTravellerDocumentDto` (category PASSPORT | NATIONAL_ID, isDefaultForTravel) / `UpdateTravellerDocumentDto`;
`DELETE` document; `POST /users/me/travellers/mrz/parse` (`TravellerMrzParseDto`: documentType, per-part
checkDigits, names, sex, dates, nationality, issuingCountry); `GET /countries`.

## Security
react-hook-form + zod everywhere touched; the backend enforces every rule again (Latin names, number shape, dates,
countries switched off → `applyCountryRefusal`); names normalised to Latin upper case and numbers to `[A-Z0-9]`
before submit; no `dangerouslySetInnerHTML`; no logging of personal data; the document number is masked in the
preview (and in the MRZ lines) unless its field has focus; the saved number is never shown in full (the API only
returns it masked).

## Fixes carried from the reviews (v7 look kept)
Real viewport heights (no body scroll from 650 px tall at 1920×955, 1440×789, 1366×657, 1280×689; the preview never
scrolls) · focus never lost (MRZ fill, type switch, discard, saving `aria-disabled` → Retry, remove document + Undo,
sheet / viewer return focus) · one polite live summary + focus on the first error · no phantom issuer + one-tap
"same as nationality" · title empty until gender, then suggested ("السيدة (MRS)") · expiry `minMessage` and one
under-6-months warning · ID mode never says passport · placeholders as format hints · counters only near the limit ·
"Other…" relationship never wipes the choice · legible document captions · touch targets ≥ 44 px · dark surfaces.

Layout: owner decision after the first port (2026-11-30): v7's form layout exactly (two columns, the printed-lines
lane on top, the document group with its type chips inside), accepting that the form pane scrolls on laptops; the
preview never scrolls. v10's three-column grid, header MRZ button and heading switch were removed (7a383e90).

## Risks
- e2e of the three launch flows pick dates from selects: helpers and specs updated in the same change.
- `DynamicInput` look shifts on 41 forms (intended by the owner); class overrides still apply.
- Popover layering inside booking modals (hotel modal z-[9999]): kit popovers use z-[10000] like the phone picker.
- Draft store and checkout schema keep their shape, so saved drafts in browsers stay valid.

## Final status (2026-11-30)

Commits on `feat/advanced-form-fields` (web, local, not pushed, not merged):

| Commit | Subject |
|---|---|
| cb7c00c5 | feat(form): add the field kit for every form of the site |
| 90e00cbe | refactor(form): move booking, account and search selects to the kit Select |
| a6e1cd1f | feat(account): rebuild the traveller dialog on the approved true-document design |
| d401ac15 | refactor(form): checkout passengers and profile on the kit; drop DynamicSelect |
| 7a383e90 | refactor(account): restore the v7 form layout in the traveller dialog |
| 7b6f31aa | fix(flights): focus the first invalid passenger field even when the marks land late |

79 files, +7307 / -1926. Removed: `dynamic-select.tsx`, `date-parts-field.tsx` (+ test), `mrz-fill.tsx` (+ test).

### Verification
- `pnpm run lint`: 0 errors (31 warnings, all pre-existing). `pnpm run typecheck`: clean.
- `pnpm run test`: 259 files, 2507 tests passed (baseline on develop: 2491, 8 of them timing out under load and
  passing alone).
- `audit:rtl` 0, `audit:i18n` 0, `audit:i18n-parity` OK, `audit:design` gradient 3 / rawColor 35 (= baseline).
- `next build --webpack`: compiled, exit 0 (built in a `git archive` copy of the branch, so the running
  `local-prod` standalone build in `web/.next` was not overwritten).
- `test:e2e` (production build of the branch, no `E2E_BACKEND`): 24 passed, 54 skipped (real-backend specs), 11
  failed; the same 11 fail on develop (10 `notifications-stubbed`, 1 `guest-hold-stubbed`), so none comes from
  this port. Real-backend specs were not run: they register users and place Duffel test orders in the local
  database.
- Browser (own Playwright, signed-in test customer, dev server of the branch): measures in
  `port-shots/after-measures-traveller-*.json`. No scroller and the preview never scrolls at 1920×955
  (1440×754, body 610/610), 1440×789 (1320×671, 540/540), 1366×657 (1318×640, 520/520), 1280×689 (1232×663,
  540/540), in empty / filled / all-errors / ID states, ar and en, light and dark; the same numbers as v10.
  Captions ≥ 10 px; no horizontal overflow; 390×844 strip → sheet works. axe-core 4.14 on the dialog after an
  empty save: 0 violations (ar light, en dark).
- Screenshots `port-shots/`: `after-traveller-*` (1440×789 / 1366×657 / 1920×955 / 1280×689 / 390×844, ar/en,
  light/dark, empty/filled/errors/id/mrz/sheet), `before-traveller-*` (develop), profile, contact, flights
  passenger step and the airport-transfer form, before and after.

### Layout restored to v7 (7a383e90), re-verified 2026-11-30
- Two-column form, MRZ lane card on top (backend reader), relationship chips + "Other" list, names, birth + gender,
  title + nationality, the document group (saved-document row with Remove / Undo, Passport | National ID chips,
  number + issuer with the suggestion on its note line, expiry); v7 header, body grid (preview min(46%, 620px) from
  lg), footer. The form pane is the one scroller (fade edges, no scrollbar; v7's "More below" pill dropped, the
  v10 review found it covered the last notes).
- Preview pane scrollHeight = clientHeight: 1920×955 692/692, 1440×789 573/573, 1366×657 441/441, 1280×689
  473/473 (empty, filled, errors, ID; ar/en; light/dark). Form pane scrolls (910/573 at 1440×789, accepted).
  Measures: `port-shots/after-measures-traveller-0.json`.
- Focus paths in the browser (1440×789 ar): empty save → given names + one summary "راجع 4 حقول قبل الحفظ.";
  lane opens → textarea; partial line counted; backend fill → given names "OMAR KHALED"; type switch by arrows
  keeps focus on "بطاقة هوية", label "رقم الهوية"; Escape on a dirty form → "أكمل التعديل" → back in family name.
  Remove → type radio, Undo → number: covered by `traveller-dialog.test.tsx`. axe-core: 0 violations (ar light,
  en dark, after an empty save).
- Side by side with the lab: `port-shots/compare-v7-vs-port-*.png` (1440 ar filled, 1440 en empty, 390 sheet).
- Re-run: lint 0 errors (31 old warnings), typecheck clean, 259 files / 2507 tests passed (one flaky focus test in
  passenger-checks fixed by 7b6f31aa, 5/5 runs after), audits rtl 0 / i18n 0 / parity OK / design 3·35, next build
  --webpack exit 0 (git archive copy).

### Deviations from v7 (intentional, all accepted by the owner)
- No "Try an example" in the printed-lines popover (a lab demo; it would fill a fake person).
- Saving shows the site's toast (sonner) with the hint; the lab's "open the details" link is not ported.
- "Remove" on the saved document takes effect on Save (Undo before that; closing without saving keeps it).
- The saved number is never shown: the API returns it masked; the field stays empty with `•••••1234`.
- Title options follow the gender (MR/DR or MS/MRS/MISS/DR), as the backend's `titleFor` does.
- The flight passenger card keeps gender as a select (its tests and e2e drive it); only dates, countries and
  fields moved to the kit.
- Booking modals of the other domains could not be opened (their booking is switched off as "soon"); the
  airport-transfer form (kit Select) was captured instead.
