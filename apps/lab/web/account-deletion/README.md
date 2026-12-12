---
app: web
page: account-deletion
route: /[locale]/account/security
sources:
  - src/features/account/security/deletion-card.tsx
  - src/features/account/account-deletion.tsx
status: approved
---

# Account deletion

## Purpose
A signed-in customer deletes their account knowing what they lose, and proves they own it.

## Problems with the current page
- One click after a password and a checkbox: no confirmation window.
- Nothing shows what the account holds.
- Accounts without a password cannot ask from the security card.
- The card never sends `acknowledge`, so a promotional balance refuses the request with no way to accept.
- Any recent sign-in passes the backend check: no code bound to the deletion.

## Goals
- Three steps: contents and losses, one-time code (WhatsApp or e-mail), final confirmation.
- Owner decisions (2026-11-29): mandatory code only, three-step window, 30-day grace kept, blockers kept and explained.

## Constraints
- Preserve the security card; style like its neighbours.
- RTL + LTR, light + dark; dialog from `sm`, bottom sheet on phones.
- `summary` on `GET /users/me/deletion` does not exist yet: the mock defines its shape.

## Versions
| Version | Idea | Status |
|---|---|---|
| v1-baseline | current card | reference |
| v2-guided-dialog | three-step window (owner: stepper not professional or creative) | review |
| v3-boarding-pass | ticket with stub, flight-route stepper | review |
| v4-journey-rail | side rail whose stepper narrates, bento, 30-day calendar | review |
| v5-orbit-seal | ring stepper, fate board, press-and-hold | review |
| v6-boarding-pass-refined | owner picked v3; step content, UX and copy rebuilt | approved (owner, 2026-11-30) |
