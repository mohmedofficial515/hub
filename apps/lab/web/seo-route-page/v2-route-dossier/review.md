# Review — web/seo-route-page/v2-route-dossier   (2026-12-05)

Method: own headless Chromium (Playwright), fresh context per shot; 1440/768/390 x ar-RTL/en-LTR x light/dark = 12 modes per version plus stale/nodata scenarios; DOM audit (overflow, computed contrast incl. alpha compositing, 44px targets, heading outline, hidden text); keyboard walk of 60 Tab stops; Turkish month/level strings injected at 390. Measured: horizontal overflow 0 in all 12 modes, console errors 0, every focused element shows a ring (60/60 stops), all text >= 4.5:1 (3:1 large) except the inherited teal CTA (white on teal = 2.57:1, 14-16px bold, appears on "Search flights" and on the version CTA). Teal CTA pair is the current site look (owner constraint) so it is reported, not blocked. Inherited header logo link is 24px high (home page issue, not this version). No v1-baseline exists: compared against the sibling version and the approved home/v3-departure-line.

| Pillar | Score /10 | One-line verdict |
|---|---|---|
| Hierarchy & focus | 8 | Dated price and H1 share the navy hero, fact bar answers "how long / how far" at once; the price block floats top-right with a slightly arbitrary offset (`lg:pt-8`). |
| Task flow & speed | 7 | Form overlaps the hero edge so it is on the first screen at 1440, but on 390 the form sits below ~900px of H1, intro, price and route line. |
| Layout & responsiveness | 7 | 0 overflow everywhere; at 1440 the right rail ends at ~1250px while the main column runs to ~2300px (dead column); month strip + bars duplicate the same data. |
| RTL / bilingual | 7 | Mirrors correctly; but Arabic month labels in PriceBars are cut with `slice(0,3)` into non-words. |
| Accessibility | 6 | Good focus rings, skip link, real lists/dl/table semantics; collapsed FAQ answers stay in the AT tree (6 region landmarks, 5 of them height 0). |
| Visual craft & originality | 7 | Same navy hero as home = coherent and safe; the gold arc is a lovely reuse; otherwise conventional. No gradients, no coloured stripes (checked). |
| Motion & feedback | 6 | 8px fade-in, FAQ grid-rows transition; respects reduced motion via MotionConfig. Static month strip gives no feedback. |

## Blocking issues (must fix before approval)
1. **Fare note contradicts the form.** parts: `common/i18n.ts` price.note says "economy, one way", but v2/page.tsx builds the form from `emptyCriteria()` which defaults to **Round trip** (seen in 1440 and 390 shots; v3 sets `trip:'oneWay'`). The visitor sees "18" then a round-trip form. Fix: pass `trip: 'oneWay'` like v3, or label the fare "one way" next to the price.
2. **Arabic month labels are truncated to non-words.** `common/ui.tsx` PriceBars: `l.slice(0,3)` (ديس, نوف, أكت, ينا) at 390 ar-RTL (screenshot 390-ar-dark-full). They are also 12px in ~22px columns. Fix: supply a proper short-name array per locale (tr will need it too) or show 4 bars labels every 3rd month, and keep a full text list (screen readers get none: the labels are aria-hidden and the figure only has one caption).
3. **FAQ collapsed answers remain exposed** (shared `common/ui.tsx` Faq): the answer wrapper is only `grid-rows-[0fr]`, 0 height but visible to screen readers; each is also a `role="region"`, creating 6 landmarks. Fix: `inert` (or `hidden="until-found"`) when closed, drop `role=region`. Content stays in the DOM for SEO.

## Improvements
- "2 days ago" is baked into the HTML (`PriceStamp` ago()). A cached/static SEO page shows a wrong age by tomorrow. Keep "seen 19 Nov" server-side, compute "n days ago" on the client or drop it (`common/ui.tsx` PriceStamp).
- Heading outline: H1, then H2 "Search flights" (from the card), H2 sections, FAQ H3s: good. The rail H2 "Need help booking?" is the same rank as content sections; make it a non-heading or H3 (`page.tsx` aside).
- Month strip (static) and "Fares by month" bars repeat the same 12 values; on 390 they cost ~700px. Merge: tint the bars by level and drop the strip, or keep the strip only.
- Rail help box button `href="#help"` goes nowhere; real phone/chat link or remove (README open question).
- Hero on 390: price then a one-line route (CAI---RUH) then form; consider moving the price card under the form button as "from" hint to bring the form up ~150px.
- Turkish: tested months Oca-Ara and levels "Yoğun sezon" in the 3-column strip at 390: fits (no clipping, 0 overflow). FAQ questions wrap to 2-3 lines safely (min-h-14 only).
- Focus order is logical (skip, header, breadcrumbs, form, FAQ, rail chips, help); rail chips come after the FAQ in DOM, which is right for mobile and acceptable on desktop.
- Touch targets: breadcrumbs 44px, chips 44px, FAQ 56px, all OK.

## What is better than baseline
No baseline exists. Versus the generic template a route page would otherwise be: the dated price is in the hero, the route is drawn, facts are a scannable dl, stale/missing fares degrade to an honest note (scenario-stale/nodata shots), sections with no data vanish without holes.

## Screenshots
`review/`: 1440-en-light-fold, 1440-ar-light-fold, 768-en-light-full, 390-ar-dark-full, scenario-stale-390-en-light, scenario-nodata-1440-ar-light, stress-turkish-390-month-area. Authoring screenshots remain in `shots/`.

## Pick
Second choice for the route page. If chosen: fix 1-3, drop the duplicate strip, keep the rail.
