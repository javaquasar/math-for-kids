# Learning experience improvement plan

**Follow-up after W14 · 17 December 2026**

[Audit and screenshots](experience-audit.md) · [Roadmap](implementation-roadmap.md#pilot-readiness) · [Verification matrix](quality-assurance.md#verification-matrix)

**Stage 1 is published.** The [Pages verification](pilot-readiness.md#stage-1-publication) covers the C07 and dialog changes and the follow-up fix for starting a review from My progress. Stage 2 is implemented locally. Its [return checks](quality-assurance.md#stage-2-return-checks) cover all four findings. Stages 3–5 remain proposals.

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

For new practice runs and fresh review candidates, C01, C07, C09 and C10 use A → B → D → C → E → F. C07 requires Yes, No, No, Yes, Yes, No. The correct positions are 1, 2, 1, 1, 2, 2. Always choosing one position scores 3/6. Alternating Yes and No from Yes scores 4/6. The [compatibility rules](data-model.md#practice-edition-upgrade) preserve existing decisions.

### C07 · Check the reason behind the choice

- **Authoring.** In [the base inventory](../content/inventory.json) and [generated variants](../src/content/review-cases.ts), use the same pair of competing explanations for exact and non-exact cases. Example English choices are “Yes, every tile fits into a full row” and “No, at least one tile is outside a full row.” Both are claims to evaluate. Do not insert the actual spare count into just the correct option.
- **Order.** Decouple placement from the answer and avoid a repeating alternation. Keep a given case stable across refresh, draft restoration and retries. Preserve option IDs and the mapping to the saved response. Check C01, C09 and C10 for similarly predictable sequences.
- **Acceptance · QA03, QA05, QA08, QA09.** Inspect the rendered A–F choices in all three editions. For C07, a fixed first or second choice should succeed on only three of six cases. Also check the delivery order for a fresh profile. A learner alternating Yes and No on successive cases should no longer succeed six times. Preserve case identities and prior decisions when varying delivery. Verify one spare in F, two in B, three in D and none in A, C and E. Compare the picture, selected claim, accessible description, equation and explanation. Repeat after restoring a saved selection. Get each edition reviewed and update its reviewed content manifest before publication.

### Shared dialogs · Show the focused action

- Open Settings, solution confirmation, Pause and picture zoom with the keyboard. For long dialogs, focus a visible title first or scroll the safe initial action into view inside the dialog. Let the introduction wrap and keep the reveal action opt-in.
- **Acceptance · QA02, QA06, QA12.** At 320 × 480 with 100% and 200% root text, in each language, compare the focused element and its outline against both the viewport and the visible dialog bounds. Check first paint after focus settles, Tab, Shift+Tab and Escape. Restore the trigger, draft and help state on cancellation. Confirm that cancellation neither shows the solution nor records help. Repeat on an actual phone and with a screen reader.

## 2. Make every return predictable

**Stage 2 status.** The local candidate addresses A1–A4. Publication is a separate step. For each row, reproduce the [original sequence](experience-audit.md#reproduced-behavior) on the Stage 1 baseline `7d3c715`, then repeat the [return checks](quality-assurance.md#stage-2-return-checks) on the candidate. Keep the W14 audit as the historical comparison.

| Change | Implementation direction | Pass condition |
| --- | --- | --- |
| A1 · Current due date | Use the Learning Engine's current confirmed skill summary for the next action. Keep the saved event for its historical outcome, method and award. | P01, C05, Today and the skill detail agree on 3 May after the assisted answer. Keep the 1 May independent attempt. Test a later miss, pending save, reload and a changed language. Never show an obsolete next date when only a retry is available. QA10–QA13 A. |
| A2 · Two tabs | Reuse the guarded profile refresh on focus and visibility changes before offering stale work. Protect unfinished writes and pending events. | Without reload, both Today and Review show C05 due on 4 May after the other tab's save. Repeat with a write in progress. One event, one schedule change and no overwritten local draft. QA10–QA11. |
| A3 · Lesson round | Let the active lesson constrain all continuation choices. Keep the overall count visible. Offer a deliberate end to the lesson round before starting a general round. | After the last Sharing review, Today, Review and My progress cannot silently continue into Digits. After explicit completion, C12 remains available. Pause, reload and navigation preserve the remaining budget and retry gap. QA10, QA13 A. |
| A4 · Glossary warning | Check the active language's actual unfinished word case and the real referring screen. Keep the recent-word cue when a displayed title, diagram or description supplies a word. | Run all six language switch directions. A draft in the former language cannot divert ordinary lookup. Returning to that language restores the partial draft. A genuine in-card lookup still warns, Cancel returns to the same field and disclosure prevents immediate independent credit. QA09–QA11. |

## 3. Shorten the route from the question to the answer

Prototype on Sharing and C05 first. Preserve the existing type scale, rounded controls, high-contrast focus, generous touch targets and still-motion option. Compare the same language, case and device with the [measured baseline](experience-audit.md#visual-hierarchy-and-navigation).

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
| Learn and Sharing | Place a neutral **Terms and rules** link near the Learn heading. Group the model, guided explanation, terms and practice with short section links. Distinguish “Find how many are left” from “Explain when to stop.” | At 360 × 744 and normal text the reference entry is visible on Learn. Every card is reachable. If C04 lives outside the list, avoid an unexplained numbering gap. Section jumps preserve focus and drafts. |
| C05 on a phone | Keep the question, board and labelled field together. Let a learner choose to work with the oranges. Keep the full set of per-plate controls available by keyboard and touch, with state preserved on collapse. Avoid a fixed bar over the work. | At 360 × 744 with default text and the manual tools closed, show the complete board and answer field together at one scroll position in each language. At 320 px and 200% text keep the focused field reachable and provide a short way back to the same board. Check a real software keyboard. Never fill in the answer automatically. |
| Terms and rules | Align definition, picture and one annotated example. On the study side, point to the two loose oranges, mark the sides of a rectangle or connect the changed digit to its addend. Use a shape or line as well as color. | The spoken quantities must match the picture. Withhold the annotation and term on recall, including image descriptions. Offer a guided example after disclosure and reserve independent recall for an eligible fresh case. |

For C07, compare the idle choice rows in grayscale with a version using a stronger neutral outline. Keep the native radio, checked state and focus ring distinct. Ask where the learner would tap. If the boundary is needed to identify the control, meet the [3∶1 boundary target](design-system.md#color-and-emphasis).

Capture the revised first viewport and focused response at the four audited widths. Compare the heading, diagram and answer positions with the report. Allow vertical scrolling and keep targets at least 44 × 44 CSS px. Reject a layout that gains space by shrinking text, hiding help or changing keyboard order. Apply QA02, QA04, QA06, QA08 and QA09.

## 4. Test understanding with contrast cases

These are proposed authoring briefs for the current topic. Keep practice examples and scored checks separate. Use different, reviewed quantities for unseen checks. Preserve the [assessment method](problem-practice.md#comparing-an-explanation) and [cue and freshness rules](spaced-repetition.md#protecting-recall).

| Priority and goal | Teaching change | Evidence to collect |
| --- | --- | --- |
| First · C11 vocabulary | Use the row count and row length as the two numbers being multiplied. Ask for the role of each number. Review English A and every case that inherits its clue. | The clue points to multiplication without supplying the term. Test accepted forms per edition and unrelated words. Never ask for a translation. |
| First · C05 feedback | When the answer equals the amount per plate and differs from the remainder, ask “Did you count what is on one plate or what is outside?” Keep a generic retry for other misses. | For 11 on four plates, entering 2 preserves the miss, gives a useful question and withholds 3. Respect help tracking. Where quotient and remainder coincide, accept the correct value. |
| Next · Sharing boundary | Keep C04 focused on an oversized remainder. Add a separate contrast with four plates and 3, 4, 5 or 8 loose oranges. Ask when and why to stop. | Expect 0, 1, 1 and 2 additional full rounds, leaving 3, 0, 1 and 0. Check the equality case explicitly. Observe reasoning on a fresh arrangement. A P02 self-check stays self-assessed. |
| Next · Arrays | Extend the C10 case validator, diagram and explanation to show shortages. Use a 3 × 5 frame with 14, 15 and 16 tiles. | Capacity stays 15. Expect no, yes, no with one gap, exact fill and one spare. Verify counts, speech and one combined result. Preserve shared C10 and P03 case history. |
| Next · Digits | Keep C12's zero check. Contrast it with a three-nonzero-digit sum. Supplement single-winner comparisons with 234 and 264, then 244 and 254. Add a mixed pair and a new groups-of-three context. | The first pair has sums 9 and 12, both divisible by three. The second has sums 10 and 11, neither divisible. Require a reason beyond the last digit. Keep the sum hidden on C12 and visible on C15, which asks for its name. |

The current validators deliberately restrict C04, C10 and C12–C14. Before widening any contract, the architect should map each example to its teaching goal, eligibility and answer format. Retain the specialized original checks where the goal differs. Confirm a fresh supply after exposure, hints, misses and delayed reviews. Do not change the intervals based on simulated results.

## 5. Decide with learners

1. **Verify the candidate.** Record the SHA, language, viewport, input method and motion settings. Follow the [local checks](deployment.md#local-commands) and the [release criteria](quality-assurance.md#what-counts-as-complete). Use fresh synthetic profiles for automated tests. Keep the pilot separate from a release deployment.
2. **Observe first use.** Use the [private two-visit sheet](pilot-observation.md) with children aged 8–12. Ask one question at a time in the selected language. Observe which action they choose without coaching, what they point to in the picture, where they seek help and whether they can give a reason on an unseen case. Record help given and allow stopping.
3. **Observe a real return.** Use the same profile when possible. Record the actual elapsed time and last cue. Ask what to practise next, which skill changed and where to stop. Distinguish finding a quantity, naming a term and explaining a rule. Record independent, prompted and unfinished tasks separately by edition.
4. **Decide.** Repeat any failure on a fresh comparable case after repair. Keep a design only when required actions are accessible and the observed reasoning supports its goal. Revise recurring confusion. Record missing languages, devices and return intervals as open. Keep individual notes outside Git. Only anonymized findings belong in the decision record.

For each change, the developer supplies the scoped diff and regression tests, the tester independently repeats the scenario and the reviewer checks the final evidence. No part of this plan starts [W15](implementation-roadmap.md#separate-collection-import).
