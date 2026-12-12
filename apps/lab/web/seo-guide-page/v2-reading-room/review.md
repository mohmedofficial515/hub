# Review — web/seo-guide-page/v2-reading-room   (2026-12-05)

Method: own headless Playwright, 12 modes for article and 12 for hub, keyboard walk, sparse/empty scenarios. Screens in `review/`.

| Pillar | Score /10 | One-line verdict |
|---|---|---|
| Hierarchy & focus | 8 | Byline under H1, then a plain intro, sticky TOC; the answer is not highlighted. |
| Task flow & speed | 7 | Good for reading; search CTA exists only in the desktop TOC rail and a navy block at the very end (phone has none before the end). |
| Layout & responsiveness | 8 | No overflow, targets >= 44 px, real table scrolls inside its box at 390 (width 0 in measure = converted to cards). Hub category rail is clipped at 390 (scrolls). |
| RTL / bilingual | 8 | Prose, table, callout icons and TOC mirror correctly. |
| Accessibility | 8 | TOC is nav + aria-current, mobile TOC in native details, focus ring 2px. Only teal button contrast (2.57) fails. |
| Visual craft & originality | 8 | Calm, editorial; tinted callouts (amber, green, blue) are the only colour. |
| Motion & feedback | 7 | Almost none, which suits reading. |

## Blocking issues (must fix before approval)
None.

## Improvements
1. Article text, measured (17 px Cairo, line-height 31.45 px = 1.85, color #334155 on white, about 65 characters per line at 1440, 43 at 390): comfortable for Arabic. Keep.
2. Callouts use tinted amber / green / blue fills: owner said current site look; confirm the tints exist on the site, otherwise use v3's neutral panels.
3. End CTA is a heavy navy block with a card inside: tone down to a plain card (author's own open question), as the guide is read, not sold.
4. Phone has no search entry until the end of a long article; add a text link to the form inside the intro ("search Riyadh to Cairo").
5. Hub 390: category chips clip at the edge (fade or arrow cue needed) and the "All 11" label needs a visible scroll hint.
6. Hub groups results under topic headings with a featured card: good for scanning and for SEO (one H2 per topic). Featured navy card is large; cap its height.
7. Breadcrumb current item repeats the full H1.

## What is better than baseline
No baseline (new page). Versus v3: stronger hub, true reading column, no fixed bottom bar to collide with cookie banner / support button.

## Pick and changes
Take its hub and reading column. Add v3's short answer panel at the top of the article (this version has none). Final page = v3 article body (after fixes) + v2 hub.

## Screenshots
`review/v2-reading-room-*-fold.png`, `-full.png`, hub files `v2-reading-room-hub-*`, `hub-390-ar-full.png`, `scn-sparse-390-ar.png`, `scn-empty-390-ar.png`.
