# Implementation readiness

The audit of revision `51e01e2` covered 19 Markdown files, 572 internal references, 37 Mermaid diagrams and 49 static studies. This follow-up resolves the design questions below. No application, approved content package, child observation or collection import is implied. Use the [implementation plan](implementation-plan.md#decisions-for-implementation) for pending owner and editorial decisions.

## Audit register

| Finding | Design decision | Proof still required |
| --- | --- | --- |
| A1 · Local answers | [One answer set per revision and check](data-model.md#answer-resolution), one definition per case and locale | W03 negative validation, W10 local matching, QA03 and QA09 |
| A2 · Out-of-order acceptance | [Separate QA06 and QA13 evidence](quality-assurance.md#phased-evidence) without weakening either gate | W05–W09 for controls and W13–W14 for observed outcomes |
| A3 · Exact fill | [C10](interactive-models.md#factor-pair-model) and [P03](problem-practice.md#checking-a-number) require equality. Seventeen items leave one space, eighteen fill the frame and nineteen leave one item outside. | W07, W09 and W12 with both controls, each reviewed language and spoken output |
| A4 · Repeated evidence | [Stable case equivalence](data-model.md#learner-records) preserves disclosure across routes, activities and cosmetic revisions | W03 identity review, W11 storage and W12 C10 to P03 regression |
| A5 · Case supply | [First lesson](#first-lesson) and [review inventory](spaced-repetition.md#building-the-queue) distinguish teaching, assessment, retry and later review | W03 content review and W11 exhaustion, recovery and due dates |
| A6 · Immediate copying | [Recent word cues](spaced-repetition.md#protecting-recall) delay independent recall in the selected language | W11 requires two distinct eligible skills in that language or the next local day. Verify awards in W13 and observe real recall in W14. |
| A7 · Screen coverage | [Navigation studies](information-architecture.md#navigation-studies) assign each missing surface to work and verification | Check actual layouts, failure recovery and keyboard return in W02–W11 |

The [architecture overview](architecture.md#how-a-learning-session-works) also distinguishes scene controls from answer drafts and places evaluation inside the adapter's transaction. Follow the [role handoff](implementation-agents.md#how-to-run-a-change) for scope, evidence and repair.

## First lesson

**Goal.** A child can explain why equal groups alone are insufficient when there are enough objects for one more complete round. Target only `division.explain-bound` under R2. Use a single reviewed edition. The [W03 candidate](data-model.md#sharing-package) uses lesson `sharing`, step `another-round`, card `C04` and check `can-stop`. It exercises the sequence below in English. A and B have separate equivalence groups. Neither study S nor guided C has an answer definition. Use the stable route shapes in the [screen inventory](information-architecture.md).

```mermaid
flowchart TD
    Lesson[Sharing step] --> Study[Study the completed groups]
    Study --> Prompt[Fresh C04 proposal]
    Prompt --> Draft[Choose a decision and reason]
    Draft -->|Ask for help| Clue[Keep choice and mark help]
    Clue --> Rule[Open R2 with a different example]
    Rule --> Restore[Restore case and focus]
    Restore --> Draft
    Draft -->|Check| Valid{Complete and available?}
    Valid -->|No| Recover[Keep draft and offer recovery]
    Recover --> Draft
    Valid -->|Yes| Grade[Record one decision]
    Grade --> Explain[Original picture then correction]
    Explain -->|Another try| Fresh[Different eligible case]
    Fresh --> Draft
    Explain -->|Return| Back[Restore lesson step and focus]
```

### Original example sequence

Each proposal accounts for all objects. The outside count can violate R2 in a mistake prompt. Only the corrected arrangement is a canonical division result.

| Case | Visible arrangement | Expected reasoning | Final check |
| --- | --- | --- | --- |
| Study S | 14 oranges, 3 plates of 4 and 2 outside | Two are too few for another round. Teach the condition. | 14 = 3 × 4 + 2 |
| C04 A | 17 oranges, 4 plates of 3 and 5 outside | No, four can go around once more. One will remain. | 17 = 4 × 4 + 1 |
| C04 B | 12 oranges, 3 plates of 3 and 3 outside | No, exactly one round remains. Zero is possible. | 12 = 3 × 4 + 0 |
| C04 C | 13 oranges, 4 plates of 3 and 1 outside | Yes, one is too few to give each plate one more. | 13 = 4 × 3 + 1 |

A and B are the scored first and fresh C04 cases. C is a contrasting teaching check for the stopping condition. Keep it guided unless the card inventory is expanded to support both decisions. The [paired mistake study](learning-cards.md#repair-a-common-mistake) illustrates the visual pattern. Do not copy its already disclosed quantities into A or B.

### Walkthrough and expected evidence

1. **Enter.** From `/learn/sharing/:stepId`, study S and activate Try one. Preserve the step, scroll and invoking control. Enter `/review/C04` with case A. A direct visit with no caller returns to Review. W05 keeps the active case through in-app navigation and starts a clean A on reload.
2. **Ask.** Show four equal groups and five outside. Ask “Can we stop sharing?” Offer “Yes, every plate has the same amount” and “No, we can give one more to every plate”. Use one combined choice. Keep the final count and corrected picture out of all prompt channels. An absent choice gets a local request for input and no score.
3. **Branch.** In a clean session choose No with its reason and check once for independent evidence. In a separate clean session select Yes without submitting. Ask “How many oranges do we need for one more round?” Open R2 with S, return to A, preserve Yes and focus, change to No and submit. The correct result is assisted. Help alone creates no attempt. In a third run submit Yes first. Keep the miss even after the explanation.
4. **Recover.** Resolve required uses before enabling grading without exposing hidden figures. Break the second required illustration in the explanation separately at validation and at runtime. Reject the faulty package. At runtime keep the original drawing and response, offer retry and block a new grade until the case is complete. A failure discovered after commit cannot undo or duplicate that attempt.
5. **Explain.** Show A as proposed, then distribute four of the five. Show one outside. Keep Replay and Return. A replay earns no independent credit. Offer B as the fresh boundary question and show the empty loop after submission. Use different authored cues and reviewed option IDs.
6. **Return.** Restore the exact originating step and focus. At W05–W06 keep results in memory. Do not display a durable save or a scheduled date. At W11 rerun each branch with persistent history. An assisted A on day zero schedules day one. A due independent B on day one schedules day four. Early B does not move the date and consumes that fresh case, so provide another unseen example for the due visit.

## Decision before implementation

W01 now has an npm lockfile, a shell and [reproducible checks](deployment.md#local-commands). Apply [ADR 0002](adr/0002-github-actions-and-pages.md) and report [activation prerequisites](deployment.md#first-activation) separately from CI results. W03 validates the original candidate independently of publication. For W05 the project architect and reviewer inspected the English S example, R2 and cases A and B including choices, clues, explanations, answer keys and ordered illustrations. The [manifest](../content/review.json) specifies their limited scope. See the [published paths](information-architecture.md#published-walkthrough). Human educational review for a pilot and review of later phases are separate. Retain the remaining [decision deadlines](implementation-plan.md#decisions-for-implementation) and [release blockers](quality-assurance.md#what-counts-as-complete). QA01 checks the specification. QA02–QA13 need working software and the stated evidence. W15 and QA14 remain separate.
