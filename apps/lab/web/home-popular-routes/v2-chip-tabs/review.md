# Review — web/home-popular-routes/v2-chip-tabs   (2026-12-05)

Measured with headless Chromium, fresh context per shot: 390/768/1440 x rtl/ltr x light/dark (12 combos), plus Gulf tab with prices on. No baseline exists (new section), so there is no v1 comparison.

| Pillar | Score /10 | One-line verdict |
|---|---|---|
| Hierarchy & focus | 8 | Title, tabs, chips read in order; chips are quiet and uniform, the teal arrow is the only accent. |
| Task flow & speed | 8 | Two taps (tab, chip). All routes of a country visible at once, no scrolling inside the panel. |
| Layout & responsiveness | 7 | No overflow anywhere; at 390 the 4th tab (Turkey) is off-screen with no scroll hint. |
| RTL / bilingual | 9 | Arrows mirror, arrow keys swap in RTL, slugs per language, `bdi` on prices. |
| Accessibility | 8 | Roving tabindex, Home/End, visible 2px focus ring, all targets >= 44 px, zero contrast failures (0 of all text, both themes). |
| Visual craft & originality | 6 | Clean and on-brand but the most generic of the three; bare chip cloud. |
| Motion & feedback | 7 | Stagger on tab change, reduced motion respected; the price switch changes chip height, so chips reflow (layout shift) on toggle. |

## Blocking issues (must fix before approval)
1. SEO crawlability of inactive tabs. `v2-chip-tabs/page.tsx:85-124` renders only the active tab's `<ul>` (measured: 8 links in DOM of 20). If the real page does the same, 12 route links are absent from the server HTML. Fix: in production render all four panels in the HTML (inactive ones with `hidden`, no `display:none` tricks beyond that) or give each tab its own crawlable URL/anchor; state this in the README so the porter does not copy the lab behaviour. Chips themselves are real visible `<a href>` links: good.
2. Tab strip clipped at 390 (`page.tsx:51`, 390 ltr/rtl): "Egypt" is cut and "Turkey" invisible, no fade or arrow, so a user may think there are only 2-3 origins. Fix: let the pills wrap to two rows on phones (`flex-wrap`, they are short) instead of horizontal scroll.

## Improvements
- Price switch at `page.tsx:81` shifts every chip's height when toggled; reserve the second line or keep the switch default and note it.
- Gulf tab mixes AED/KWD/QAR with prices on (README open question): the chips look inconsistent at 390 ar (screenshot gulf-prices). Prefer showing the price in the origin's own currency only with a visible code, or split Gulf into per-country tabs.
- Date has no year ("seen 3 Dec"); once data can be older than a year this is ambiguous. Add the year when it differs from the current one.
- `title` attribute on each link (`page.tsx:104`) duplicates visible text; drop it.
- Count badge in the tab (8/5/4/3) is `text-sm` muted; fine, but not needed for SEO or flow.
- Tab 2 `ArrowDown` does nothing (correct for horizontal tabs).

## What is better than baseline
No baseline. Versus the other two: simplest DOM and lowest cognitive load; shortest section height (566 px at 1440, 896-995 px at 390); best match to the owner's brief ("short visible link chips").

## Owner constraints check
Teal/white current look: yes. Gradients: none. Coloured card stripes: none. Price without date: never (date is in the same line); price note shown when on. Hidden text: none.

## Screenshots
`review/` folder next to this file: `{390,768,1440}-{rtl,ltr}-{light,dark}-default.png`, `390-ar-light-gulf-prices.png`, `1440-en-dark-gulf-prices.png`.
