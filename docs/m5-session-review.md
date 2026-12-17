# M5 · Two visits with the published lessons

**17 December 2026 · Gather missing evidence.** The owner reports no learner observations yet. QA13 B remains open. Keep the teaching comparisons and review intervals provisional. Defer the [M6 curriculum decision](methodology-plan.md). The adult materials are local and blank. They do not change the child’s site or collect responses.

## Running a session

1. Open the [site](https://javaquasar.github.io/math-for-kids/) in a separate, ordinary browser profile for each child. Reserve it for both visits. Check the [live revision](https://javaquasar.github.io/math-for-kids/revision.txt) against the build below each time. If it changes, separate the evidence by build and repeat affected checks.
2. Let the child choose a language. On the adult’s device open the matching local file from the checkout — [Ukrainian](../tools/pilot/uk.html), [Russian](../tools/pilot/ru.html) or [English](../tools/pilot/en.html). Keep the adjacent CSS and JavaScript files together. Use one prompt at a time. For printing, preview two A4 pages and disable browser headers and footers to keep local file paths private. Keep the guide out of sight and allow a stop at any point.
3. Choose one question to investigate. Follow the [blank worksheet](pilot-observation.md). Watch the first action before helping. Record the outcome and the level of support separately. A calculation, a name recalled without a cue, an explanation and a self-rating answer different questions.
4. Return on a real review opportunity in the same profile. Record both elapsed intervals with units or mark them unknown. If nothing is due, leave delayed review open. If a different skill is due, observe that skill. Only use an unseen, due C06 in the chosen language before a cue for delayed independent naming. Ask about changes after a confirmed review.

## Published build

All times below are UTC on 17 December 2026. The public URL moves with later deployments.

| Step | Evidence for M4 |
| --- | --- |
| Review | [PR #25](https://github.com/javaquasar/math-for-kids/pull/25) passed [PR checks](https://github.com/javaquasar/math-for-kids/actions/runs/50088190682). The branch head `8bc2762` and [main revision](https://github.com/javaquasar/math-for-kids/commit/fed575dcd2f3d64b1a943b7674a0bfe50d745404) shared tree `2bce1ed0d0b385d5574880b6b3f79f214ec91e5c`. |
| Verification | [Main run 50089236223](https://github.com/javaquasar/math-for-kids/actions/runs/50089236223) passed 2,324 unit tests and 352 Chromium tests. The downloaded [Pages artifact](https://github.com/javaquasar/math-for-kids/actions/runs/50089236223/artifacts/17133832582) matched the archive SHA-256 `af445ca975a8e0f5afa16810a31eae6e6ae18f1c5119cf980935e1c0e9444de1`. Its 1,050 files matched the [client digest](../scripts/artifact.mjs) `ba397db7e87add7497c962faff46ed1804e4cdfafe71204ee59383bffd03105b`. |
| Deployment | Pages published the tested artifact at 15:36:20. |
| Hosted checks | Browser smoke checks passed at 15:36:32. A separate request at 15:36:56 returned HTTP 200 and `fed575dcd2f3d64b1a943b7674a0bfe50d745404`. |

## Evidence still needed

| Check | Ukrainian | Russian | English | What to observe |
| --- | --- | --- | --- | --- |
| First visit | Open | Open | Open | Can the learner start, use a picture, find help, resume and stop? Distinguish locating objects from giving the C05 number. |
| Transfer | Open | Open | Open | Listen for a reason before choices on [unseen work](pilot-observation.md#transfer-after-an-explanation). For P02, separate the two original reasons from later edits and self-check. |
| Delayed return | Open | Open | Open | Observe the actual due activity, any cues, the next opportunity and a comfortable stop. A copied term cannot establish recall. |
| Physical phone | Open | Open | Open | Tester checks touch, rotation and the software keyboard on C05 and C06. Reopen the glossary and check draft, return focus and access to controls. |
| Assistive technology | Open | Open | Open | Tester uses a real screen reader. Check C10 frame descriptions, C11 entry labels, spoken notation, focus after help and any premature disclosure. |
| Human editorial review | Open | Open | Open | Editors check each edition independently for child-friendly language, mathematics, picture and spoken equivalents. Include the zero in 102, the comparison with 112 and both P02 reasons. |

The [offline guide checks](../tests/e2e/pilot-kit.spec.ts) and [synthetic journeys](../tests/e2e/pilot-journey.spec.ts) cover interactions only. Exclude prior worked results and uncertain exposure from claims of independence. Keep observations about navigation and wording. See [earlier attempts](stage-5-evidence.md#interpreting-earlier-attempts-after-m1).

## Decision after observations

Keep individual sheets private and outside Git. Share only anonymized patterns and gaps. Omit participant codes, exact session times, quotes, answers, images and recordings. Group findings by build, edition, activity, conditions and QA check. Separate expected behavior, observed behavior, help, impact and interpretation.

Apply the [release criteria](quality-assurance.md#what-counts-as-complete). Block release for incorrect mathematics or grading, data loss, an answer leak, mixed languages, a missing essential figure or an inaccessible required action. For each finding choose **keep**, **repair and retest** or **investigate**. Assign an owner and record the next check. After a repair use comparable unseen work in the same language under similar conditions. Compare recurrence and help required. Leave missing observations open.
