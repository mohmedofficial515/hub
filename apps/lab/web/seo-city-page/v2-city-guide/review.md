# Review — web/seo-city-page/v2-city-guide   (2026-12-05)

Method: own headless Chromium (Playwright), fresh context per shot; 1440/768/390 x ar-RTL/en-LTR x light/dark = 12 modes per version plus stale/nodata scenarios; DOM audit (overflow, computed contrast incl. alpha compositing, 44px targets, heading outline, hidden text); keyboard walk of 60 Tab stops; Turkish month/level strings injected at 390. Measured: horizontal overflow 0 in all 12 modes, console errors 0, every focused element shows a ring (60/60 stops), all text >= 4.5:1 (3:1 large) except the inherited teal CTA (white on teal = 2.57:1, 14-16px bold, appears on "Search flights" and on the version CTA). Teal CTA pair is the current site look (owner constraint) so it is reported, not blocked. Inherited header logo link is 24px high (home page issue, not this version). No v1-baseline exists: compared against the sibling version and the approved home/v3-departure-line.

| Pillar | Score /10 | One-line verdict |
|---|---|---|
| Hierarchy & focus | 8 | Hero with fact card, form, then routes with dated fares: clear reading order; many sections of equal weight afterwards. |
| Task flow & speed | 7 | The traveller must scan six route cards to find their city; From stays empty so choosing a card leaves the form unchanged (cards link to route pages, fine). |
| Layout & responsiveness | 8 | 0 overflow; clean grids; page is 5300px tall at 390 (long). |
| RTL / bilingual | 7 | Good mirroring; fact value "GMT +3" renders as "3+ غرينتش" (bidi) and "2 (IST وSAW)" has no space around the conjunction. |
| Accessibility | 6 | Route cards use `aria-label` that replaces their content (fare and time not announced); FAQ exposure (shared). |
| Visual craft & originality | 7 | Safe, consistent with home, no gradients or stripes; the long middle (airlines, strip, tips) is generic. |
| Motion & feedback | 6 | Fade-in hero only; hover bg on cards; no other feedback needed. |

## Blocking issues (must fix before approval)
1. **Route cards hide the price from assistive tech.** `parts/sections.tsx` Routes: `<a aria-label="Riyadh to Istanbul">` overrides the visible "From $142 seen 19 Nov". Screen reader users never hear the fare or date, which is the card's point. Fix: remove `aria-label`, let the text be the name, add `sr-only` "to Istanbul" in the heading span.
2. **Stale state repeats six identical dead cards.** In `?scenario=stale` (shot scenario-stale-390-en-light) every card says "Search to see current fares"; a page of six such cards is thin and reads as broken. Fix: when more than half are stale, render the routes as a chip list with a single note, or collapse to one sentence.
3. FAQ collapsed answers exposed to AT (shared `common/ui.tsx` Faq, see route v2 review).

## Improvements
- Bidi: wrap the offset in `<bdi dir="ltr">GMT+3</bdi>` (`i18n.ts` factValues.zone in ar); add spaces around "و" in "(IST و SAW)".
- Routes cards: the Dammam stale card is the only one without a price, so it looks lower in rank; sort stale last or move into the note.
- Add the airports comparison table from v3 instead of two separate cards: the choice is a comparison, and the table reads better (v3 `page.tsx`).
- Default form is round trip; fine here (no fare claim).
- "Who flies" list shows "Airport: IST" per airline: good, though Emirates/EgyptAir at IST only is an editorial claim to verify.
- Month strip without notes tells nothing beyond the sentence above it; fine as is.
- Turkish: strip and levels tested at 390, no clipping; route cards use `truncate` on city names, check "Kuveyt Şehri" fits (it will).
- SEO: single H1, H2 per section, H3 airports/tips/FAQ; all six dated fares are visible text and every route is an `<a>` (crawlable once hrefs are real); no hidden text other than collapsed FAQ.
- Focus: 36 stops, all ringed; cards are one stop each (good).

## What is better than baseline
No baseline. Versus v3: every route fare with its date is visible and linkable, which is the strongest internal-link and long-tail content block of the four pages.

## Screenshots
`review/`: 1440-en-light-fold, 1440-ar-light-fold, 768-en-light-full, 390-ar-dark-full, scenario-stale-390-en-light, scenario-nodata-1440-ar-light, stress-turkish-390-month-area.

## Pick
**Recommended as the base for the city page**, with the comparison table from v3 and fixes 1-3.
