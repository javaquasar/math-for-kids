# Divisibility workbook development plan

**Progress since the [D1–D10 audit](divisibility-audit.md).** [D11 and D12](quality-assurance.md#d11-and-d12-publication) reached Pages at `61aa1d9`, [D13](quality-assurance.md#d13-publication) at `b830806` and [D14 and D15](quality-assurance.md#d14-and-d15-publication) at `b2afe6e` and `27e91f0` respectively. D16 is in preparation. The delivery experiment remains a proposal. Assessment and collection scope are unchanged.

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
| [Delivery experiment](#delivery-experiment) | R4 | D11 direct smoke | Keep or reject a loading change based on paired measurements |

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
| Make a gap informative | In each level 1 round for 2, 5 and 10, allow at most one all-digit case per gap activity. Ask why the position cannot change the result. For 100 include at least one failing number ending in a single zero in each “Yes or no?” and “Choose all numbers” round. |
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

**Preparation only.** No learner visits have been reported. Follow the [workbook session guide](divisibility-session-review.md) and [check the blank materials](quality-assurance.md#workbook-observation-kit) separately. Keep the existing [M5 record](m5-session-review.md) tied to its stated build.

Use a separate paper sheet per visit. Record only the release SHA, edition, device class, activity, case key, interval since the first visit and the categories below. Keep completed sheets private. Do not send or commit them. Use no names, recordings, screenshots of children, verbatim answers, tracking identifiers or site telemetry.

| Question | First visit | Later visit on an unseen case | Decision |
| --- | --- | --- | --- |
| Can the learner start and resume? | Finds the first answer and changes activity alone, with guidance, or stops | Returns to the intended saved question or needs help | If navigation still requires help, revise D12 before adding options. |
| Does the comparison explain the mistake? | Record skip, start, reveal or correction and whether the decisive condition was identified | Applies that condition independently, with a cue, after reveal, or leaves it unresolved | If a specific confusion recurs, revise the explanation and retest. |
| Can the learner choose the method? | Record whether a familiar example required a prompt | Identify the operation, both conditions and a minimal change in a new context | If direction or grouping still causes difficulty, compare two contrasting examples before adding further story types. |

Report counts with denominators, actual time between visits, assistance and missing observations. Separate a usability barrier from an arithmetic mistake. A skipped optional example alone says nothing about understanding. Require a recurring, identifiable difficulty and a reviewed contrasting task before proposing D10-style help for D7–D9. Without observations, leave this decision open. Keep QA13 B and curriculum approval separate.

## Delivery experiment

Measure the same four [cold entries](divisibility-audit.md#saving-and-delivery) on the same browser, network and CPU settings. Compare at least five fresh runs per route. Record total JavaScript bytes, largest decoded file, request count, median time to the first usable control and the range. Separate the small entry link from workbook code and evaluate loading the trainer on demand. Check direct deep links, Back, slow loading and a failed chunk followed by retry.

Adopt the split only if unrelated routes avoid trainer-specific code and transfer fewer total bytes, the workbook stays usable under the project prefix and the median first interaction there stays within 10% of baseline. Treat 10% as a proposed experiment budget. If variability obscures the result, repeat before deciding.

## Shared release gate

1. The architect maps the slice to the [workbook contract](problem-practice.md#divisibility-practice), [QA matrix](quality-assurance.md#verification-matrix) and data model. The developer implements only the authorized slice. The tester derives independent expected results. The reviewer checks the same tree and records unresolved risks.
2. Keep the Math Engine responsible for calculations, the Learning Engine responsible for decisions and reviewed content responsible for teaching language. Verify Ukrainian, Russian and English separately across controls, explanations, diagrams and speech. Do not mix languages or add translation drills.
3. Compare the 15 assessed skills, attempts, due dates, achievements and term queues before and after free practice. They must be unchanged. Preserve published identities. Use only newly authored material. [Collection import](implementation-roadmap.md#separate-collection-import) requires separate authorization.
4. For implementation run [local verification](deployment.md#local-commands), inspect the packaged client and record remaining physical device, screen reader and editorial checks. For an authorized release, report pull request checks, main verification, deployed SHA and hosted smoke separately.
