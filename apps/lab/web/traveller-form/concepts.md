# traveller-form — concepts

All three concepts share the same **field kit** (built once in the lab, then ported to `components/shared/`):

- `DateField` — one 48 px input, typed mask `DD / MM / YYYY` (Arabic-Indic digits accepted), calendar button opens
  a popover that starts on a year grid (birth) or the month view (expiry), min/max, clear, error line.
- `Select` — one control: icon, optional description per option, groups, search when long, type-ahead when short,
  clear, check mark, same height and radius as `DynamicInput`, ARIA combobox.
- `CountrySelect` — flag + local name + ISO code, "suggested" group on top (profile nationality / residence),
  search by local name, English name, ISO code, dial code; enabled-only countries per `use`.
- `ChoiceChips` — segmented choice for 2–5 options (gender, title, document type) instead of a dropdown.

Smart help in all three: MRZ paste fills names, gender, date of birth, nationality, number, issuer and expiry;
names are upper-cased and non-Latin letters are blocked as you type with a hint; issuer defaults to the
nationality; the age category (adult / child / infant) is shown from the date of birth; a passport expiring in
less than 6 months gets a warning.

## A — Passport sheet (live preview)
```
┌──────────────────────────────── wide dialog (max-w-5xl) ────────────────────────────────┐
│ [icon] Add traveller · Enter details exactly as in the passport              [ × ]      │
├───────────────────────────────────────────────┬─────────────────────────────────────────┤
│ ⚡ Paste the 2 passport lines → fill all       │  ┌ live passport / ticket preview ─────┐│
│ Relationship [chips: Me Spouse Child …]       │  │ MR  AHMED / MOHAMED       🇪🇬 EGY    ││
│ Title [MR|MS|MRS|MISS]                        │  │ Born 12 Mar 1990 · Adult             ││
│ Given name [______]  Family name [______]      │  │ Passport A1234567 · exp 2031 ✓       ││
│ Date of birth [12 / 03 / 1990 📅]  Gender [M|F]│  └──────────────────────────────────────┘│
│ Nationality [🇪🇬 Egypt ▾]                       │  Checklist: name ✓ birth ✓ document –   │
│ ── Document ── [Passport|National ID]         │  Why we ask: airline name match …       │
│ Number [____]  Issuer [🇪🇬 ▾]  Expiry [__/__/__]│                                         │
├───────────────────────────────────────────────┴─────────────────────────────────────────┤
│                                                       [Cancel]   [Save traveller]       │
└─────────────────────────────────────────────────────────────────────────────────────────┘
mobile: preview becomes a compact sticky strip above the form
```
+ the customer sees exactly what the airline will read; strongest "premium" feel.
− widest dialog; more to build.

## B — Guided steps
```
┌──────────────── dialog (max-w-2xl) ────────────────┐
│ Add traveller                     ●──●──○  2 of 3   │
│ 1 Who  ·  2 Personal details  ·  3 Travel document  │
├─────────────────────────────────────────────────────┤
│ (one step's fields, large, with a help line each)   │
├─────────────────────────────────────────────────────┤
│ [Back]                          [Next: Document →]  │
└─────────────────────────────────────────────────────┘
last step shows a summary card before Save
```
+ calm, one decision at a time; great on phones.
− more clicks for a returning user editing one field (edit mode opens on the step with the field).

## C — Sectioned sheet with index
```
┌──────────────── dialog (max-w-3xl) ────────────────┐
│ Add traveller                                  [×]  │
├────────────┬────────────────────────────────────────┤
│ ● Identity │ [Identity card]  names, birth, gender…  │
│ ○ Document │ [Document card]  type, number, expiry   │
│ ○ Extras   │ [Extras ▸ collapsed] native name,       │
│            │   nickname, frequent flyer             │
├────────────┴────────────────────────────────────────┤
│ 2 required left                 [Cancel]  [Save]    │
└─────────────────────────────────────────────────────┘
```
+ everything visible, scroll-spy index, extras hidden until wanted.
− denser; the index is hidden on mobile.
