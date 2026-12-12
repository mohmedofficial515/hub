---
version: v3-answer-first
title: Answer first
status: review
base: none (new page, no baseline)
created: 2026-12-05
tokens: override
touches-components: [features/guides/article-page.tsx (new), features/guides/hub-page.tsx (new), features/guides/answer-panel.tsx (new), features/guides/chip-bar.tsx (new), features/guides/compare-cards.tsx (new), components/shared/faq-list.tsx (new), components/shared/breadcrumbs.tsx, components/shared/search-form (bar variant)]
ported:
---

# Answer first

## Idea
A visitor with a question wants the answer before the explanation. The short answer sits in a tinted panel directly under the
title (with a "checked on" date). A sticky chip bar with scroll-spy and a thin reading-progress line replaces the sidebar. The
allowance table becomes four number-first cards. After the reader passes the answer, phones get a bottom bar "Search Riyadh to
Cairo" that jumps to the form. The hub is question-first: the search box is the hero on the navy block, topics are large filter
tiles, "Most read" is a numbered row, results read as title + one-line answer + arrow.

## Key decisions
- One 46 rem column on every screen: it reads the same on a phone and a desktop, no sidebar to collapse.
- Callouts are flat bordered panels (neutral border); the tone is only in the small icon and label, so the page stays calm.
- Progress line mirrors in RTL and respects reduced motion; the bottom CTA bar slides in once and has a 1 px top border, no shadow.
- Sparse scenario: no chip bar (fewer than two sections), no FAQ, no related; the answer panel and text remain.
- Hub states: results, no results, no guides.

## Verification
Same matrix as v2 (24 modes, article and hub) plus scenario shots in `shots/`.

## Open questions
- The answer text is its own field in the content model (`answer`). Is the editorial team willing to write it for every guide?
- Is the mobile bottom CTA bar acceptable next to the cookie banner and the support button?
- The hub tiles show counts only; should they carry a one-line description for SEO?

