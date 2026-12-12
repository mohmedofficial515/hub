# Review — web/seo-city-page/v3-origin-switcher   (2026-12-05)

Method: own headless Chromium (Playwright), fresh context per shot; 1440/768/390 x ar-RTL/en-LTR x light/dark = 12 modes per version plus stale/nodata scenarios; DOM audit (overflow, computed contrast incl. alpha compositing, 44px targets, heading outline, hidden text); keyboard walk of 60 Tab stops; Turkish month/level strings injected at 390. Measured: horizontal overflow 0 in all 12 modes, console errors 0, every focused element shows a ring (60/60 stops), all text >= 4.5:1 (3:1 large) except the inherited teal CTA (white on teal = 2.57:1, 14-16px bold, appears on "Search flights" and on the version CTA). Teal CTA pair is the current site look (owner constraint) so it is reported, not blocked. Inherited header logo link is 24px high (home page issue, not this version). No v1-baseline exists: compared against the sibling version and the approved home/v3-departure-line.

| Pillar | Score /10 | One-line verdict |
|---|---|---|
| Hierarchy & focus | 8 | One question, one panel, form right under it; the arc, price and airlines react to the choice. |
| Task flow & speed | 8 | Pick city, see fare, form already has From filled (verified: ArrowDown on radios updates the card, 2 keystrokes). CTA does not search, it scrolls. |
| Layout & responsiveness | 7 | 0 overflow; at 390 "مدينة الكو..." is truncated in the origin grid and the airport table columns are about 130px so Arabic wraps to 4-5 lines. |
| RTL / bilingual | 7 | Mirrors correctly, arc and radios fine; panel-title text and table OK; truncation is the issue. |
| Accessibility | 7 | Native radio group + legend + `aria-live` is the best semantics of the four; live region re-reads the whole panel on every arrow press; FAQ exposure (shared). |
| Visual craft & originality | 8 | Most distinctive; navy panel is the home look; no gradients or stripes. H1 and intro misalign at 1440 (`items-end` leaves the intro above the H1 baseline). |
| Motion & feedback | 7 | The arc redraws on change (reduced-motion safe); instant. |

## Blocking issues (must fix before approval)
1. **No crawlable links and one visible price.** The six origins are radios (`panel.tsx`), not links, and only the selected route's dated fare is rendered. A destination SEO page exists to feed route pages; here the DOM has 1 link to a route-ish target (the CTA, which is `#flight-search`) and 5 undisplayed fares. Compared with v2 (six links, six dated fares). Fix: render each origin as `<a href=route-page>` with its dated fare visible in the list, and let JS enhance it into a selector (or keep radios but add a visible routes list below).
2. **CTA label lies.** "Search Riyadh to Istanbul" (`panel.tsx`, `href="#flight-search"`) only scrolls to the card. Rename "Choose dates" or make it submit with the route.
3. **Nodata state looks broken** (scenario-nodata-1440-ar-light): a 260px navy panel keeps a dotted empty arc with a lone "IST" and "من". Hide the whole panel when `routes.length === 0`; the FAQ still claims "about 3h 45" (fixture copy) in that state.
4. FAQ collapsed answers exposed to AT (shared `common/ui.tsx` Faq).

## Improvements
- Truncated origin labels at 390 (`truncate` on city, "مدينة الكو..."): allow 2 lines or show the code only; with 10+ origins this grid needs a combobox (README question).
- Airport table at 390: switch to stacked cards below 640px, or allow `overflow-x-auto` with a min-width; the `<td>` in the header row should be a `<th scope="col"><span class="sr-only">`.
- `aria-live="polite"` on the whole panel is chatty: announce only the route + fare in a dedicated status line.
- First origin is preselected (Riyadh), so SSR HTML shows a "Riyadh" fare for everyone; README asks about IP. Prefer top market route and do not geo-detect (guideline: use Accept-Language, not IP).
- H1 and intro: align to `items-start` at lg (screenshot 1440-en-light-fold).
- "Search Riyadh to Istanbul" on the stale route (Dammam): checked in code, falls back to the stale note without a price; good.
- Turkish: radios use a two-column grid at 390 with `truncate`; "Kuveyt Şehri" and "Kahire" fit; tested months/levels fine.
- Focus: native radio group is one tab stop, arrows move and select; focus ring drawn through `has-focus-visible`; works (60/60 ringed).
- Heading outline: H1, H2 "Where are you flying from?", H2 Search flights, H2 airports, ... H3 tips/FAQ: tips as H3 cards are fine.

## What is better than baseline
No baseline. Versus v2: personal, fewer scrolls to a relevant fare, FAQ and tips side by side shorten the page by about 700px at 390 (4596 vs 5282px), and the airport comparison table is the right component for the decision.

## Screenshots
`review/`: 1440-en-light-fold, 1440-ar-light-fold, 768-en-light-full, 390-ar-dark-full, scenario-stale-390-en-light, scenario-nodata-1440-ar-light, stress-turkish-390-month-area.

## Pick
Second choice, or a progressive enhancement later: ship v2 first; if built, links must remain visible.
