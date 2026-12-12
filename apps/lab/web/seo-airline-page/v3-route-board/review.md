# Review — web/seo-airline-page/v3-route-board   (2026-12-05)

Method: own headless Playwright, 12 modes measured, keyboard walk 1440 LTR, scenarios sparse/loading 390 RTL. Screens in `review/`.

| Pillar | Score /10 | One-line verdict |
|---|---|---|
| Hierarchy & focus | 8 | Search card, facts ledger, section bar, board: a clear ladder; the card overlapping the navy block is the focal point. |
| Task flow & speed | 7 | Faster for "I know the airline, not the route" (filter + sort), but prices start below the 900 px fold at 1440 and after 3 chip rows on phones. |
| Layout & responsiveness | 8 | No overflow, no target under 44 px, no shadow/gradient/card stripe (the only 2 px border is the active section-bar underline). Table collapses to price-first rows. |
| RTL / bilingual | 8 | Header columns, arrows and codes correct in RTL; FAQ two-column block leaves a large empty cell. |
| Accessibility | 8 | aria-pressed chips, native details, focus ring 2px. Only contrast miss teal button 2.57:1 (accepted). |
| Visual craft & originality | 8 | The departures-board table and ledger feel purpose-built; strongest of the two. |
| Motion & feedback | 7 | Stagger and layout re-flow on filter are tasteful and reduced-motion safe; rows still start at opacity 0. |

## Blocking issues (must fix before approval)
None in the lab.

## Improvements
1. Phone (390): first price at about y 1600 (vs about 1450 in v2) because search card, ledger, section bar, 2 rows of origin chips and the sort chips all precede it. Fix: hide the filter row when routes <= 8, put sort in one row.
2. 1440 fold: no price visible without scrolling (routes heading at y about 890). Fix: shorten the navy intro padding or move the ledger under the board.
3. `parts/board.tsx` row `motion.li initial opacity 0`: same SSR-invisibility risk as v2; animate transform only.
4. Other airlines list per route repeats the same airline chips many times (6 groups, about 14 links): good internal linking, but cap each group at 4 chips.
5. FAQ two-column layout (1440): list sits in the left cell with empty space under the heading; on RTL the heading is at the far right with 600 px of nothing under it. Use a single column like v2 or make the heading sticky.
6. Row action "Search" has aria-label "Search Riyadh to Dubai": contains the visible word, fine; the row link goes to `#top` in the lab, make sure the port prefills the form (open question 2): prefill and scroll is clearer than a new page.
7. Sort/filter is client-only; keep every route in the SSR HTML so filtered-out routes remain indexable.

## What is better than baseline
No baseline (new page). Versus v2: real columns (duration, stops, price) readable at a glance, filter by origin, sticky section bar with scroll-spy (works: sticky top 0 verified at scroll 1400).

## Pick and changes
Second choice. Use only if the real airlines have many routes (10+). If chosen, apply improvements 1-3.

## Screenshots
`review/v3-route-board-{390,768,1440}-{ar,en}-{light,dark}-fold.png`, `-full.png`, `390-en-full-scrolled.png`, `scn-sparse-390-ar.png`, `scn-loading-390-ar.png`.
