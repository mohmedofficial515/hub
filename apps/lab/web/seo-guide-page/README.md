---
app: web
page: seo-guide-page
route: /[locale]/flights/guides/{slug}  and  /[locale]/flights/guides (hub)
live-url:
sources: []   # new page, no source yet
status: designing
---

# SEO guide / FAQ article page and hub (GTV-589, plan GTV-579)

## Purpose
Answer one travel question well (example: "Baggage allowance when flying Riyadh to Cairo") and lead the reader to a
flight search; plus an index page listing guides by topic.

## Baseline
None: new page, no baseline. `v1-baseline/` holds only a note.

## Content the page must hold
Article: title, updated date, byline "Goteav editorial team", table of contents, headings, callouts, a table, FAQ,
related guides, call to action to search. Hub: guides grouped by category, search, empty and no-result states.

## Scenarios
`?view=hub` opens the index. `?scenario=sparse` (short article: no TOC, no FAQ, no related). `?scenario=empty` (hub with no guides).
Inside a version the hub rows open the article and the breadcrumb returns to the hub, so the whole flow is clickable.

## Versions
| Version | Idea | Status |
|---|---|---|
| v2-reading-room | sidebar TOC, 44rem reading column, soft callouts, table, topic rail + ruled index | review |
| v3-answer-first | short answer panel first, chip bar with progress, number-first cards, mobile CTA bar, question-first hub | review |

Mock data: `shared/mocks/seo.ts`. `verify-matrix.js` reruns the 24-mode check (article + hub).
