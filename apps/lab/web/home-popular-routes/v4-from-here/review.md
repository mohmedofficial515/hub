# Review — web/home-popular-routes/v4-from-here   (2026-12-05)

Measured with headless Chromium, fresh context per shot: 390/768/1440 x rtl/ltr x light/dark, plus Gulf tab with prices on. No baseline exists (new section).

| Pillar | Score /10 | One-line verdict |
|---|---|---|
| Hierarchy & focus | 8 | Big origin headline is a strong focal point; grouping by destination matches how people think. |
| Task flow & speed | 7 | One extra scan layer ("To Egypt / To Turkey"); the page is 932-1299 px tall, tallest of three. |
| Layout & responsiveness | 6 | No overflow, but 390 clips Turkey tab; at 768/1440 the arc floats unattached and groups leave uneven holes. |
| RTL / bilingual | 8 | Arc and arrows mirror; headings and groups translate cleanly. |
| Accessibility | 7 | Good focus ring (gold on navy), targets >= 44 px; CTA 2.57:1 (owner-accepted); headline uses duplicated hidden text trick. |
| Visual craft & originality | 8 | Most distinctive; works in both themes. Arc is decorative with no meaning. |
| Motion & feedback | 6 | Slide + arc draw + stagger is a lot for a link list; reduced motion handled. |

## Blocking issues (must fix before approval)
1. Second navy block next to the hero (README open question) is a real risk: at 1440 the band is 932 px tall with big empty areas (arc strip, short "To UAE" group alone on a row, `v4-from-here/page.tsx:135-180`, screenshot 1440-ltr-light). Decide with the owner before porting; if kept, balance the groups (single column list or masonry) and shrink the headline to `md:text-6xl`.
2. SEO crawlability of inactive tabs: only the active tab's routes are in the DOM (8 of 20 links; `page.tsx:136-180`), and grouping depends on `useMemo` client state. Production must render all panels in HTML.
3. Tab strip clipped at 390 (`page.tsx:64`): Turkey is off-screen with no hint (see 390-rtl-light screenshot). Wrap the pills.

## Improvements
- White-on-teal CTA measures 2.57:1 (`page.tsx:187`): owner-accepted (teal CTA/white text), so not a blocker; keep the 16 px bold size.
- The arc (`page.tsx:118-132`) starts and ends in empty space and is hidden below `md`; it implies a route but connects to nothing. Either anchor it to the headline and the first group, or drop it.
- Headline duplicated: animated absolute span plus an invisible `aria-hidden` sizing span (`page.tsx:101-115`). Works, but screen readers get only the animated one during transitions; fine, but test with VoiceOver.
- Chip hairline on navy (`--line-on-brand`) is low contrast for a non-text boundary; chips rely on text for their affordance. Raise border opacity slightly.
- Price switch shifts chip heights when toggled (layout shift), same as v2.
- Gulf tab with prices mixes currencies (README question); date has no year.
- `title` attribute on each link duplicates visible text; drop it.

## What is better than baseline
No baseline. Versus v2/v3: the only version that gives the section a point of view and groups routes by destination, which doubles as semantic headings (`h3` "To Egypt") that help SEO; teal CTA fits the owner's CTA rule. Cost: height and visual weight.

## Owner constraints check
Teal CTA with white text: yes. Gradients: none (gold arc is a line). Coloured stripes on cards: none. Price without date: never. Hidden text: none visible-wise (inactive tabs aside; the invisible sizing span is aria-hidden duplicate of visible text).

## Screenshots
`review/` folder: `{390,768,1440}-{rtl,ltr}-{light,dark}-default.png`, `390-ar-light-gulf-prices.png`, `1440-en-dark-gulf-prices.png`.
