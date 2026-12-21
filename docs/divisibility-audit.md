# Divisibility workbook audit after D10

**Recommendation for the next release.** Start with reliable saving and keyboard retry. Then shorten the route to the question and improve what children can learn from a wrong answer. Keep all eight activities available. More generated numbers alone would leave predictable choices, repeated prompts and gaps in the explanations. The [development plan](divisibility-development-plan.md) turns these findings into proposed releases.

## What was reviewed

The baseline is the [published workbook](https://javaquasar.github.io/math-for-kids/practice/divisibility/) at [171a445](https://github.com/javaquasar/math-for-kids/commit/171a44579d230aa4039ae09bd01883029fefe7e0) on 21 December 2026 UTC. D2 is an explanation within Practice and D10 is an optional exercise within Mixed practice. Together with the eight activity views they form [D1–D10](problem-practice.md#divisibility-practice).

The project architect reviewed sequencing, cues and explanations. The developer checked generators, arithmetic and stored identities against independent calculations. The tester used isolated Chromium profiles on the packaged client. The coordinator checked the public revision, exercised upgrades and follow-ups, measured layouts and repeated the save timing experiment. All examples and screenshots below come from the site's own material with synthetic answers.

| Release check | Evidence |
| --- | --- |
| Pull request | [PR 35](https://github.com/javaquasar/math-for-kids/pull/35) passed [verification](https://github.com/javaquasar/math-for-kids/actions/runs/50857673134). The merge has the same source tree as the reviewed head `bcbb524`. |
| Main verification | [Attempt 1](https://github.com/javaquasar/math-for-kids/actions/runs/50858712280/attempts/1) stopped at 401 of 402 browser tests. Deployment was skipped. [Attempt 2](https://github.com/javaquasar/math-for-kids/actions/runs/50858712280/attempts/2) passed at the same commit with 2,407 unit and 402 browser tests. See R1 below. |
| Publication | The [tested artifact](https://github.com/javaquasar/math-for-kids/actions/runs/50858712280/artifacts/17462947908) reached Pages. Hosted smoke passed. The [revision file](https://javaquasar.github.io/math-for-kids/revision.txt) and trainer returned HTTP 200 and the revision matched main. The live links can advance with later releases. |
| Direct public check | In each of English, Ukrainian and Russian, six Mixed source questions led to 22 extra examples and 84 result rows. Across 66 examples and 252 rows the checked rules and results agreed with division. A synthetic Ukrainian D9 profile kept its partial story and checked Mixed answer without gaining a retrospective offer. A new partial comparison survived reload. |

**Evidence limits.** Browser measurements describe Chromium. An accessibility tree scan cannot establish spoken usability. No child took part. There is no estimate of real error frequency, time saved, transfer or delayed recall. Physical devices, assistive technology and editorial review remain open alongside [W14](pilot-readiness.md) and [M5](m5-session-review.md). The workbook contributes no attempts to the 15 assessed skills.

## Findings by activity

P1 marks a barrier to resuming, answering or interpreting feedback. P2 marks a weakness in coverage, explanation or navigation. P3 marks a hypothesis that needs a comparison before expansion. The IDs link to the proposed work in the [release sequence](divisibility-development-plan.md#release-sequence).

| Activity | Keep | Finding and reproducible case |
| --- | --- | --- |
| D1 · Practice | Five response formats, linked gaps and a legal zero increase | **L1 · P1.** At level 1, each of 2, 5 and 10 accepts every digit on three of the six “Fill one gap” questions and three of the six “Find all digits” questions. The units digit already works. The [gap positions](../src/content/divisibility-generation.ts) leave it fixed. One such question can teach invariance. Repeated ones give little practice selecting the decisive digit. For 100, level 1 near misses ending in 01, 02, 98 or 99 leave out the tempting single-zero endings. |
| D2 · Explore a rule | Sixteen visual explanations and a separate prediction bank | **L2 · P1.** On 9124 for 8, answer Yes and see `124 = 15 × 8 + 4`. Choosing No now replaces the verdict with “That works!” on the same number. [Prediction state](../src/divisibility-lesson.tsx) is temporary. Distinguish correction with help from a first prediction. |
| D3 · Combine tests | Show what passes each test before taking the intersection | **L3 · P2.** With 2 and 3, level 1, seed 1, question 1, both D1 “Find all digits” and D3 ask `6?98`. Both accept 1, 4 and 7. [D3 generation](../src/content/divisibility-lab.ts) shared 18,078 of 18,864 prompts at aligned inputs. D1 starts with a random profile seed and D3 starts at 1. This measures generator overlap under controlled inputs. Actual exposure is unknown. |
| D4 · Build a number | Count distinct arrangements and exclude a leading zero | **L4 · P2.** Choose “Any that works”, 11, level 1, seed 4, question 1. For 6, 4, 1, 5 the [worked view](../src/divisibility-builder.tsx) correctly reports zero of 24. Grouping by final digit gives no test a child can use to exclude each group. See the short proof below. |
| D5 · Reasoning | Five kinds of argument and 30 authored cases | **L5 · P1.** In all six [method questions](../src/content/reasoning-arguments.ts), the correct reason is one position after the correct method, wrapping at three. The pairs are 2→3, 3→1, 1→2, 3→1, 1→2, 2→3. Method and reason each look balanced in isolation. The pair gives away the second decision. This is a cue risk. Whether learners use the cue is unknown. |
| D6 · Mixed practice | Separate selection of all divisors from justification of one test | **U2 · P2.** The unselected [choice border](../src/divisibility-mixed.css) `#b6bfee` has approximately 1.80∶1 contrast with white and 1.70∶1 with `#f7f8ff`. The selected state has stronger cues. Where the boundary identifies an interactive choice, a faint edge can make it look like ordinary text. |
| D7 · Full groups | Compare removing and adding from the same starting total | **L6 · P2.** At seed 13, question 2 uses 53 objects in groups of 6. Start round 14, return to 13, start a new round and open question 2. Round 15 presents 53 and 6 again with a blank response. The [round transition](../src/learning/divisibility-workbook.ts) advances the seed without comparing prompts. |
| D8 · All solutions | Require completeness and allow an empty set | **L7 · P2.** At seed 4, question 6, test 8742–8854 ending in 6 against 3, 4 and 8. Divisibility by 8 implies divisibility by 4. In the [generated sample](../src/content/divisibility-solutions.ts), 647 empty cases had three divisor tests with one implied by another. Use this deliberately to teach redundancy or supply three meaningful constraints. |
| D9 · Story problems | Paired stories change the allowed direction while holding the total constant | **L8 · P3.** Familiar quantities such as 50 and groups of 6 connect to D7. The direction and sizes are given. Success on these starters leaves independent choice of a model in an unfamiliar context untested. |
| D10 · Practice after a mistake | Offer one optional task, preserve the original answer, allow skip and return | **L9 · P1.** On 4314 select 2, 3 and 6, then the rule for 15 instead of 12. On 9756 predict No for 12 and Yes for 15. Reveal. Both computations are right, but neither prediction appears beside its result. The [comparison](../src/divisibility-followup.tsx) holds the two answers separately and passes only the selection list to [result rows](../src/divisibility-test-results.tsx). |

### What the worked answer should teach

| Published D4 result | Published D10 result |
| --- | --- |
| ![D4 shows zero of 24 and four groups with no valid endings](assets/divisibility-audit/d4-en.png) | ![D10 shows correct tests for 9756 without the two predictions](assets/divisibility-audit/d10-en.png) |

**D4.** For 11, pair the digits in alternating places. Ignoring which pair comes first, the sums can only be 5 and 11, 6 and 10, or 7 and 9. Their absolute differences are 6, 4 and 2. None is a multiple of 11. This excludes every order. A last-digit summary alone cannot explain that pattern.

**D1 and D10.** Preserve the decision that needs explaining. In D1 the [worked solution](../src/learning/divisibility.ts) for `6?98` lists 6198, 6498 and 6798. To establish completeness, the last digit is already even and the known digits sum to 23. Only 24, 27 and 30 are multiples of 3 from 23 through 32. In D10 both tests share divisibility by 3. The ending 56 passes 4 and the final digit 6 fails 5. Show which prediction changed and why.

## Access and readability

**U1 · P1.** At 360 × 744, scrolling was needed to see the entire first answer control in all 24 initial views. In Practice the picker alone takes 204 CSS pixels in English and 264 in Ukrainian and Russian. On a 360 × 744 viewport the question starts at y = 1,024 in English and 1,084 in both other editions. The first answer occupies y = 1,136–1,180 or 1,196–1,240 respectively. Opening from Practice and from Digits produced the same initial English question position.

![First 360 by 744 viewport with navigation, eight activity choices and the first settings above the question](assets/divisibility-audit/practice-en-360.png)

| Viewport in CSS px | Root text | Question starts below the viewport | First answer extends below it |
| --- | --- | ---: | ---: |
| 360 × 744 | Default | 13 / 24 | 24 / 24 |
| 944 × 720 | Default | 2 / 24 | 17 / 24 |
| 1280 × 800 | Default | 1 / 24 | 8 / 24 |
| 320 × 640 | 200% | 24 / 24 | 24 / 24 |

Use a fresh profile per language, reduced motion and initial tasks. Open each of eight views, wait for the fonts and save acknowledgement, scroll to the top and wait two frames. Compare the top of the first workbook question heading and the bottom of the first response control after it with the viewport height. This measures the space taken by the page layout. It does not measure automatically restored scroll positions or the number of gestures. Enlarging root text is a reflow stress test, distinct from full browser zoom.

Across these 96 views there was no horizontal page overflow or measured workbook target under 44 × 44 CSS px. The tester also checked 48 initial and worked layouts on the packaged client at 320 px with enlarged text. Keep the [design system's target size and reflow](design-system.md). Vertical scrolling is allowed. Earlier access to the first decision is a proposed usability improvement.

**U3 · P1.** In all three editions, use the keyboard to reveal a D1 solution and choose Try again. Focus lands on the document body. Tab skips Yes and No and goes to Check. In D9, deliberately choose Add for the second story, check and edit. Focus returns to the selected Add button. Tab still reaches the alternative. Treat the second case as a smaller correction issue. On a return from the workbook the Practice route focused its heading, while Digits restored the entry link.

**U4 · P2.** [Practice](../src/problem-area.tsx) and [Digits](../src/routes/workbook.tsx) open the same [last activity](../src/divisibility.tsx). A returning learner coming from Digits can reopen a story. A new learner starts at 2 in Practice, while Combine and Build start at 4 and 6. This preserves continuity but gives little guidance on which activity applies the lesson just studied.

**Language and disclosure.** The tester scanned 252 Chromium accessibility tree snapshots across D3–D9, six positions, initial and worked states and three editions. The sampled task panels did not expose the protected recall forms checked for remainder, factor and digit sum or their local equivalents. The scan covers selected words and panels only. Keep [one study language](language-selection.md) across the visible and spoken interface and verify actual speech separately.

## Saving and delivery

**R1 · P1.** The [legacy restoration test](../tests/e2e/divisibility.spec.ts) failed on main when the worked answer for 1207 was absent after reload. The failed run had no trace to confirm the cause. Both legacy tests passed 20 repetitions each locally. The [save flow](../src/learner.tsx) can display success before IndexedDB confirms a write. In an isolated local profile, start with the legacy No draft, wait for ready, check and reload at the conditions below. To delay a write, keep a second tab's read-write transaction on the state store active for about 350 ms using repeated reads.

| Reload trigger | Normal write, result restored | Delayed write, result restored |
| --- | ---: | ---: |
| First correct feedback while saving | 10 / 10 | 0 / 5 |
| Correct feedback and ready | 10 / 10 | 5 / 5 |

This reproduces a timing risk for the last unconfirmed action. The experiment establishes neither the cause of the CI failure nor loss of a confirmed answer.

**R2 · P1.** In two tabs open D7 at 50 objects in groups of 6. Save 2 outside the groups in A. Before B refreshes, enter 4 to add in B. The current record wins and B announces that newer work is here. Its rejected 4 disappears, including after reload. Conflict protection worked. The learner needs a way to identify and recover the rejected field without silently overwriting the accepted one.

**R3 · P2.** The [hosted smoke script](../scripts/smoke.mjs) visits the Practice catalogue but has no direct workbook and follow-up check. The separate public checks in this audit covered that gap for this release only.

**R4 · P2.** Four clean English browser contexts opened Practice, Digits, Review and the workbook separately. Each loaded the same 12 JavaScript resource entries with 444,036 encoded and 1,411,131 decoded body bytes. The shared `workbook-855Hd65O.js` alone contributed 187,211 encoded and 620,509 decoded bytes. [Workbook route imports](../src/routes/workbook.tsx) and the [Practice entry](../src/problem-area.tsx) are candidates for separation. These sizes include shared features. Measure the actual savings and time to interaction before adopting a split.

## Arithmetic and content checks

Independent probes used direct division, digit enumeration, distinct permutations and bounded searches. No incorrect verdict was found in the checks below. Counts describe generated cases or records and can include repeats. They do not measure unique lessons or children.

| Coverage | Reproduction and limits |
| --- | --- |
| 16 rules and D2 | Compare rule verdicts with integer remainders for 1,000 through 999,999 in steps of 11. Check all 80 illustration records for passing demonstrations and both prediction outcomes per divisor. |
| D1 and D3 | Use seeds 1–128 and the final three seeds through 2,147,483,647, three levels and six positions. Compare 282,960 D1 answer sets with enumeration or the smallest valid increase. For 18,864 D3 cases compare prompts with D1. Enumerate legal digits and verify all 40,086 individual sets, every intersection and acceptance by the grader. |
| D4 and D5 | For D4 use seeds 1–16 and the same three high seeds. Independently enumerate 24,624 tile sets for legal counts, matches and extrema. Review all 30 D5 cases across three editions, enumerating counterexamples, completion and classification where applicable. |
| D6–D9 | Use seeds 1–4,096 and 2,147,483,647 with all six positions, 24,582 cases per activity. Check D6 candidate diversity, D7 changes with remainders, D8 complete answer lists by enumeration and D9 nearest allowed totals by search. D8 had 8,194 cases each with zero, one and several answers. The grader accepted all exact lists in reverse order or the explicit empty answer as appropriate. It flagged each shortened multi-answer list as incomplete. |
| D10 | Construct 60,012 follow-ups from the D6 sample using an extra divisor, a wrong rule and, where possible, a missing divisor. Check the target pass or failure, exactly one passing comparison rule and separation from lesson illustrations. |

These probes supplement the [committed workbook checks](quality-assurance.md#divisibility-practice). The [plan](divisibility-development-plan.md) identifies which examples to make permanent regression cases. No collection sources, learner records or runtime changes are part of this audit.
