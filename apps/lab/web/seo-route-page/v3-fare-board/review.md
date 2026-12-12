# Review — web/seo-route-page/v3-fare-board   (2026-12-05)

Method: own headless Chromium (Playwright), fresh context per shot; 1440/768/390 x ar-RTL/en-LTR x light/dark = 12 modes per version plus stale/nodata scenarios; DOM audit (overflow, computed contrast incl. alpha compositing, 44px targets, heading outline, hidden text); keyboard walk of 60 Tab stops; Turkish month/level strings injected at 390. Measured: horizontal overflow 0 in all 12 modes, console errors 0, every focused element shows a ring (60/60 stops), all text >= 4.5:1 (3:1 large) except the inherited teal CTA (white on teal = 2.57:1, 14-16px bold, appears on "Search flights" and on the version CTA). Teal CTA pair is the current site look (owner constraint) so it is reported, not blocked. Inherited header logo link is 24px high (home page issue, not this version). No v1-baseline exists: compared against the sibling version and the approved home/v3-departure-line.

| Pillar | Score /10 | One-line verdict |
|---|---|---|
| Hierarchy & focus | 8 | Fare card beside H1, form straight under it, then who/when/FAQ: the order of the traveller's questions. |
| Task flow & speed | 9 | Price + form above the fold at 1440; on 390 the form follows the fare card (about 520px) instead of ~900px in v2; month picker answers "when is cheaper" in one tap. |
| Layout & responsiveness | 8 | 0 overflow in 12 modes; departure board stays legible at 390; at 1440 the board has a very wide empty gap between airline and time. |
| RTL / bilingual | 8 | Tablist arrows are RTL-correct (verified: Right moves to the previous month in ar); Arabic labels truncated (`slice(0,4)`) is the one flaw. |
| Accessibility | 7 | Real tablist with roving tabindex, Home/End, wrap; FAQ collapsed answers still in AT tree (shared); tabpanel is an extra tab stop; dots aria-label asserts invented facts. |
| Visual craft & originality | 8 | Navy departure board with gold codes is memorable and on-brand (home navy), nothing gradient, no card stripes; flat page has less hero impact than v2 (stated trade-off). |
| Motion & feedback | 7 | Selected month changes bar colour + panel instantly; no animation required; reduced motion respected. |

## Blocking issues (must fix before approval)
1. **Two contradictory comparison sentences in the same panel.** `parts/board.tsx` MonthPicker: line "About 14% lower - Compared with the yearly average" (from `avg`) is followed by `t.when.bars` "compared with the cheapest month". Pick one baseline (the code computes average) and rewrite `when.bars` in i18n for that.
2. **Departure-board dots invent data.** `board.tsx` `days = ceil(perWeek / ...)` and the dot `aria-label` "operates N days a week": 14 and 28 flights/week both render 7 dots; 5 flights = "5 days" assumes one flight per day. README admits it is a fixture, but real data is only flights/week. Fix: show only "Daily" vs "n flights a week" until the schedule feed exists (remove the dots or label them "approx.").
3. **Only the selected month's note is in the DOM.** `monthNotes[sel]` renders one panel; the other 11 editorial sentences exist nowhere in the page. For an SEO page this loses unique text and, because every non-selected month is invisible, is the "hidden content" pattern the brief wants to avoid. Fix: render all 12 notes (e.g. a plain list under the picker, or panels with `hidden="until-found"`), keep the tabs as enhancement.
4. **Default tab hardcoded** (`TODAY_MONTH = 10`): will show November forever. Derive from the page's current date at render.
5. FAQ collapsed answers exposed to AT (shared `common/ui.tsx` Faq, see v2 review item 3).
6. Arabic month labels cut with `slice(0, 4)` ("يناي", "فبرا", "أبري") on 390 (shot 390-ar-dark-full). Use full names; at 6 columns on 390 each tab is ~52px, "سبتمبر" at 14px bold fits.

## Improvements
- `SearchCard` here defaults to one way, matching the "one way" fare note: keep (v2 does not).
- Fare card CTA "Search with your dates" only scrolls to the form (`href=#flight-search`); fine, but its white-on-teal is 2.57:1 at 14px; site-wide teal pair, flag to the design owner.
- "2 days ago" static text in cached HTML (see v2 review).
- Board at 1440: columns `5rem 1fr 8rem 14rem` leave ~500px of nothing; cap the board width or move duration next to the name.
- Tab panel `tabIndex=0` adds a stop after the tablist; acceptable by APG, but the panel has no interactive content so it could be dropped.
- Month tabs at 390 with Turkish ("Yoğun sezon" wraps to 2 lines): fits, bars shift up by a line (shot stress-turkish-390-month-area); give tabs a fixed label height to keep baselines aligned.
- FAQ sticky title: left column is empty below the sticky title at 1440 (about 900px); acceptable.
- Focus: all 60 stops ringed; order: skip, header, crumbs, fare CTA, form, month tab (single stop), panel, FAQ, chips.
- Heading outline: H1, H2 Search flights, H2 board, H2 best time, **H3 "November" (changes with selection)**, H2 FAQ, FAQ H3s, H2 nearby routes. The changing H3 is fine but crawlers see only one.

## What is better than baseline
No baseline. Versus v2: form position on mobile (~380px higher), one data section instead of two for months, interactive months with plain-language comparison, board doubles as airline table.

## Screenshots
`review/`: 1440-en-light-fold, 1440-ar-light-fold, 768-en-light-full, 390-ar-dark-full, board-dark-1440, scenario-stale-390-en-light, scenario-nodata-1440-ar-light, stress-turkish-390-month-area.

## Pick
**Recommended for the route page** after items 1-6 (all small edits). Borrow from v2: the static rail of nearby routes is not needed; keep the band.
