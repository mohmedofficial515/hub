---
version: v5-destination-routes
title: Destination routes
status: rejected
base: v1-baseline (the real home "Destinations" section, F:/Goteav/web/src/features/home/destinations.tsx)
created: 2026-12-05
tokens: inherit
touches-components: [features/home/destinations.tsx, features/destinations/destination-card.tsx (or a new route-card), messages home.destinations]
ported:
---

# Destination routes

Hub GTV-588, SEO plan GTV-579. The owner rejected v2, v3 and v4 and asked for a more professional, distinctive version of the
Destinations section he already has, "on the same base and in the same taste". `v1-baseline/` holds the current section
(screenshots + `components.md`).

## Idea
Keep the section exactly as a family member of today's: a full-width photo band under one flat scrim, big italic white
headline, one sentence and the teal button on one side, rounded-3xl photo cards on the other. What changes is the content:
the cards are no longer template holidays (Kenya, Bali, "5 Days 4 Nights", "soon" badges) but real flight routes. Four
pill tabs by departure country sit over the band; each tab shows four photo cards of the destination city. Every card
is one visible link to its route page and reads "Riyadh -> Cairo" in text, with the airport codes (RUH -> CAI) as small
real text and, when there is a fresh fare, "from 1,240 SAR · seen 3 Dec". Under the cards a row of short chips lists
more routes from the same tab ("Jeddah -> Cairo").

## What changed vs the current section
| Today | v5 |
|---|---|
| Kenya / Bali / New Zealand / Thailand template holidays | Real routes by departure country: Saudi Arabia, UAE and Gulf, Egypt, Turkey |
| Invented "5 Days, 4 Nights" pill (English in the Arabic page) | Airport codes pill (RUH -> CAI) and, when known, the fare with its currency code and date |
| "Soon" badge on every card, cards go to a placeholder page | Every card is a working link to `/{locale}/flights/{slug}` (slug in the page language) |
| Place name truncated on phones ("NEW ZEALAND (SOUTH I...") | Name wraps, never truncated |
| Name only on hover at desktop, glass panel on touch | One panel always visible at every width (works for touch, keyboard and crawlers); hover keeps the photo zoom, the lift and the arrow button turning teal |
| Gold `border-s-4` bar on the subtitle | Dropped (owner: no coloured side stripes) |
| Centred text on phones | Start-aligned (reads with the tabs and cards below it) |
| 4 stacked 320 px cards on phones | 224 px cards on phones, tabs wrap, chips and note below |
| No way to see other routes | Second-level chips under the cards |

## Key decisions
- **Same bones**: same band photo (`photo-1499793983690`), `photo-scrim-full`, headline (bold italic white, slightly smaller at
  xl: 6xl), teal `bg-action` button with white text, `rounded-3xl` cards, framer-motion stagger and hover lift, text column
  left in LTR (right in RTL) beside the cards.
- **Tabs over the band**: pills, wrap onto two rows at 390 so "Turkey" is never clipped; 44 px tall; white pill when selected,
  dark translucent pill otherwise. Roving tabindex, Left/Right follow the visual direction (swapped in RTL), Home/End,
  activation follows focus.
- **All panels in the DOM**: four `role="tabpanel"` elements, inactive ones `hidden` (24 route links are in the DOM at all times: 16 cards and 8 chips). In production the page should render all four panels on the server; images are `loading="lazy"` so hidden panels cost nothing.
- **Fare line is honest and optional**: shown only when the route has a stored fare, always with currency code (SAR, AED,
  KWD, EGP, TRY, never a symbol) and "seen" date; the year is added when it is not the current year ("seen 20 Nov 2025").
  Production should hide the line when the fare is older than the freshness window (suggest 14 days; the 2025 fare in the
  mock is there only to show the year format). The panel is pinned to the card bottom, so a missing price line moves nothing.
- **No mixed-currency confusion**: tabs are by departure country, each fare is in its origin's currency and carries its code.
  The Gulf tab mixes origins (Dubai, Kuwait, Doha) and therefore shows AED and KWD, each with its code.
- **Photos are the destination's own**: card photo = the city you fly to. A destination with no honest photo gets a tonal
  navy placeholder with its airport code as a large faint watermark (decorative; the code is also real text in the pill).
- **No stripes, no decorative gradients, no shadows, no clip-art icons**: the only gradient is the existing `photo-scrim`;
  panels are a flat translucent navy with a 1 px white hairline.
- **No hidden text, no keyword stuffing**: the only screen-reader-only text is the word "to"/"إلى" between the two cities so a
  link reads "Riyadh to Cairo". No `title` attributes.
- Strings are all in `i18n.ts` (ar, en). Turkish is a straight translation of 12 short strings when ported.

## Photos: what exists and what is missing
Used (all self-hosted in `assets/`, from `F:/Goteav/web/public/images/covers`, Unsplash licence, see `assets/SOURCES.md`):
Istanbul, Dubai, Antalya, Riyadh.

Used with a caveat, owner to confirm or replace:
- **Cairo** shows the Giza pyramids (Giza is part of Greater Cairo; no photo of Cairo proper exists in the assets).
- **Doha** shows Lusail (a few km north of Doha); in the current mock Doha appears only as a route origin and in the "more" chip,
  so the photo is not displayed yet, but it is mapped.

Missing (these cards show the tonal placeholder with the airport code):
- **Jeddah** (JED), shown in Egypt and Turkey tabs
- **Medina** (MED), chips only
- **Kuwait** (KWI), **Dammam** (DMM), **Trabzon** (TZX) as destinations, chips only
- **Alexandria** (not in the mock yet) would also need one if added

The most valuable photos to supply first: Jeddah, then Cairo skyline, Doha, Medina.
Rule kept: no photo of one place is ever used under another city's name (Makkah and AlUla exist but are not used for Jeddah or Riyadh).

## Open questions
1. Is Giza for Cairo and Lusail for Doha acceptable, or should those cards use the placeholder until proper photos arrive?
2. Fare freshness window for hiding the price line (suggested 14 days).
3. Is "All flights" (button) the right target, `/flights`, or should it open the search form on the home page?
4. Gulf tab mixes Dubai, Kuwait and Doha as origins; split into per-country tabs if more routes are added.
5. Keep the beach-hut band photo from today, or switch to an aviation/skyline band that fits flights better? (Kept for "same base".)

## Verification
Headless Chromium, fresh context per shot, lab frame, `shots/` holds 36 screenshots named `{390,768,1440}-{rtl,ltr}-{light,dark}-{sa,gulf,eg,tr}.png`
(768 shows the first tab; 390 and 1440 show all four tabs) plus `1440-ltr-dark-sa-focus.png`.
- 390 / 768 / 1440 x ar-RTL / en-LTR x light / dark, all four tabs at 390 and 1440: no horizontal overflow, no clipped tab
  (tabs wrap to two rows at 390), every visible link and tab >= 44 px high, 0 `title` attributes, 0 box-shadows, 0 console errors.
- DOM: 4 tabpanels always present, 3 inactive ones `hidden`; 24 links in the panels (Saudi 8, Gulf 6, Egypt 5, Turkey 5 including chips).
- Keyboard: arrows move between tabs and follow the visual direction (in ar, Right goes to the previous tab, Left to the next; in en the reverse),
  Home/End jump to the ends, Tab from the tablist goes into the active panel's cards then chips; focus ring is a 2 px white ring over a 2 px navy offset, visible on photo.
- Contrast (every text node, worst pixel behind it measured on a screenshot with the text hidden, 390 and 1440 x ar/en x light/dark x 4 tabs): no text
  below 4.5:1 (3:1 for large). The decorative placeholder watermark is exempt. White on the teal button is the owner-accepted case (it measures 5.41:1 with today's `--action` token).
- Lab typecheck: `pnpm lab:check` in F:/Goteav/hub, 96 versions compile.

## Known issues / notes for the port
- Tailwind in the lab does not rescan new files until `src/styles/web.css` is touched; the port is unaffected.
- The lab uses the current `F:/Goteav/web` tokens; no `tokens.css` was needed.
- Hover: photo zoom (110 %), card lift (-5 px) and the arrow button turns teal; all disabled for reduced motion (transforms) and not needed for touch.
- Mock data: `parts/data.ts`. Production reads routes, photos and stored fares from the dashboard-managed SEO content.
- The all-flights button points to `#flights` in the lab; in production it should be a real localised link.
