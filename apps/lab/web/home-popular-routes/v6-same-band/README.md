---
version: v6-same-band
title: Same band, flight content
status: review
base: v1-baseline (the real section F:/Goteav/web/src/features/home/destinations.tsx + features/destinations/destination-card.tsx); replaces v5-destination-routes (rejected)
created: 2026-12-05
tokens: inherit
touches-components: [features/home/destinations.tsx, features/destinations/destination-card.tsx (content props only, or a route variant of it), messages home.destinations]
ported:
---

# Same band, flight content

Hub GTV-588. The owner rejected v5: navy surfaces and gold accents that are not the site's, a section ~200 px taller
than today, and too many extra details. v6 is the current section copied class for class; only the content changes.

## Idea
Keep today's "Destinations" band exactly: same band photo + `photo-scrim-full`, same big bold italic white headline,
the same subtitle with its gold `border-s-4 border-highlight` bar, the same teal `bg-action` button, the same 2x2 grid of
the same `rounded-3xl h-[320px] shadow-lg` cards with the same neutral glass panel (`bg-black/40` / `dark:bg-black/60`,
`border-white/20`, `backdrop-blur-md`), the same gold `bg-highlight` pill, hover zoom, desktop hover overlay and
framer-motion stagger. What changes: the copy is about flights, four origin-country tabs sit in the text column, and
each card is a route ("Riyadh → Cairo") whose gold pill shows the "from" price instead of the invented duration.

## Measured section height (live site vs v6, headless Chromium)
| Width | Current section | v6 |
|---|---|---|
| 1440 | 888 px | 888 px (ar and en) |
| 768 | 1021 px | 1021 px (tabs share the button's row) |
| 390 | 1649 px | 1679 px ar (+30), 1705 px en (+56) |

At 390 the tabs need one 44 px row (+12 px gap); it is the only height they add anywhere. Side-by-side:
`shots/compare-height-390-ltr.png`, `compare-height-390-rtl.png`, `compare-height-1440-ltr.png` (the left image is the
v1-baseline capture, whose 390 headline had not faded in yet; the space is the same).

## What differs from the real section (and nothing else)
- Copy: title "POPULAR FLIGHTS" / "أشهر الرحلات", one short subtitle, button "All flights" / "كل الرحلات".
- Tabs (Saudi Arabia, UAE & Gulf, Egypt, Turkey): in the text column under the subtitle. 44 px pills; inactive uses the
  card's own glass at its dark-mode strength (`bg-black/60 border-white/20 backdrop-blur-md`; `/40` measured 2.19:1 over
  the bright thatch of the band photo at 1440), active is white with black text.
  At 768 they share one row with the button; from xl they sit above it (the text column is shorter than the grid there,
  so no height is added); at 390 one row of their own.
- Card content: route text instead of the place name (wraps, never truncated; English uppercase like today's names);
  gold pill = "from 1,240 SAR"; the "soon" badge's spot = "seen 3 Dec" in small `text-white/80`. No fare: no pill, no
  date, nothing moves (Gulf "Doha → Istanbul", Egypt "Cairo → Dubai" show this).
- "Soon" badge removed (routes are live).
- Each card is one link to `/{locale}/flights/{slug}`; it now has a visible keyboard focus ring (white, inset).
- Missing photo: neutral dark placeholder (`bg-neutral-800`, `dark:bg-neutral-900`), no text, no icon.

## Key decisions
- No new colours: only white, black glass, the gold `bg-highlight` pill and the teal `bg-action` button, all already in the
  section. No navy surface added, no gold arrows, no extra icons (the MapPin is today's).
- Separator between cities is plain text "→" (en) / "←" (ar) with a screen-reader-only "to" / "إلى".
- Prices keep the currency code (SAR, AED, KWD, EGP, TRY) since each tab's origin currency differs.
- All four tab panels are in the DOM (16 route links); inactive ones `hidden`. Roving tabindex; Left/Right follow the
  visual direction (swapped in Arabic), Home/End jump to the ends; activation follows focus.
- Motion is the real section's (spring stagger, card scale-in, hover lift 1.02 / -5 px, photo zoom 110 %), wrapped in
  `MotionConfig reducedMotion="user"`.

## Photos
Reused from `../v5-destination-routes/assets/` (sources in its `SOURCES.md`): Istanbul, Dubai, Antalya, Riyadh, Cairo
(Giza pyramids), Doha (Lusail, mapped but not shown in the current cards).
Missing, shown with the neutral placeholder: **Jeddah** (Egypt tab "Cairo → Jeddah", Turkey tab "Istanbul → Jeddah").
Missing for routes not on the cards yet: Medina, Kuwait, Dammam, Trabzon.

## Open questions
1. The real card's desktop hover overlay uses `dark:bg-primary/90` (the brand navy) in dark mode. v6 keeps it as today;
   should it become the neutral glass too?
2. Is Giza acceptable for Cairo until a Cairo photo is supplied?
3. Fare freshness window before the pill and date are hidden (suggested 14 days).
4. Target of "All flights": `/flights` or the search form on the home page? (lab: `#flights`).

## Verification
Own headless Chromium, fresh context per shot, lab frame. `shots/`: `{390,768,1440}-{rtl,ltr}-{light,dark}.png`, other
tabs at 390 and 1440 (`-gulf`, `-eg`, `-tr`), keyboard focus `1440-{ltr,rtl}-dark-focus.png`, height comparisons.
- No horizontal overflow, no clipped text, every link and tab >= 44 px, 0 console errors, 4 panels / 3 hidden.
- Contrast: every visible text node, text hidden, background behind its own text box sampled (98th-percentile worst
  pixel), 390 and 1440 x ar/en x light/dark x 4 tabs: nothing below 4.5:1 (3:1 large).
- Keyboard checked in en and ar (arrow direction mirrored), Tab goes tab → button → first card.
- Lab typecheck `pnpm lab:check`: passes.
