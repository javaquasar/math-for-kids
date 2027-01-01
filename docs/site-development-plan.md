# Site development plan after W32

**Proposed on 27 December 2026 against [v0.5.0](https://github.com/javaquasar/math-for-kids/releases/tag/v0.5.0).** The [site audit](site-audit.md) supplies the baseline. The items fit the existing [nine milestones](implementation-plan.md). [W33–W36](implementation-roadmap.md#recall-and-recovery) reached Pages in [v0.6.0](https://github.com/javaquasar/math-for-kids/releases/tag/v0.6.0). [W37](deployment.md#w37-publication-record) reached Pages at `3257a1e`. [W38](deployment.md#w38-publication-record) reached Pages at `23ef6d6`. [W39](deployment.md#w39-publication-record) reached Pages at `d70b982`. [W40](deployment.md#w40-publication-record) reached Pages at `86ee3ac`. [W41](deployment.md#w41-publication-record) reached Pages at `b45ae75`. [W42](deployment.md#w42-publication-record) reached Pages at `f7e71bd`. [W43](implementation-roadmap.md#two-visit-comparisons) merged in [PR 66](https://github.com/javaquasar/math-for-kids/pull/66) with offline adult materials. Paired observations remain open. Publication, assessment policy changes and collection imports require their own scope.

**Teaching priority.** A learner must be able to trust what Review says they remembered. Follow with recovery work so a child can continue learning when part of the site fails. Improve navigation and teaching on the material already available. Prepare observation sessions in parallel. Keep the 15 assessed skills, published IDs, single-language sessions, local profile and existing review intervals.

## Sequence and dependencies

| Work | Learner outcome | Depends on | Audit |
| --- | --- | --- | --- |
| W33 | A word revealed elsewhere counts as help | Released W28–W32 | A1 |
| W34 | Practice still opens during a Garden failure | Current route and locale checks | A5 |
| W35 | A child can recover a rejected draft edit | Existing save and conflict rules | A6 |
| W36 | A page left open through a release can recover safely | W35 and a two-build rehearsal | A6 |
| W37 | New activities are checked on each publication | W33–W36 for the corresponding regression scenarios | A1, A5, A6, A8 |
| W38 | A child can find a practice activity on a small screen | W34 | A2 |
| W39 | Number roles stay recognisable when sizes change | W33 and editorial review | A3 |
| W40 | A child who solved first can still read a simple explanation | W33 and W29–W31 | A4 |
| W41 | A child can find unfinished optional practice again | W35, W38 and W32 | A2, A7 |
| W42 | Shared pages load and save predictably as the workbook grows | W34–W37 and repeatable measurements | A8 |
| W43 | Teaching decisions use comparable visits and fresh tasks | Materials available, paired visits open | A1, A4, A7 |

The [W44 review](library-quality-audit.md) revisits A4 across all 369 problem editions. Use the [W45–W50 continuation](library-quality-plan.md) for the resulting priorities and checks. Keep the six W43 questions open until comparable visits are available.

P1 covers W33–W36. W37–W42 address P2 findings. W43 is the evidence review. The order is a recommendation. W34 and W35 address separate failure paths. W39 and W40 can proceed independently after W33. W43 does not block technical corrections. Use the existing [QA matrix](quality-assurance.md#verification-matrix) and add a focused regression scenario for each approved change.

## Protect learning and work

### W33 · Protect recall across activities

**First developer handoff.** Reproduce the four English profiles in [A1](site-audit.md#a1--a-disclosed-word-can-earn-independent-credit) before editing. Compare the visible prompt, accessible text, draft, word cue, attempt and review date. Keep the existing glossary control as the reference behaviour.

1. Inventory C06, C11 and C15 terms and reviewed inflections by edition and by visible phase. Start with M030 and M036 hints, M078 search previews and questions, and M020 and M004 explanations or clues. Include library paths, related examples, arithmetic practice, puzzles, worked divisibility screens and accessible descriptions. Check each locale independently.
2. Keep previews and return labels neutral where possible. If a necessary reveal supplies a protected word during recall, offer the existing choice to continue trying or deliberately reveal it. A cancelled or failed reveal preserves the response and focus. Reuse [displayed-word handling](../src/reference.tsx) and [recall rules](spaced-repetition.md#protecting-recall). Use reviewed identifiers and phase metadata. Avoid guessing from substrings.
3. Record an actual disclosure once, even after a rerender. Protect the current unfinished case and the next eligible recall in that language. Do not retain free text in scheduling records. No library action creates a graded attempt, achievement or review reservation.

**Accept with QA05, QA09–QA11, QA13 and QA27–QA31.** In each edition test a pending response, a direct entry with no draft, cancellation, hidden content, load failure, Back, refresh and a language switch away and back. Use separate profiles for these outcomes.

- **Unfinished card.** On a fresh case, a deliberate disclosure followed by a correct check yields exactly one assisted attempt, zero independent increments and a next-day review. A disclosed case stays assisted even after the waiting period.
- **No unfinished card.** After a word is displayed, direct entry offers guided practice or return until two different eligible skills are completed in that language or the next local study day begins. The guided visit creates no attempt, date change or round slot usage.
- **No disclosure.** A neutral alternative leaves independent work eligible. Distinguish each phase. For example, the Ukrainian M036 question supplies a C06 cue before its hint supplies a C11 cue. Prove that words never supplied and the other two locales remain unaffected. Preserve past attempts.

### W34 · Isolate Garden loading

Move the independent destinations in [Practice](../src/problem-area.tsx) outside the Garden catalogue boundary and narrow the [language preflight](../src/language.tsx) to the current destination. Keep the existing URLs. Explain which section is unavailable in the selected language and retry just that section.

**Accept with QA04, QA09, QA12 and QA14.** Simulate a missing or 503 Garden catalogue in all editions on first confirmation, an ordinary return and a switch. Library when installed, Puzzles, Terminology and Divisibility remain reachable by keyboard and touch. Retry restores the Garden list in place with its filters. An incomplete Garden question cannot be checked. Test a separate package without the optional library. No missing item may silently appear in another language.

### W35 · Recover a rejected draft

Start with the exact two-tab M045 case in A6. Preserve the newer confirmed record. Keep the rejected edit available in memory with its case, revision, edition and field. Explain what happened in child-friendly terms. Offer a decision to keep the confirmed answer or deliberately re-enter a replacement. Never reapply a rejected edit automatically. An explicit reapply is safe only when the target and original field value still match the latest confirmed state.

**Accept with QA06 and QA11.** Compare same-field and unrelated-field conflicts, locale changes, a pending check, save failure, retry and reload after confirmation. Show both 17 and the unsaved 28 distinctly in the competing-field case. Never apply 28 over a changed 17 without a fresh deliberate edit. No duplicate event, unexpected submission or lost confirmed work. Retest the existing Full groups recovery. Expand to additional draft types only after a separate field-by-field review.

### W36 · Recover across releases

Keep content verification mandatory. Differentiate a temporary request failure from a different published build. For an ordinary outage, retry in place. If the running client is out of date, offer an explicit update once pending writes are confirmed. If the version cannot be established, retain work and the retry option. Explain any temporary work that cannot survive reload before the child decides.

**Accept with QA04, QA09 and QA11.** Serve two local packages under the Pages prefix. Open A, save a draft, switch the server to B and request an uncached changed step in the same tab. Test a cached step, 503, unchanged revision with mismatched content, interrupted save and a missing revision marker separately. Never render unverified content. Returning must restore the matching edition, case, help and confirmed response or explain why that revision is unavailable. No automatic reload, profile deletion or repeated submission.

### W37 · Cover newer routes on Pages

Extend the [hosted check](../scripts/smoke.mjs) with a small deterministic sample. In disposable browser state open both guides, compare 27 tiles by two and three, open a terminology exercise, interact with one puzzle, then restore one illustrated W32 position after a reload. Check the figure belongs to the problem. Keep detailed fault injection and grading assertions in packaged tests.

**Accept with [QA36](quality-assurance.md#checking-newer-activities), covering QA04, QA11, QA14, QA27 and QA31.** Prove the hosted check fails on an absent expected activity, broken required drawing or wrong served revision using local fixtures. Test the library-free package in isolation. Record run duration and compare with the current workflow timeout. Publish only the already verified main artifact. Keep PR verification, deployment and served checks separately visible.

## Improve the learning journey

### W38 · Put practice choices within reach

Preserve the illustrated cover and Today. On Practice, try a compact list of goals at the start of the main content. Use short labels and the existing icons. Offer direct access to the four activities and Garden search. Keep examples and short paths below for children who want more detail. Give Garden and Library distinct search labels. Review the long and short workbook names as whole phrases in each language.

**Accept with [QA37](quality-assurance.md#choosing-an-activity-on-practice), covering QA02, QA04, QA09 and QA12.** Repeat the [A2 measurements](site-audit.md#a2--finding-an-activity-takes-substantial-scrolling). At 320 × 680 with normal text, the first activity or an explicit activity chooser must fit in the first viewport. At doubled text, put it within the first two viewport heights. From that chooser each destination takes one activation. Check correct heading focus, keyboard order, Escape, return position, preserved searches and clear zero-result recovery. Keep 44 × 44 CSS px targets and readable math at 320, 360, 768 and 944 px. Record the offsets before and after without counting hidden controls. A shorter page alone is insufficient.

### W39 · Vary the size of numbers in terminology

Review the [five operand families](../src/content/terminology.ts). Build contrasts where a number changes role but stays visible, such as exchanging the amount taken away and the difference. Keep the same direction of study within one language. Vary number order in both naming and selection. Keep exact division distinct from division with a nonzero remainder.

**Accept with [QA38](quality-assurance.md#varying-number-size-in-terminology), QA03, QA09 and the [terminology checks](quality-assurance.md#arithmetic-terminology-checks).** Require at least two examples on each side of each reversible comparison in A3. Check every equation, role and accepted local form, unique selectable values, legal remainders and exclusion of reserved assessment cases. A fixed rank strategy must fail somewhere for each variable role. Preserve a matching saved exercise across the change. If a changed example cannot reuse an old identity safely, version it and explain recovery. No review or achievement follows from this trainer.

### W40 · Let learners revisit a method after solving

Start with M045. Offer a separate optional reading of the elementary steps after the solution, including after reload. Retain the completed answer, diagram and W30 examples. Compare M081 and M090 using the same interaction. Keep predictions available before a step is shown. Once the answer is known, label the explanation as a review. Avoid asking a child to pretend to predict a result already visible.

**Accept with [QA39](quality-assurance.md#method-review-checks), QA17 and QA28–QA31.** Cover direct solution, correct first response, partial walkthrough, all steps, reload, language switch, keyboard return and revisiting from a mixed set. The explanation is reachable without retrying the problem. No reset, duplicate figure, accidental reveal before solving or new independent evidence. Review the mathematics aloud in each edition. The [W43 comparison](return-and-transfer.md#w40--what-carries-over-after-solving) remains open. [W58](library-development-plan.md#w58) separately extends the walkthrough to M075, M022 and M118. Defer broader adoption until there is evidence from the comparison.

### W41 · Make an unfinished set easy to find

Prototype one secondary return in Practice using the existing W32 position. Name the activity and show a neutral position such as “Library · question 3 of 4”. Preserve the choice to browse the catalogue. Keep the W26 saved problem distinct and use specific labels for mixed topics, mixed divisibility rules and mixed arithmetic operations. Leave Today’s scheduled priorities intact.

**Accept with [QA40](quality-assurance.md#return-to-a-library-set), QA06, QA09–QA11, QA25 and QA31.** Compare an empty profile, a four-problem set, a six-problem set, explicit catalogue exit, a saved choice, a simultaneous due card and a missing library. Resume the intended ID with the correct figure, draft and help after a reload or language change. Never show an answer or saved free text in navigation. No new browsing history, automatic assignment, grade or due date. Observe discoverability separately in W43.

## Measure and decide

### W42 · Measure before splitting the client

**Local decision.** The [comparison with W41](library-delivery.md) supports deferring the catalogue and activities while keeping the Practice links available. Leave the storage schema unchanged.

Use the [D17 paired method](divisibility-delivery.md) on the same machine and pinned toolchain. Alternate baseline and candidate for at least six cold visits per route per build. Include Learn, Review, Practice, Library and an illustrated problem reached through the catalogue. Record transferred script bytes, requests, time to the first enabled useful control and median and range. Compare input-to-confirmation and reopening with 0, 100 and 1,000 synthetic events. Keep timing traces outside the published client.

If measurements justify it, extract the small Library link and load the activity code only on entry. Treat storage optimisation as a separate decision. Do not change the schema on the basis of a single network trace.

**Accept with [QA41](quality-assurance.md#library-delivery-checks), QA04, QA11, QA14 and [workbook delivery checks](quality-assurance.md#workbook-delivery-checks).** Publish the comparison with the tested revisions and environment. For a proposed split, unrelated routes must avoid the optional feature request and transfer fewer script bytes. Check library entry, a failed download, retry, return focus and older profiles. Investigate slower first interaction or saves outside the baseline variation before proceeding. A recorded decision to keep the current layout of the code is a valid result.

## Working with learners

### W43 · Test return and transfer in two visits

Use the [W43 guide](return-and-transfer.md) and [QA42](quality-assurance.md#two-visit-comparison-checks) for preparation. Keep the adult materials and completed records outside the client. A real pair of visits uses the same ordinary profile, release and language. Verify the served revision each time. Use one question per pair of visits. Stop whenever the child wishes. Never interpret a declined activity, missing draft or changed build as a learning failure.

| Question | First visit | Later visit and evidence |
| --- | --- | --- |
| Can a learner explain when to stop sharing? | Use the [M5 guide](m5-session-review.md) and an existing picture. Distinguish noticing the loose objects, naming them and explaining another round. | On an eligible fresh comparison, ask what would change with fewer than four, exactly four or more than four objects outside four plates. Record explanation, help and self-rating separately. |
| Can the learner select a useful rule? | Use the [D16 guide](divisibility-session-review.md) with one comparison. Let the child decide whether to use a clue. | Ask for a reason on unfamiliar numbers. Note the first strategy and whether a counterexample changes it. |
| Does the method transfer? | Follow [W27 route A](library-session-review.md#choose-a-question) on M051. Record prior exposure to the pair puzzle or counting method separately. | Check whether M052 was seen through a mixed set, preview, explanation or other edition. Exclude prior or uncertain exposure from the unseen group. Record the first independent step before help. |
| Can a child return to chosen work? | Use W27 route B for M121 → M046, or a separate W41 session for a paused mixed set. | Before displaying a cue ask what the child remembers. Record discovery, assistance and restored position separately. Keep the two protocols distinct. |
| Does an explanation help after solving? | On a W40 candidate let the learner choose whether to read the method after M045. | Try an unfamiliar related example. Record the first reason and any cue supplied. A correct number alone cannot show transfer. |

**Decision record.** For each question, report the build, edition, elapsed interval, eligible pairs, exclusions and reasons, independent starts, assisted starts and unresolved cases in an anonymous summary. Where the denominator is zero mark the question open. Keep names, quotations, screen recordings of children and completed forms out of Git. Do not combine supported and independent returns. Small samples guide the next design question. They cannot establish effectiveness for all children.

If learners repeatedly find the needed activity and explain a fresh case, keep that design. If comparable attempts show the same barrier, make one bounded change and repeat the observation. If the evidence is mixed, retain the current rule and identify the next comparison. Keep [pilot sign-off](pilot-readiness.md), new scored cases, changes to review logic, wider teaching sequences and curriculum expansion as separate owner decisions.

## Handoff for each approved item

1. The architect maps the finding to the affected specification, existing QA rows and compatibility decisions. State what stays unchanged.
2. The developer implements only the requested item. The tester independently reproduces the original failure or baseline, then checks the candidate in Ukrainian, Russian and English. Include negative controls and saved-state comparisons.
3. The reviewer checks mathematical reasoning, visible and spoken wording, keyboard and touch evidence, privacy and the scoped diff. Report remaining human checks explicitly. Use a physical phone, a software keyboard and a screen reader before claiming those paths work.
4. For an authorised delivery, follow [deployment](deployment.md). Record the tested commit, PR result, main build, served SHA and hosted result separately. Stop for false credit, cross-language disclosure, missing required media, lost confirmed work or a mismatched release. Follow the documented recovery procedure while preserving local progress.
