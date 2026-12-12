---
version: v5-orbit-seal
title: Orbit ring stepper, fate board and press-and-hold
status: review
base: v1-baseline
created: 2026-11-29
tokens: inherit
touches-components: [DeletionCard]
ported:
---

# Orbit ring stepper, fate board and press-and-hold

## Idea
See the header comment of `page.tsx`. Data and flow come from `../kit`, so versions differ only in design.

## Key decisions
- Wide window (about 1000px) on desktop that fits a 1366x657 viewport without scrolling; bottom sheet on phones.
- Site tokens and font only; no decorative gradients, no coloured card edges.

## Checked (2026-11-30)
- Every state and step at 1366x657, 1440x900, 768x1024, 390x844 and 360x740 (ar light, en light, ar dark): no overflow, no console errors.
- On short phones some helper lines are hidden; when blocked on a phone, details give way to the blockers.
- No independent UX review and no contrast measurement yet.
