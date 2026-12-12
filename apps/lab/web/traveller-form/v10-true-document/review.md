# Review — web/traveller-form/v10-true-document   (2026-11-30)

Reviewer: independent UX critic (did not design this version). Scope: the v10 dialog, with the shared kit in `../kit/`
where v10 uses it. The focus is v10's goal: better **content** (Arabic first) and **experience** than v7, calm, with no
design problems.

**How this was tested**
- Lab frame `http://127.0.0.1:7320/lab/frame-web.html#/traveller-form/v10-true-document?…`, driven by my own headless
  Playwright Chromium scripts (the shared MCP browser was not used). Cairo loaded (`document.fonts.ready`); local time
  zone; today = 2026-11-30.
- **Matrix:** 1920×955, 1440×789, 1366×657, 1280×689, 1024×700, 768×1024, 390×844 × `ar`/`en` × light/dark ×
  add/`scenario=edit`. That is 56 captures (`review/m-*`), each measured for dialog box, scroll regions, horizontal
  overflow, window scroll, document size, and caption and value px.
- **Flows:** keyboard-only Tab walk (add and edit); printed lines (partial, garbage, bad check digits, example, TD1
  pasted in passport mode); document-type arrows; title suggestion; issuer suggestion; discard; empty save;
  `fail=1` save → retry; Remove; typed expired date; calendar by keyboard; "غير ذلك"; phone strip → sheet → viewer
  → back.
- **Probes:** a `MutationObserver` on the footer live region; axe-core 4.14 (WCAG 2.0/2.1/2.2 AA + best practice) on
  the dialog in ar/en × light/dark × edit/errors; my own contrast probe; the real hit area of Remove via
  `elementFromPoint`; bidi character positions of the saved-number note; a target-size sweep at 390 and 768.
- **Source** read against the Vercel Web Interface Guidelines.

## Scores (1–5)

| Area | Score | Verdict |
|---|---|---|
| Hierarchy | **4** | Calm and well ordered: the form first, then the document, then one line under it. The header holds the fast lane, and the footer holds one status. Two things dilute it: the 6-month warning appears three times in edit mode, and the "airline matches it at boarding" idea is said three times before any field. |
| Clarity / content | **3** | Much better Arabic than v7: short, natural, second person, no claims, and ID mode never says "passport". Several sentences still mislead or overreach: "انسخ… والصقهما" for a paper passport, "اختره لتأكيده" asks for a step that is not needed, "امسح بقية البيانات" is ambiguous, and the failure sentence asserts a cause. |
| Accessibility | **4** | Every earlier focus bug is fixed and verified: MRZ fill, document-type switch, discard, saving → retry, save → page button, Remove, sheet, viewer, and the calendar. There is one polite live summary, visible rings on all 21–26 stops, and all text passes AA. What remains: axe `label-content-name-mismatch` ×9 (the README says 0), control borders at 2.56:1, and a destructive Remove with no undo. |
| Responsiveness | **4** | No scroller at 1920×955, 1440×789, 1366×657 or 1280×689 in add, edit, all-errors or ID mode. No horizontal overflow anywhere. The ratio stays true, and the phone viewer reads at 12/14 px. One break: at 1024×700 the form scrolls 25 px, and the "More below" pill sits on the expiry note. At 1920 the document stays 499 px wide while ~130 px of pane height sits empty. |
| Visual polish | **4** | Premium and restrained in both themes, with an exact MRZ grid and a dark paper that reads as an object. The dark gender segment is fixed. Slips: the issuer suggestion chip is drawn over the field's placeholder, and three warning treatments are stacked in edit mode. |

## Findings, ranked

### Blocker
None found.

### Major

**1. Edit mode with an expiry under 6 months warns three times (orchestrator's observation, confirmed).**
- **Where:**
  - Under the expiry field: `parts/form-pane.tsx:295-300`, the chip "أقل من 6 أشهر".
  - Under the document, the warning-tone chip with an icon, "تنتهي في 2 مارس 2027": `parts/preview-pane.tsx:162-167`.
  - Under the document again, the warning box `[data-soon-note]` "بقي أقل من 6 أشهر، وكثير من الدول تشترط 6 أشهر للدخول. جدّد الجواز إن استطعت.": `parts/preview-pane.tsx:172-177`.
  - Seen at every desktop size, both languages and both themes. On phones the field chip is on the form and the other two are in the sheet.
- **What is wrong:**
  - "Less than 6 months" is said twice (the field chip and the box's first clause).
  - The date is shown three times in the pane: printed on the document "02 MAR 2027", in the chip "تنتهي في 2 مارس 2027", and spelled out under the field.
  - Two of the three treatments are filled amber shapes. In a form the owner wants calm, the warning becomes the loudest thing on screen, louder than the Save state, which says "اكتمل المطلوب، ويمكنك الحفظ." in green at the same time.
- **Evidence:** `review/crop-underdoc-edit-ar.png`, `review/crop-expiry-edit-ar.png`, `review/m-1440x789-ar-light-edit.png`, `review/m-1280x689-en-dark-edit.png`.
- **Fix (the minimum, two mentions with different jobs):**
  - **Keep** the field chip "أقل من 6 أشهر". It sits where the customer edits the date.
  - **Keep one sentence** under the document. Drop the box fill and keep a plain line with the warning icon in `warning-ink` (it already passes 4.84:1). Remove the repeated clause:
    - AR: «كثير من الدول تشترط أن يبقى على انتهاء الجواز 6 أشهر على الأقل عند الدخول. جدّده قبل السفر إن استطعت.»
    - EN: "Many countries require at least 6 months left on the passport at entry. Renew it before you travel if you can."
    - ID: «قد لا تقبل بعض الدول بطاقة يبقى على انتهائها أقل من 6 أشهر. جدّدها قبل السفر إن استطعت.» / "Some countries may not accept an ID card with under 6 months left. Renew it before you travel if you can."
  - **Drop the pane validity chip** in the `soon` state, because the date is printed on the document just above it. Keep the chip only for `ok` (quiet success, optional) and `expired`.
  - Result: one amber word near the field and one calm sentence near the document, with no repeated date.

**2. The issuer suggestion chip is drawn on top of the field's placeholder.**
- **Where:** `parts/form-pane.tsx:466-481` (`absolute end-9 top-[34px]`, `max-w-[60%]`). Seen at 1440 ar whenever a nationality is chosen and the issuer is empty, which is the normal add path.
- **What is wrong:** the chip covers the placeholder "اختر البلد", which shows as "اختر البلـ" clipped behind it. The control reads as two overlapping things. There is also no visible link between "مثل الجنسية" and the country it means (only a 14 px flag).
- **Evidence:** `review/issuer-suggest-1440-ar.png`.
- **Fix:** move the suggestion into the field's empty note line, which is reserved anyway (`--slot`). Make it a 44 px-hit inline button:
  - AR: «اقتراح: مصر، مثل الجنسية» (flag + text)
  - EN: "Suggestion: Egypt, same as nationality"

  Keep the field itself showing its placeholder. Focus behaviour stays as is (focus to the combobox after the tap).

**3. 1024×700: the form scrolls 25 px, and the scroll cue covers the last notes.**
- **Where:** below `xl` the strip (`parts/preview-pane.tsx:303-326`, 49 px) is added above the body. Body is 532/507 in add and edit, ar and en.
- **What is wrong:**
  - The brief's "no scrolling on desktop ≥ 650 px tall" holds from 1280 up, but not at 1024 wide. This width covers iPad landscape, half-screen windows, and 125 % scaling on 1280 screens.
  - The "المزيد في الأسفل" pill sits on the expiry field's note row, so the 6-month chip and the spelled-out date are hidden behind it.
- **Evidence:** `review/m-1024x700-ar-light-edit.png`, `review/m-1024x700-en-dark-add.png`.
- **Fix:** recover ≥ 30 px from `lg` (1024–1279):
  - Fold the strip into the header row: the ring, then "عرض الوثيقة" as a 44 px button beside "املأ من الجواز".
  - Hide the header subtitle there (`lg:max-xl:sr-only`), since the section line already says what to do.

  Re-measure add, edit and all errors at 1024×700.

**4. Content that misleads or asks for a step that does not exist.** Exact replacements are below.

| Where | Now | Problem | AR replacement | EN replacement |
|---|---|---|---|---|
| `i18n.ts:92` / `:297` `titleSuggestedHint` | «اقترحناه لك، اختره لتأكيده.» / "Suggested; choose it to confirm." | Saving works without confirming (`page.tsx` never checks `titleAuto`), so the hint invents a task and adds doubt. | «اقترحناه من الجنس والعمر، ويمكنك تغييره.» | "Suggested from gender and age. You can change it." |
| `i18n.ts:131,140` / `:336,345` `documentNumber` required | «اكتب الرقم، أو امسح بقية البيانات.» / "Enter it, or clear the rest." | "بقية البيانات" reads as "the rest of the form". It means the other two document fields. | «اكتب الرقم، أو اترك بيانات الوثيقة فارغة.» | "Enter the number, or leave the document empty." |
| `i18n.ts:32-33` / `:237-238` MRZ lead + `:36` placeholder | «انسخ السطرين المطبوعين… والصقهما هنا.» | A paper passport cannot be copied and pasted. Most people will type the lines, and the popover supports typing (line counter), but the copy never says so. | lead: «اكتب السطرين المطبوعين أسفل صفحة الصورة كما هما، أو الصقهما إن كانا عندك نصًا. نملأ الاسم وتاريخ الميلاد وبيانات الجواز عنك.» · placeholder: «اكتب السطور أو الصقها هنا» (ID: «اكتب الأسطر الثلاثة المطبوعة خلف البطاقة كما هي، أو الصقها…») | "Type the two printed lines at the bottom of the photo page exactly as they are, or paste them if you have them as text. We fill in the name, date of birth and passport details for you." · placeholder "Type or paste the lines here" |
| `i18n.ts:206` / `:405` `failed` | «لم نتمكن من الحفظ، فالاتصال انقطع. بياناتك ما زالت هنا، فأعد المحاولة.» | It asserts a cause ("the connection dropped") that a port cannot know for every failure. Two "فـ" clauses read heavily. | «تعذّر الحفظ. بياناتك ما زالت هنا، أعد المحاولة.» (keep the WifiOff icon only for a real offline error) | "We couldn't save. Your details are still here, so try again." |

### Minor

**5. The same reassurance is said three times before the first field, and once more in "why".**
- **Where it appears:**
  - Section line (`i18n.ts:57`): «…حرفًا بحرف، وإلا قد ترفض شركة الطيران صعودك.»
  - Pane heading (`:165`): «هكذا تقرأ شركة الطيران وثيقتك».
  - Pane line (`:167`): «تقارن هذه البيانات بوثيقتك عند الصعود، فراجعها حرفًا بحرف.»
  - The "why" popover repeats it again.
- **Problems:**
  - "وإلا قد ترفض… صعودك" opens the form with a threat.
  - "هكذا تقرأ شركة الطيران وثيقتك" slightly overclaims: the airline reads the real document, and this is our reconstruction.
- **Fix:** one job per place.
  - Section line: «بالأحرف اللاتينية، كما في الجواز تمامًا.» / "In Latin letters, exactly as in the passport." (ID: «كما في البطاقة تمامًا» / "exactly as on the ID card").
  - Pane heading: «طابِقها مع وثيقتك حرفًا بحرف» / "Match it to your document, letter by letter". Drop the pane sub-line, which saves ~25 px of pane height for the document.
  - The boarding reason stays only in "لماذا نطلب هذه البيانات؟".

**6. axe reports `label-content-name-mismatch` (serious) ×9 in every theme and language.** The README says 0 violations.
- **Where:** `parts/doc-bits.tsx:90` (`aria-label="انتقل إلى اسم العائلة"` on a button whose visible text is "Surname / اسم العائلة ABDELRAHMAN").
- **Impact:** low. These are `tabIndex=-1` pointer shortcuts, and the Arabic caption is contained in the name. Speech-input users saying the English caption ("click Surname") will not match in Arabic UI.
- **Fix:** start the name with the visible caption: `aria-label={`${caption.en} / ${caption.ar}: ${valueText || '—'}`}`. Or drop `aria-label` and mark the value `aria-hidden`.

**7. "إزالة" removes three fields at once with no undo.**
- **Where:** `page.tsx:227-232`, `parts/form-pane.tsx:442-453`.
- **What is wrong:**
  - One tap clears the number, issuing country and expiry. The only way back is Cancel → "أغلق دون حفظ", which also throws away every other edit.
  - The guideline: destructive actions need a confirmation or an undo window.
  - The real hit area is 36 px at 1366×657, 38 px at 1280×689 and 43 px at 1440×789 (measured with `elementFromPoint`), below the 44 px goal on laptops.
- **Evidence:** `review/after-remove-1440-ar.png`, `review/crop-saved-number-ar.png`.
- **Fix:** after the tap, put «أزلنا الجواز المحفوظ · تراجع» / "Saved passport removed · Undo" on the same note line for ~8 s (`aria-live` via the footer summary). Keep focus on the document-type switch as now.

**8. Control borders are 2.56:1 against the card in light mode.**
- **Where:** `kit/field.tsx:12`, `border-ink-subtle` (improved from 1.48:1 in v8; dark is 6.95:1).
- **What is wrong:** WCAG 1.4.11 asks 3:1 for the only boundary of an empty white input.
- **Fix:** a control-border token ≥ 3:1 in light mode only, e.g. `#8391a7` (≈3.2:1 on white). Verify on `card` and `surface-2`.

**9. The fill summary and toggles use words that differ from the labels.**
- **The fill summary:** after a fill in ID mode, the footer says «…رقم الوثيقة…» while the field label is «رقم الهوية» (`parts/mrz-popover.tsx:46-51` uses `t.mrz.fields`). The same happens in passport mode («رقم الوثيقة» vs «رقم الجواز»). Use the field's own label: `isId ? t.idNumber : t.passportNumber`.
- **The flip button:** it swaps between «اقلب البطاقة» and «اعرض الوجه», two verbs for one toggle (`i18n.ts:180-181`). Use «اعرض الظهر» / «اعرض الوجه» (EN "Show the back" / "Show the front").
- **The relationship label:** «صلته بك» with the first answer «أنا» reads as "his relationship to you: me". Use «من المسافر؟» / "Who is travelling?" (the chips then read أنا · زوج / زوجة · …).
- **The edit subtitle:** in edit mode the header still says «احفظ بيانات المسافر مرة واحدة…». Use «عدّل ما تغيّر، ونستخدم البيانات الجديدة في حجوزاتك القادمة.» / "Change what is new; we use it in your next bookings."

**10. Expired message at 1280×689 (the README's open question).**
- **What happens:** «انتهت صلاحية هذه الوثيقة، ولا تصلح للسفر.» wraps to two lines, and the dialog grows 652 → 664 px (still no scroll). English fits on one line.
- **Evidence:** `review/expired-1280x689-ar.png`.
- **Recommendation:** use «انتهت صلاحيتها، ولا تصلح للسفر.» everywhere (it fits one line and keeps the owner's meaning). The ID variant reads the same, because the field label already names the document.

**11. The bad-check-digit message does not say where the slip is.**
- **Where:** `parts/mrz.ts:104-105`, `kit/traveller.ts` `parseMrz` returns only `null`.
- **What is wrong:** "راجعها حرفًا بحرف" over 88 characters is a hard task.
- **Fix:** check the four parts separately and name the one that fails. AR: «يبدو أن تاريخ الميلاد في السطر الثاني كُتب خطأ. صحّحه ثم الصقه مجددًا. لم نملأ شيئًا.» / EN "The date of birth on line 2 looks mistyped. Fix it and paste again. Nothing was filled in." Then highlight that run in the textarea.

**12. The date hint reads against the placeholder in Arabic.**
- **What happens:** the placeholder is laid out LTR (يوم on the left, where the day digits land, which correctly fixes v7 #9). An Arabic reader reads it right to left as «سنة / شهر / يوم». The note under it says «اليوم ثم الشهر ثم السنة».
- **Evidence:** `review/crop-dob-empty-ar.png`, `review/crop-dob-filled-ar.png`.
- **Fix:** an example run instead of words: «بالأرقام، مثل ⁦18 / 07 / 1993⁩» (bidi-isolated) / "Digits only, e.g. 18 / 07 / 1993".

**13. At 1920×955 the document does not grow.**
- **What happens:** pane `min(41%, 560px)`. The document is 499×352 at 1920×955, the same as at 1440, with ~130 px empty above it and captions at the 10 px floor.
- **Evidence:** `review/m-1920x955-ar-dark-add.png`.
- **Fix:** from `min-height: 900px` and `min-width: 1600px`, let the dialog reach 1440 px and the pane 620 px (document ≈ 580 px, captions ≈ 10.2 px, values ≈ 14.4 px).

**14. Smaller items.**
- **EN chip:** the chip "< 6 months" (`i18n.ts:322`) is a symbol, not words. Use "Under 6 months".
- **"Name on the ticket" button:** its accessible name runs together ("الاسم على التذكرةMRS SARA…") and does not say that it moves focus (`parts/preview-pane.tsx:149-158`). Add `aria-label={`${t.preview.onTicket}: ${name || '—'}`}` and a visible "تعديل" affordance on hover, or make it plain text.
- **The saved-number dots:** «••» render as small squares in Cairo at 12 px (`review/crop-saved-number-ar.png`). Use `font-mono` for the isolated run, or `****8402`. The bidi order itself is correct: the measured x positions are •1210 •1215 8 4 0 2.
- **The MRZ placeholder:** «الصق السطور هنا» sits on the left in the RTL popover, because the textarea is LTR. Add `placeholder:text-end` inside `rtl`.

## Earlier reviews: status

| Item | Now |
|---|---|
| v7 #1 sheet focus | **Fixed.** Focus goes to the sheet's Close, Tab stays inside (Document → name → why → Close…), and Escape goes back to the strip. Viewer: focus on Close, Escape → the document button. |
| v7 #2 Escape discards | **Fixed.** «تغلق دون حفظ؟» with «أكمل التعديل» focused, and Escape returns to the given-names field that had focus. |
| v7 #3 unnamed radiogroups | **Fixed** (relationship, gender, document type). |
| v7 #4 / v8 #3 / v9 #2 calendar keyboard | **Fixed.** Alt+↓ → year "1981" focused → Enter → "يناير" → Enter → "الخميس، 1 يناير 1981" → Enter → value `01 / 01 / 1981`, focus back in the input. |
| v7 #6, #11 contrast | **Fixed.** All text ≥ 4.55:1 light, ≥ 6.25:1 dark (captions 4.76/6.25, the field soon-chip 4.84/9.67). |
| v7 #7 phone legibility | **Fixed** through the viewer: 12/14 px at 390, none truncated. The sheet stays at 8/10 px, which is acceptable as a preview with a tap-to-enlarge. |
| v7 #8 MRZ clear in RTL | **Fixed.** |
| v7 #9 date order | **Fixed spatially;** see minor #12 for the wording. |
| v7 #12 / v8 errors shift | **Fixed.** Same dialog height in add, edit and all errors at every desktop size (expired-ar at 1280 +12 px, minor #10). |
| v7 #13 «اللقب» twice | **Fixed** (Surname / اسم العائلة). |
| v7 #14 document field buttons | **Mostly fixed:** `tabIndex=-1`, Arabic names. Label-in-name mismatch remains (minor #6). |
| v7 #15 run-together "optional" | **Fixed** (a space before the pill). |
| v7 #16 / v8 #9 ID mode says passport | **Fixed.** Errors, placeholders, MRZ trigger, title and lead all follow the type. |
| v7 #17 flip aria-pressed | **Fixed** (swapping label only); the wording is in minor #9. |
| v7 #18 / v8 #10 targets | **Fixed** for chrome and chips (44 px); the only one under 44 px at 390 is «أنا», at 42×44. Remove: minor #7. |
| v7 #20 / v8 #12 announcement burst | **Fixed.** Empty save leaves one polite region, «راجع 4 حقول قبل الحفظ.», with focus on given names. |
| v8 #1 chip focus | **Fixed.** A ring on every one of the 21 (add) / 26 (edit) Tab stops. |
| v8 #2 no scroll on real heights | **Fixed** at 1366×657 and 1280×689 (body = client). Open at 1024×700 (major #3). |
| v8 #4 example placeholders | **Fixed** («كما في الجواز», «حروف وأرقام فقط»). |
| v8 #5 / v9 #1 focus dropped | **Fixed in every flow:** MRZ fill → given names; type switch → «بطاقة هوية»; saving → Save keeps focus (`aria-disabled`) → «أعد المحاولة» → page «إضافة مسافر»; Remove → «جواز سفر» radio; issuer chip → issuer combobox; «غير ذلك» Escape → the chip. |
| v8 #6 UTC today | **Fixed** (local date). |
| v8 #13 flash behind popover | **Fixed.** The popover closes, then 9 cells light. |
| v8 #14 / v9 #4 wrong check digits fill | **Fixed.** Nothing is filled and a clear message is shown (minor #11 asks it to say where). |
| v8 #15 "Other" clears relation | **Fixed** (Spouse stays checked). |
| v8 #15 dark selected segment | **Fixed** (`dark:bg-surface-3`, `review/crop-gender-dark-ar.png`). |
| v9 #3 phantom issuer | **Fixed.** MRZ `P<<<<…` and Code `<<<` until chosen; the chip fills → `P<EGY…`. |

## What is better than v7 and the baseline
- **The form fits beside the document with no scroller** on the four common laptop viewports, in add, edit, all errors
  and ID mode. Errors never move the layout.
- **Content:**
  - Arabic is written first and reads naturally.
  - The terminology is consistent with the table: the number label follows the type, and the document captions match the form labels.
  - Placeholders are hints, not fake values.
  - Counters appear only from 80 %.
  - Plural-correct error summaries.
  - No security or certification claims.
- **The fast lane** sits in the header and costs no form height:
  - partial → «السطر 1 من 2: 9 من 44 حرفًا»;
  - garbage → named at once;
  - bad digits → nothing filled;
  - a TD1 pasted in passport mode switches to «بطاقة هوية» and fills.
- **Focus is never dropped** in any flow I tried, and the footer is the single live voice.
- **Title suggestion:** an empty field with «نقترحه لك بعد اختيار الجنس.», then «السيدة (MS)» with a «مقترح» pill after
  choosing a gender. An honest, low-key default.
- **Phones:** strip → sheet → full-screen rotated viewer at 12/14 px, with focus handled at each layer. No horizontal
  overflow and no console errors in any of the 56 captures.
- **Baseline comparison** (`../v1-baseline`, six date selects, a flat grid, no guidance): the example fill reaches
  "ready to save" from one popover. A date is one typed field with a spelled-out check. The airline name is read back
  under the document.

## Test notes (raw)
- **Tab, add, 1440 ar:** MRZ → Close → «أنا» → «غير ذلك» → given → family → gender → DOB → calendar → title →
  nationality → doc type → number → issuer → expiry → calendar → «لماذا…» → name on ticket → «التالي: …» → Cancel →
  Save → wraps.
- **Tab, edit:** the same, plus the clear buttons and Remove after the number.
- **Footer live log while typing a name, family, gender and DOB:** «1 من 4 مطلوبة | التالي: اسم العائلة» →
  «2 من 4…» → «3 من 4…» → «اكتمل المطلوب، ويمكنك الحفظ.» That is four polite messages, acceptable.
- **`fail=1` save log:** «نحفظ بيانات المسافر…» → failure sentence → «نحفظ…» → closed. The toast is a `role=status`
  inside an `aria-live` wrapper (`parts/toast.tsx:11,19`); keep only one of the two to avoid a double read on some
  readers.
- **Matrix:** dialog 1320×747.7 (1920×955), 1320×687.9 (1440×789), 1318×640.4 (1366×657), 1232×651.9 (1280×689). No
  scroller at those sizes. 1024×700: body 532/507. 768×1024: 858/779 (tablet, scroll expected). 390×844: 1201/673.

## Screenshots (`review/`)
- **Matrix:** `m-{1920x955,1440x789,1366x657,1280x689,1024x700,768x1024,390x844}-{ar,en}-{light,dark}-{add,edit}.png`
- **Crops (3×):** `crop-underdoc-edit-ar{,-dark}.png`, `crop-expiry-edit-ar.png`, `crop-saved-number-ar.png`, `crop-dob-{empty,filled}-ar.png`, `crop-gender-dark-ar.png`
- **Printed lines:** `mrz-{open,partial,invalid,baddigits,filled-flash,filled}-1440-ar.png`, `td1-in-passport-mode-1440-ar.png`
- **States:** `errors-empty-1440-ar.png`, `saving-1440-ar.png`, `failed-1440-ar.png`, `saved-toast-1440-ar.png`, `discard-1440-ar.png`, `expired-{1280x689,1440x789}-ar.png`, `expired-1280x689-en.png`
- **Smart help:** `title-suggested-1440-ar.png`, `title-open-1440-ar.png`, `typed-ready-1440-ar.png`, `issuer-suggest-1440-ar.png`, `after-remove-1440-ar.png`, `remove-focus-1440-ar.png`, `other-open-1440-ar.png`, `cal-altdown-1440-ar.png`
- **ID card:** `doctype-id-1440-ar.png`, `id-front-filled-1440-ar.png`, `id-back-filled-1440-ar.png`, `id-back-1440-ar.png`
- **Phone and tablet:** `sheet-{390-ar-light,390-en-dark,768-ar-light}.png`, `viewer-{390-ar-light,390-en-dark,768-ar-light}.png`, `form-bottom-{390-ar-light,390-en-dark,768-ar-light}.png`
