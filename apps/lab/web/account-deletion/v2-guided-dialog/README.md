---
version: v2-guided-dialog
title: Guided three-step deletion window
status: review
base: v1-baseline
created: 2026-11-29
tokens: inherit
touches-components: [DeletionCard, OtpCodeDialog (code boxes to be shared)]
ported:
---

# Guided three-step deletion window

## Idea
The card keeps its frame and shows one button. A window walks through: what the account holds and what happens to
each part, a one-time code, then a final summary. Nothing changes before the last button.

## Key decisions
- Each row carries its outcome as a text badge: lost, deleted, blocks, kept by law.
- Blockers sit on top with a link to where they are solved; "Continue" stays disabled.
- Neutral cards, coloured icon and badge only (no coloured card edges).
- The code is checked by the final request; step 2 only collects it in the real build.

## Mock controls
The bar above the card (not part of the design) switches: ready / blocked / load error, and WhatsApp on or off.
The accepted demo code is `123456`.

## Open questions
- Does every phone sign-up have a real e-mail address? If not, e-mail is hidden for it.
- Because the real backend checks the code only with the final request, a wrong code returns the customer to step 2.
