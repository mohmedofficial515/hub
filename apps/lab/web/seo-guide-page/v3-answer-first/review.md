# Review — web/seo-guide-page/v3-answer-first   (2026-12-05)

Method: own headless Playwright, 12 modes article + 12 hub, keyboard walk, scroll tests at 1440 and 390, sparse/empty scenarios. Screens in `review/`.

| Pillar | Score /10 | One-line verdict |
|---|---|---|
| Hierarchy & focus | 9 | The answer panel directly under the title is the strongest hierarchy move of the four versions. |
| Task flow & speed | 8 | Answer in 1 screen, CTA reachable from the chip bar, number-first cards; undermined by the broken sticky bar. |
| Layout & responsiveness | 7 | Sticky chip bar does not stick; fixed bottom bar has an unresolved overlap risk; 46 rem column is long on desktop. |
| RTL / bilingual | 8 | Progress line mirrors, arrows rotate, cards read well in AR. |
| Accessibility | 7 | Progressbar without values, bar not sticking removes the promised navigation; contrast fine except the accepted teal button. |
| Visual craft & originality | 8 | Calm, flat bordered callouts match the no-decoration rule; hub tiles are heavy. |
| Motion & feedback | 7 | Progress line and CTA slide-in are restrained and reduced-motion safe. |

## Blocking issues (must fix before approval)
1. Chip bar does not stick. `page.tsx` renders `<ChipBar>` inside `<div className="mt-6">`; `parts/chip-bar.tsx` `sticky top-0` is bounded by that wrapper, so at scrollY 1400 (1440 wide) its top is -834, i.e. scrolled away. The scroll-spy and progress line are therefore invisible after the first screen. Fix: drop the wrapper (put `mt-6` on the bar itself) so the sticky parent is the article.
2. Phone bottom CTA bar (`page.tsx` fixed inset-x-0 bottom-0 z-30, 73 px, y 771-844 at 390x844) spans the full width. The real site's cookie banner and support button sit in the same corner: they will overlap or hide the CTA. Not checkable in the lab (neither exists there). Fix before approval: either remove the bar (the chip bar already has a "search" chip, and the end CTA exists), or offset it above the floating support button and suppress it while the cookie banner is open.

## Improvements
1. `parts/chip-bar.tsx` progressbar `role="progressbar"` has no `aria-valuenow/min/max`: add, or use `aria-hidden` since it is decorative.
2. Measure: 17 px, line-height 1.85, #334155; 46 rem column gives about 90 Arabic characters per line at 1440 (688 px) vs 65 in v2. Narrow to 40 rem for Arabic.
3. Body copy starts about 8 px under the chip bar after the answer panel (1440): add spacing.
4. Hub 390: five tiles take three screens before results, one orphan tile; results are a flat list with no topic headings. Make tiles inline chips with counts; keep "Most read".
5. Allowance cards drop the "if over" column into a one-line footnote: fine on phones; keep a real table in the DOM for SEO/data extraction.
6. Answer panel is `<h2>Quick answer</h2>` before the real sections: for SEO make the answer the first paragraph under the H1 and keep the label as a span.
7. Breadcrumb current item repeats the H1.
8. Hub tiles show counts only (author's open question): add a one-line description.

## What is better than baseline
No baseline (new page). Versus v2: answer visible without scrolling on 390 and 1440, allowance table reads at a glance as cards, calm neutral callouts, hub is question-first.

## Pick and changes
Take the article (after fixing blocking 1 and 2) and take the hub from v2.

## Screenshots
`review/v3-answer-first-*-fold.png`, `-full.png`, hub `v3-answer-first-hub-*`, `cta-390-ar-scrolled.png`, `cta-390-ar-bottom.png`, `hub-390-ar-full.png`, `scn-sparse-390-ar.png`, `scn-empty-390-ar.png`.
