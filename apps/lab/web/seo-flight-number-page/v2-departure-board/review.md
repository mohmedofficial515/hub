# Review — web/seo-flight-number-page/v2-departure-board   (2026-12-05)

Method: own headless Chromium (fresh context per run), 1440/768/390 x ar/en x light/dark, all scenarios by eye, keyboard walk (30 Tab stops), in-page contrast measure, target-size and overflow sweep (24 combinations: no horizontal overflow, 1 h1, 0 console errors, no text under 12px). No baseline exists (new page).

| Pillar | Score /10 | One-line verdict |
|---|---|---|
| Hierarchy & focus | 8 | Board row and one price card are the only loud things; H1 + breadcrumbs correct. |
| Task flow & speed | 7 | Per-date "Search" links are the fastest path of the two versions, but the primary CTA is last in keyboard order. |
| Layout & responsiveness | 8 | Sticky card works (top:16 at any scroll), card sits under the hero on phones, no overflow anywhere. |
| RTL / bilingual | 6 | Seen-date next to price in "similar flights" reads as "4,655 SAR" in Arabic; currency shown as code `SAR` in Arabic copy. |
| Accessibility | 6 | DOM/visual order mismatch, CTA contrast 2.57:1 (site token), breadcrumb links 40px wide. |
| Visual craft & originality | 7 | Solid, current-site look, gold hairline is tasteful; layout is conventional and the right column is empty under the sticky card. |
| Motion & feedback | 8 | One 700 ms hairline draw, off under reduced motion; nothing else moves. |

## Blocking issues (must fix before approval)
1. **Keyboard/visual order mismatch of the primary CTA.** `page.tsx:57-69`: the price card is second in the DOM and only moved up with `order-1`/`lg:order-2`. Measured tab order at 1440 en: 8 date links, 3 similar-flight cards and 6 FAQ summaries come BEFORE "Search this flight" (stop 29 of 30). On phones the card is visually under the hero but keyboard and screen-reader users reach it last. Fails WCAG 2.4.3 / 1.3.2 and defeats "price and CTA never below the fold". Fix: put `<PriceCard>` before the facts column in the DOM and place it with `lg:col-start`/grid-area (RTL-safe), no `order-*`.
2. **Price + seen date reads as a different price in Arabic (money correctness).** `i18n.ts:21` `similarSeen: 'من {price}، {date}'` rendered in the similar-flight cards (`sections.tsx:160-165`), 1440 ar: shows "من SAR 655، 4 ديسمبر" and the Arabic comma sits against the digits, so "4 ،655" scans as 4,655 SAR (and "3 ،548"). In EN the same string ("From SAR 655, 4 Dec") also drops the word "seen", so the date reads like a departure date; this violates the rule "a price never appears without the date it was seen". Fix: `from {price}, seen {date}` / `من {price} (شوهد {date})`, wrap the date in `<bdi>`, never put a comma between price and date.

## Improvements
- `ticket/price-card.tsx:119-124` and `_shared/tokens.css`: CTA white on teal measures 2.57:1 (WCAG AA needs 4.5:1 for 16px bold). It is the current-site token, so the owner decides; flag it for the whole site, not this version.
- Arabic uses `SAR` (ISO code, `data.ts:182` `currencyDisplay:'code'`) while the sibling flight-offer-details uses `ر.س`. Pick one per locale before port.
- Breadcrumb links measure 40x44 (`_shared/ui.tsx` Breadcrumbs); add `px-2` to reach 44 wide, or accept 24px minimum (WCAG 2.5.8 passes).
- Date list rows show a bare price with the section note carrying the seen date; per row "seen 4 Dec" is not needed, but the note is below the rows in some widths; keep it above the list.
- FAQ answers hidden in `<details>`: good for SEO; ensure JSON-LD text equals visible text.
- `empty` state at 390 ar (`review/..` not captured): fine, but must be 404/noindex as README says.

## What is better than baseline
No baseline exists. Against the sibling v3: all facts and the price are in plain HTML with no JS dependency, the sticky card never loses the CTA, and every upcoming date is its own pre-filled search link (one tap instead of pick-then-scroll-up).

## Pick and changes
Recommended base for the page: **v2-departure-board**, after fixing blockers 1 and 2. It is the more robust SEO page (zero JS needed, CTA and price visible without interaction on every width) and the faster task path. Port notes: DOM order, seen-date wording, one currency format per locale.

## Screenshots
`review/v2-390-ar-top.png` (phone: card under hero), `review/v2-1440-ar-similar-zoom.png` (bidi price/date), `review/v2-1440-en-dark-noprice.png` (noprice scenario, sticky card says so honestly). Author shots in `shots/`.
