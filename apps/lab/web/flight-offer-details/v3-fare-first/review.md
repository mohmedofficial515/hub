# Review — web/flight-offer-details/v3-fare-first   (2026-12-05)

Method: same as v2-journey-spine (own headless Chromium, 3 widths x rtl/ltr x light/dark, all states, keyboard walk, dialog trap, contrast, real-viewport dock check, money by hand). Baseline: `v1-baseline/`.

| Pillar | Score /10 | One-line verdict |
|---|---|---|
| Hierarchy & focus | 7 | To-scale route bar is a great summary, but it pushes the fares below the fold, so "fare first" is not first. |
| Task flow & speed | 7 | One dock at every width keeps price + button; details sit behind tabs (extra taps to verify). |
| Layout & responsiveness | 7 | No overflow; dock is 121px (14%) of a 844px phone and covers content at 768/1440 folds. |
| RTL / bilingual | 7 | Bars and times mirror correctly; same Arabic currency-order inconsistency as v2. |
| Accessibility | 7 | Proper tablist (roving tabindex), native fare radios with visible ring; dock tab order differs from visual order on phones. |
| Visual craft & originality | 7 | Distinctive route bars; fare cards are plain, three-up cards squeeze at 768. |
| Motion & feedback | 8 | Ring slide and amount slide, all gated by reduced motion. |

## Money check
Same data as v2, verified by hand (see v2 review): 5498.55 / 6182.55 / 7268.55 and 6368.55 after the change are all arithmetically correct; difference chips (+684.00, +1,770.00) are exact (BigInt cents).

## Blocking issues (must fix before approval)
None that stop approval; fix the first two before choosing it.
1. **The page does not open on the decision it is named for.** At 1440x900 (`review/v3-1440-ar-light.png`) the fare cards start at y~735 and are cut by the dock; at 390x844 (`review/v3-390-ar-top.png`) the fold is header, three buttons on two rows, and the route bar; the first fare card is one scroll away. Fix: move Share/Save/Alert into a single overflow or an icon row, shrink the route bar block, or reorder so fares come first and the to-scale bar becomes a compact strip inside each fare.
2. **Dock height on phones.** Measured 121px of 844 (`dock.tsx:33-66`), 93px for v2's bar. It uses a second row only for the hold line and "Price details". Move the hold line into the Price tab and keep one row (total, Price details, Continue), target about 72px.

## Improvements
- `dock.tsx:52-66`: DOM order is hold, "Price details", then Continue, but on phones Continue is visually first (row 1) and "Price details" below; tab order jumps backwards (390 ar: details y790 then Continue y736). Reorder DOM to match.
- `fare-cards.tsx:56-61`: the cheapest card says "from" under a fixed total; a fixed total is not a "from" price. Use "Cheapest" and label others "+684.00".
- Rules behind a tab: refund/change are the facts that cause disputes. They are in the fare cards (3 facts), good; keep that, and show unknown as "Airline did not say" (already done).
- At 768 the three fare cards each get about 235px and wrap long rules ("لا حقيبة مشحونة، تُضاف بـ 210.00 ر.س للحقيبة", `review/v3-768-ar-dark.png`); stack two columns or scroll-snap.
- Disabled Continue in the price-changed state has no reason beside it (same as v2); `blocked` dock removed during expired/sold out is correct.
- Signed amount "+186.00 ر.س" is LTR-isolated, other amounts in the same Arabic sentence are RTL (`review/v3-banner-ar-zoom.png`). Unify.
- Teal CTA contrast 2.57:1 (site token).

## What is better than baseline
Baseline hides itinerary/rules/price in three small tabs per result card with no URL. This keeps the tab idea but gives it a page, a fixed price and button, a to-scale trip shape with airport-change and overnight chips, and a receipt-style price tab. Tab arrows work (direction-aware), dialogs trap and return focus, no horizontal overflow at any width.

## Pick and changes
Second choice. Better as a pattern for the results card's compact comparison than as the details page, because verifying (the page's goal) means opening tabs. Take from it: the to-scale route bar (as a summary above v2's spine) and the difference-to-cheapest chips.

## Screenshots
`review/v3-390-en-mid.png` (real-viewport dock, 121px), `review/v3-390-ar-top.png` (fares below fold), `review/v3-1440-ar-light.png`, `review/v3-768-ar-dark.png`, `review/v3-banner-ar-zoom.png`. Author shots in `shots/`.
