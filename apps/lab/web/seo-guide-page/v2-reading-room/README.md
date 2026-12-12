---
version: v2-reading-room
title: Reading room
status: review
base: none (new page, no baseline)
created: 2026-12-05
tokens: override
touches-components: [features/guides/article-page.tsx (new), features/guides/hub-page.tsx (new), features/guides/toc.tsx (new), features/guides/callout.tsx (new), components/shared/faq-list.tsx (new), components/shared/breadcrumbs.tsx, components/shared/search-form (bar variant)]
ported:
---

# Reading room

## Idea
The guide as a reading room. One 44 rem column with generous leading, the table of contents in a sticky sidebar that follows the
reader (collapsed above the article on phones), soft-tinted callouts for note / warning / tip, a real table that turns into one
card per row on phones, and the search call to action only at the end of the article. The hub is a ruled index: topic rail with
counts and a search field on one side, a featured guide, then guides grouped by topic.

## Key decisions
- Byline "Goteav editorial team", updated date and reading time directly under the H1.
- Callouts use a tinted background and an icon; no coloured side or top borders.
- The TOC disappears when the article has no headings (sparse scenario) and the column re-centres; FAQ and related also hide when empty.
- Hub has all states: results, no results (clear button), no guides at all (empty state with a search button).
- Rows in the hub open the article and the breadcrumb returns, so the flow can be clicked in the lab.

## Verification
24 modes (article and hub, 390 / 768 / 1440, RTL / LTR, light / dark) in `shots/`, scenario shots (`sparse`, hub `empty`).
Measured: no overflow or clipped element, targets >= 44 px, AA contrast (teal button excepted), no shadows, no console errors.

## Open questions
- Does the editorial team want the answer paragraph up top (v3) or the classic introduction (v2)?
- Is the navy search block at the article's end too heavy? A plain card is an easy swap.
- Table values are invented; real allowances must come from reviewed content, with a "checked on" date.

