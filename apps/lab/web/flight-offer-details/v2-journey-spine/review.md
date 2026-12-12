# Review — web/flight-offer-details/v2-journey-spine   (2026-12-05)

Method: own headless Chromium, 1440/768/390 x rtl/ltr x light/dark, states changed/expired/soldout/loading/error, keyboard walk (Tab, arrows, dialog trap and focus return), contrast measure on every state, real-viewport check of the fixed bar (not full-page shots), money verified by hand against `_shared/mock.ts`. Baseline: `v1-baseline/` (in-card fare tabs).

| Pillar | Score /10 | One-line verdict |
|---|---|---|
| Hierarchy & focus | 8 | Itinerary, fares, rules, ledger in trip order; one teal button; warnings in words. |
| Task flow & speed | 8 | Desktop: everything incl. ledger, hold and button visible at once; phone: 93px bar. |
| Layout & responsiveness | 8 | No overflow at 24 combinations, sheet works, 22rem sticky panel; 768 uses the bar. |
| RTL / bilingual | 7 | Times, codes, signed amounts isolated; but currency position differs between total and ledger rows. |
| Accessibility | 7 | Native radios, real dialogs, focus returns; disabled CTA has no stated reason; hold countdown reads like a clock. |
| Visual craft & originality | 8 | Calm, current-site look, spine is clear, soft-warm warnings without stripes. |
| Motion & feedback | 8 | Sliding selection/amounts, all off with reduced motion; states are role=alert/status. |

## Money check (by hand, against mock)
EcoFly 2x1430 + 1260 = 4120 base, 2x450.85 + 416.85 = 1318.55 taxes, +60 fee = 5498.55 (correct). ExtraFly 4804 + 1318.55 + 60 = 6182.55. PrimeFly 5890 + 1318.55 + 60 = 7268.55. Price-changed: 4804 + 1504.55 + 60 = 6368.55, increase 186.00 (correct). Timezones (all UTC+3) and durations (265, 110, 115, 255 min) agree with the clock times. Amounts are decimal strings, no float math.

## Blocking issues (must fix before approval)
None found that stop approval. The items below are the ones to fix first.

## Improvements (ranked)
1. **Currency position inconsistent in Arabic inside one panel.** 1440 ar (`review/v2-panel-ar-zoom.png`): header total and "Total" row read number then symbol ("6,182.55 ر.س", via `money.tsx` `Amount`), while ledger rows (`parts/price.tsx`, `formatMoney`) read symbol then number ("ر.س 4,804.00"). Signed amount in the changed banner is LTR-isolated with the symbol on the right ("+186.00 ر.س") while the amounts in the same sentence are RTL. Fix: one money component for text and ledger, in RTL render number + symbol with the same order everywhere.
2. **Disabled "Continue to booking" has no reason next to it** (`booking.tsx:43-48`, price-changed state): the reason lives in the banner at the top; the disabled button is not focusable and screen readers get no cue. Fix: `aria-describedby` to a short line under the button ("Accept the new price above"), or keep it enabled and route to the banner.
3. **Hold countdown looks like a second clock** (`booking.tsx:31-35`): "Price held until 19:16 · 13:58". Label the figure ("13:58 left" / "باقي 13:58"); the sr-only text already does it. Also the hold restarts per page load but the page is shareable/saveable; say what a reopened link does (re-quote).
4. Price total changes when the fare changes but nothing announces it; add a polite live region on the panel total.
5. Mixed carriers (TK + PC) need the separate-baggage sentence the README leaves open; this is the one place a traveller can lose money.
6. Lab-only state bar buttons are 32px high (excluded, lab chrome). Back link and breadcrumbs fine at 44.
7. Teal CTA white text 2.57:1 (site token; owner decision) and the "Accept new price"/"Search again" buttons at 14px share it.

## What is better than baseline
Baseline hides itinerary, rules and price in three tabs inside a card with no URL. Here the traveller sees airport change (IST to SAW), overnight layover, aircraft, per-flight bags and a three-line ledger with Goteav's own fee before paying (L-38), and unknown rules say "Airline did not say" instead of a red badge (L-13). Fewer taps: on desktop zero (everything on one screen plus scroll), vs three tab taps.

## Pick and changes
**Recommended for the page**, with: unified money formatting (item 1), disabled-button reason (2), hold wording (3), and the compact to-scale route summary from v3 placed under the header so the shape of the trip is visible before the spine.

## Screenshots
`review/v2-390-en-mid.png` (real-viewport bar, 93px of 844), `review/v2-390-en-dark-sheet.png` (price sheet, dark), `review/v2-1440-en-changed.png` (price changed), `review/v2-panel-ar-zoom.png`, `review/v2-768-en-light.png`. Author shots in `shots/`.
