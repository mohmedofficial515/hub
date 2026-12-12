---
version: v4-from-here
title: From here
status: rejected
base: none
created: 2026-12-05
tokens: override
touches-components: [features/home (new popular-routes section)]
ported:
---

# From here

No baseline exists for this section (it is new).

## Idea
The bold version. A navy band (brand surface) where the chosen origin is a large headline with a dotted gold route arc (the home's arc motif) that redraws on change; routes are grouped by destination country under 'To Egypt / To Turkey', so travellers scan by where they want to go. Teal CTA for 'Search another route'.

## Key decisions
- The band is navy in both themes (same as the hero), chips use a translucent hairline, text white, arrow gold.
- Headline slides when the tab changes; arc draws once; reduced motion disables both.
- Prices optional via switch (off), same date rule.
- Arc is hidden on phones (decorative, aria-hidden); everything else stays.

## Verified
390 / 768 / 1440 px x AR-RTL / EN-LTR x light / dark (36 screenshots across the three versions, in `shots/`; the
price switch is on in the shots). No overflow, no shadows, no console errors, all interactive targets >= 44 px.
Tabs: proper roles, roving tabindex, arrow keys follow visual direction (RTL swapped), Home / End; panel is labelled
by the tab.

## Open questions
- Tallest of the three; is a second navy block on the home too heavy next to the hero?
