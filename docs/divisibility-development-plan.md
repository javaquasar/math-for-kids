# Divisibility workbook development plan

**Progress since the [D1–D10 audit](divisibility-audit.md).** [D11 and D12](quality-assurance.md#d11-and-d12-publication) reached Pages at `61aa1d9`, [D13](quality-assurance.md#d13-publication) at `b830806` and [D14 and D15](quality-assurance.md#d14-and-d15-publication) at `b2afe6e` and `27e91f0` respectively. [PR 40](https://github.com/javaquasar/math-for-kids/pull/40) published the D16 adult materials at `aaf6e5f`. [D17](quality-assurance.md#d17-publication) reached Pages at `eb43a3b`. [PR 42](https://github.com/javaquasar/math-for-kids/pull/42) published [D18–D23](#workbook-priorities) at `e315d96` ([v0.1.0](https://github.com/javaquasar/math-for-kids/releases/tag/v0.1.0)). [D24–D29](#workbook-expansion) cover divisibility. The owner has approved [D30–D32](#math-workshop) as separate free practice. Physical-device checks, human editorial review and the D16 visits remain open.

A child should be able to resume the right question, make a decision, see exactly why it worked and test that idea on a different case. Start by protecting the work already on screen. Improve explanations and question variety before adding another activity.

## Release sequence

| Slice | Finding IDs | Dependency | Exit evidence |
| --- | --- | --- | --- |
| [D11 · Reliable return](#d11-reliable-return) | R1, R2, R3, U3 | D10 | Delayed save, two-tab, keyboard and hosted return checks |
| [D12 · First question](#d12-first-question) | U1, U2, U4 | D11 focus and recovery | Paired layout measurements, navigation and contrast checks |
| [D13 · Learn from an answer](#d13-learn-from-an-answer) | L2, L4, L9 and D1 completeness | D11 draft behavior | Reviewed worked answers and reveal boundaries |
| [D14 · Better rounds](#d14-better-rounds) | L1, L3, L5, L6, L7 | D13 comparison states | Versioned generators, cue checks and saved-round replay |
| [D15 · Apply the idea](#d15-apply-the-idea) | U4, L8 | D12 entry, D13 feedback and D14 variation | Lesson paths and an authored unfamiliar case per path |
| [D16 · Observe and decide](#d16-observe-and-decide) | L8, L9 and open usability questions | A pinned candidate and genuine visits | Separate findings for independent work, guided work and return |
| [D17 · Site loading](#delivery-experiment) | R4 | D11 recovery, D15 paths and the D16 baseline | Keep or reject the change using paired measurements and failure checks. |

Synthetic profiles cover D11–D15 release checks. Record the precise revision at each real visit. A change to prompts, guidance or layout between visits limits what can be inferred.

## D11 Reliable return

**First change.** Separate the moment a result appears from the moment the browser confirms a write. In the [pre-D1 reload test](../tests/e2e/divisibility.spec.ts) wait for the checked view and the existing ready signal before reloading. Keep the early-reload scenario in a distinct test. A longer timeout after reload cannot recover an interrupted write.

| Scenario | Required behavior |
| --- | --- |
| Legacy 1207 draft, normal and delayed writes | Keep the response visible. Announce a pending save without claiming success. Reload after confirmation restores the worked result. Repeat the acknowledgement path 20 times with no misses. |
| Delay the transaction, fail it, then retry | If interrupted before confirmation, reopening may show the last committed version. Never label pending work saved. Show a recoverable failure while the page remains open. Retry writes once and keeps the answer. Preserve any previous confirmed result. |
| D7 at 50 in groups of 6, two tabs | Save 2 outside in A, then enter 4 to add in stale B. Show the accepted state and identify the unaccepted input. Offer an explicit reapply or discard action in B for the same task. Revalidate on reapply. Reload after confirmation must show 2 and 4. |
| Conflicting edits to the same field, a different task or another edition | Show the accepted value and allow dismissal only. [Recheck the task, edition and field](data-model.md#full-groups-recovery) before reapplying any rejected entry. Keep it in memory in the affected browser tab only. |
| Keyboard correction | D1 reveal → retry reaches the question or first choice. Tab order includes the answer before Check. In D9, focus the operation group with the error context, keeping both choices reachable. Returning to Practice or Digits restores the originating link when present, with a heading fallback. |

**Delivery checks.** Exercise the packaged trainer directly under its project prefix. In a clean synthetic profile open Mixed practice, give a complete wrong answer, start the optional example, reload after confirmation and return to the original choices. Add a short hosted route and return check to the existing smoke suite. Confirm the served SHA separately. Retain minimal failure diagnostics for synthetic runs under the project's [delivery rules](deployment.md). Exclude diagnostics from the public site. Never use a learner profile for smoke tests.

**Gate.** Run QA02, QA04, QA09, QA11 and the [D10 recovery cases](quality-assurance.md#divisibility-practice). The delayed save and stale tab tests must control ordering explicitly. A green rerun alone leaves these cases open.

## D12 First question

The [initial phone layout](divisibility-audit.md#access-and-readability) places the whole activity picker and settings before the problem. Keep the title and a clear way back. Use the current activity name to open the picker. Choosing one of the eight activities closes the picker and restores that activity’s question. In Practice, Combine tests and Build a number, show a settings summary with **Change**. This opens a separate dialog. **Apply** opens the selected configuration. **Cancel** keeps the original task and draft. Keep a keyboard jump to the question before the settings.

| Order at 360 × 744 | Proposed English example |
| --- | --- |
| 1. Orientation | Back to Practice · Divisibility tests |
| 2. Current task | Practice · 2 · Level 1 · 1 of 6 · Change |
| 3. Decision | Is this number divisible by 2? Show the current number, then Yes and No. |
| 4. Support | Check · Explore the rule · Show the solution |
| 5. Continue | Previous and next question, round controls and a short free-practice note |

Use localized controls in each edition. Preserve the ungraded status, type size and touch targets. Keep the existing route to the last activity alongside the [D15 lesson paths](#d15-apply-the-idea).

- Repeat the audit's 96 measurements on the same initial states. At 360 × 744 and 944 × 720 with default text, fit the full first answer for the default Practice question in all three editions. Across the 24 activity and language combinations at 360 × 744, aim for at least 18 fully visible first controls, up from zero. Record exceptions for longer prompts and preserve their complete meaning.
- At every size, keep zero horizontal page overflow and targets at least 44 × 44 CSS px. Check 200% root text, actual browser zoom, keyboard focus, reduced motion and a narrow worked example separately. Measure boundaries needed to identify choices against adjacent colors with a target of at least 3∶1. Retain text and check marks for selected states.
- Test opening, cancelling and applying changes by keyboard and touch. Restore focus, scroll and prior drafts on return. Record before and after captures for each edition. Distinguish device emulation from a physical device check.

## D13 Learn from an answer

Use [the audited examples](divisibility-audit.md#what-the-worked-answer-should-teach) as regression cases. Put one useful observation first and let the child expand the proof. Derive visible and spoken arithmetic from the same values. Show worked answers in D1, D4 and D10 only after success or explicit reveal. A D2 prediction opens its own guided explanation immediately after the first choice.

| Where | Local design | Acceptance check |
| --- | --- | --- |
| D10 comparison | Put “Your answer”, “Result” and a short reason together for each test. On 9756 show that both tests need 3, then compare the ending for 4 with the final digit for 5. | Test both predictions reversed, one wrong, both right and partial or blank reveal. Preserve No as a real answer. Distinguish unanswered from No. On return keep the original 4314 response. No chained offer. |
| D2 prediction | Keep the first prediction visible and disable both answers until **Try another number**. | On 9124 for 8, choose Yes. Check that the calculation explains why it fails and No cannot replace the prediction. Another number starts unanswered. Leaving the explanation preserves the exercise. |
| D1 “Find all digits” | Compare the child's set with the valid set. Explain the missing and excluded digits using a pattern or an expandable digit table. | On `6?98` account for all ten possibilities. Also test a leading gap, linked gaps and a case where every legal digit works. A legacy reveal with no original response must never fabricate one. |
| D4 impossible | Group arrangements for 11 by the digits in alternating places. For 7 group them by the amount left after division and let the learner inspect each calculation. | Verify that groups cover each distinct legal arrangement once, including duplicate tiles and zero. Match the independent count and the displayed conclusion. |

Follow the [draft contract](data-model.md#workbook-explanations) and the [D13 checks](quality-assurance.md#workbook-explanations) for existing and new work. Exercise all six language switch directions and reload each persistent state. D2 predictions stay temporary. No results feed the review queue.

## D14 Better rounds

**Compatibility comes first.** Use the [version recorded for each round](data-model.md#workbook-versions) or its historical generator if the field is absent. Preserve the fixed legacy bank, semantic option IDs, selected values, current and previous rounds, language and worked state. Snapshot synthetic pre-D1, D9, D10 and D13 profiles. Compare the restored prompt, order, choices and feedback after upgrade and a round swap. Never reinterpret an old positional answer under a new order.

| Improvement | Verification for newly issued material |
| --- | --- |
| Make a gap informative | In each level 1 round for 2, 5 and 10, allow at most one all-digit case per gap activity. Practice v4 later [extended this limit](divisibility-generators.md#later-generator-versions) to every selection and level. Ask why the position cannot change the result. For 100 include at least one failing number ending in a single zero in each “Yes or no?” and “Choose all numbers” round. |
| Separate a scaffold from fresh practice | Preserve the authored `24?2` introduction. Give D3 an independent sequence. In the aligned D1 and D3 sample report collisions by group and level. Require a different first prompt for each paired new start, except an explicitly linked teaching example. |
| Remove answer cues | Vary D5 method and reason positions independently and deterministically. For each correct method slot use more than one correct reason slot across the six cases. Check repeated offsets, conspicuously long correct reasons and grammatical cues in all three editions. Retest saved choices after changing language. |
| Prevent immediate repeats | Compare all six mathematical questions in a candidate with all six in each saved round. Ignore decoration and option order. Try up to 32 seeds. Minimize repeats with the current round first, then with the displaced round. Break ties by seed search order. Check D7 at 13→14→13→new, D8 at 538, D9 at 132, seed wrap and a pool with no disjoint candidate. |
| Explain redundant conditions | In the worked view only, compare the three divisors with each other. Explain when 8 covers 4 or 4 covers 2. A last digit or the interval may impose further restrictions. After success or reveal compare 1345–1403 ending in 4 for tests 3 and 4 with a separate example ending in 5 for 2 and 3. Only the latter is impossible regardless of the interval. Keep the range exercise contract. |

Repeat the [arithmetic sample](divisibility-audit.md#arithmetic-and-content-checks) with independent expected answers. Include the exact D3 intermediate sets and full D8 solution lists in the [D14 regression checks](quality-assurance.md#better-rounds). Keep small deterministic cases in CI and record the coverage and exceptions of the wider sweep. Check both old and new formats before publishing.

## D15 Apply the idea

Practice offers [all three paths](problem-practice.md#lesson-paths). Each lesson offers its own path. Both entry points also let learners open the regular workbook or resume the named activity at its saved position. All choices lead to `/practice/divisibility/`. Paths are optional and have no locks or scores.

```mermaid
flowchart TD
    Open[Lesson or Practice] -->|Regular workbook| Saved{Saved activity?}
    Saved -->|Resume| Return[Restore question and draft]
    Open -->|Lesson path| Path[Try a related idea]
    Saved -->|First visit| Regular[Open workbook]
    Path --> Digits[Digits and the test for 3]
    Path --> Arrays[Arrays and two conditions]
    Path --> Sharing[Sharing and complete groups]
    Digits --> Rule[D2 predict and D1 try]
    Rule --> Mixed[D6 choose and explain]
    Mixed -->|Optional after a miss| Extra[D10 compare or select]
    Extra --> Mixed
    Arrays --> Combine[D3 intersect and D4 construct]
    Sharing --> Groups[D7 change a total]
    Groups --> Story[D9 choose a direction]
    Mixed --> Transfer[Try a new context or stop]
    Combine --> Transfer
    Story --> Transfer
```

- **Digits.** Explain the test for 3 using place values without naming a protected term. Ask for a prediction on a different number. Check whether the learner can choose a test in Mixed practice without a highlighted ending.
- **Arrays.** Compare 3 and 4 with 4 and 6. Twelve passes both pairs, yet 12 is not divisible by 24. Ask why multiplying the two divisors works for the first pair and fails as a general rule for the second.
- **Sharing.** Distinguish the size of each group from the number of groups. After the paired D9 stories, use a newly authored situation with different quantities and a constraint that implies which change is allowed. Check that the story has a unique interpretation and a smallest feasible change.

Use the [independent solutions and return checks](quality-assurance.md#lesson-path-checks) in each edition. Preserve [D10 dismissal rules](problem-practice.md#d10--practice-after-a-mistake) within each copy of Mixed practice. Leave the scheduled review state unchanged and protect active recall. Evidence from genuine visits belongs to D16.

## D16 Observe and decide

**Materials published.** No learner visits have been reported. The [workbook session guide](divisibility-session-review.md) uses D15 as its reference. Record the actual served revision at each visit and recheck affected tasks if the build differs. [Checks of the blank materials](quality-assurance.md#workbook-observation-kit) provide no evidence of learning. Keep the existing [M5 record](m5-session-review.md) tied to its stated build.

Use a separate paper sheet per visit. Record only the release SHA, edition, device class, activity, case key, interval since the first visit and the categories below. Keep completed sheets private. Do not send or commit them. Use no names, recordings, screenshots of children, verbatim answers, tracking identifiers or site telemetry.

| Question | First visit | Later visit on an unseen case | Decision |
| --- | --- | --- | --- |
| Can the learner start and resume? | Finds the first answer and changes activity alone, with guidance, or stops | Returns to the intended saved question or needs help | If navigation still requires help, revise D12 before adding options. |
| Does the comparison explain the mistake? | Record skip, start, reveal or correction and whether the decisive condition was identified | Applies that condition independently, with a cue, after reveal, or leaves it unresolved | If a specific confusion recurs, revise the explanation and retest. |
| Can the learner choose the method? | Record whether a familiar example required a prompt | Identify the operation, both conditions and a minimal change in a new context | If direction or grouping still causes difficulty, compare two contrasting examples before adding further story types. |

Report counts with denominators, actual time between visits, assistance and missing observations. Separate a usability barrier from an arithmetic mistake. A skipped optional example alone says nothing about understanding. Require a recurring, identifiable difficulty and a reviewed contrasting task before proposing D10-style help for D7–D9. Without observations, leave this decision open. Keep QA13 B and curriculum approval separate.

## Workbook priorities

Address reliability, wording and access before extending the teaching tools. D16 questions about resuming work, learning from mistakes and choosing a method remain open. Technical checks can identify barriers, but only real visits can answer those questions.

| Priority | Stage | Depends on |
| --- | --- | --- |
| Published | [D17 · Site loading](#delivery-experiment) | Published D16 client and the D11–D15 return paths |
| Audited | [D18 · Generator audit](#d18-generator-audit) | D14 generator versions and D15 exercise choices |
| Reviewed in code | [D19 · Editorial review](#d19-editorial-review) | Verified mathematical cases from D18 and the three current editions |
| Browser checked | [D20 · Mobile and accessible use](#d20-mobile-and-accessible-use) | D12 layout, D17 loading states and D19 wording |
| Implemented | [D21 · Visual library](#d21-visual-library) | D2 explanations, D18 arithmetic and D19–D20 checks |
| Implemented | [D22 · Recall rules and formulas](#d22-recall-rules-and-formulas) | Reviewed D21 rules and the existing recall protections |
| Design only | [D23 · Future import architecture](#d23-future-import-architecture) | Existing content model, revision policy and figure ownership rules |

Use the [QA matrix](quality-assurance.md#verification-matrix) for the checks below. Keep D18–D23 in separate commits. These stages leave the 15 assessed skills, scheduled reviews and curriculum unchanged.

### Delivery experiment

**D17 · Optimize site loading (R4, QA04, QA06, QA11).** Keep the workbook links and saved activity summary available without loading the exercise code. Load that code when the learner opens the workbook. Use the [D17 measurement report](divisibility-delivery.md) to compare the local candidate with `aaf6e5f`. The D10 audit identifies the four routes. Its historical byte counts cannot replace a paired baseline.

Measure [Practice, Digits, Review and the workbook](divisibility-audit.md#saving-and-delivery) in clean English browser contexts. Use at least five cold runs per route **for each build** with the same browser, network and CPU settings. Report total encoded and decoded JavaScript bytes, largest decoded file, request count, median time to the first usable control and the range. Use the same control and timing boundaries for both builds.

Under `/math-for-kids/`, exercise direct entry, a path from a lesson, regular resume, Back and reload. Delay the workbook request, then fail it and retry. Check localized feedback and keyboard focus. Preserve the regular draft, the path step, a partial D10 response and a paused review. A failed load must leave a way back.

Adopt the split only if Practice, Digits and Review each avoid loading workbook exercise code and transfer fewer total bytes, the workbook stays usable under the project prefix and its median time to first interaction is at most 110% of baseline. Repeat noisy measurements before deciding. If the criteria fail, keep the previous loading behavior and record the reason.

### D18 Generator audit

The [audit record](divisibility-generators.md) gives the sampled seeds, boundary counts, exceptions and replay checks.

**Deliverable (QA03, QA05, QA11).** Produce a reproducible case matrix and a minimal regression example for each confirmed defect. Extend the [D14 sample](quality-assurance.md#better-rounds) with independent enumeration, direct division and bounded searches. Record generator version, seed, settings, position, expected and actual answers and coverage counts.

- Cover all 24 D1 selections, five activities, three levels and six positions. Include linked gaps, a forbidden leading zero, all legal digits, exact fits and single-zero misses for 100.
- Check every D3 intermediate set and intersection. In D4 include repeated tiles, zero, impossibility and both extrema. Check D6 and D10 against the chosen rules, D7 and D9 for zero and the nearest permitted change, and D8 for inclusive endpoints and empty, single and multiple solutions.
- Replay legacy and current versions, swaps and seed wrap. Compare both saved rounds. Confirm the same answers after reload. Report uncovered combinations explicitly. Resolve or flag every mismatch before relying on an affected case for teaching.

### D19 Editorial review

See the [three edition reviews](divisibility-editorial.md), including the correction to the D3 intersection, all six switch directions and outstanding fluent-speaker checks.

**Deliverable (QA03, QA09).** Keep an [editorial review](language-selection.md#editorial-review) for English, Ukrainian and Russian separately. Review each activity, explanation, path and transfer case from prompt through retry, including hints, spoken mathematics, diagrams, errors and return controls. Check the meaning of “all”, “either layout” and “smallest change” against the same worked arithmetic. Check inflections around zero, one and several objects.

For each edition record the case, wording issue, proposed correction and independent review status. Recheck all six language switch directions, with the same quantities and draft. Reject mixed wording, lost conditions and answer cues in any channel. Keep human review pending wherever only automated checks exist.

### D20 Mobile and accessible use

The [browser matrix](quality-assurance.md#d20-mobile-access) records the first-answer checks, return and remaining device work.

**Deliverable (QA02, QA04, QA08, QA09).** Extend the [layout checks](quality-assurance.md#workbook-recovery-and-layout) to all eight activities, the three paths, loading failures and return. Record the build, edition, viewport, input method and failing step. Cover 320, 360, 768 and 944 CSS pixels, 200% text, rotation, the software keyboard, touch, keyboard alone, reduced motion and grayscale.

Verify targets of at least 44 × 44 CSS pixels, no horizontal page overflow, visible focus, reachable answers, usable alternatives to dragging and one announcement per settled change. Test the jump to the task where the first answer is below the fold. Retest corrections on the affected setup. Report physical device and screen reader results separately from browser emulation.

### D21 Visual library

The [comparison activity](problem-practice.md#d21--compare-examples) covers all 16 tests with 36 authored examples.

**Deliverable (QA03, QA07–QA09).** Build on [D2](problem-practice.md#d2--explore-a-rule) to make all 16 divisibility tests available for interactive study. For each, connect a visual change to its calculation, invite a prediction and explain one passing and one failing example. For 12, contrast 24 with 18 and 20. Both tests pass for 24, only 3 works for 18 and only 4 works for 20.

Verify each example by direct division. Match the diagram, arithmetic and accessible description after each change. Require keyboard and touch operation, a still view and return to the original draft. Keep study examples separate from independent work and preserve the D17 loading checks.

### D22 Recall rules and formulas

See the [retrieve and apply flow](problem-practice.md#d22--retrieve-and-apply) and its disclosure and evidence boundaries.

**Deliverable (QA05, QA08–QA10).** Offer ungraded retrieval before showing a rule, formula or worked example. Ask the learner to reconstruct the missing relationship, then use it on a different number. For example, recall how to reconstruct a total from complete groups and leftover objects, then calculate a new total. Review the prompt for clues. Choosing a listed rule shows recognition. Calculating correctly on its own does not show that the learner recalled the rule.

Check a correct response, a plausible misconception, a blank, help, reveal, retry and return in each edition. Before disclosure inspect headings, diagrams, speech and accessible labels. Protect active C06, C11 and C15 recall under the [existing cue rules](spaced-repetition.md#protecting-recall). A reveal or repeat cannot establish independent recall. Any change to grading, intervals or achievements requires a separate decision.

### D23 Future import architecture

The [design walkthrough](divisibility-import-design.md) traces one invented problem, both placements, ordered illustrations and rollback. It leaves the running pilot unchanged.

**Design deliverable.** Describe how the [data model](data-model.md#authored-records) could preserve provenance, stable identities, revisions, language variants and [figure ownership](problem-practice.md#figure-ownership-and-recovery). Use invented records only. Leave the external collection untouched.

Walk through one problem in two placements, a shared diagram with ordered steps, a missing edition, a conflicting revision and a repeated submission of the same records. The design must show how to reject invalid references, avoid duplicate identities, preserve progress, recover from a failed update and run the pilot with no imported material. List unresolved decisions. Source access, content transfer, an importer and QA14 reconciliation all remain outside D23. [W15](implementation-roadmap.md#separate-collection-import) requires separate owner authorization identifying the sources and scope.

## Workbook expansion

**D24 through D29 are implemented in the [workshop](problem-practice.md#divisibility-workshop).** The baseline is `v0.1.0`. Use the [workshop checks](quality-assurance.md#workshop-checks) for release verification. These activities extend [W12 practice](implementation-roadmap.md#practice-and-challenges) within Divisibility and remainders. Each row builds on the previous delivery. This order applies to development. Learners can choose any available activity without earning points or unlocking a level.

### Interaction and mathematical checks

The examples below are original acceptance cases. Use independent calculations to check the cases shipped in each edition.

| Step | What the learner does | What to verify |
| --- | --- | --- |
| D24 · Independent gaps | Fill two places separately and find every number that passes the tests. Changing one place leaves the other intact. Equal digits are allowed. | For `2AB` divisible by 25, accept exactly 200, 225, 250 and 275 in any order. A linked control would miss 225, 250 and 275. For a two-digit `AB`, exclude 00. Preserve [linked gaps in D3](problem-practice.md#d3--combine-tests). |
| D25 · Construct numbers | Apply the same complete-list rule as D24. Build from allowed digits under explicit repetition and required-digit rules. Ask for the smallest, the largest or every solution. | With 0, 2 and 5 available for reuse, find three-digit numbers ending in 0 that contain 5. The full list is 250, 500, 520 and 550. The extremes are 250 and 550. Reject 220 and a leading zero. Preserve the existing one-use tile exercise. |
| D26 · Logical consequences | Decide whether a conclusion always follows. Explain a valid implication or enter a counterexample and check it against every condition. | A number divisible by 6 and 8 must be divisible by 24. It need not divide evenly by 48. Accept 24 as a counterexample to the second claim. Reject 12 because it fails the premise and 48 because it satisfies the conclusion. One supporting example cannot establish a universal claim. |
| D27 · Division with a remainder | Change the grouping and compare complete groups and loose objects. Find the fewest to remove or add from the same start. Reconstruct the total from the group size, count and loose objects. | With 38 objects in groups of 7, show five groups and three outside. Remove three to reach 35 or add four to reach 42. Check 7 × 5 + 3 = 38. Reject four groups and ten outside as unfinished. At 35 both changes are zero. |
| D28 · Sums and products | Use D27 grouping to predict how many stay outside when totals are added or multiplied. Find missing values within the stated range. | Grouping 10 objects in sixes leaves 4 outside. Grouping 14 leaves 2. Their sum leaves 0 and their product leaves 2. For 2 × □ leaving 2, both 1 and 4 work in the range 0–5. Require all answers when asked. |
| D29 · Several conditions | Find common divisors and common multiples. Combine tests and offsets in a stated interval. Compare each candidate with every condition. | For 12 and 18 the positive common divisors are 1, 2, 3 and 6. In 1–80 the common multiples are 36 and 72. Requiring two left over in both groupings gives 2, 38 and 74. Requiring two left over for 12 and three for 18 is impossible because the first total is even and the second must be odd. |

### Shared design and verification

D24 introduces the shared entry, case selection, answer, feedback and return controls. Add each subsequent activity to the same extension. Integrate changes to the activity list, navigation, shared drafts and language records in sequence. Keep calculations in the Math Engine, answer decisions in the Learning Engine and teaching copy in localized content. Follow the [design system](design-system.md#layout-and-focus) and [verification matrix](quality-assurance.md#verification-matrix).

| Area | Acceptance criteria for every step |
| --- | --- |
| Entry and return · QA04, QA06, QA11 | Open the extension from Practice and the workbook activity dialog. Keep [on-demand loading](architecture.md#divisibility-workbook-loading), the old workbook position, lesson paths and paused review intact. Switch cases, return and restore each draft independently. Exercise Back, focus return and reload after a confirmed save. Check the [D17 failure and retry paths](quality-assurance.md#workbook-delivery-checks). |
| Checking · QA03, QA05, QA07 | State the allowed digits, bounds and requested answer clearly. Distinguish blank input from zero and an explicit empty set. Compare complete lists without regard to order. A duplicate cannot stand in for a missing solution. Retain the proposed answer, explain a failed condition and allow correction. Keep worked answers out of the initial challenge. Match the diagram, arithmetic and spoken explanation. |
| Languages and recall · QA08, QA09 | Keep a draft per case. Preserve position, phase and language-independent numeric work on a switch, as in [the existing workbook](problem-practice.md#d3--combine-tests). Restore language-dependent responses only in their own edition. Render all wording, number formats and feedback in the selected language. Test English, Ukrainian and Russian independently and in all six switch directions. Keep [C06, C11 and C15](spaced-repetition.md#protecting-recall) free of term cues in titles, prompts, examples, diagrams, accessible names and speech, including after reveal. No language fallback. |
| Access · QA02, QA08 | Keep the question and its controls together. Follow the [D20 matrix](quality-assurance.md#d20-mobile-access) at 320, 360, 768 and 944 CSS pixels and 200% text. Check visible keyboard focus, touch targets of at least 44 × 44 CSS pixels, alternatives to dragging, reduced motion and legible results without color. |
| Free practice · QA10, QA11, QA13 A | Compare a synthetic profile before and after a mistake, success, reveal, retry and return. Only the intended practice state and chosen language may change. Leave all 15 skill histories, attempts, dates, term queues, review round and awards unchanged. |

For each step record the revision, case, edition, expected and actual answers, browser dimensions, input method and evidence of return. Run the [local checks](deployment.md#local-commands) and inspect the packaged client. Retest any discrepancy before accepting the step. Keep physical-device, screen reader, editorial and learner observations separate from automated evidence. The [shared release gate](#shared-release-gate) applies throughout.

## Math workshop

The owner approved the three proposed topics for [Math puzzles](problem-practice.md#math-puzzles). Open this activity from Practice at `/practice/puzzles/`. Keep the [divisibility workshop](#workbook-expansion) on its existing route. Learners can choose any available topic without finishing an earlier one. The [M6 decision](methodology-plan.md#m6--future-curriculum-options) still governs adding assessed topics. The [D23 design](#d23-future-import-architecture) grants no collection access or import approval.

Deliver D30, D31 and D32 in separate commits. D30 introduces the entry, topic and case selection, help, feedback and saved drafts. Integrate the next two topics in sequence because they share these controls and language records. Author at least four distinct cases per topic. Each case has one stable identity across English, Ukrainian and Russian. The examples below illustrate acceptance. Check the actual cases independently.

### D30 Combinations and order

Show a small set of distinct objects. Let the learner choose pairs and see which choices they have already made. Compare a team of two with a captain and a navigator chosen from the same three children. Swapping the children leaves the team unchanged and gives each a different job in the second task.

With A, B and C, the teams are AB, AC and BC. The role assignments are AB, BA, AC, CA, BC and CB, with the captain first. Exclude AA, BB and CC in both tasks. Compare the complete set in any listing order. AB, BA and AC still miss team BC. A correct count alone cannot show that every pair is present.

### D31 Logic grids

Let the learner mark a match, rule it out or clear the cell. Keep the row, column and current mark identifiable without color. Allow corrections. Check one match per row and column and every stated clue. Explain the deduction that forces a match or rules one out. Independently enumerate assignments and reject authored cases with zero or multiple solutions.

Three children each take a different kite marked with a star, moon or sun. A takes the star. B rules out the moon. Only the sun remains for B, leaving the moon for C. Swapping B and C still uses every kite once but breaks the second clue. Removing that clue leaves two solutions.

### D32 Geometry

Let the learner make a cut in a source figure, then select, turn and place the resulting pieces to construct a target. Check that the cut partitions the source and each piece keeps its shape under the permitted moves. Accept any arrangement that uses every piece exactly once and covers every target cell exactly once with no cells outside. A matching area alone is insufficient.

Cut a two-by-two square down the middle into two upright dominoes. Turn both a quarter turn to build a single row of four cells. Either piece can go first. Covering cells 1–2 and 2–3 uses the right total area but overlaps at 2 and leaves 4 empty. Reject that arrangement and allow a correction. Provide keyboard and tap controls for every operation, including cutting and rotating, without requiring a drag.

### Checks for all three topics

Use the [Math puzzle checks](quality-assurance.md#math-puzzle-checks) and the [shared release gate](#shared-release-gate) at each step.

- **QA03, QA05, QA07.** Derive legal pairs, assignments and placements in the Math Engine. Check the proposed response in the Learning Engine. Explain the failed condition, keep the work editable and reserve the worked solution for success or deliberate reveal.
- **QA04, QA06, QA11.** Check direct entry under the project prefix, return focus and reload after saving. Isolate drafts by stable topic and case IDs. Restore selections, marks and pieces by semantic identity, independent of translated labels and display order. Visit another case, change language and return. Preserve the mathematical work and the existing workbook and lesson drafts.
- **QA02, QA08, QA09.** Test each edition and all six switch directions. Use only the selected language for instructions, clues, diagrams, accessible names, feedback and solutions. Check visible keyboard focus, touch targets of at least 44 × 44 CSS pixels and usable controls at 320 CSS pixels with 200% text. Keep every operation available without motion or color.
- **QA10, QA11, QA13 A.** Compare a synthetic profile before and after a mistake, correction, reveal, retry and return. Leave the 15 assessed skills, attempts, dates, term queues, review round and awards unchanged. Record the revision, case, language, input method, viewport, expected and actual outcome and restored draft.

## Shared release gate

1. The architect maps the slice to the relevant [workbook](problem-practice.md#divisibility-practice) or [Math puzzles](problem-practice.md#math-puzzles) contract, [QA matrix](quality-assurance.md#verification-matrix) and data model. The developer implements only the authorized slice. The tester derives independent expected results. The reviewer checks the same tree and records unresolved risks.
2. Keep the Math Engine responsible for calculations, the Learning Engine responsible for decisions and reviewed content responsible for teaching language. Verify Ukrainian, Russian and English separately across controls, explanations, diagrams and speech. Do not mix languages or add translation drills.
3. Compare the 15 assessed skills, attempts, due dates, achievements and term queues before and after free practice. They must be unchanged. Preserve published identities. Use only newly authored material. [Collection import](implementation-roadmap.md#separate-collection-import) requires separate authorization.
4. For implementation run [local verification](deployment.md#local-commands), inspect the packaged client and record remaining physical device, screen reader and editorial checks. For an authorized release, report pull request checks, main verification, deployed SHA and hosted smoke separately.
