# Implementation plan

The [learning architecture](architecture.md) sets the boundaries for the nine milestones. [ADR 0001](adr/0001-pilot-technology-stack.md) records the accepted [technology stack](technology-stack.md). Introduce each tool when its first feature is implemented. [ADR 0002](adr/0002-github-actions-and-pages.md) selects GitHub Actions and GitHub Pages for [continuous delivery](deployment.md).

## Delivery status

**W28–W32 reached Pages in [v0.5.0](https://github.com/javaquasar/math-for-kids/releases/tag/v0.5.0).** [PR 58](https://github.com/javaquasar/math-for-kids/pull/58) merged at `eac7ff7`. The [Pages deployment and hosted checks](https://github.com/javaquasar/math-for-kids/actions/runs/52117136660) passed. The [site audit](site-audit.md) and [development plan](site-development-plan.md) identify follow-up work. Each proposal needs a separate implementation request.

**[W33–W36](implementation-roadmap.md#recall-and-recovery) reached Pages in [v0.6.0](https://github.com/javaquasar/math-for-kids/releases/tag/v0.6.0).** [PR 59](https://github.com/javaquasar/math-for-kids/pull/59) merged at `fde77e2`. See [release evidence](deployment.md#w33w36-release-record) and [QA32–QA35](quality-assurance.md#recall-across-activities) for recall, Practice availability and recovery.

**[W37](implementation-roadmap.md#publication-checks) reached Pages through [PR 60](https://github.com/javaquasar/math-for-kids/pull/60).** The [expanded browser checks](deployment.md#w37-publication-record) passed on `3257a1e`.

**[W38](implementation-roadmap.md#practice-navigation) reached Pages through [PR 61](https://github.com/javaquasar/math-for-kids/pull/61).** The [public check](deployment.md#w38-publication-record) confirmed all five Practice choices at 320 × 680 px on `23ef6d6`.

**[W39](implementation-roadmap.md#arithmetic-role-contrasts) reached Pages through [PR 62](https://github.com/javaquasar/math-for-kids/pull/62).** New terminology rounds vary which number is larger. See the [publication record](deployment.md#w39-publication-record) for `d70b982`.

**[W40](implementation-roadmap.md#method-review-after-solving) reached Pages through [PR 63](https://github.com/javaquasar/math-for-kids/pull/63).** The [published version](deployment.md#w40-publication-record) offers step-by-step explanations on M045, M081 and M090 after a correct answer or a requested solution.

**[W41](implementation-roadmap.md#return-to-a-mixed-library-set) reached Pages through [PR 64](https://github.com/javaquasar/math-for-kids/pull/64).** The [published version](deployment.md#w41-publication-record) offers a way back to the current library set from Practice alongside the choice to browse. [QA40](quality-assurance.md#return-to-a-library-set) checks the position, draft and original illustration.

**[W42](implementation-roadmap.md#client-delivery-and-profile-costs) reached Pages through [PR 65](https://github.com/javaquasar/math-for-kids/pull/65).** The [published version](deployment.md#w42-publication-record) loads library activities on entry. The [paired measurements](library-delivery.md) support keeping the storage format unchanged.

**[W43](implementation-roadmap.md#two-visit-comparisons) merged through [PR 66](https://github.com/javaquasar/math-for-kids/pull/66).** The adult kit stays offline. Choose one of the [six protocols](return-and-transfer.md) in the selected language. No paired learner observations have been reported. All six questions remain open.

**[W44](library-quality-audit.md) covers the existing library.** The [register](library-audit-register.md) records the mathematical and editorial review of 123 problems in three languages. The [W45–W50 plan](library-quality-plan.md) prioritizes corrections and defines how to verify each proposed change. The audit leaves the published activities unchanged.

**[W45](library-quality-plan.md#w45) reached Pages through [PR 67](https://github.com/javaquasar/math-for-kids/pull/67).** Seven problems now state the rules used by their existing solutions. The [editorial skill map](library-skill-map.md) covers the 123 published IDs. [QA44](quality-assurance.md#library-clarification-and-map-checks) covers wording, preserved drafts and relationships. See the [hosted checks](deployment.md#w45-publication-record) for `64c6ab0`.

**[W46](library-quality-plan.md#w46) reached Pages through [PR 68](https://github.com/javaquasar/math-for-kids/pull/68).** M020 and M104 now offer different questions after a checked 7. M054 and M066 leave the key choice to the learner. The [editorial decisions](library-quality-plan.md#w46-editorial-decisions) cover all 23 wording and reasoning findings. [QA45](quality-assurance.md#checking-library-prompts) separates feedback, optional hints and worked solutions. See the [hosted checks](deployment.md#w46-publication-record) for `9b1ccd0`.

**[W47 reached Pages](deployment.md#w47-publication-record).** M065 and M067 explain their symbols beside the original drawings. A learner can keep a tally in M104 and inspect one selection of jumps in M107. [QA46](quality-assurance.md#checking-library-visuals) covers these changes.

**[W48 reached Pages](deployment.md#w48-publication-record).** The printer marks in M091 are separated and the two boards in M102 remain distinct at enlarged text. Keep the [physical device and screen reader sessions](library-access.md#hands-on-sessions) open until observed.

**[W49 reached Pages](deployment.md#w49-publication-record).** The [admission rehearsal](library-admission.md) compares two pairs of independent problems with six temporary examples. [QA48](quality-assurance.md#checking-library-admission) requires a second review of the decisions and five hypothetical faults. The published library stays at 123 problems. A new import or generator remains a separate decision.

**[W50 reached Pages](deployment.md#w50-publication-record).** [QA49](quality-assurance.md#checking-library-releases) checks the source, the published answer register, related cases, illustration ownership and the complete library in the packaged client. The normal verification command requires the library before the browser run. Keep the optional local rehearsal, editorial review and physical checks separate.

**[W51–W60](implementation-roadmap.md#library-exploration-and-reasoning) extend problem practice.** [W51 reached Pages](deployment.md#w51-publication-record). The Subject filter narrows the catalogue by mathematical idea without changing the primary topic of a problem. The [W52 release](deployment.md#w52-publication-record) lets a child test a square or a digit assignment before submitting an answer. The [W53 release](deployment.md#w53-publication-record) distinguishes finding one valid product from finding every possibility. The [W54 release](deployment.md#w54-publication-record) lets a child try a weighing strategy and find an outcome that still leaves several tiles possible. The [W55 work areas](deployment.md#w55-publication-record) separate assembling a rectangle from measuring it and drawing a partition from explaining why it is minimal. The [W56 release](deployment.md#w56-publication-record) lets a child compare one play with a strategy for every reply and explain why a network cannot have a smaller count. The [W57 release](deployment.md#w57-publication-record) compares the frequency of wins in repeated draws with the chance derived from every possible pair.

The [W58 release](deployment.md#w58-publication-record) adds [walkthroughs](problem-practice.md#building-an-argument) that ask for a guarantee in M075, a minimum in M022 and an exact chance in M118. After a correct answer or a solution request, the learner compares their own reasoning with the explanation. The [W59 release](deployment.md#w59-publication-record) lets a learner apply the M068 guarantee twice, changing one condition each time. The [admission review](library-admission.md#w59-tile-draws) keeps the eight examples separate from the 123 catalogue problems. [QA50–QA59](quality-assurance.md#checking-library-topic-filters) distinguish what the site can verify from what still needs human review.

**[W60 reviewed the published library](library-teaching-usability-audit.md) at `c95ac15`.** The [QA59 record](quality-assurance.md#checking-library-extensions) separates browser results from questions about independent reasoning and return after a break. The audit changes none of the nine milestones, the 15 assessed skills or their review schedule.

**[W61–W65](implementation-roadmap.md#library-follow-up) follow the audit in priority order.** [W61 and W62 reached Pages](deployment.md#w61-and-w62-publication-record). A learner can [correct an answer](problem-practice.md#correcting-an-answer-or-starting-over) without losing earlier work and [recover a missing result](problem-practice.md#finding-a-work-area) by changing just Activity. [W63 reached Pages](deployment.md#w63-publication-record) with direct focus on the move identified by a strategy check. [W64 reached Pages](deployment.md#w64-publication-record) with a notice explaining when temporary answers disappear. [W65 reached Pages](deployment.md#w65-publication-record) with the [revised hint and subject label](library-development-plan.md#w65). Use [QA60–QA64](quality-assurance.md#checking-the-audit-follow-up) for acceptance.

**[W66–W68](implementation-roadmap.md#after-w65) are implemented locally.** The first three [site audit findings](site-audit-w65.md#findings) cover consent for the glossary list, C09 answer cues and preserving puzzle work. Use [QA65–QA67](quality-assurance.md#checks-after-w65) to verify the candidate. [W69–W76](site-development-plan-w65.md#w69) remain proposals. Keep changes to curriculum, scoring and storage format outside this sequence.

**W14 pilot review is in progress.** The [readiness report](pilot-readiness.md) tracks the candidate, delivery checks and outstanding evidence. The [two-visit observation sheet](pilot-observation.md) is a blank form for QA13 B. Pilot sign-off and curriculum expansion remain open.

**Divisibility workbook.** [PR 28](https://github.com/javaquasar/math-for-kids/pull/28) published the three levels of practice (D1) and explanations for 16 divisors (D2). [PR 29](https://github.com/javaquasar/math-for-kids/pull/29) brought **Combine tests** (D3) and **Build a number** (D4) to Pages at `6f65082`.

[PR 30](https://github.com/javaquasar/math-for-kids/pull/30) published the 30 original [Reasoning](problem-practice.md#d5--reasoning) cases (D5) to Pages at `46c7d31`. [PR 31](https://github.com/javaquasar/math-for-kids/pull/31) published [Mixed practice](problem-practice.md#d6--mixed-practice) (D6) at `1fa073a`.

[PR 32](https://github.com/javaquasar/math-for-kids/pull/32) published [Full groups](problem-practice.md#d7--full-groups) (D7) to Pages at `d176fa6`.

[PR 33](https://github.com/javaquasar/math-for-kids/pull/33) published [All solutions](problem-practice.md#d8--all-solutions) (D8) to Pages at `6f16fc9`.

[PR 34](https://github.com/javaquasar/math-for-kids/pull/34) published [Story problems](problem-practice.md#d9--story-problems) (D9) to Pages at `4daa116`.

[PR 35](https://github.com/javaquasar/math-for-kids/pull/35) published D10 to Pages at `171a445`. [Practice after a mistake](problem-practice.md#d10--practice-after-a-mistake) offers one optional example inside Mixed divisibility tests. The 15 assessed skills and the review policy stay unchanged.

[PR 36](https://github.com/javaquasar/math-for-kids/pull/36) published [workbook recovery and layout improvements](quality-assurance.md#d11-and-d12-publication) (D11 and D12) to Pages at `61aa1d9`.

[PR 37](https://github.com/javaquasar/math-for-kids/pull/37) published [workbook explanations](quality-assurance.md#d13-publication) (D13) to Pages at `b830806`.

[PR 38](https://github.com/javaquasar/math-for-kids/pull/38) published [Better rounds](divisibility-development-plan.md#d14-better-rounds) (D14) at `b2afe6e`. Saved rounds keep their [original versions](data-model.md#workbook-versions).

[PR 39](https://github.com/javaquasar/math-for-kids/pull/39) published [Apply the idea](divisibility-development-plan.md#d15-apply-the-idea) (D15) at `27e91f0`. The three lesson paths keep [separate drafts](data-model.md#lesson-path-drafts). See the [release checks](quality-assurance.md#d14-and-d15-publication).

[PR 40](https://github.com/javaquasar/math-for-kids/pull/40) published the [D16 workbook observation materials](divisibility-session-review.md) at `aaf6e5f`. No learner observations have been reported. Keep workbook decisions separate from M5, QA13 B and the M6 curriculum decision.

[PR 41](https://github.com/javaquasar/math-for-kids/pull/41) published [on-demand workbook loading](divisibility-delivery.md) at `eb43a3b`. See the [release checks](quality-assurance.md#d17-publication).

[PR 42](https://github.com/javaquasar/math-for-kids/pull/42) published D18–D23 at `e315d96` ([v0.1.0](https://github.com/javaquasar/math-for-kids/releases/tag/v0.1.0)). The [six workshop activities](divisibility-development-plan.md#workbook-expansion) are implemented. Verify the release separately on [GitHub Pages](deployment.md#release-path).

**Teaching improvements.** [M1–M4](methodology-plan.md) reached Pages. Use the [M5 materials](m5-session-review.md) to observe [lesson predictions](interactive-models.md#explaining-a-prediction), [self-check](problem-practice.md#comparing-an-explanation) and a real return. Keep learner observations separate from [browser verification](quality-assurance.md#explaining-a-decision).

**W13 development preview.** [Today and Review](implementation-roadmap.md#scheduled-review-and-recovery) share a queue. Learners can resume a draft, start a short round or browse the [15 cards in seven patterns](learning-cards.md#check-inventory). Learn offers [Sharing](implementation-roadmap.md#interactive-sharing), [Arrays and Digits](implementation-roadmap.md#arrays-and-digits). Lessons, [references](implementation-roadmap.md#language-selection) and cards use Ukrainian, Russian or English. [Practice and Challenges](implementation-roadmap.md#practice-and-challenges) add three Garden club problems linked to existing skills. [My progress](implementation-roadmap.md#my-progress) groups those 15 skills by lesson and links achievements to their evidence. Saved progress stays in the current browser profile.

The [first-lesson audit](quality-assurance.md#first-lesson-audit) covers the original Sharing walkthrough. The [W07 audit](quality-assurance.md#english-inventory-audit) covers the English cards. The [division audit](quality-assurance.md#division-audit) covers W08. W09 extends [QA07](quality-assurance.md#verification-matrix) to the remaining models and applies QA08 to all 15 cards. W10 adds [QA09](language-selection.md#acceptance-checks) across all three editions. W11 adds [QA10 and QA11](quality-assurance.md#review-and-recovery) for scheduling and recovery. W12 adds [QA12](quality-assurance.md#practice-and-challenges) for problem practice. W13 adds [QA13 A](quality-assurance.md#phased-evidence) for the progress map, review return and achievements. See [deployment](deployment.md) for separate build, publication and hosted evidence. Human pilot review and learner observation remain pending. Stage 9 remains a separate owner decision.

Keep the nine milestone numbers stable. They group product capabilities. The [implementation roadmap](implementation-roadmap.md) defines smaller changes, dependencies and exit evidence across those milestones. The [C04 lesson walkthrough](implementation-roadmap.md#first-lesson) remains the reference for help and return. The [W13 boundary](implementation-roadmap.md#my-progress) covers deterministic checks and browser behavior. The [W14 review](implementation-roadmap.md#pilot-readiness) adds an isolated recovery exercise, a live candidate check and genuine learner observations.

## Divisibility workbook plan

The sequence moves from choosing a test to changing a number, finding all solutions and applying the conditions in a story. D6–D10 are published. D10 builds on the two decisions in D6.

| Step | Learning goal and interaction | Acceptance check |
| --- | --- | --- |
| D6 · Mixed divisibility tests | Choose all matching divisors without a named test in advance. Then justify the test for one candidate. | For 4314, select 2, 3 and 6 from six candidates. Require the rule for 12 even though 12 fails. Check the [two steps and recovery](quality-assurance.md#divisibility-practice) together. |
| D7 · Full groups | Find how many objects remain outside full groups. From the original total, find the minimum to remove and the minimum to add separately. | For 50 in groups of six, the answers are 2, 2 and 4. For 48, all three are zero. Verify [minimality and the worked diagram](quality-assurance.md#divisibility-practice). |
| D8 · All solutions | Find all four-digit numbers in an inclusive range that have a specified last digit and pass two or three tests. Compare the answer with every candidate. | From 1300 through 1460, only 1344 and 1404 end in 4 and divide evenly by both 3 and 4. Accept either order. From 1345 through 1403, require an explicit empty set. Check [endpoints, duplicates and pending entries](quality-assurance.md#divisibility-practice). |
| D9 · Story problems | Identify the two group sizes, choose the permitted operation and report the minimum change and positive final total separately. | From 50 badges, add 10 to reach 60 or set aside 2 to leave 48, as the story permits. For 48 stickers, select addition and add 0. Check [both layouts and minimality](quality-assurance.md#divisibility-practice). |
| D10 · Practice after a mistake | When a learner submits a complete but incorrect answer in Mixed divisibility tests, explain the error and offer a different number. Let the learner start or skip. | Practise a missed or extra divisor with the same six choices, or compare the intended and chosen tests on a number that passes exactly one. [Verify return and recovery](quality-assurance.md#divisibility-practice) with the original answer intact. |

For each step, review the mathematics in all three editions and test a saved draft, a language switch and a return. D10 keeps [one local follow-up](data-model.md#mixed-practice-draft) only while its checked question and response remain current. Dismissal or return clears it. Keep no mistake history. Any change to assessment or scheduling needs a separate decision. [M5 observations](m5-session-review.md) remain open. [M6 curriculum choices](methodology-plan.md#m6--future-curriculum-options) remain separate from the [W15 library](implementation-roadmap.md#separate-collection-import).

The [D1–D10 audit](divisibility-audit.md) records the historical baseline. The [workbook plan](divisibility-development-plan.md#workbook-priorities) records the dependencies and checks for the published D17–D23 work. See the [release checks](quality-assurance.md#workbook-study-and-import-boundaries).

| Priority | Work | Expected result |
| --- | --- | --- |
| Published | D17 · Site loading | Compare four cold entries and verify recovery if the workbook fails to load. |
| Verification | [D18 · Generator audit](divisibility-generators.md), [D19 · English, Ukrainian and Russian editorial review](divisibility-editorial.md), [D20 · Mobile and accessibility checks](quality-assurance.md#d20-mobile-access) | Reproducible boundary cases, separate findings per edition and device, and a retest for every repair. |
| Teaching | [D21 · Interactive visual library](problem-practice.md#d21--compare-examples), [D22 · Recall rules and formulas](problem-practice.md#d22--retrieve-and-apply) | Explain each existing test, then let learners retrieve a rule before applying it. Keep practice ungraded. |
| Design only | [D23 · Future import architecture](divisibility-import-design.md) | Review identities, provenance, revisions and figure ownership using invented examples only. See the separate W15 scope below. |

### Divisibility workshop

[D24–D29](divisibility-development-plan.md#interaction-and-mathematical-checks) add 28 original puzzles to [free practice](problem-practice.md#divisibility-workshop). Four puzzles each cover independent digit gaps, number construction, logical consequences and grouping. Five explore sums and products. Seven combine conditions. Run the [workshop checks](quality-assurance.md#workshop-checks) with each edition. Preserve the 15 assessed skills and the existing review policy.

## Math workshop

[D30–D32](divisibility-development-plan.md#math-workshop) provide twelve original puzzles across three free practice topics. Open [Math puzzles](problem-practice.md#math-puzzles) from Practice at `/practice/puzzles/`. A separate route lets the learner leave a divisibility puzzle unfinished, work on a different topic and return to both drafts.

| Step | Dependency | Acceptance |
| --- | --- | --- |
| D30 · Combinations and order | W04 direct entry, W10 languages, W11 saving and W12 Practice | Compare choosing two objects with assigning two roles. Find every valid pair. Restore a saved selection after reload. |
| D31 · Logic grids | D30 navigation and per-case drafts | Revise a mark and explain a deduction. Check that the clues determine exactly one complete assignment. |
| D32 · Geometry | D30 controls and drafts, integrated after D31 | Cut a figure, turn and place its pieces and check the whole target. Accept every legal construction, including one made entirely by keyboard. |

Each step has a separate commit and [verification record](quality-assurance.md#math-puzzle-checks). Each topic has four cases, each in English, Ukrainian and Russian. Keep all 15 assessed skills and the review schedule unchanged. [M5 observations](m5-session-review.md), the [M6 curriculum decision](methodology-plan.md#m6--future-curriculum-options) and [W15 import](implementation-roadmap.md#separate-collection-import) remain separate.

## Visual arithmetic reference

The [two reference pages](information-architecture.md#visual-arithmetic-guides) extend Learn and Terms and rules. One brings together every workbook divisibility test and offers a number to explore. The other gives each number a name and a visual role in the four operations, including exact division and division with a remainder. Both use the selected language. Check [navigation, mathematics and protected terms](quality-assurance.md#visual-guide-checks) independently of the library roadmap. The 15 assessed skills and the workbook inventory stay unchanged.

The [arithmetic terminology trainer](information-architecture.md#arithmetic-terminology) follows the operations guide. Give the learner two ways to practise each role. They can find a number from a name and recall the name of a marked number. Verify [both directions and language isolation](quality-assurance.md#arithmetic-terminology-checks) before delivery. This is free practice alongside the existing review queue.

## Problem library development

[W15 reached Pages](https://github.com/javaquasar/math-for-kids/releases/tag/v0.4.0) through [PR 48](https://github.com/javaquasar/math-for-kids/pull/48). [W16 and W17 reached Pages](https://github.com/javaquasar/math-for-kids/pull/50) at `d7f9028`. [W18–W20](https://github.com/javaquasar/math-for-kids/pull/51) reached Pages at `bdde81e`. The [deployment](https://github.com/javaquasar/math-for-kids/actions/runs/51996147597) completed and the hosted revision matched. The [library audit](library-audit.md) records the reasons for the changes.

[W16](implementation-roadmap.md#interactive-library-practice) adds a tile challenge, a mosaic and a neighbour puzzle. Preserve the learner's own number and compare trials without giving away the minimum or the size of the solution set. Follow the [board contract](interactive-models.md#problem-library-boards) and [QA15](quality-assurance.md#interactive-library-checks).

[W17](problem-practice.md#strategy-paths) groups existing problems by the decision a learner makes. Start anywhere, compare two related cases and return to the same draft from the catalogue. Use [QA16](quality-assurance.md#library-path-checks) to check navigation and return to a draft. Observations remain open.

[W18 and W19](problem-practice.md#help-with-a-problem) extend practice in six existing problems. W18 lets the child choose a reminder, an action or a more specific clue. W19 gives a focused question after one of five particular submissions. Two problems use both features. Keep all 118 identities and check [QA17 and QA18](quality-assurance.md#library-help-checks) before delivery.

[W20](problem-practice.md#checking-your-work) adds optional checks for three kinds of working. Check a list of tickets, a proposed bead count and an expression using three 4s. Keep each trial separate from the answer field and the worked solution. Use [QA19](quality-assurance.md#library-construction-checks) to check equivalent inputs, useful feedback and recovery.

[W21](interactive-models.md#snapshots-and-support) adds two practice boards. [PR 52](https://github.com/javaquasar/math-for-kids/pull/52) reached Pages at `fa57a86`. The [deployment](https://github.com/javaquasar/math-for-kids/actions/runs/52012165480) and checks of both hosted boards passed. Predict the next snapshot in M104 and try different placements in M113. Check [QA20](quality-assurance.md#snapshot-and-tray-checks) before delivery. The [observation questions](library-audit.md#further-development) remain open. W21 deferred the M003 square and M028 weighing plan to [W52 and W54](implementation-roadmap.md#library-exploration-and-reasoning).

[W22](problem-practice.md#strategy-cards) adds three illustrated strategy cards. [PR 53](https://github.com/javaquasar/math-for-kids/pull/53) reached Pages at `f9eae9c`. The [deployment](https://github.com/javaquasar/math-for-kids/actions/runs/52018502186/attempts/2) and hosted checks passed. Reuse them on three paths and their 11 problems. Keep the new questions available for discussion or paper work. Check [QA21](quality-assurance.md#strategy-card-checks) before delivery. Independent use after a break remains an [observation question](library-audit.md#learning-opportunities).

[W23](problem-practice.md#related-problems) adds two related problems. [PR 54](https://github.com/javaquasar/math-for-kids/pull/54) reached Pages at `a9c7ad9`. The [deployment](https://github.com/javaquasar/math-for-kids/actions/runs/52023758226) and hosted checks passed. Compare the last move in M013 and M119, then the allowed endings in M050 and M120. [ADR 0003](adr/0003-related-library-cases.md) retains the W15 mapping and gives each new decision a separate identity. Use [QA22](quality-assurance.md#related-problem-checks) to verify both pairs and recovery of older drafts.

[W24](problem-practice.md#first-steps) adds three illustrated level 1 problems. [PR 55](https://github.com/javaquasar/math-for-kids/pull/55) reached Pages at `5e83adb`. The [deployment](https://github.com/javaquasar/math-for-kids/actions/runs/52029079816) and hosted checks passed. M121, M122 and M123 offer a short first step before M046, M094 and M024 respectively. [ADR 0004](adr/0004-foundation-practice.md) extends the inventory to 123 problems and 37 illustrations. [QA23](quality-assurance.md#foundation-practice-checks) covers the mathematics, discovery and return to existing work. Whether learners can apply the idea independently remains an [observation question](library-audit.md#first-steps-and-transfer).

[W25](problem-practice.md#creative-mathematics) reached Pages in [PR 56](https://github.com/javaquasar/math-for-kids/pull/56) at `ba48893`. The [deployment](https://github.com/javaquasar/math-for-kids/actions/runs/52036257092) and hosted checks passed. The learner can compare cuts, play a short game or set a tile target. Keep the three experiments outside the numbered inventory. [QA24](quality-assurance.md#creative-mathematics-checks) checks legal moves, results, optimality arguments and return to existing work.

[W26](problem-practice.md#a-problem-for-next-time) reached Pages with the W27 checks in [PR 57](https://github.com/javaquasar/math-for-kids/pull/57) at `aa8a1db`. The [deployment](https://github.com/javaquasar/math-for-kids/actions/runs/52046263139) and hosted checks passed. A learner can choose one related problem for a later visit, change the choice or remove it. The [privacy decision](data-model.md#saved-library-choice) limits the preference to one target ID in the existing browser profile. [QA25](quality-assurance.md#saved-library-choice-checks) covers the ten directions, draft recovery, accessibility and separation from assessed review.

[W27](library-session-review.md) includes an offline adult kit in the repository and a technical rehearsal for two visits. The blank sheets stay outside the deployed client. [QA26](quality-assurance.md#library-observation-checks) covers the blank sheets, case exposure and the two return paths. The [human comparison](library-session-review.md#compare-without-overclaiming) remains open in all three languages. Use a genuine return to separate an independent mathematical start from use of a saved prompt. No learner results have been reported.

[W28](information-architecture.md#factor-and-multiple) gives the terms Factor and Multiple a shared [visual comparison](interactive-models.md#equal-rows-and-multiples) in the reference and the multiplication guide. [QA27](quality-assurance.md#factor-and-multiple-checks) checks all six layouts, language changes and the effect of looking up a word during recall.

[W29](problem-practice.md#worked-reasoning) adds an optional walkthrough to M045, M081 and M090. [QA28](quality-assurance.md#worked-reasoning-checks) checks the intermediate reasoning, disclosure order and return to the original problem.

[W30](problem-practice.md#related-examples) adds two practice examples after each of those three solutions. [QA29](quality-assurance.md#related-example-checks) checks the six answers, the two new multiplication diagrams and the separation between saved problems and temporary practice.

[W31](problem-practice.md#choosing-a-method) offers two possible starting points and room for a different approach on the same three problems. [QA30](quality-assurance.md#method-choice-checks) checks both ways to start and keeps reflection separate from numerical assessment.

[W32](problem-practice.md#mixed-library-sets) adds short sets of four or six library problems. [QA31](quality-assurance.md#mixed-library-set-checks) covers all topic combinations, switching languages and resuming a set. The [two-visit observations](library-session-review.md#evidence-register) remain open.

## Design backlog

The [W14 experience audit](experience-audit.md) records reproducible issues and design hypotheses. [Stage 1](pilot-readiness.md#stage-1-publication), [Stage 2](pilot-readiness.md#stage-2-publication) and [Stage 3](pilot-readiness.md#stage-3-publication) reached Pages. The [local Chromium comparison](stage-3-comparison.md) preserves the Stage 3 measurements.

[Stage 4 reached Pages](pilot-readiness.md#stage-4-publication) with teaching examples and seven scored cases within the existing 15 skills. Run the [contrast checks](quality-assurance.md#stage-4-contrast-checks) in each language.

[Stage 5](improvement-plan.md#5-decide-with-learners) prepares the two visits and tracks [verification and gaps](stage-5-evidence.md). QA13 B remains open. Record evidence separately for finding a quantity, recalling its name and explaining a rule. Physical device, assistive technology and editorial reviews also remain open. Keep the existing nine milestones and track W15 separately.

The following design work can proceed independently of implementation. Collection material remains outside the repository. The [readiness review](implementation-readiness.md) records resolved design issues and work still requiring evidence.

| Order | Design work | Expected outcome |
| --- | --- | --- |
| 1 | [Language selection, Stage 5](language-selection.md) | W10 uses a supported browser language as a suggestion on first use. Check the choice with children and review each edition, including figures, speech and accepted forms, before pilot sign-off. |
| 2 | [Spaced repetition, Stage 6](spaced-repetition.md) | W11 adopts the versioned pilot defaults. Check whether the pace, gaps and return dates make sense to children during the pilot. |
| 3 | [Problem practice, Stage 7](problem-practice.md) | W12 uses the original Garden club set. Check the search language, challenge selection and comparison criteria with learners before pilot sign-off. |
| 4 | [Progress and motivation, Stage 8](progress-and-motivation.md) | W13 uses neutral skill labels, localized dates and three event-based achievement rules. Check the wording in each language without revealing a recall answer. |
| 5 | [Product vision](product-vision.md) | Reconcile the remaining design choices with the pilot outcomes and exclusions. |
| 6 | [Information architecture](information-architecture.md) | Use the [Today and review studies](spaced-repetition.md#today). Use the [practice studies](problem-practice.md#find-a-problem) for search, sets and problems. Use the [progress map](progress-and-motivation.md#skill-map) for skill history and review. The [six navigation studies](information-architecture.md#navigation-studies) cover Learn, the library, settings and recovery. Verify the live states at W04–W13. |
| 7 | [Data model](data-model.md) | Validate the [exact answer contract](data-model.md#answer-resolution) at W03 and persisted exposure at W11. |
| 8 | [Quality assurance](quality-assurance.md) | Collect [phased evidence](quality-assurance.md#phased-evidence) for QA06 and QA13 at the assigned work items. |
| 9 | [Implementation roadmap](implementation-roadmap.md) | Use the [first lesson walkthrough](implementation-readiness.md#first-lesson) and keep W15 separate. |
| 10 | Handoff audit | The [audit register](implementation-readiness.md#audit-register) maps all seven findings to specifications and future checks. Repeat QA01 after changes and preserve unresolved decisions below. |

## Development sequence

Use the [four role assignments](implementation-agents.md#responsibilities) when team execution is requested. The architect maintains this plan and the roadmap when a reproduced issue changes sequencing or evidence. The developer, tester and reviewer work against the same approved expectation. A documentation correction does not count as a passed implementation check.

| Work | Roadmap items | Checkpoint |
| --- | --- | --- |
| Shell, design foundations, content and navigation | W01–W04 | Verify PRs and main pushes from W01. Publish the tested client after activation. Check reviewed media and hosted detail routes by W04. |
| First working lesson | W05–W06 | C04 works end to end with help, a second case and correct return. |
| English card inventory | W07 | Verify all seven patterns with static figures, exact answer checks, help and a fresh case. |
| Interactive sharing | W08 | Compare a completed distribution with a hand-built one. Protect the answer on C05 and account for earlier exploration. |
| Rectangle and digit models | W09 | Verify exact fit and place value, repeat the input checks with interactive controls and inspect every prompt and explanation for answer disclosure. |
| Language selection | W10 | Verify the chooser, single-language references, local answer forms, draft restoration and shared mathematics exposure. |
| Scheduled review and local storage | W11 | Check one queue, calendar dates, guided rounds, case supply and recovery of pending or committed attempts. |
| Practice and Challenges | W12 | Keep one problem identity across entry points. Check picture recovery, exact counts, self-assessment and a combined decision. |
| My progress | W13 | Verify all 15 skill details, method labels, dates, achievement eligibility and return focus under QA13 A. |
| Pilot review | W14 | Check the actual candidate on Pages. Rehearse a failed release only in an isolated copy. Observe the first visit and a genuine delayed return. |
| Separately authorized import | W15 | Reconcile the 118 approved adaptations, stable identities and new diagrams against the private editorial record. |

Use the [verification matrix](quality-assurance.md#verification-matrix) for concrete checks. Passing documentation review does not certify working software.

### Continuous delivery across milestones

W01 implements the [release path](deployment.md#release-path). A pull request verifies changes. After first activation, a passing current push to `main` deploys automatically. Verify the hosted revision before marking delivery successful. Report a blocked activation separately from a successful build. W03 adds content and illustration checks, W04 adds direct entries, W07 extends the inventory to all 15 card routes, W10 adds all reviewed editions, W11 adds migration compatibility and W12 extends the route and content checks to problems. W13 adds the progress overview and 15 skill entries to the static route checks.

W14 keeps two [delivery checks](quality-assurance.md#delivery-checks) separate. Verify the served SHA and routes on the actual Pages site. Exercise deliberate failure and recovery in a controlled copy with synthetic progress. Never disrupt the public site or clear learner data for a rehearsal. Record both results in the [readiness report](pilot-readiness.md).

## Pilot scope

Start with **Divisibility and remainders**. The first complete learning path should let a child explore a concept, recall its name, explain the rule, use it independently, and revisit it later.

| Pilot material | Target across all three languages |
| --- | --- |
| Terms | 10 mathematical meanings with localized names and definitions |
| Rules | 5 rules with conditions and visual explanations |
| Interactive models | 3 models covering equal grouping, factor pairs, and divisibility patterns |
| Review cards | 15 distinct cards covering all seven card types |

Count each item once across Ukrainian, Russian, and English. A translated variant shares the original ID. Use newly authored material for the pilot. The original proposal covered 12–15 cards across divisibility and combinatorics. The current pilot concentrates 15 cards on one topic so the full learning and review cycle can be evaluated first. Combinatorics remains a candidate for an assessed topic after the pilot review.

## 1. Learning architecture

**Design specification** — [Learning architecture](learning-architecture.md) defines the first pilot path. Its [worked learner journey](learning-architecture.md#worked-learner-journey) records the expected results of a design walkthrough.

| Design question | Specification |
| --- | --- |
| What does the learner need first? | [Concept map](learning-architecture.md#concept-map) and [lesson inventory](learning-architecture.md#pilot-inventory) |
| What does each check assess? | [Skill evidence](learning-architecture.md#skill-evidence) and [15 card targets](learning-architecture.md#card-coverage) |
| How does the learner get help and resume? | [Lesson journey](learning-architecture.md#lesson-journey) and [language and illustration rules](learning-architecture.md#language-and-illustration-rules) |
| Which skill returns for review? | [Review decisions](learning-architecture.md#review-decisions) and [recording an attempt](learning-architecture.md#recording-an-attempt) |
| How do content updates affect progress? | [Content relationships](learning-architecture.md#content-relationships), [engine boundaries](learning-architecture.md#engine-boundaries), and [revision policy](learning-architecture.md#revision-policy) |

**Acceptance** — Trace one concept from prerequisite to independent practice and scheduled review. Identify the assessed skill and help used at every check. Show that a missed term affects only the selected language and preserves the arithmetic schedule. Use the [acceptance checks](learning-architecture.md#acceptance-checks) to carry the remaining scenarios into the corresponding implementation milestones.

## 2. Design system

**Design specification** — The [design system](design-system.md) applies the [division walkthrough](learning-architecture.md#worked-learner-journey) to a child-friendly workbook. The seven static studies cover all three pilot models. W02 implements the shared foundations and an unscored design preview. See [QA02 coverage](quality-assurance.md#workbook-preview). Lesson-specific checks and learner observations follow during implementation and pilot review.

| Design question | Specification |
| --- | --- |
| What does the child see while learning, recalling and checking a method? | [Lesson](design-system.md#lesson), [recall card](design-system.md#recall) and [worked solution](design-system.md#worked-solution) on phone and tablet |
| How do we keep controls and math readable? | [Visual foundations](design-system.md#visual-foundations) and [layout and focus](design-system.md#layout-and-focus) |
| What does each card show before and after the answer? | [Seven card patterns](design-system.md#card-patterns) and [help and feedback](design-system.md#help-and-feedback) |
| How can learners explore without dragging or animation? | [Three visual models](design-system.md#three-visual-models) and [notation and motion](design-system.md#notation-and-motion) |
| How does a picture keep its meaning across languages? | [Languages and illustrations](design-system.md#languages-and-illustrations) with three separate single-language sessions |
| Which tools implement each behavior? | [Implementation handoff](design-system.md#implementation-handoff) and [technology stack](technology-stack.md) |

**Acceptance** — Trace one quantity from the illustration to the equation, compare the still states, and check that recall hides the answer. Review text, touch targets, focus order and cues that work without color in all three languages. Use the [review checklist](design-system.md#review-checklist) to verify with children that they can find the main action, identify the relevant objects and request help. Record observed difficulties during the pilot.

## 3. Learning cards

**Design specification** — [Learning cards](learning-cards.md) connects the Stage 1 skills to the Stage 2 layouts. Its seven illustrated pairs show the question and explanation separately. W05 implements [one working card](learning-cards.md#working-c04-card) and [the first checks](quality-assurance.md#interactive-card). W06 covers replay, disclosure, help attribution and focus recovery for this lesson. W07 extends the [English walkthrough](architecture.md#english-card-inventory) to all seven patterns. Learn supplies ten term meanings and five rules. Review groups the cards by lesson.

| Design question | Specification |
| --- | --- |
| What should a child see before and after answering? | [Seven visual examples](learning-cards.md#seven-visual-examples) and the [shared layout](design-system.md#layout-and-focus) |
| What does each check assess? | [All 15 checks](learning-cards.md#check-inventory) and [teaching notes for 10 terms and 5 rules](learning-cards.md#terms-and-rules) |
| How can a child return to the same step? | [Learn and Review routes](learning-cards.md#entry-and-navigation), [help and return](learning-cards.md#help-and-return) and [response rules](learning-cards.md#response-rules) |
| How do we keep each picture with its card? | [Content and media](learning-cards.md#content-and-media), [ordered figures](learning-cards.md#keeping-pictures-attached) and [publication checks](learning-cards.md#publication-checks) |
| How do we prevent a term from crossing languages? | [One language throughout](learning-cards.md#one-language-throughout) and [term practice](architecture.md#term-practice) |

**Implementation sequence**

1. Build the React and TypeScript shell using React Router in Framework Mode with Vite and SPA output. Add Learn and Review with stable nested links and explicit return destinations.
2. Load versioned JSON with Zod. Validate identities, prerequisites, target skills, localized answers and required figures using only newly authored fixtures.
3. Build the shared card shell and seven patterns for the pilot inventory. Start with a complete C04 walkthrough covering the prompt, clue, return, check, explanation and fresh case. Apply the same interaction rules across all 15 cards.
4. Use Vitest for validation and answer checks. Use Playwright for direct visits, refreshes on a static build, help and return, keyboard operation and narrow layouts.

**Acceptance** — A child can attempt a fresh check before seeing the answer, request help without losing work and return to the original step. Check that C05 distinguishes blank input from a valid zero. On C10 require both the product and the exact-fill decision, preserve either field when the other is missing and record one outcome for the pair. A missing required illustration or a prerequisite cycle produces an actionable error. Verify the [Stage 3 scenarios](learning-cards.md#acceptance-checks) and carry the remaining checks to the [later milestones](learning-cards.md#implementation-handoff).

## 4. Interactive models

**Design specification** — [Interactive models](interactive-models.md) describes three investigations, seven static studies, four diagrams and the visibility rules for all 15 cards. W08 adds the [division model](architecture.md#interactive-sharing) to the existing Sharing lesson and a manual workspace to C05. W09 adds [interactive Arrays and Digits](architecture.md#arrays-and-digits) to the existing lesson steps and manual work to C10 and C12.

| Design question | Specification |
| --- | --- |
| How can a child discover why a remainder is smaller than the divisor? | [DivisionModel](interactive-models.md#division-model) and [the next complete round](interactive-models.md#discover-the-next-round) |
| What makes a factor pair valid? | [FactorPairModel](interactive-models.md#factor-pair-model) and [exploration versus checking a proposed frame](interactive-models.md#two-questions-about-fit) |
| Why does a digit change affect divisibility? | [DivisibilityModel](interactive-models.md#divisibility-model) and [zeros and place value](interactive-models.md#zeros-and-place-value) |
| When can a result be shown? | [Learning modes](interactive-models.md#learning-modes) and [visibility for C01–C15](interactive-models.md#card-visibility) |
| How do controls, pictures and answers stay consistent? | [Component responsibilities](interactive-models.md#component-responsibilities), [interrupted actions](interactive-models.md#state-and-interruption) and [accessible interaction](interactive-models.md#accessible-interaction) |

**Implementation sequence**

1. In Explore, start with 14 oranges and three plates. Add one orange and compare the two arrangements. In Guided, begin at 12 and predict what will happen through 16. Use the same Math Engine results for SVG, KaTeX, descriptions and answer checks.
2. Let the child share by hand with a keyboard or touch. Check an arrangement in the lesson without scoring it. In C05, keep the quantities fixed and the numeric answer separate from the drawing. A completed example already seen in the lesson cannot earn independent credit on the same case.
3. In Arrays, choose a tile supply and a row count, then arrange the tiles. Turn a complete rectangle and compare factor pairs. In a separate check, keep both sides fixed and vary the supply. C10 requires the product and an exact-fit decision together.
4. In Digits, change one place at a time. Compare the number and its digit sum when grouped into threes. C12 asks for the sum. C15 shows the sum and asks for its name.
5. Use Vitest for mathematical boundaries and Playwright for input, interruption, layout and return paths. Review spoken descriptions and still states with the rendered figures.

**Acceptance** — Apply the [mathematical and interaction checks](interactive-models.md#acceptance-checks) by model. W08 covers the 150 valid sharing inputs, manual moves, comparison, interruption, reset, replay and reduced motion. Verify that only a complete C05 submission can create an attempt for `division.find-remainder`. For W09, run the [Arrays and Digits checks](implementation-roadmap.md#arrays-and-digits), including missing and spare tiles, rotated factor pairs and internal zeros. Record any outstanding screen reader evidence separately. Check language switching with model quantities and draft answers at W10.

## 5. Language selection

**Design specification** — [Language selection](language-selection.md) follows one lesson in three separate sessions. The seven static studies and four diagrams illustrate the design. The [W10 walkthrough](implementation-roadmap.md#language-selection) covers the working preview and its verification requirements.

| Question | Specification |
| --- | --- |
| Who chooses the language and what happens on return? | [First visit and return](language-selection.md#first-visit-and-return) |
| Which strings, answers and figures belong together? | [Preparing a complete view](language-selection.md#preparing-a-complete-view) and [editorial review](language-selection.md#editorial-review) |
| What happens to an unfinished answer or a missing edition? | [Switch and return](language-selection.md#switch-and-return) and [unavailable lessons](language-selection.md#when-a-lesson-is-unavailable) |
| How can a child look up a word during recall? | [Glossary and term practice](language-selection.md#glossary-and-term-practice) and [evidence after a change](language-selection.md#evidence-after-a-change) |

1. Review the Ukrainian, Russian and English editions independently. Check all 15 cards and both cases in each language, including clues, accepted forms, figures and accessible descriptions. Keep cross-language fallback disabled in i18next and react-i18next.
2. W10 connects the chooser in Settings, the reference library and the lesson and review sessions. Confirm a language before opening study material. Restore the requested destination or start in Learn. A switch keeps the step and model quantities. Retrieve answer drafts and visible clues for the selected language only.
3. W10 saves only a confirmed language preference on the device. Exercise a failed save and retry. W11 repeats the switch and return checks with durable learner records and review queues.

**Acceptance** — Run the [Stage 5 checks](language-selection.md#acceptance-checks) in every language and all six switch directions. A child can learn, recognize, recall and review a word using the selected language alone. A missing edition never introduces another language. A switch creates no evidence and cannot erase assistance on a shared mathematics case.

## 6. Spaced repetition

**Design specification** — [Spaced repetition](spaced-repetition.md) covers Today, short review rounds, local dates and recovery. Seven static studies and four diagrams illustrate the decisions. W11 adopts the [pilot settings](spaced-repetition.md#pilot-settings) for development. Their suitability for children still requires observation.

| Question | Specification |
| --- | --- |
| What should a child do first and where can they stop? | [Today](spaced-repetition.md#today) and [pause and finish](spaced-repetition.md#pause-and-finish) |
| Which skill returns and in what language? | [Pilot settings](spaced-repetition.md#pilot-settings), [building the queue](spaced-repetition.md#building-the-queue) and [after a miss](spaced-repetition.md#after-a-miss) |
| How do early, late and assisted answers affect dates? | [Review decisions](spaced-repetition.md#review-decisions) and [worked learner journey](spaced-repetition.md#worked-learner-journey) |
| How does an interrupted submission recover? | [Saving and recovery](spaced-repetition.md#saving-and-recovery) and [learner records](data-model.md#learner-records) |

1. In W11 connect Today and Review to one Learning Engine queue. Resolve the active language, unfinished work and valid cases before ordering reviews. Offer optional new work from the selected topic.
2. Apply the versioned pilot policy. Check the six-answer round, two new skills, two intervening skills and local midnight with a controllable clock in Vitest.
3. Save attempts, mastery, schedules and round progress atomically through Dexie in IndexedDB. Restore drafts and pending events. Exercise reloads, concurrent tabs, failed writes and upgrades in Playwright.

**Acceptance** — Run the [Stage 6 checks](spaced-repetition.md#acceptance-checks). Reproduce the dated journey through the 30-day interval. A missed word returns only in its original language. A deliberate correction and a fresh retry have distinct evidence. Repeating delivery consumes just one slot in total. Stopping leaves the remaining work available.

## 7. Problem practice

The [Garden club walkthrough](problem-practice.md#garden-club-walkthrough) follows three newly authored problems through search, a set and Challenges. The seven static studies and four diagrams illustrate the design. P01, P02 and P03 use the existing skills assessed by C05, C04 and C10 respectively. Stage 9 covers the separate adapted library.

| Question | Specification |
| --- | --- |
| How can a child find a problem and return to it? | [Search and filters](problem-practice.md#find-a-problem), [routes and return](problem-practice.md#routes-and-return) and [Challenges](problem-practice.md#challenges) |
| How are illustrations kept with the right prompt? | [Ordered problem blocks](problem-practice.md#read-the-problem-with-its-figures) and [figure recovery](problem-practice.md#figure-ownership-and-recovery) |
| How can the learner see a rule and keep the draft? | [Hints and visual rules](problem-practice.md#hints-and-visual-rules) |
| What gets assessed? | [Checking a number](problem-practice.md#checking-a-number), [comparing an explanation](problem-practice.md#comparing-an-explanation) and [evidence](problem-practice.md#evidence-and-recovery) |

1. In W12 connect Practice and Challenges to one problem view. Search the selected language. Preserve stable problem and collection entry IDs, filters, order and return focus.
2. Resolve local prompt blocks, shared context, required figures, prerequisite references and step-by-step help. Block grading if a required use fails. Preserve work through recovery.
3. Exercise exact whole-number counts and a combined decision in Vitest. Use Playwright for the rule detour, return, comparison of written work or a drawing, saved self-assessment and a failed save.

**Acceptance** — Run the [Stage 7 scenarios](problem-practice.md#acceptance-checks). Preserve both P01 figures in order across a rule visit. Recover the draft when the second figure fails. Distinguish invalid input from a mathematical miss. Keep P02 self-assessment separate from automatic grading. Require exact fill for P03 and record one outcome for both controls. Preserve C10 exposure on equivalent P03 cases.

## 8. Progress and motivation

[My progress](progress-and-motivation.md#my-progress) uses the W11 review decisions and the assessment methods established in W12. The overview expands three lessons into 15 skills. Each detail page has a stable public key and a route back to the map. The seven static studies and four diagrams use illustrative dates and outcomes.

| Question | Specification |
| --- | --- |
| What can a new or returning learner do? | [My progress](progress-and-motivation.md#my-progress) and [first visit and interruptions](progress-and-motivation.md#first-visit-and-interruptions) |
| Which skill changed and how do we know? | [Skill map](progress-and-motivation.md#skill-map), [history and self-assessment](progress-and-motivation.md#history-and-self-assessment) and [worked example](progress-and-motivation.md#worked-example) |
| How can a child revisit a word without seeing the answer? | [Review and return](progress-and-motivation.md#review-and-return) and [language and privacy](progress-and-motivation.md#language-and-privacy) |
| What deserves recognition and how can we evaluate the design? | [Achievements](progress-and-motivation.md#achievements), [pilot observation](progress-and-motivation.md#pilot-observation) and [acceptance checks](progress-and-motivation.md#acceptance-checks) |

1. Count available due skills and eligible retries before applying the round limit. Exclude new work and preserve the current round on return. Keep the ten shared mathematics histories separate from the five language-specific word histories.
2. Connect action-based achievements to their evidence and skill. Check waiting retries, early practice, stale records, interrupted saves, duplicate delivery and language changes. Verify accessible labels before recall.
3. For W14, use the [QA13 B observation sheet](pilot-observation.md) with children aged 8–12. Record the first visit, actual delay, return and any help used. Keep completed notes private. Retest a revised activity with an unseen equivalent case.

**W13 acceptance** — Apply [QA13 A](quality-assurance.md#phased-evidence) to the [worked example](progress-and-motivation.md#worked-example) and [browser checks](progress-and-motivation.md#acceptance-checks). Verify the most recent result, assessment method, next opportunity and first qualifying event for each achievement. A simulated date establishes scheduled behavior only. Learner observation requires separate evidence.

**W14 acceptance** — Apply the [pilot review criteria](quality-assurance.md#pilot-review) to the identified candidate. Track QA02–QA13 evidence, including QA13 B, alongside physical device checks, real assistive technology sessions and editorial review for each language. Record unresolved risks and retests. Keep the decision open while required evidence is missing.

## 9. Collection import

[W15](implementation-roadmap.md#separate-collection-import) covers one newly written exercise for each of the 118 approved tasks. Use a single public problem identity across Ukrainian, Russian and English. Keep original numbering, illustrations, page references and the adaptation rationale in a separate private record.

1. Extract the mathematical strategy. Change the story, data or constraints and independently solve the new question. Preserve an explicit connection between the givens, any new diagram and its text alternative.
2. Offer the [Problem library](problem-practice.md#problem-library) as optional practice. Provide search, topic and level filters, an illustration filter, hints, worked reasoning, retry and saved drafts. Leave the 15 assessed skills unchanged.
3. Apply [QA14](quality-assurance.md#problem-library-checks) to source coverage, repeatability, figure ownership, language isolation and draft recovery. Verify the base pilot still runs without the optional input.

**Acceptance** — A learner can find each problem and work through it in one selected language. Every source task maps to one stable public ID. Original wording, source art and private references stay outside the public repository. Editorial checks and learner observations remain separate from software verification.

## Decisions for implementation

| Decision | Resolve before |
| --- | --- |
| First edition, C04 cases and equivalence | W03 fixes the English technical candidate with S, A, B and guided C. W05 covers S, R2 and both assessed cases after [internal preview review](implementation-readiness.md#first-lesson). W07 keeps those identities and extends the English preview with two cases per additional card. Review every changed use before publication. |
| Reviewers for pilot mathematics, translations, and illustrations | Confirm reviewers for each card edition before publication. Review the English development cases at W07 and all three editions at W10. Human pilot review remains open. |
| Font delivery, fallback glyph checks and final guide artwork | Learning cards |
| Node 24.6.0, npm 11.6.1 and package-lock.json | Resolved in W01. See [local commands](deployment.md#local-commands). |
| Final route names and shell navigation on narrow and wide layouts | Resolved for the [W04 walkthrough](information-architecture.md#published-walkthrough). Revisit when adding more learner areas. |
| Local store and pending submissions | [W11 storage](data-model.md#w11-browser-store) uses Dexie schema 2. Exercise a synthetic schema 1 upgrade, a lost confirmation and a failed upgrade without clearing previous data. |
| Pilot model ranges, dense representations and motion timing | W08 uses 0–24 oranges and 1–6 plates. W09 uses 1–36 tiles, proposed rectangles of up to 36 cells and whole numbers from 0 to 999. Review dense layouts and motion with learners before pilot sign-off. |
| First visit and accepted forms | W10 uses the [first supported browser preference](language-selection.md#first-visit-and-return) as a suggestion when there is no valid saved choice. Require confirmation and use only the selected edition’s reviewed answer forms. Recheck changes to any edition before publication. |
| [Pilot settings](spaced-repetition.md#pilot-settings) | W11 uses six committed answers, at most two new skills, two distinct intervening skills and local midnight. Check the separate [word cue rule](spaced-repetition.md#protecting-recall) and [fresh case supply](spaced-repetition.md#building-the-queue) before pilot review. |
| [Practice decisions](problem-practice.md#garden-club-walkthrough) | W12 uses exact nonnegative counts, whole-word search in the active language, an explanation or combined decision for Challenges, and explicit self-assessment of written or paper work. Review these choices with children before pilot sign-off. |
| Progress labels, dates and recognition | [W13](implementation-roadmap.md#my-progress) uses public keys `s01` through `s15`, localized study dates and [three achievement rules](progress-and-motivation.md#achievements). Changing languages preserves the original study date. |
| [Workbook after D10](divisibility-development-plan.md) | Keep the [D17 loading checks](quality-assurance.md#workbook-delivery-checks) for all workbook changes. The [D16 checks](quality-assurance.md#workbook-observation-kit) cover the blank kit. Leave additional D7–D9 help open until a recurring difficulty and a reviewed contrasting task justify it. Assessment changes, curriculum expansion and imports need separate decisions. |
| Observation tasks, release candidate and retest plan | Use the [two-visit form](pilot-observation.md) and [readiness report](pilot-readiness.md) to track gaps. The decision remains open pending evidence and retests. |
| Public repository and public Pages site approved by the owner | Resolved in W01. GitHub Actions publishes through the main-only github-pages environment. |
| Runner, action revisions, project prefix, output directory and CI check | Recorded in the [W01 delivery configuration](deployment.md#first-activation). |
| Concrete route inventory and static entry coverage | W04 and every change to published IDs |
| Browser store compatibility and recovery rehearsal | W11 covers migration checks. W14 exercises recovery in isolation and verifies the actual Pages candidate separately. |
| [After W65](site-development-plan-w65.md) | Review each remaining proposal from W69 separately. Require a reproducible cost before a delivery experiment. Use [existing observation materials](return-and-transfer.md) to decide what children can do independently. Keep device coverage, learner evidence and pilot sign-off separate. |
| [After W50](library-development-plan.md) | W51 covers the current 123 cases. [W58](library-development-plan.md#w58) extends the method review to three named problems. [W59](library-development-plan.md#w59) adds two temporary examples to M068 without a walkthrough. Wider use of walkthroughs still depends on the [W43 comparison](return-and-transfer.md#w40--what-carries-over-after-solving). Review each subsequent interaction and any new content separately. Use the [admission worksheet](library-admission.md#intake-worksheet) for changed goals or givens. The [W60 follow-up](library-development-plan.md#follow-up-to-the-w60-audit) tracks the W61–W65 releases. Keep [learner evidence](library-teaching-usability-audit.md#questions-for-two-visits) open. |
| [After W44](library-quality-plan.md) | Use the W46 questions to review what a first hint leaves for the learner. Include the W47 figures and optional trials in the W48 device checks. Keep practice links separate from the 15 assessed skills. Decide on broader teaching changes after the relevant W43 comparisons. New content, generators, imports and delivery changes require separate approval. |
| [After W32](site-development-plan.md) | Keep storage changes separate. Review each W43 question when comparable anonymous observations are available. Decide on broader teaching changes, new scored cases or curriculum expansion only after the relevant learner evidence and owner review. Keep the existing review policy and the scope of the published collection. |
| Offline caching, accounts, and synchronization | When the [later options](technology-stack.md#later-options) become relevant |
