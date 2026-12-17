# Learning experience improvement plan

**Follow-up after W14 · 17 December 2026**

[Audit and screenshots](experience-audit.md) · [Roadmap](implementation-roadmap.md#pilot-readiness) · [Verification matrix](quality-assurance.md#verification-matrix)

**Stages 1–4 are published.** The [first release](pilot-readiness.md#stage-1-publication) corrected C07, dialog focus and starting a review from My progress. The [second release](pilot-readiness.md#stage-2-publication) addressed the four return issues. The [third release](pilot-readiness.md#stage-3-publication) changed lesson entry, illustrated references and the C05 layout. The [fourth release](pilot-readiness.md#stage-4-publication) added teaching comparisons and fresh checks. [Stage 5](stage-5-evidence.md) still needs real visits.

## Order of work

| Order | Work | Evidence | Owner and exit |
| --- | --- | --- | --- |
| 1 · Before pilot sessions | Correct C07 and make dialog focus visible. These fixes can run in parallel. | [A8](experience-audit.md#a8--c07-rewards-a-position-and-misstates-a-quantity), [A5](experience-audit.md#a5--the-first-focused-control-can-be-invisible) | Content reviewer and developer. Tester verifies every C07 case and initial focus. |
| 2 · Before evaluating review behavior | Reconcile dates and tab refresh, preserve lesson rounds and isolate glossary navigation. | [A1–A4](experience-audit.md#reproduced-behavior) | Developer with architect review of round boundaries. Tester repeats each reported sequence. |
| 3 · Usability comparisons | Shorten the path to the model and response. Make the first action and terminology route clear. | [A6–A7](experience-audit.md#visual-hierarchy-and-navigation) | Architect and designer specify one change per comparison. Developer prototypes it. Tester checks reachability. |
| 4 · Teaching comparisons | Improve term cues, practise contrasts and test transfer within the current topic. | [A9–A10](experience-audit.md#teaching-and-assessment) | Mathematics and language reviewers check each edition. Architect maps changes to skills. |
| 5 · Decide | Observe a first lesson and genuine delayed return, fix issues and repeat with a fresh case. | [Observation sheet](pilot-observation.md) | Coordinator records the decision after independent review. |

Keep all instructions, explanations, examples, diagrams, accessible names and feedback in one selected language. Use existing stable skill IDs where the objective is unchanged. Review any new objective separately. Never let a display change, a translation or a replay create independent credit.

## 1. Make assessment and keyboard use reliable

**Stage 1 status.** The [packaged Chromium checks](quality-assurance.md#experience-regressions) cover all 18 C07 variants and four dialogs in each edition. Internal content review covers the three revised editions for development. Physical phone and screen-reader checks remain open. The original [audit](experience-audit.md) describes the W14 baseline.

In the original Stage 1 delivery order, C01, C07, C09 and C10 start with A → B → D → C → E → F. The [M2 delivery order](learning-cards.md#early-contrasts) moves C10 G earlier on new runs. C07 requires Yes, No, No, Yes, Yes, No. The correct positions are 1, 2, 1, 1, 2, 2. Always choosing one position scores 3/6. Alternating Yes and No from Yes scores 4/6. The [compatibility rules](data-model.md#practice-edition-upgrade) preserve existing decisions.

### C07 · Check the reason behind the choice

- **Authoring.** In [the base inventory](../content/inventory.json) and [generated variants](../src/content/review-cases.ts), use the same pair of competing explanations for exact and non-exact cases. Example English choices are “Yes, every tile fits into a full row” and “No, at least one tile is outside a full row.” Both are claims to evaluate. Do not insert the actual spare count into just the correct option.
- **Order.** Decouple placement from the answer and avoid a repeating alternation. Keep a given case stable across refresh, draft restoration and retries. Preserve option IDs and the mapping to the saved response. Check C01, C09 and C10 for similarly predictable sequences.
- **Acceptance · QA03, QA05, QA08, QA09.** Inspect the rendered A–F choices in all three editions. For C07, a fixed first or second choice should succeed on only three of six cases. Also check the delivery order for a fresh profile. A learner alternating Yes and No on successive cases should no longer succeed six times. Preserve case identities and prior decisions when varying delivery. Verify one spare in F, two in B, three in D and none in A, C and E. Compare the picture, selected claim, accessible description, equation and explanation. Repeat after restoring a saved selection. Get each edition reviewed and update its reviewed content manifest before publication.

### Shared dialogs · Show the focused action

- Open Settings, solution confirmation, Pause and picture zoom with the keyboard. For long dialogs, focus a visible title first or scroll the safe initial action into view inside the dialog. Let the introduction wrap and keep the reveal action opt-in.
- **Acceptance · QA02, QA06, QA12.** At 320 × 480 with 100% and 200% root text, in each language, compare the focused element and its outline against both the viewport and the visible dialog bounds. Check first paint after focus settles, Tab, Shift+Tab and Escape. Restore the trigger, draft and help state on cancellation. Confirm that cancellation neither shows the solution nor records help. Repeat on an actual phone and with a screen reader.

## 2. Make every return predictable

**Stage 2 status.** [Pages verification](pilot-readiness.md#stage-2-publication) passed on `86362e0`. Keep the [original sequences](experience-audit.md#reproduced-behavior) and [return checks](quality-assurance.md#stage-2-return-checks) as regressions when changing the entry experience.

| Change | Implementation direction | Pass condition |
| --- | --- | --- |
| A1 · Current due date | Use the Learning Engine's current confirmed skill summary for the next action. Keep the saved event for its historical outcome, method and award. | P01, C05, Today and the skill detail agree on 3 May after the assisted answer. Keep the 1 May independent attempt. Test a later miss, pending save, reload and a changed language. Never show an obsolete next date when only a retry is available. QA10–QA13 A. |
| A2 · Two tabs | Reuse the guarded profile refresh on focus and visibility changes before offering stale work. Protect unfinished writes and pending events. | Without reload, both Today and Review show C05 due on 4 May after the other tab's save. Repeat with a write in progress. One event, one schedule change and no overwritten local draft. QA10–QA11. |
| A3 · Lesson round | Let the active lesson constrain all continuation choices. Keep the overall count visible. Offer a deliberate end to the lesson round before starting a general round. | After the last Sharing review, Today, Review and My progress cannot silently continue into Digits. After explicit completion, C12 remains available. Pause, reload and navigation preserve the remaining budget and retry gap. QA10, QA13 A. |
| A4 · Glossary warning | Check the active language's actual unfinished word case and the real referring screen. Keep the recent-word cue when a displayed title, diagram or description supplies a word. | Run all six language switch directions. A draft in the former language cannot divert ordinary lookup. Returning to that language restores the partial draft. A genuine in-card lookup still warns, Cancel returns to the same field and disclosure prevents immediate independent credit. QA09–QA11. |

## 3. Shorten the route from the question to the answer

**Stage 3 status.** [PR #18 reached Pages](pilot-readiness.md#stage-3-publication). The [local Chromium comparison](stage-3-comparison.md) records the measured changes. Keep the [entry and layout checks](quality-assurance.md#stage-3-entry-and-layout-checks) as regressions. The changes still need review with learners.

```mermaid
flowchart TD
    Start[Today] --> State{What needs attention?}
    State -->|Pending save| Save[Resolve the save]
    State -->|Unfinished work| Resume[Resume the same step]
    State -->|Due| Due[Review within the active scope]
    State -->|First visit| Learn[Explore one picture]
    Learn --> Try[Predict and change one quantity]
    Try --> Explain[Explain what changed]
    Explain --> Check[Try a fresh case]
    Check --> Result[Feedback and next opportunity]
    Result --> Stop[Stop or choose another activity]
    Start -->|Optional| Library[Terms and rules]
    Library --> Example[Definition and highlighted example]
    Example --> Practice[Guided practice in this language]
```

This sketch covers the proposed entry experience. The [queue and save policy](spaced-repetition.md#review-decisions) still governs eligibility.

| Surface | Proposed design | Acceptance and comparison |
| --- | --- | --- |
| Today and Review | Give the recommended next step the only filled primary action in its section. Reduce the cover's competing action to a link. On an empty Review page, offer one suggested first lesson and keep stopping easy. | A first-time learner can reach Sharing in one action after language confirmation. In-page Back returns to the actual origin when known. A direct lesson link retains a useful parent. No compulsory round. |
| Learn and Sharing | Place **Terms and rules** beside the Learn heading. Let learners jump to the model, guided explanation, terms or practice. Describe C05 as finding how many are left and C04 as explaining when to stop. | At 360 × 744 and normal text the reference entry is visible on Learn. The Sharing list includes C01–C06 in order. A jump focuses the chosen section and preserves drafts and model state. |
| C05 on a phone | Keep the question, board and labelled field together. Let a learner choose to work with the oranges. Keep the full set of per-plate controls available by keyboard and touch, with state preserved on collapse. Avoid a fixed bar over the work. | At 360 × 744 with default text and the manual tools closed, show the complete board and answer field together at one scroll position in each language. At 320 px and 200% text keep the focused field reachable and provide a short way back to the same board. Check a real software keyboard. Never fill in the answer automatically. |
| Terms and rules | Align the definition with an [annotated example](language-selection.md#reference-examples). Offer one guided step on the same page. | The picture, spoken quantities and explanation agree. Showing the step earns no credit. Keep annotations and answer words out of recall prompts and descriptions. Independent recall needs an eligible fresh case. |

For C07, compare the idle choice rows in grayscale with a version using a stronger neutral outline. Keep the native radio, checked state and focus ring distinct. Ask where the learner would tap. If the boundary is needed to identify the control, meet the [3∶1 boundary target](design-system.md#color-and-emphasis).

Capture the revised first viewport and focused response at the four audited widths. Compare the heading, diagram and answer positions with the report. Allow vertical scrolling and keep targets at least 44 × 44 CSS px. Reject a layout that gains space by shrinking text, hiding help or changing keyboard order. Apply QA02, QA04, QA06, QA08 and QA09.

## 4. Test understanding with contrast cases

**Stage 4 status.** [Published on Pages](pilot-readiness.md#stage-4-publication) at `37ee117`. The [audit](experience-audit.md#teaching-and-assessment) found that a count of correct responses could hide gaps in reasoning. The following decisions keep the existing [skill targets](learning-architecture.md#card-coverage) and separate teaching from independent evidence. See the [local comparison and regression evidence](stage-4-comparison.md).

| Goal | What the learner does | Eligibility and answer format |
| --- | --- | --- |
| C11 · Name a factor | Use row count times row length to identify the role of each number. The English clue changes in A, C and E. | Recall the term in the active language. The [revision change](data-model.md#practice-edition-upgrade) preserves prior help. |
| C05 · Find the remainder | Enter the number left. If a wrong answer equals the amount per plate, ask which quantity the learner counted. | Keep the miss. A correction after this feedback counts as assisted. Other wrong numbers get the generic retry. |
| Sharing · Decide when to stop | Start with four oranges on each of four plates. Predict whether another full round fits with 3, 4, 5 or 8 loose oranges. Explain why. | Unscored. The totals 19, 20, 21 and 24 avoid C05’s scored distributions. C04 still tests an oversized remainder. P02 stays [self-assessed](problem-practice.md#comparing-an-explanation). |
| Arrays · Predict an exact fit | Compare 7, 8 and 9 tiles in a 2 × 4 frame. Identify an empty place, an exact fit and a spare tile. | Unscored. The separate lab still allows exploration with 17, 18 and 19 tiles in a 3 × 6 frame. |
| C10 · Check a frame | Check a 3 × 5 frame with 14, 15 or 16 tiles. | G–I each require a product and an exact-fit decision for one scored outcome. A and B keep their shared history with P03. |
| Digits · Compare sums | Add the digits of 356. Compare 234 with 264, 244 with 254 and 324 with 334. Explain how each sum determines divisibility. | Unscored predictions. C12 keeps its zero requirement. C14 retains the error based on the last digit. C15 shows the sum and asks for its name. |
| C13 · Apply the rule to tickets | Decide which of two ticket supplies can be packed in threes without leftovers. Compare 342 with 372, 352 with 362, 432 with 442 and 542 with 552. | G–J each require a single choice combining a conclusion and a reason about the two sums. Either, both or neither supply can work. |

In each lesson, the learner can expand an optional comparison and receive an explanation immediately after answering. These activities create no review evidence. The seven independent checks follow the original cases in ordinary practice and review. The [published inventory](learning-cards.md#contrast-cases) has 97 card cases per language. Use the [Stage 4 checks](quality-assurance.md#stage-4-contrast-checks) to inspect the mathematics, disclosure, review supply and upgrade paths. Apply the existing [freshness rules](spaced-repetition.md#building-the-queue) and review intervals. Learner understanding and transfer still require observation.

## 5. Decide with learners

**In progress.** The [Stage 5 evidence record](stage-5-evidence.md) separates technical checks from real observations. QA13 B remains open. See the [teaching audit](methodology-audit.md) and [follow-up plan](methodology-plan.md) before interpreting independent work. Record any previously revealed calculation as prior exposure.

1. **Verify the candidate.** Record the SHA, language, viewport, input method and motion settings. Follow the [local checks](deployment.md#local-commands) and the [release criteria](quality-assurance.md#what-counts-as-complete). Use fresh synthetic profiles for automated tests. Keep the pilot separate from a release deployment.
2. **Observe first use.** Use the [private two-visit sheet and printable adult guides](pilot-observation.md#before-each-visit) with children aged 8–12. Ask one question at a time in the selected language. Observe which action they choose without coaching, what they point to in the picture, where they seek help and whether they can give a reason on an unseen case. Record help given and allow stopping.
3. **Observe a real return.** Use the same profile when possible. Record the actual time since the first visit and since the last relevant practice or cue. Check for previous exposure across routes. Ask what to practise next, which skill changed and where to stop. Distinguish finding a quantity, naming a term and explaining a rule. Record independent, prompted and unfinished tasks separately by edition.
4. **Decide.** Repeat any failure on a fresh comparable case after repair. Keep a design only when required actions are accessible and the observed reasoning supports its goal. Revise recurring confusion. Record missing languages, devices and return intervals as open. Keep individual notes outside Git. Only anonymized findings belong in the decision record.

For each change, the developer supplies the scoped diff and regression tests, the tester independently repeats the scenario and the reviewer checks the final evidence. No part of this plan starts [W15](implementation-roadmap.md#separate-collection-import).
