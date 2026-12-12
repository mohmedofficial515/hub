# Review — web/seo-airline-page/v2-fact-sheet   (2026-12-05)

Method: own headless Playwright, 12 modes (390/768/1440 x rtl/ltr x light/dark) measured, keyboard walk at 1440 LTR, scenarios sparse/error at 390 RTL. Screens in `review/`.

| Pillar | Score /10 | One-line verdict |
|---|---|---|
| Hierarchy & focus | 8 | Navy intro, then form + facts rail beside dated prices: all three needs are in the first 900 px at 1440. |
| Task flow & speed | 8 | Sticky rail keeps the pre-filled search on screen while the reader goes through baggage and FAQ; phone gets form first. |
| Layout & responsiveness | 8 | No overflow in 12 modes, no target under 44 px, no shadow/gradient/stripe. |
| RTL / bilingual | 8 | Rows, arrows (rtl:rotate-180), IATA codes in dir=ltr bdi all correct; date inputs follow browser locale. |
| Accessibility | 8 | Only contrast miss is white on teal 2.57:1 (owner-accepted). Focus ring 2px solid on every stop; skip link first. |
| Visual craft & originality | 7 | Clean and on-brand, but it is the safest layout: ruled list + definition list, little that is distinctive. |
| Motion & feedback | 7 | Rows reveal with whileInView: invisible until scrolled into view (see improvements). |

## Blocking issues (must fix before approval)
None found in the lab. One port-time item that must be settled before real data: the opacity-0 initial state (below) must not reach SSR HTML.

## Improvements
1. `parts/routes.tsx:44-45` `initial={{opacity:0}}` + `whileInView`: in a full-page screenshot at 1440 and 390 the route rows (the dated prices, the page's SEO core) rendered blank until scrolled. SSR would emit `opacity:0` inline; crawlers, print and reader mode could see no prices. Fix: animate only `y`, or drop the reveal for the first screen; never hide text by opacity.
2. Phone order (390 LTR): intro 370 px + form 380 px + facts 330 px = first price at about y 1450. Fix: collapse the facts card to 3 rows with "show all" or move it under routes on phones; keep the form first.
3. Stale rule (5 days) uses warning ink at 12 px (`text-xs`): readable (contrast passes) but small; raise to 13 px and keep the date text.
4. Search-form date fields show the browser format (Arabic-Indic digits in AR, `dd/mm` ordering differs from the EN shot); acceptable natively but confirm with the product date picker.
5. Facts panel: with only IATA (sparse airline) the card is a heading plus one row; hide it when fewer than 2 facts.
6. Breadcrumb current item repeats the airline name next to the H1: fine for SEO, keep `aria-current`.

## What is better than baseline
No baseline exists (new page). Versus v3: prices and search both sit in the first desktop screen, simplest to port, least JS, and the sticky rail beats a sticky section bar for a long page.

## Pick and changes
Recommended base for porting (page choice: v2). Borrow from v3 only: the per-route grouping of "other airlines" (answers "who else flies this?" and gives each route its own internal links) and an origin filter shown only when there are more than about 8 routes.

## Screenshots
`review/v2-fact-sheet-{390,768,1440}-{ar,en}-{light,dark}-fold.png`, `-full.png` (light, 390 and 1440), `390-en-full-scrolled.png`, `scn-sparse-390-ar.png`, `scn-error-390-ar.png`. Author shots in `shots/`.
