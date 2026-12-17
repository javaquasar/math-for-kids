# Stage 4 · When the answer changes

This report records the local comparison against [Stage 3](pilot-readiness.md#stage-3-publication) at `d1bbdc3`. The [Stage 4 publication record](pilot-readiness.md#stage-4-publication) covers the release at `37ee117`. It addresses [A9 and A10](experience-audit.md#teaching-and-assessment). The aim is to see whether a learner can distinguish similar situations. A browser test can verify the response and explanation. Establishing what children understand still needs observation.

## Three activities without a score

Open the comparison in each lesson, choose an example and make a prediction. A response reveals the resulting picture and explanation. Reset returns focus to the first option. Changing examples keeps the choice of lesson. The saved view belongs to the selected language. No prediction consumes a review position or creates an attempt.

The linked captures show individual panels in Chromium at 360 × 744, with touch emulation and reduced motion. A panel may extend below the first viewport. At 320 × 640 and double root text, all three panels in all three languages fit the page width in the last example of each set.

| Sharing | Arrays | Digits |
| --- | --- | --- |
| ![Four loose oranges make one more full round](assets/stage-4/uk-sharing1.png) | ![Seven tiles leave one empty place](assets/stage-4/uk-arrays0.png) | ![The sums are nine and twelve](assets/stage-4/uk-digits1.png) |

- **Sharing.** Begin with four oranges on each of four plates. Compare [stopping immediately](assets/stage-4/en-sharing0.png), making one full round with four or five loose oranges, and [making two rounds](assets/stage-4/uk-sharing3.png). The final loose counts are 3, 0, 1 and 0. No C05 distribution is reused.
- **Arrays.** Keep the capacity at eight. Compare the gap above with [exact fill](assets/stage-4/uk-arrays1.png) and [one spare](assets/stage-4/ru-arrays2.png). The dashed empty place and the separate tray work without color.
- **Digits.** Start with [356](assets/stage-4/ru-digits0.png). The sum is 14. For pairs ending in four, compare both, [neither](assets/stage-4/uk-digits2.png) and [only the first number](assets/stage-4/en-digits3.png). The final digit alone cannot settle the decision.

## Separate scored checks

The [card inventory](learning-cards.md#contrast-cases) retains 15 skills and grows from 90 to 97 cases in each language. Open Review and advance through the original six examples with **Try another** after each explanation. Existing queue rules skip a case that has already supplied the solution.

| Check | What to verify |
| --- | --- |
| C05 | For 11 shared among four, entering 2 asks the learner to distinguish one plate from the loose oranges. The miss stays recorded. A subsequent correct response with this help is assisted. An unrelated error allows an unaided correction. |
| C11 | A, C and E in English now refer to row count and row length. Reopening a saved draft cannot display the old division clue. The submitted term is matched only within its language. |
| C10 G–I | Capacity remains 15. Supplies 14, 15 and 16 produce one gap, exact fill and one spare. Product and fit are one decision. P03 still uses A and B. |
| C13 G–J | Pack all tickets in threes. The two totals are 342 and 372, 352 and 362, 432 and 442, then 542 and 552. The correct reasons identify both, neither, only the first and only the second. The prompt withholds the sums. |

## How to repeat the checks

Use the [Stage 4 QA scenarios](quality-assurance.md#stage-4-contrast-checks) and [local commands](deployment.md#local-commands) with a disposable profile.

- [Lesson comparisons](../tests/e2e/lesson-contrast.spec.ts) exercise all eleven scenes in each language, including reset, saved state and the absence of scored attempts.
- [Card checks](../tests/e2e/contrast-cards.spec.ts) inspect the rendered quantities, accessible names and saved outcomes. [C11 upgrade](../tests/e2e/c11-upgrade.spec.ts) restores a synthetic older draft and switches editions.
- [Transfer and queue checks](../tests/unit/contrast.test.ts) exercise the answer sets, active-language cues, delayed review, exhaustion and a fresh retry. [Frame validation](../tests/unit/c10-contrast.test.ts) checks picture ownership and exact-fit arithmetic.

These results describe the internal preview. Human review of teaching language, physical-device and screen-reader checks, and observation of an actual delayed return remain open. No collection sources are included.
