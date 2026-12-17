# What the current mathematics checks can tell us

**Teaching audit · 17 December 2026** · [Proposed work](methodology-plan.md) · [Learning objectives](learning-architecture.md#card-coverage) · [Learner observations](stage-5-evidence.md)

**Repair the evidence for independent work first.** A learner can see a worked division in one problem and receive independent credit for its remainder in another. Separately, a link promises a fresh card even when the grader knows it was already shown. Fix both before using progress to judge transfer. Keep the current three lessons available for exploration and supervised observation.

## Scope and method

We reviewed the [published revision](https://github.com/javaquasar/math-for-kids/commit/ffc5b2c5b670af706283b1fba59ced761ce7194b), tree `0b0bdfa`. The [delivery run](https://github.com/javaquasar/math-for-kids/actions/runs/50038096806) passed 2,175 unit and 293 browser tests. Its 1,050-file digest matched the previous archive with only the revision marker updated.

- **Inventory.** We examined the packaged data for 15 skills and 97 cases in each of Ukrainian, Russian and English. Those 291 versions represent 97 mathematical cases. We compared scene values and response keys across editions, checked division results, array capacities, digit sums and divisibility decisions, and inspected the distribution of choices. The two array result formats were checked separately. No wrong computed result emerged from these checks. This was not a line-by-line human translation review.
- **Behavior.** We inspected the three lessons, reference and practice paths, review order and the three Garden club problems with two cases each. We reproduced the routes below in local Chromium at 360 × 744 in English using disposable profiles. We also exercised the term grader in all three languages. Browser results below apply to the tested routes and languages only.
- **Interpretation.** A predictable response is a shortcut a child *could* use. We have no observations showing how often children use it. A correct selection, an explanation produced before feedback and delayed recall are three different outcomes. [QA13 B](quality-assurance.md#pilot-review) remains open.

## 1. Two routes disagree about prior help

| Reproduction on a fresh profile | Observed result | Consequence |
| --- | --- | --- |
| Complete P02 A by comparing work and saving a self-check. Choose another case. On P02 B reveal the solution, then open P01 A and submit 2. | P02 B showed **17 = 5 × 3 + 2**. The two solution pictures were byte-identical. P01 A saved `independent` and `fresh: true`. | Changing the story and objective did not remove the supplied answer. The attempt cannot establish independent computation. |
| Reveal P03 A and wait for its tray picture. Open the Arrays lab at the default 18 tiles. Choose **Try a fresh card**. Enter 18 and No. | The link opened C10 A with the same 19 tiles and 3 × 6 tray. The single stored result was `assisted`, `fresh: false`, `exposed: true`. | Here the grade is correct. The invitation and selected case are wrong. |
| On a separate profile with a simulated 1 May date, enter only “No.” on P02 A, compare and report independent success. Inspect the skill history. | The entry displayed **On your own**, **Self-check** and the learner's declaration. The next date was 4 May. | The method label is truthful. The declaration alone cannot certify that a reason was given. This is a calibration risk, not a free-text grading defect. |

[Problem publication](../src/content/problem-publication.ts) supplies both stories. [Review evidence](../src/learning/review.ts) uses the skill history and equivalence ID. P03 explicitly reuses C10 A/B identities. P02 and P01 have different goals. [Lab links](../src/models-lab.tsx) and [card entry](../src/practice-card.tsx) filter model views without necessarily accounting for shared problem history. [Self-assessment](../src/learning/problems.ts) respects the learner's declaration.

**Test the direction of disclosure.** P02 A also shows the division needed by C05 C. C03 B and C05 C both use 14 divided among four. C03 A, C04 D and C05 D share 13 among three. The latter overlaps are candidates for inspection, not additional confirmed grading failures. A worked remainder may give away a later numeric answer. Knowing a remainder does not establish an explanation of the stopping rule. Do not merge these skills or give credit for one from the other.

## 2. Which decisions are actually sampled?

| Skill | Evidence in the current material | What to probe next |
| --- | --- | --- |
| C01 · Recognise a remainder | All six answers point to loose objects. The interactive region stays below the plates. | Change the layout while preserving the quantities and speech order. Ask what the selected objects represent. |
| C02 · Distinguish sharing roles | The two pictures exchange plate count and amount per plate. The question changes the requested role. | Ask which count stays fixed when the representation changes. Record the noun as well as the number. |
| C03 · Reconstruct a total | The six scenes include a zero remainder and positive remainders. A number is sufficient. | Ask the learner to point to each part of the multiplication and addition before revealing the equation. |
| C04 · Explain the bound | All six scored proposals allow exactly one more round. Choosing the negative response works every time in each edition. The lesson already offers zero, one and two rounds. | Ask for a decision on an unseen valid stop, an exact boundary and a case needing two rounds. Preserve the existing oversized-remainder objective. |
| C05 · Find the remainder | A wrong quotient can trigger useful feedback. Case B asks for “groups of four” with four plates and 12 objects. A round uses four, but a finished plate holds three. | Name the unit of a round. Check a zero value separately from an empty field and ask which quantity was counted. |
| C06 · Recall a term | The picture shows what remains. The typed word tests naming. | Observe an uncued return in the same edition. Separate an accurate count from successful naming. |
| C07 · Explain exact division | Three exact and three non-exact cases vary the position of the correct answer. The reason is supplied within the choice. | Ask for the reason before displaying options. Listen for a full row and nothing outside. |
| C08 · Recognise a factor pair | A pair of side lengths can be read from a picture, including a square. Both orientations are accepted. | Turn the rectangle and ask whether it represents a new pair. Generating every factor pair is a different objective. |
| C09 · Distinguish factor and multiple | In five of six cases, the statement beginning with the smaller value wins in all editions. | Hold the first value fixed across the alternatives. Vary which relationship must be identified. |
| C10 · Check a frame | A–F contain three exact fits and three surpluses. G–I add a shortage, exact fit and surplus. The product and decision are checked together. | Ask where the missing or spare tile would go. A correct No alone cannot distinguish the two errors. |
| C11 · Name a factor | The refreshed clue points to the multiplication roles. The card label still suggests a side or a number. | Use a neutral role label and verify that the child expects to type a word. |
| C12 · Compute a digit sum | Every case includes zero. A correct sum is identical whether zero was noticed or skipped. | Retain the numeric outcome. Ask the learner to account for every position on a separate teaching step. |
| C13 · Explain the test for three | A–F all have exactly one qualifying numeral. G–J cover both, neither, only the first and only the second. | Sample both and neither earlier. Ask for the reason before offering explanations. |
| C14 · Challenge a last-digit rule | The claim is wrong in all six cases. In A–F the qualifying numeral alternates first, second, first, second, first, second across editions. The correct option positions are 2, 1, 2, 3, 2, 3. | Contrast a correct conclusion reached for the wrong reason with a false conclusion. Ask for a counterexample. |
| C15 · Name a digit sum | The value is supplied by design. English accepts three forms, but a clue prescribes one word order. | Cue the operation without prescribing syntax. Keep separate evidence for computing and naming. |

Sources include the [English](../content/inventory.json), [Ukrainian](../content/inventory-uk.json) and [Russian](../content/inventory-ru.json) records, [generated variants](../src/content/review-cases.ts), [sharing proposals](../src/content/sharing-review.ts), [ticket decisions](../src/content/transfer.ts), [picture controls](../src/ui/card-figure.tsx) and [answer evaluation](../src/learning/practice.ts).

## 3. When will the learner see a contrast?

The [presentation order](../src/review-catalog.ts) changes some early positions but leaves G seventh. The [queue](../src/learning/review.ts) takes the first eligible fresh case. Under the [current intervals](spaced-repetition.md#pilot-settings), a learner who answers independently on every due date, with no extra practice, exposures, held cases or retries, gets the following opportunities for **one skill**.

| Opportunity | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Day from first success | 0 | 3 | 10 | 24 | 54 | 84 | 114 | 144 |
| C10 | A | B | D | C | E | F | G, first shortage | H |
| C13 | A | B | C | D | E | F | G, both | H, neither |

This is a deterministic example, not a forecast. Optional lesson comparisons can appear on day one. The [additional browser checks](../tests/e2e/contrast-locales.spec.ts) deliberately reveal earlier work to reach G. They prove reachability, not early exposure in normal review. Vary the sampling order before changing the intervals.

## 4. Language and answer format

The [term grader](../src/learning/practice.ts) trims, folds case in the selected locale and collapses whitespace. On C06, C11 and C15 in each edition, a canonical answer in capitals with surrounding spaces passed. Appending a full stop to the canonical term produced a miss in all nine combinations. Entering a bare 2 produced a miss on C06 and C11, but a format prompt without an attempt on C15.

Keep the selected-language rule. Decide how typing conventions should affect evidence before expanding accepted forms. A format reminder should not reveal a word, change the due date or count as a vocabulary failure. Do not accept another language or award a correct word for a number.

| Editing priority | Observation | Proposed editorial check |
| --- | --- | --- |
| C11 entry label | English says “Name a side”. Ukrainian and Russian ask for a number in a product. The required response is its role. | Ask for the mathematical name without supplying it in the label, link or accessible name. |
| C13 ticket prompts | Ukrainian and Russian use a singular question even when both or neither is correct. | Ask learners to decide for each class. Check all four combinations in one language at a time. |
| C15 English clue | “The first word” and “the second” fit only one of the three accepted phrasings. | Refer to the operation and its result without specifying word count or order. |

## 5. From a drawing to a reason

- **Sharing.** Both P02 examples require one extra round and leave two. The [solver](../src/math/problems.ts) enforces the one-round condition. P01 separates adding packs from sharing, but a familiar result can mask the computation. Keep the picture and let the learner identify what is being counted before help.
- **Arrays.** Both P03 cases repeat C10 A/B. They check overfill and exact fit. The shared identities are valuable for honest tracking. To test transfer, add a distinct shortage only after checking other exposures. A new picture of the same quantities is insufficient.
- **Digits.** The [lab](../src/models-lab.tsx) compares the numeral and its digit sum. The [calculation](../src/math/digits.ts) derives the remainder from the sum. A matching display illustrates the rule. It does not explain why the rule works. Let a learner unpack a hundred as 99 and 1, and a ten as 9 and 1. Ask which parts can already form threes and what remains to be grouped.
- **Prior exposure.** The [model policy](../src/learning/model-exposure.ts) requires every key of a pair to have been seen before treating the whole pair as disclosed. The [existing test](../tests/unit/model-exposure.test.ts) protects that policy. For a transfer observation, select a pair with **neither** number previously shown. Keep this stricter observation criterion separate from ordinary practice eligibility.

## Decision

Keep the existing models, single-language sessions, visible assessment methods and opportunity to stop. Repair incorrect independent evidence, then test whether children can predict, justify, transfer and remember. The [work plan](methodology-plan.md) separates those changes from new curriculum decisions. No real learner results, physical device results or screen reader observations were added by this audit.
