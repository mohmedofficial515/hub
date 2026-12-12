# v1-baseline — components

| Component | File | Shared? |
|---|---|---|
| TravellerDialog / TravellerForm | `web/src/features/account/travellers/traveller-dialog.tsx` | profile + travellers page |
| DatePartsField (day/month/year selects) | `features/account/travellers/date-parts-field.tsx` | 4 files (dialog, passport form, passenger card, profile) |
| DynamicSelect (Radix select < 8 options, cmdk combobox ≥ 8) | `components/shared/dynamic-select.tsx` | ~25 files |
| DynamicInput | `components/shared/dynamic-input.tsx` | ~41 files |
| DynamicDatePicker (calendar popover) | `components/shared/dynamic-date-picker.tsx` | ~15 files (booking modals, modify bars) |
| useCountryOptions / countryOptionsFor | `apiEndpoint/countries/{queries,options}.ts` | 4 files |
| PhoneInput + PhoneCountryPicker | `components/shared/phone-input.tsx`, `phone-country-picker.tsx` | 11 files |
| Dialog primitives | `components/ui/dialog.tsx` | shared |

Porting note: the field kit replaces DatePartsField, DynamicSelect and the country lists site-wide; the owner
chose a single roll-out over every form. i18n: `messages/{ar,en,tr}/domains/account.json` → `travelersSettings.*`,
`common.json` → `common.*` for the kit's own strings.

Baseline image: `owner-1920-rtl-light.png` (owner screenshot of production, 2026-11-29).
