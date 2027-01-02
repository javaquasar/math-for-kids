# Implementation roadmap

Use this sequence for authorized implementation work. The [implementation plan](implementation-plan.md) defines the nine product milestones. The work items below divide those milestones into smaller changes. Their order expresses dependencies, not permission to start development or import material. W01 includes the cover, static client, tests and [delivery workflow](../.github/workflows/delivery.yml). Consult the corresponding Actions run for CI, deployment and hosted evidence. W02 provides [shared controls and a working preview](design-system.md#working-preview). W03 validates the [Sharing package](data-model.md#sharing-package) with [QA03 cases](quality-assurance.md#content-integrity). W04 implements the [five preview routes](information-architecture.md#published-walkthrough) and [QA04 verification](quality-assurance.md#navigation-and-recovery). W05 adds [interactive C04](learning-cards.md#working-c04-card), the R2 route and [QA05 and QA06 A checks](quality-assurance.md#interactive-card). W06 completes the [first-lesson audit](quality-assurance.md#first-lesson-audit) for this preview. W07 extends the English preview to the [full card inventory](#english-card-inventory). W08 adds [interactive sharing](#interactive-sharing) and the C05 workspace. W09 adds the [Arrays and Digits models](#arrays-and-digits) and manual work on C10 and C12. W10 adds [language selection and the reference library](#language-selection). W11 adds [scheduled review and recovery](#scheduled-review-and-recovery). W12 adds [Practice and Challenges](#practice-and-challenges). W13 adds [My progress](#my-progress). [W14 pilot readiness](#pilot-readiness) is in progress.

Use [project roles](implementation-agents.md) for a team assignment and the [readiness review](implementation-readiness.md) for design decisions and remaining gates.

## How to take a work item

Read [project instructions](../AGENTS.md), check the requested scope and inspect the repository. Identify the first unfinished dependency in that scope. Read the linked specification and the relevant [QA scenarios](quality-assurance.md#verification-matrix). Record the expected result before changing behavior. Complete one testable change at a time and report actual evidence. Never infer completion from a design document or an illustration.

## First lesson

The first end-to-end walkthrough is **Sharing → C04 → clue → explanation → return**. This route exercises the parts most likely to diverge across implementations. It requires a reviewed static illustration and a new check case. W01 establishes the delivery pipeline. A live site depends on [first activation](deployment.md#first-activation). Interactive distribution and cross-session persistence come later.

| ID | Depends on | Work and boundary | Exit evidence |
| --- | --- | --- | --- |
| W01 | Owner requests development | Select compatible versions and a package manager within [ADR 0001](adr/0001-pilot-technology-stack.md). Create the minimal application shell and lockfile. Record exact commands and implement [GitHub Actions and Pages delivery](deployment.md) per [ADR 0002](adr/0002-github-actions-and-pages.md). | Reproduce the build from a clean checkout. Record versions, output path and [delivery checks](quality-assurance.md#delivery-checks). Distinguish verified CI from pending activation or verified CD. |
| W02 | W01 | Establish [workbook styles](design-system.md#visual-foundations), controls, focus indicators, responsive activity layout and motion preference. | [QA02](quality-assurance.md#workbook-preview). Show one narrow and one wide layout with visible keyboard focus. |
| W03 | W01 | Define the minimal [card and media records](data-model.md#the-card-a-renderer-receives). Validate [answer sets](data-model.md#answer-resolution), equivalent cases and the [first lesson sequence](implementation-readiness.md#first-lesson) in newly authored material. Gate publication on package validation and reviewed media. Provide useful diagnostics. | QA03. One valid package resolves. A cycle and a missing required figure fail with their locations. |
| W04 | W02, W03 | Connect the topic map, topic detail, Learn and Review to stable topic, lesson, step and card IDs. Verify the [navigation studies](information-architecture.md#navigation-studies). Generate [static route entries](deployment.md#paths-and-direct-visits) and keep the origin and return focus. Use one complete reviewed locale for the first walkthrough. | QA04. Exercise direct visits, refresh, Back, unavailable topics and unknown IDs with static lesson and C04 material. Verify the same routes on Pages after activation and repeat when W05 connects scoring. |
| W05 | W04 | Present the sharing explanation, then an unseen C04 case. Support an editable choice, one clue, an explanation, a fresh case and a return to the same step. Keep session state in memory at this point. | QA05 and [QA06 A](quality-assurance.md#phased-evidence). Demonstrate both an independent and an assisted outcome. Check the original figure and corrected figure in order. |
| W06 | W05 | Review the full first lesson against the [paired C04 study](learning-cards.md#repair-a-common-mistake). Repair disclosure, navigation, focus and narrow-layout defects before scaling the pattern. | QA02–QA05 and QA06 A pass for the first lesson. Carry QA06 B to W07 and QA06 C to W09. Record evidence and the remaining scope. |

The initial route may enter Learn directly. Introduce Today when the queue exists. Do not invent completion statistics or due dates for the first walkthrough.

## English card inventory

W07 builds on the [first-lesson audit](quality-assurance.md#first-lesson-audit). Learn introduces ten meanings and five rules across three lesson steps. Review provides one card for each of the 15 [skill targets](learning-architecture.md#card-coverage), with stable links from `/review/C01/` to `/review/C15/`. Each card has two distinct cases. Reaching a second case keeps the card ID, skill and caller.

| Lesson step | Cards | What to check |
| --- | --- | --- |
| `/learn/sharing/another-round/` | C01–C06 | Recognize the loose objects, distinguish group count from group size, reconstruct a total, explain the bound, find a remainder and recall its name. |
| `/learn/arrays/rows-and-tiles/` | C07–C11 | Explain exact division, identify a factor pair in either order, distinguish factors from multiples, check exact fill and recall the name for a factor. |
| `/learn/digits/adding-digits/` | C12–C15 | Include zero in the addition, justify both outcomes of the test for three, challenge a last-digit claim and recall the name of the sum. |

Use the [verification matrix](quality-assurance.md#verification-matrix) and [phased evidence](quality-assurance.md#phased-evidence) for the handoff.

- **QA03** checks the inventory and the links between each skill, response, case, English edition and illustration. Reject duplicate or ambiguous records, invalid quantities and missing required figures. Report the affected record and the full path of a prerequisite cycle.
- **QA05** compares unaided work with a correct answer after help. Keep a miss when the learner asks for the explanation. A reveal or replay creates no attempt. Verify a fresh case after disclosure across the seven patterns.
- **QA06 A** repeats the C04 pause, clue and R2 detour. Restore the selected choice, focus and help history. Keep the two explanation figures in order.
- **QA06 B** checks the static controls. On C05, blank input requests a response and a correct zero succeeds. On C10, omit each control in turn. Keep the other value and record no attempt. A full response earns one result. Check the boundary separately with an 18-cell frame. Seventeen tiles leave a gap, eighteen fit and nineteen leave a spare.

Check direct visits and reloads for the expanded [static route inventory](deployment.md#paths-and-direct-visits). W07 uses static pictures during a check. W08 adds manual moves on C05. W09 adds the other two models and QA06 C. W10 adds the reference library and the language chooser. W11 adds scheduling and durable state.

## Interactive sharing

W08 builds on the W07 English inventory. Keep the existing `/learn/sharing/another-round/` lesson and `/review/C05/` card. The lesson teaches [R1 and R2](learning-architecture.md#pilot-inventory). C05 checks only `division.find-remainder`. Keep the C04 explanation and return path available.

| Walkthrough | Expected observation |
| --- | --- |
| Explore with three plates | With 14 oranges, each plate gets four and two stay outside. Add one orange. Each plate now has five and none remain outside. Reverse the change. Replay leaves the quantities unchanged. |
| Predict each round | Start Guided at 12 and advance through 16 with three plates. Pause at 14 for a prediction. The successive outside counts are 0, 1, 2, 0 and 1. |
| Share by hand | Move an orange to a plate and back. Give one to each when a full round fits. Check for unequal counts first, then for a possible extra round. Keep every orange accounted for. No lesson action creates an attempt. |
| Work on C05 | Start from loose oranges and empty plates. Preserve the arrangement and numeric response through help and return. Blank input asks for an answer. Zero can be correct. Grade only the deliberate submission. |
| Revisit an example | Show the completed distribution of 11 oranges on four plates in Explore. The same case cannot earn independent credit after Reset or a route change. A different, unseen case remains eligible. If both cases have been shown, offer guided practice or a return. |

**QA07 for division** covers all 150 combinations of 0–24 oranges and 1–6 plates. Exercise [empty plates, dense arrangements and invalid inputs](interactive-models.md#mathematical-cases). Compare the picture, notation and spoken result. Two rapid additions from 14 must settle at 16. Reset during movement restores the starting view and cancels outdated updates. Check keyboard, touch, reduced motion and narrow layouts against the [interaction scenarios](interactive-models.md#interaction-and-learning-checks).

Retain the W07 checks for help, missing input and a valid zero. W09 covers the remaining QA07 models, QA06 C and QA08. W10 covers language changes. W11 covers durable exposure and scheduling.

## Arrays and Digits

W09 extends the W08 model behavior on two existing lesson routes. Keep the [English card IDs](#english-card-inventory) and the original quantities when a child works on a check. Compare, Replay and Reset affect the model. Only submitting a complete response can create an attempt.

| Route | Walkthrough | Expected observation |
| --- | --- | --- |
| `/learn/arrays/rows-and-tiles/` | Arrange 18 tiles in three rows. Turn the array, then propose four rows. | Three by six and six by three give one factor pair. Pending changes leave the last picture intact until **Arrange**. Four rows of four leave two tiles outside. |
| Same lesson, proposed frame | Keep a 3 × 6 frame. Try 17, 18 and 19 tiles. | The frame always has 18 places. Show one gap, an exact fit and one spare respectively. |
| `/review/C10/` | Work on the proposed frame. Omit the product, then omit the fit choice. | Keep the other field, focus the missing control and record no attempt. One complete submission checks `factors.verify-pair` once. |
| `/learn/digits/adding-digits/` | Change 132 to 142 and then 162 using the tens place. Compare 112 with 12. | The first three sums are 6, 7 and 9. Removing one hundred leaves the tens and ones in place. |
| `/review/C12/` | Add all digits of a fixed numeral, including an internal zero. | Manual work leaves the answer for the child to supply. A complete submission checks only `digit-sum.compute`. |

Use the [verification matrix](quality-assurance.md#verification-matrix) and [model checks](interactive-models.md#acceptance-checks) to record evidence.

- **QA06 C** repeats the C05 blank and zero cases and both incomplete C10 responses with keyboard controls. Verify the three fixed-frame outcomes independently of the exploration view.
- **QA07** covers 666 valid supply and row combinations and all 1,000 numerals. Check that two turns restore the array, a square counts once and the number and its digit sum leave the same remainder on division by three. Exercise rapid edits, replay, reset, narrow layouts and reduced motion. A worked example stays ineligible for independent credit after a reset.
- **QA08** compares all 15 prompts with their explanations against the [visibility table](interactive-models.md#card-visibility). Inspect text, diagrams, controls and announcements using keyboard, touch, grayscale, reduced motion and a screen reader. Record any untested modes. A settled change should be announced once.

## Language selection

W10 extends the W07 inventory and the three W08–W09 models to Ukrainian, Russian and English. Maintain 15 stable card IDs across **45 card variants**. Check both cases in each variant, including the separate C04 package. The three editions cover the same ten meanings, five rules, three lessons and three models. Record [editorial review](language-selection.md#editorial-review) separately from browser results and human pilot sign-off.

Use [QA09](language-selection.md#acceptance-checks) for the following checks.

- **First visit.** Suggest the first supported browser language, including a regional match. Leave the choice empty if none matches. Wait for confirmation, then open the requested destination or Learn. A valid saved preference takes precedence on return. Test a failed preference write and retry.
- **Switch and return.** Exercise all six directions in each lesson. Change a model quantity and enter a numeric response. The quantity follows the learner. The response belongs to its original language. Repeat with a partial C06 answer and an open clue. Check focus, document language and announcements after applying, canceling or interrupting a change. A missing edition must never cause a silent fallback.
- **Terms and rules.** Search names and reviewed synonyms within one language. Check the illustrated details and return path. On a recall card, cancel a lookup before the word appears, then reveal it deliberately. Only the reveal adds help. Neither action submits an answer. Check an unsupported word and a blank separately.
- **Evidence.** Preserve recognition and recall separately in each language. Reveal C04 A, switch and answer the same case. The view changes and the case stays assisted. Check independent work with an unseen case from a different equivalence group.

Check [direct entries](deployment.md#paths-and-direct-visits) for the reference library, details, lessons and cards. Open Settings from the shared header and check the return to the caller. Only the confirmed language preference can survive a reload at W10. W11 adds durable drafts, assistance, model exposure, attempts and schedules.

## Scheduled review and recovery

W11 connects Today at `/` and Review at `/review` to one Learning Engine queue. Preserve the catalogue for optional practice and the original deep links. Recovery takes priority over a compatible draft, then due work. Starting a guided round is explicit. Changing the language, pausing or reopening either route must preserve its remaining budget.

- **QA10** checks the [versioned defaults](spaced-repetition.md#pilot-settings), local calendar, ordering and [dated journey](spaced-repetition.md#worked-learner-journey). Keep recognition and recall specific to the study language. Apply the recent word rule separately from the retry gap. Reserve fresh cases for later reviews. An exhausted skill stays due.
- **QA11** checks [the browser store](data-model.md#w11-browser-store) across reloads, interrupted saves, concurrent tabs and upgrades. Preserve the attempted language, original eligibility, study date, application order and resulting schedule. A second delivery of one event must not spend another slot.

Record the [review and recovery evidence](quality-assurance.md#review-and-recovery) separately from CI and hosted checks. W12 adds problem practice and challenges. W13 uses committed evidence for the progress map and achievements. Neither feature is required to decide a W11 review.

## Practice and Challenges

The [D30–D32 extension](divisibility-development-plan.md#math-workshop) adds [Math puzzles](problem-practice.md#math-puzzles) to the Practice entry points. Use the same learner store and the [puzzle checks](quality-assurance.md#math-puzzle-checks). Keep this optional work independent of P01–P03, the 15 assessed skills and the collection import decision.

W12 depends on the W11 learner store and review policy. [Garden club](problem-practice.md#garden-club-walkthrough) adds three original problems, each with cases A and B in Ukrainian, Russian and English. Practice, the full set and Challenges open the same problem IDs. Keep the route back to the caller separate from the answer draft and the evidence key.

- **P01** uses two ordered figures and checks an exact count against `division.find-remainder`. Test a broken second figure and a trip to R2 with a draft.
- **P02** records a self-assessment against `division.explain-bound`. Preserve the original work or paper declaration before comparison. Only an explicit save records a rating.
- **P03** checks the capacity and exact fit together against `factors.verify-pair`. Share the corresponding C10 exposure and record one outcome.

Use [QA12](quality-assurance.md#practice-and-challenges) to check all six new destinations, deferred editions, shared context, return focus and recovery of a delayed submission. Keep optional practice outside the guided round budget. W13 can use confirmed evidence for the progress map. The subsequent W15 scope is recorded below.

## My progress

W13 uses W11 review decisions and W12 problem results. The [progress overview](progress-and-motivation.md#my-progress) at `/progress/` has three expandable lessons. A skill opens at `/progress/skills/s01/` through `/progress/skills/s15/`. The public keys follow C01 through C15 in order. Preserve the underlying skill IDs and keep learner data out of static entries.

- Count each eligible due or retry key once before the six-answer limit. Preserve a pending save, the current draft and the remaining budget when returning from review.
- Keep the ten mathematics histories shared across equivalent editions. Select the active language for the five terminology histories. Show the effective result and distinguish automatic checks from learner self-assessment.
- Derive [achievements](progress-and-motivation.md#achievements) from confirmed events in application order. Preserve the original qualifying date across retries, refreshes and later misses. Check for disclosure in labels, nearby skills, links and speech.

Use [QA13 A](quality-assurance.md#phased-evidence) for the [dated example](progress-and-motivation.md#worked-example), interrupted saves, language changes and review return. The [packaging check](deployment.md#paths-and-direct-visits) covers the overview and all 15 direct skill entries. Keep learner observation separate from these checks.

## Pilot readiness

W14 reviews the W13 learner journey. Use the [readiness report](pilot-readiness.md) to distinguish completed checks from gaps. Pilot sign-off and expansion remain open. The [experience audit](experience-audit.md) and [improvement plan](improvement-plan.md) cover follow-up within this pilot.

| Evidence | What to record |
| --- | --- |
| Candidate verification | Identify the tested revision and artifact. Repeat applicable [QA02–QA13 checks](quality-assurance.md#verification-matrix), including the full lesson, problem, review and progress journey. Record failures and skipped checks. |
| Live Pages check | Use the [hosted checks](deployment.md#hosted-checks-and-recovery) on the real candidate. Record the Actions run, artifact digest, URL, expected and served SHAs, time and smoke results. Keep build, deployment and hosted outcomes separate. |
| Isolated recovery | Introduce a failure only in a controlled copy with synthetic browser history. Record the last good revision, observed failure, store compatibility, recovery choice, tested recovery revision and repeated checks. Use a forward fix if an earlier client cannot read the store. A local recovery run cannot establish the live site's state. |
| QA13 B | Use the [blank observation sheet](pilot-observation.md) for a first visit and an actual delayed return in the child's chosen language. Keep notes anonymous and private. Report coverage and unresolved issues separately from clock simulations. |

Record device, assistive technology and editorial gaps separately. Apply the [release blockers](quality-assurance.md#what-counts-as-complete), assign an owner to each finding and retest changed cases. Record what to keep, revise or investigate before any expansion decision. An unobserved task stays open.

## Extend the pilot

| ID | Depends on | Work and boundary | Exit evidence |
| --- | --- | --- | --- |
| W07 | W06 | Cover all seven patterns in the [English card inventory](#english-card-inventory). Validate ten term meanings, five rules and fifteen card IDs. | QA03 and applicable QA05 behavior across the inventory, QA06 A and B including C05 and C10. Test a new case after disclosure. |
| W08 | W07 | Add [interactive sharing](#interactive-sharing) to Learn and manual moves to C05. Share exact calculations across notation, speech and grading. | QA07 for division. Verify conservation, the remainder bound, reset and interrupted input. After exploration, only an unseen case can earn independent credit. |
| W09 | W08 | Add [Arrays and Digits](#arrays-and-digits), including fixed-frame checks and changes to a selected place. Apply the [visibility table](interactive-models.md#card-visibility) to every card. | QA06 C, QA07 and QA08. Verify missing tiles, internal zeros, still views and keyboard alternatives. |
| W10 | W07, W09 | Connect the [three editions](#language-selection), reference library, Settings and session drafts. Separate term histories and protect shared mathematics evidence. | QA09. Exercise first use, six switch directions, glossary disclosure, missing editions and cancellation. Require all 45 card variants in CI. |
| W11 | W10 | Connect Today and Review to [one queue](spaced-repetition.md#building-the-queue). Apply the [pilot settings](spaced-repetition.md#pilot-settings). Persist language and motion preferences, drafts, equivalent case exposure, recent word cues, rounds and review decisions, including the [original eligibility and event order](data-model.md#learner-records) needed by W13. | QA10 and QA11. Match the dated journey, verify language-specific retries and [recover one submission](spaced-repetition.md#saving-and-recovery) across tabs and reloads. Test recovery with the previous supported browser store. |
| W12 | W11 | Build [Practice and Challenges](#practice-and-challenges) from new examples. Connect filtered sets, ordered figures, help, exact counts, combined decisions and self-assessment. | QA12. Restore P01 after a missing figure and rule visit. Reopen P02 through Challenges. Submit one combined P03 result. Verify [the full scenarios](problem-practice.md#acceptance-checks). |
| W13 | W11, W12 | Build [My progress](#my-progress), the 15-skill map, review return and [achievements](progress-and-motivation.md#achievements) from confirmed records. | QA13 A. Reproduce the dated example, isolate local terms, preserve self-check labels and recover without duplicate awards. |
| W14 | W13 | Follow the [pilot readiness review](#pilot-readiness). Verify the live candidate and rehearse recovery in isolation. | QA02–QA13 including QA13 B, delivery and recovery evidence, open findings, retest outcomes and a documented pilot decision. |

## Separate collection import

| ID | Depends on | Work and boundary | Exit evidence |
| --- | --- | --- | --- |
| W15 | Separate owner request and agreed source scope | Reconcile only the authorized material and preserve published identities. | QA14. Confirm counts, figure order, provenance and repeatability. |

**Authorized scope.** The owner requested maximum coverage of the analyzed set through adaptations that differ from their originals. W15 covers 118 mathematical ideas. Each maps to a new exercise in the [Problem library](problem-practice.md#problem-library), with changed givens, a new formulation and a worked solution in each of the three study languages. The mapping is one exercise per task, not one per source subpart. Some open constructions and advanced problems become smaller, checkable investigations. Keep distinct mathematical decisions under distinct IDs.

The private editorial record retains source numbering, page and fragment order, shared contexts, original figure references and transformation notes. Publishable inputs contain only the new teaching records and newly drawn diagrams. The scope excludes original documents, reproductions, imported classroom records and new graded skills. Keep the pilot runnable without the optional library. Validate the candidate with [QA14](quality-assurance.md#problem-library-checks). Delivery requires a separate publication request.

## Interactive library practice

| ID | Depends on | Work and boundary | Exit evidence |
| --- | --- | --- | --- |
| W16 | W15 release and [library audit](library-audit.md) | Add optional boards for M102, M071 and M079. Preserve the existing numerical answer, free practice status and all 118 identities. Clarify M009, M100, M102 and M112 in each edition. | [QA15](quality-assurance.md#interactive-library-checks) covers the mathematical cases, keyboard, touch, localization, persistence and disclosure. |

W16 leaves the optional library boundary, the 15 assessed skills and the review schedule unchanged.

## Library learning paths and extensions

[W16 and W17](https://github.com/javaquasar/math-for-kids/pull/50) are on Pages. [W18–W20](https://github.com/javaquasar/math-for-kids/pull/51) reached Pages at `bdde81e`. [W21](https://github.com/javaquasar/math-for-kids/pull/52) reached Pages at `fa57a86`. [W22](https://github.com/javaquasar/math-for-kids/pull/53) reached Pages at `f9eae9c`. [W23](https://github.com/javaquasar/math-for-kids/pull/54) reached Pages at `a9c7ad9`. [W24](https://github.com/javaquasar/math-for-kids/pull/55) reached Pages at `5e83adb`. [W25](https://github.com/javaquasar/math-for-kids/pull/56) reached Pages at `ba48893`. [W26 and W27](https://github.com/javaquasar/math-for-kids/pull/57) reached `main` at `aa8a1db`. Pages serves the saved choice. The observation sheets stay in the repository. Learner observations remain open. Each row describes a change that can be reviewed independently. Keep the optional library, the selected language and the boundaries of free practice throughout. See the [editorial findings](library-audit.md#learning-opportunities) for the reasoning behind the order.

| ID | Focus | First useful change | How to check it |
| --- | --- | --- | --- |
| W17 | Learning paths | Offer six ordered paths through 22 existing problems. Give each step one question to think about. | [QA16](quality-assurance.md#library-path-checks) covers order, language, accessible navigation and return to existing drafts. |
| W18 | Progressive hints | Pilot a reminder, a next action and a more specific clue on M045, M081 and M090. Let the learner choose when to see the solution. | [QA17](quality-assurance.md#library-help-checks) checks each level alone in all editions. Verify that opening the first clue never opens the later ones and that the solution works with every clue closed. |
| W19 | Mistake feedback | Compare the submitted value with a known intermediate result on M080, M081, M088, M090 and M103. | [QA18](quality-assurance.md#library-help-checks) covers the [five values](library-audit.md#feedback-examples), other mistakes, blanks, invalid entries and corrections. |
| W20 | Answer models | Add optional construction checks for a list of numbers, a counterexample and an expression. Start with M020, M067 and M054. | [QA19](quality-assurance.md#library-construction-checks) checks equivalent work, invalid entries, duplicates, incomplete lists and the paper route. |
| W21 | Interactive models | [Compare snapshots and try bar placements](interactive-models.md#snapshots-and-support) in M104 and M113. W21 deferred M003 and M028 to [W52 and W54](#library-exploration-and-reasoning). | [QA20](quality-assurance.md#snapshot-and-tray-checks) checks legal actions, undo, both complete trays and what each model can establish. Keep [learner observations](library-audit.md#further-development) separate from automated checks. |
| W22 | Strategy cards | [Illustrate three strategies](problem-practice.md#strategy-cards) for working backwards, counting pairs and testing a claim. Offer a worked example, a fresh question and a separate explanation. | [QA21](quality-assurance.md#strategy-card-checks) covers the pictures, language, disclosure, return to a draft and isolation from assessed recall. |
| W23 | Related cases | [Compare rules](problem-practice.md#related-problems) in M013 ↔ M119 and M050 ↔ M120. Give each new case its own story, drawing, answer and draft. | [ADR 0003](adr/0003-related-library-cases.md) defines the 120-case inventory. [QA22](quality-assurance.md#related-problem-checks) covers provenance, mathematical checks, navigation and existing drafts. |
| W24 | Foundation practice | [First steps](problem-practice.md#first-steps) links three new level 1 problems to existing challenges in logic, counting and games. | [ADR 0004](adr/0004-foundation-practice.md) and [QA23](quality-assurance.md#foundation-practice-checks) cover the new inventory, changed settings, optional help and independent drafts. |
| W25 | Creative mathematics | [Compare cuts, play against the computer or design a tile target](problem-practice.md#creative-mathematics). | [QA24](quality-assurance.md#creative-mathematics-checks) checks the possible outcomes independently. Separate a successful attempt from a proof of optimality or a winning strategy. |
| W26 | Adaptive revision | [Save a related problem for a later visit](problem-practice.md#a-problem-for-next-time) at the learner's request. Allow replacement, removal or continuing without opening it. | [QA25](quality-assurance.md#saved-library-choice-checks) checks the [one local choice](data-model.md#saved-library-choice) and all five pairs in both directions. Any change to graded skills or scheduling needs its own decision. |
| W27 | Learning audit | [Run two visits](library-session-review.md) on one route. Observe independent use of a method on M052 or a supported return to M046. | [QA26](quality-assurance.md#library-observation-checks) separates technical checks from [learner evidence](library-session-review.md#evidence-register). Keep completed sheets private and report only anonymous summaries. |

## Visual reference and practice

W28–W32 shipped together in [v0.5.0](https://github.com/javaquasar/math-for-kids/releases/tag/v0.5.0) through [PR 58](https://github.com/javaquasar/math-for-kids/pull/58) at `eac7ff7`. The [W27 evidence register](library-session-review.md#evidence-register) keeps questions about independent work open.

| Item | Focus | Learner action | Verification |
| --- | --- | --- | --- |
| W28 | [Visual concepts](information-architecture.md#factor-and-multiple) | Rearrange the same tiles to connect a factor with a multiple. Compare with a layout that leaves a tile outside. | [QA27](quality-assurance.md#factor-and-multiple-checks) checks six layouts and the existing word lookup boundary. |
| W29 | [Worked reasoning](problem-practice.md#worked-reasoning) | Predict the next step on M045, M081 or M090. Reveal one explanation and use it to answer the next question. | [QA28](quality-assurance.md#worked-reasoning-checks) checks the mathematics, disclosure order and access to the original question. |
| W30 | [Related examples](problem-practice.md#related-examples) | Try the method on two new examples after solving M045, M081 or M090 or opening its solution. | [QA29](quality-assurance.md#related-example-checks) checks valid ranges, independent answers, diagram ownership, language equivalence and temporary drafts. |
| W31 | [Choosing a method](problem-practice.md#choosing-a-method) | Compare two possible first steps, choose one or suggest another and explain why it might help. | [QA30](quality-assurance.md#method-choice-checks) checks the arguments, independent disclosures, language and separation from answer checking. |
| W32 | [Mixed library sets](problem-practice.md#mixed-library-sets) | Choose two or three topics, try two problems from each and revisit any example. | [QA31](quality-assurance.md#mixed-library-set-checks) checks coverage, rotation, language, return after a break and separation from graded review. |

## After W32

The [site audit](site-audit.md) records the release evidence and open questions. The [proposed sequence](site-development-plan.md) starts with W33, protecting recall across activities. Each item lists its prerequisites and acceptance checks. Pilot sign-off remains open.

### Recall and recovery

W33–W36 shipped together in [v0.6.0](https://github.com/javaquasar/math-for-kids/releases/tag/v0.6.0) through [PR 59](https://github.com/javaquasar/math-for-kids/pull/59) at `fde77e2`. The [site audit](site-audit.md) describes the preceding W32 baseline. The [delivery record](deployment.md#w33w36-release-record) is separate from observations with learners.

| Item | Scope | Acceptance |
| --- | --- | --- |
| W33 | Protect [term recall](architecture.md#term-practice) across activities. A real disclosure in the active language changes the help status of an unfinished card. | [QA32](quality-assurance.md#recall-across-activities) covers both disclosure and neutral paths, with and without a draft. |
| W34 | Keep Practice destinations available when the Garden catalogue cannot load. | [QA33](quality-assurance.md#practice-during-an-outage) covers first entry, return, switching and retry. |
| W35 | [Recover a numeric library edit](data-model.md#problem-library-drafts) rejected after another tab saved. | [QA34](quality-assurance.md#competing-drafts) checks the confirmed field, rejected edit and deliberate recovery. |
| W36 | [Recover an older tab](deployment.md#an-open-tab-during-a-release) after publication, subject to W35 and confirmed writes. | [QA35](quality-assurance.md#return-across-releases) compares two packages with transient and persistent faults. |

### Publication checks

**W37 · [Published](deployment.md#w37-publication-record).** [PR 60](https://github.com/javaquasar/math-for-kids/pull/60) extended the [hosted check](../scripts/smoke.mjs) with the two visual guides, factor comparison, arithmetic terminology, a puzzle and a saved mixed set with a required drawing. Keep the current Pages workflow and artifact. [QA36](quality-assurance.md#checking-newer-activities) applies QA04, QA11, QA14, QA27 and QA31 to this sample. The deployed client is unchanged by the check.

### Practice navigation

**W38 · [Published](deployment.md#w38-publication-record).** [PR 61](https://github.com/javaquasar/math-for-kids/pull/61) updated [Practice](information-architecture.md#practice-choices) with direct activity choices and a route to Garden search. Keep examples, short paths and the workshop available. Name the two search fields by collection and use complete workbook labels at both widths. [QA37](quality-assurance.md#choosing-an-activity-on-practice) combines QA02, QA04, QA09 and QA12 with the [A2 baseline](site-audit.md#a2--finding-an-activity-takes-substantial-scrolling).

### Arithmetic role contrasts

**W39 · [Published](deployment.md#w39-publication-record).** [PR 62](https://github.com/javaquasar/math-for-kids/pull/62) introduced [pairs of examples](information-architecture.md#same-numbers-different-roles) where a number changes roles. Both question directions cover all 16 positions. Each [saved round](data-model.md#arithmetic-terminology-drafts) keeps its original questions and language. [QA38](quality-assurance.md#varying-number-size-in-terminology) extends QA03 and QA09 to the comparisons identified in [A3](site-audit.md#a3--number-size-gives-away-the-role).

### Method review after solving

**W40 · [Published](deployment.md#w40-publication-record).** [Revisit the method](problem-practice.md#reviewing-a-method-after-solving) after a correct check or an explicit reveal. A learner who solves M045 straight away should still be able to follow the carry argument. Offer the same control on M081 and M090. Keep predictions for unfinished problems and preserve the original solution and both related examples. [QA39](quality-assurance.md#method-review-checks) extends QA17 and QA28–QA31 for [A4](site-audit.md#a4--help-and-transfer-have-uneven-coverage).

### Return to a mixed library set

**W41 · [Published](deployment.md#w41-publication-record).** [Practice](information-architecture.md#returning-to-a-library-set) offers one secondary link to the current mixed-topic set. Read the [W32 position](data-model.md#mixed-library-position) and preserve the choice to browse the catalogue. Keep the [W26 saved problem](problem-practice.md#a-problem-for-next-time) and scheduled review independent. [QA40](quality-assurance.md#return-to-a-library-set) covers the return paths identified in [A7](site-audit.md#a7--resuming-optional-work-is-a-separate-task).

### Client delivery and profile costs

**W42 · [Published](deployment.md#w42-publication-record).** The [paired comparison](library-delivery.md) supports deferring library activities until entry. [QA41](quality-assurance.md#library-delivery-checks) covers five journeys, three history sizes, confirmed saves, reopening and recovery. Keep any storage change separate. See [A8](site-audit.md#a8--delivery-checks-and-workload).

### Two-visit comparisons

**W43 · Local materials, learner evidence open.** Use the [adult guide](return-and-transfer.md) for one question and two genuine visits. Keep W27 saved choices distinct from W41 paused sets. Test the first reason on an unfamiliar example separately from finding a control or completing a problem with help. [QA42](quality-assurance.md#two-visit-comparison-checks) covers the offline kit and rehearsal. The [decision record](return-and-transfer.md#decision-record) requires real evidence for each comparison. Preserve the client, assessment policy, language boundaries and review schedule.

### Library quality and coverage

**W44 · Documentation review.** The [audit](library-quality-audit.md) and [register](library-audit-register.md) cover M001–M123 in Ukrainian, Russian and English against the W43 baseline. See [QA43](quality-assurance.md#library-audit-checks). Keep the findings separate from the open two-visit comparisons.

The [library plan](library-quality-plan.md) stays within the existing milestones. [W45 reached Pages](deployment.md#w45-publication-record). [W46 reached Pages](deployment.md#w46-publication-record). [W47 reached Pages](deployment.md#w47-publication-record). [W48 reached Pages](deployment.md#w48-publication-record) with [physical checks open](library-access.md#hands-on-sessions). [W49 reached Pages](deployment.md#w49-publication-record). [W50 reached Pages](deployment.md#w50-publication-record).

| Item | Proposed result | Acceptance evidence |
| --- | --- | --- |
| [W45](library-quality-plan.md#w45) | Clarify seven problems and record the [mathematical action for every ID](library-skill-map.md). | [QA44](quality-assurance.md#library-clarification-and-map-checks) checks counterexamples, all three editions, earlier drafts and the six trails and five pairs. |
| [W46](library-quality-plan.md#w46) | Ask a focused question after a matching numeric response or offer a first hint on request. | [QA45](quality-assurance.md#checking-library-prompts) checks four cases, the related editorial changes, protected words, help and return. |
| [W47](library-quality-plan.md#w47) | Explain symbols, keep per-picture counts and try one set of jumps. | [QA46](quality-assurance.md#checking-library-visuals) checks both legends, the seven frames, all 36 selections and restored drafts. |
| [W48](library-quality-plan.md#w48) | Verify real mobile and assistive use. | [QA47](quality-assurance.md#checking-library-access) separates a compact browser sweep from device and speech observations, reproductions and retests. |
| [W49](library-quality-plan.md#w49) | Define admission criteria for future adaptations and generated variants. | [QA48](quality-assurance.md#checking-library-admission) compares separate drafts with temporary examples and reproduces five rejection decisions. |
| [W50](library-quality-plan.md#w50) | Automate repeatable content checks for each release. | [QA49](quality-assurance.md#checking-library-releases) runs isolated faults, the approved pack and the separate local omission rehearsal. |

## Library exploration and reasoning

The [library plan](library-development-plan.md) builds on the [published W50 checks](deployment.md#w50-publication-record). [W51 reached Pages](deployment.md#w51-publication-record). See the [subject assignments](../src/content/library-subjects.ts) and [catalogue checks](quality-assurance.md#checking-library-topic-filters). [W52 reached Pages](deployment.md#w52-publication-record). [W53 reached Pages](deployment.md#w53-publication-record). [W54 reached Pages](deployment.md#w54-publication-record). [W55 reached Pages](deployment.md#w55-publication-record). [W56 reached Pages](deployment.md#w56-publication-record). [W57 reached Pages](deployment.md#w57-publication-record). [W58 reached Pages](deployment.md#w58-publication-record). [W59 reached Pages](deployment.md#w59-publication-record). The [W60 audit](library-teaching-usability-audit.md) reviews W51–W59 on that release. The [follow-up](#library-follow-up) starts with correction after a mistake. Keep the 15 assessed skills and the review schedule stable.

| Stage | Learner or reviewer task | Evidence |
| --- | --- | --- |
| [W51](library-development-plan.md#w51) | Find problems across fourteen subjects | [QA50](quality-assurance.md#checking-library-topic-filters) A child can narrow the eight existing topics, switch language and return to the same selection. |
| [W52](library-development-plan.md#w52) | Complete a magic square or a letter puzzle | [QA51](quality-assurance.md#checking-squares-and-letter-puzzles) Check the arrangement and accept other solutions that satisfy every constraint. |
| [W53](library-development-plan.md#w53) | Build products and list divisors | [QA52](quality-assurance.md#checking-complete-lists) Distinguish a valid entry from a complete set and explain where to stop. |
| [W54](library-development-plan.md#w54) | Plan a sequence of weighings | [QA53](quality-assurance.md#checking-weighing-plans) Identify an unresolved outcome before calling a strategy conclusive. |
| [W55](library-development-plan.md#w55) | Cut and assemble shapes | [QA54](quality-assurance.md#checking-geometric-constructions) Check the geometry of each construction and treat optimality as a separate question. |
| [W56](library-development-plan.md#w56) | Explore games and graphs | [QA55](quality-assurance.md#checking-games-and-graphs) Compare a played line with a strategy and a drawn graph with a rule about all graphs. |
| [W57](library-development-plan.md#w57) | Count outcomes and compare chances | [QA56](quality-assurance.md#checking-chance-and-frequency) Distinguish an exact probability from an observed frequency. |
| [W58](library-development-plan.md#w58) | Build an argument in steps | [QA57](quality-assurance.md#checking-stepwise-arguments) Check only the submitted choice or number. Leave the guarantee, minimum argument and exact count for the learner to explain. |
| [W59](library-development-plan.md#w59) | Apply the M068 guarantee after changing one condition | [QA58](quality-assurance.md#checking-tile-guarantees) Check the largest draw that can avoid a match and the first that forces it. Keep both examples temporary. |
| [W60](library-development-plan.md#w60) | [Audit the published library](library-teaching-usability-audit.md) | [QA59](quality-assurance.md#checking-library-extensions) Reconcile content, usability and access findings with the release and the evidence available. |

## Library follow-up

The [five priorities from W60](library-teaching-usability-audit.md#priorities-and-retests) set the order. [W61 and W62 reached Pages](deployment.md#w61-and-w62-publication-record) together. [W63 reached Pages](deployment.md#w63-publication-record) with focus changes for the W56 strategy checks. [W64 reached Pages](deployment.md#w64-publication-record) with a notice for the W30 and W59 examples that follows the W61 restart rules. [W65 reached Pages](deployment.md#w65-publication-record) with a clearer English M028 hint and a neutral subject label in all three editions.

| Stage | Learner or reviewer task | Acceptance evidence |
| --- | --- | --- |
| [W61](library-development-plan.md#w61) | Correct a response without erasing a drawing, list or explanation | [QA60](quality-assurance.md#checking-a-problem-restart) Compare edit, cancellation and deliberate restart with visible, hidden and temporary work. |
| [W62](library-development-plan.md#w62) | Find a game or experiment hidden by Activity | [QA61](quality-assurance.md#checking-work-area-discovery) Focus the first match, retain other filters and keep protected wording out of the advice. |
| [W63](library-development-plan.md#w63) | Reach a missing or illegal move directly after checking a strategy | [QA62](quality-assurance.md#checking-focus-after-a-strategy-error) Follow focus and feedback through both games without losing other choices. |
| [W64](library-development-plan.md#w64) | Learn when temporary answers disappear | [QA63](quality-assurance.md#checking-the-example-notice) Compare the notice with all eight examples and each return path. |
| [W65](library-development-plan.md#w65) | Review the weighing hint and subject label for unintended clues | [QA64](quality-assurance.md#checking-the-weighing-hint-and-subject-label) Compare readings, preview exposure and wording across all three editions. |

## After W65

The [site audit](site-audit-w65.md) sets the [order and dependencies](site-development-plan-w65.md#sequence-and-dependencies). **W66–W68 are local implementations.** [QA65–QA67](quality-assurance.md#checks-after-w65) cover the candidate. W69–W76 remain proposals, each subject to a separate decision.

| Priority | Stages |
| --- | --- |
| Protect recall and interpretation | [W66 glossary consent](site-development-plan-w65.md#w66) and [W67 C09 wording and choice order](site-development-plan-w65.md#w67) |
| Preserve unfinished work | [W68 puzzle correction](site-development-plan-w65.md#w68) |
| Resume practice or try a rule | [W69 Arithmetic words rounds](site-development-plan-w65.md#w69) and [W70 divisibility guide and practice](site-development-plan-w65.md#w70) |
| Explain the current state | [W71 Today summaries](site-development-plan-w65.md#w71) and [W72 motion settings](site-development-plan-w65.md#w72) |
| Reach an activity and recover | [W73 narrow navigation](site-development-plan-w65.md#w73) and [W74 delayed loading](site-development-plan-w65.md#w74) |
| Gather evidence before expanding | [W75 delivery comparison](site-development-plan-w65.md#w75) and [W76 device and learner decisions](site-development-plan-w65.md#w76) |

## Handoff record

For each completed item, report the work item and milestone, affected paths, checks run and outcomes, visible evidence where relevant, unresolved risks and the next dependency. If verification was blocked, state the precise missing evidence. Distinguish a documented design, an implemented behavior and a verified behavior.

Keep [unresolved decisions](implementation-plan.md#decisions-for-implementation) current. Record an architecture decision when changing an accepted boundary or stack choice. Update the relevant specification and tests with any approved behavior change.
