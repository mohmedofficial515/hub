# Review — web/seo-flight-number-page/v3-date-first   (2026-12-05)

Method: own headless Chromium, 1440/768/390 x ar/en x light/dark, scenarios, keyboard walk, scroll/sticky measurement, contrast measure (only the site teal CTA fails), overflow/targets sweep (no overflow, 1 h1, 0 console errors).

| Pillar | Score /10 | One-line verdict |
|---|---|---|
| Hierarchy & focus | 8 | Ticket + stub is a strong single focal object; price, date and CTA read as one unit. |
| Task flow & speed | 6 | Picking a date changes a price the user cannot see on phones; two steps (pick, scroll up, search). |
| Layout & responsiveness | 5 | The advertised sticky chips do not stick at any width; 80rem ticket over a 56rem column leaves odd gutters. |
| RTL / bilingual | 6 | Same seen-date/price bidi problem in the similar pills; date strip order is right in RTL. |
| Accessibility | 5 | `role=radio` buttons without radio keyboard behaviour; disabled days unreachable; last chip never current. |
| Visual craft & originality | 8 | The ticket-stub idea is the most distinctive thing in this round; flat, no gradient, no stripe. |
| Motion & feedback | 6 | 180 ms price cross-fade is good, but on phones it happens off-screen. |

## Blocking issues (must fix before approval)
1. **Sticky section chips do not stick.** `page.tsx:69-71` wraps `<Tabs>` in `<div className="mt-6">` and `parts/tabs.tsx:153` uses `sticky top-0`; a sticky element is confined to its parent, which is 57px tall. Measured chip bar `top` at scrollY 0/600/1200/2000 (1440): 519, -81, -681, -878; same at 390. The README and the idea ("chips follow the reader") are false as built. Fix: remove the wrapper (or make it the full-height parent), keep `top-0` and add `scroll-mt-16` on the sections (chip jump currently lands the section 112px from the top, which only works by accident).
2. **Active chip is wrong.** `tabs.tsx:144-148`: IntersectionObserver band `-30% 0px -60% 0px`; at scrollY 1200 (390) "Details" is current while the date strip is on screen, at the page end "Similar" is current while FAQ is shown (FAQ is too short to reach the band). Wrong `aria-current` and wrong highlight. Fix: pick the last section whose top is above 30% of the viewport, and force the last chip when scrolled to the bottom.
3. **Date picker claims a radiogroup but behaves like 8 buttons.** `parts/date-picker.tsx:19-29`: `role="radiogroup"` + `role="radio"` on `<button>`s with no roving tabindex and no arrow handler. Measured: all 8 enabled days are Tab stops; ArrowRight does nothing; the README says "arrow keys move". Screen readers announce a radio group and the user presses arrows in vain. Fix: roving tabindex + Arrow/Home/End (direction aware in RTL) or drop the radio roles and use `aria-pressed` buttons. The 6 disabled days are removed from the tab order and from the group entirely, so the "why can't I pick Tuesday" answer is visual only; add `aria-disabled` plus the "No flight" text (they already have it) and keep them focusable-by-arrow or readable in the group.
4. **Price feedback is off-screen on phones.** At 390x844 the stub (price, CTA) sits at y 400-700 and the strip at y 800+; after scrolling to the strip the stub is out of view (`review/v3-390-ar-dates-viewport.png`: no price on screen). Choosing a date gives no visible price change; only the radio border moves. `aria-live="polite"` helps screen readers only. Fix: show the selected date's price inside the strip (it already is per cell) plus a sticky mini-bar with price + "Search" once the ticket is out of view, or move the CTA under the strip on phones.

## Improvements
- `ticket.tsx:114`: a fare for one specific date is labelled "From". Use "Fare on Fri 11 Dec" so it is not read as a minimum.
- `sections.tsx:95` similar pills: "From SAR 655 · 4 Dec" lacks the word "seen" and in Arabic scrambles into "4 · 655" (`review/v3-1440-ar-similar-zoom.png`); same fix as v2 (label "seen", `<bdi>` the date).
- Every cell in `noprice` shows "No fare yet" x14 (`review/v3-1440-en-light-noprice.png`); collapse to one note and keep cells to day numbers.
- Skip link target is `#dates` (good); breadcrumbs 40px wide (+4px).
- White-on-teal CTA is 2.57:1 (site token, same in v2); owner decision.
- Pills in "Similar" are 44+ high and scroll horizontally on phones: add a visible scroll cue.

## What is better than baseline
No baseline. Against v2: the selected date drives price and CTA in one object, and days without a flight keep their place so the week keeps its shape; this is the better interaction idea. As built it is the more fragile page (JS-dependent price, two broken advertised behaviours).

## Pick and changes
Not the base for the port right now. If the owner prefers the date-first concept, it needs blockers 1-4 fixed and a re-review. Otherwise port v2 and borrow only the "selected date + stub" idea later, behind `?date=` in the URL (README open question: yes).

## Screenshots
`review/v3-390-ar-dates-viewport.png` (real viewport: price not visible while picking), `review/v3-1440-ar-similar-zoom.png`, `review/v3-1440-en-light-noprice.png`. Author shots in `shots/`.
