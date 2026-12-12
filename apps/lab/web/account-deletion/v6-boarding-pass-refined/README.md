---
version: v6-boarding-pass-refined
title: Boarding pass with rebuilt step content
status: approved
base: v3-boarding-pass
created: 2026-11-30
tokens: inherit
touches-components: [DeletionCard, OtpCodeDialog (code boxes to be shared)]
ported: 'merged into web and backend develop on 2026-11-30 (local, not pushed or deployed)'
decided-at: 2026-11-30T00:21:46.870Z
decided-by: Owner
decision-note: "اعتمده المالك في المحادثة بتاريخ 2026-11-30. التنفيذ: فرع feat/account-deletion-confirm (الخادم ثم الموقع). يتضمن مسار تحقق للرمز في الخطوة 2 يعيد إثباتًا قصير الصلاحية خاصًا بطلب الحذف."
---

# Boarding pass, refined

## Idea
The owner chose v3 and asked for better step content. The route and the stub stay; each step says one thing.

## Key decisions
- Stub: which account, three facts that fill in as the customer advances, then consent, reason and buttons together. No erasure date before ownership is proven; no facts while blocked or on a load error.
- Review is grouped by fate: value lost for good, what is erased or closed to the customer, what the law keeps.
- Blocked shows only the blockers, each with its fix and a link; the main button checks again.
- Confirm is a dated timeline plus the list of what goes. No coloured card bars.
- Done keeps the ticket, with a stamp. The button goes home, because every session has already ended.

## What the real build needs
- Step 2 verifies the code before step 3, so the backend needs a verify route that returns a short-lived proof bound to the deletion request (the earlier plan checked the code only in the final request).
- Code lifetime and resend wait come from the send response; 10 minutes and 60 seconds are mock values.
- Confirm what the data export contains before the copy mentions anything beyond personal data, and where tickets are saved from.
- Counts, wallet split, points and blockers need the `summary` field planned on `GET /users/me/deletion`.

## Checked (2026-11-30)
- Ready, blocked, load error, each step, wrong code, done and WhatsApp off at 1366x657, 1440x900, 768x1024, 390x844 and 360x740 (ar light, en light, ar dark): no overflow, no console errors.
- At 360x740 the erased list is two columns and drops its fate words and icons (the group heading names the fate); some helper lines are hidden.
- No independent UX review, contrast measurement or screen reader pass yet.
