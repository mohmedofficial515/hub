# Review — web/home-popular-routes/v3-route-ledger   (2026-12-05)

Measured with headless Chromium, fresh context per shot: 390/768/1440 x rtl/ltr x light/dark, plus Gulf tab at 390 and 1440. No baseline exists (new section).

| Pillar | Score /10 | One-line verdict |
|---|---|---|
| Hierarchy & focus | 8 | Timetable feel; city pair, then price and date aligned at the end; very scannable. |
| Task flow & speed | 7 | Rows are big links, but tall: 8 routes need ~700-1100 px, and the price is not optional. |
| Layout & responsiveness | 7 | No overflow; 390 tab strip clips Turkey; 3-route tabs look sparse beside a long list. |
| RTL / bilingual | 8 | Chevron mirrored, mono codes forced `dir=ltr`; text arrow glyph and mono codes slightly noisy in RTL. |
| Accessibility | 7 | Targets >= 48 px, focus ring visible, arrows work (up/down + left/right); one contrast miss and a noisy accessible name. |
| Visual craft & originality | 7 | Distinct, honest, flat hairlines; airport codes add real text. A bit like a generic list view. |
| Motion & feedback | 6 | Only a fade of the whole list; no feedback on row press beyond a background tint. |

## Blocking issues (must fix before approval)
1. Contrast failure: tab count badge `text-(--ink-muted)` 14 px measures 4.43:1 on `--brand-soft` in light mode (`v3-route-ledger/page.tsx:79`, all light viewports; needs 4.5). Fix: use `--ink` or darken the muted token by one step.
2. SEO crawlability of inactive tabs: only the active panel is in the DOM (8 of 20 links, `page.tsx:87-125`). Production must render all four panels (inactive `hidden`) or per-tab URLs.
3. Always-on prices mix currencies on the Gulf tab (AED, KWD, QAR in one list, `routes-data.tsx:54-58`) and the owner has not decided prices ship. Because prices cannot be turned off here, this version commits the site to fresh price data on day one; if data is stale the whole section is wrong. Either add the off state or get the owner's price decision first.

## Improvements
- 390 tab strip (`page.tsx:56`): "Turkey" is off-screen, no scroll affordance, selected pill hugs the edge. Wrap to a 2x2 grid on phones instead.
- Accessible name of each link is long: "Riyadh -> Cairo RUH - CAI from 1,240 SAR seen 3 Dec" (observed). Mark the codes `aria-hidden` or use `aria-label` with a clean sentence; keep codes visible for SEO text.
- Vertical tablist on desktop lacks `aria-orientation="vertical"` (`page.tsx:53`).
- Text arrow `←/→` glyph (`page.tsx:108`) differs in style from the lucide arrows used in v2/v4; use the same icon with `rtl:-scale-x-100`.
- `.5` tracking on mono codes plus " - " separators looks like a typo; use a thin arrow or "to".
- Date has no year; add when older than a year.
- Short tabs (Turkey = 3 rows) leave a hollow right column; at 1440 the section height jumps between 710 and 807 px when switching, causing layout shift below. Set a min-height.

## What is better than baseline
No baseline. Versus v2/v4: the only version where price and date are always visible and the date is a tidy second line; best for search-intent users who want to compare fares; airport codes are genuine on-page text.

## Owner constraints check
Teal/white look: yes. Gradients: none. Coloured stripes on cards: none (selection is a soft fill). Price without date: never. Hidden text: none (inactive tabs aside, see blocker 2).

## Screenshots
`review/` folder: `{390,768,1440}-{rtl,ltr}-{light,dark}-default.png`, `390-ar-light-gulf-prices.png`, `1440-en-dark-gulf-prices.png`.
