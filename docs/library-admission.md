# Library admission rehearsal

This [W49 paper review](library-quality-plan.md#w49) uses the library at W48 revision `92e6d13e13fdd14ac64fd0c2c693c72a16a0d137`. It covers four published cases, the three parents of six temporary examples and the six examples themselves. The rehearsal and its second review concern those records. The separate [W59 intake](#w59-tile-draws) applies the worksheet to two new temporary examples. Any import, generator or catalogue expansion requires its own authorization.

## Intake worksheet

Use one row per candidate and separate edition checks for Ukrainian (`uk`), Russian (`ru`) and English (`en`). Start with the [skill map](library-skill-map.md), the [clue decisions](library-quality-plan.md#w46-editorial-decisions) and the [figure contract](problem-practice.md#figure-ownership-and-recovery).

| Field | What the editor records |
| --- | --- |
| Goal and change | Name the primary mathematical action, prerequisite, answer unit and nearest existing case. State which givens or constraints changed and why the change makes the learner reason again. Keep source reconciliation private under [QA14](quality-assurance.md#problem-library-checks). |
| Domain and ambiguity | Write the legal inputs, operations, boundaries, and the convention for distinguishing answers. State the quantifier or optimization rule. Test one borderline or excluded answer. If another plausible reading changes the result, record a witness and repair the ambiguity before admission. |
| Answer and solution | Derive the answer from the domain before comparing the key. An existence claim needs a witness. One counterexample refutes a universal claim. An optimum needs a bound and an attaining example. A count needs exhaustive, disjoint cases or an equivalent no-duplicates argument. An impossibility or guarantee needs a proof that covers every legal case. The learner-facing explanation must support the same result. |
| Assistance and evidence | Check the first cue leaves a decision to the learner. Where staged help fits, move from a reminder to a next action and then a more specific clue. Compare checked feedback, reveal, solution and any spoken or visual cues against the current disclosure phase. Record the kind of help and what a checked result establishes. |
| Editions and figures | In each edition compare the prompt, units, bounds, accepted result, assistance, feedback and solution. Check the original figure, its description and any phase-specific uses. Record the case or variant key, owner and asset revisions, edition, phase, step, position and role of each use. Draw new artwork as needed and verify the art and description against the same givens. An incomplete required edition or figure blocks admission. |
| Identity and decision | Record retain, separate saved case, temporary example, revise or reject with a reason. State which draft and disclosure state the change can preserve. A wording repair can retain the ID and revision when the task and saved-state meaning agree. A material change requires a distinct ID or an explicit revision and migration decision. |

## Published case decisions

[ADR 0003](adr/0003-related-library-cases.md) assigns revision 1 IDs and separately saved work to both members of each pair. The present inventory follows [ADR 0004](adr/0004-foundation-practice.md). The pairs are reversible comparisons of changed constraints.

### M013 and M119

Both ask how many pieces the first player must remove to force a win. Two players alternate, taking 1–4 available pieces from one pile of 18. The picture's rows have no role in the rules. Backward reasoning and replies that total five work in both games. Changing who wins on the last move shifts the losing positions.

| Case and decision | Answer and guarantee |
| --- | --- |
| M013 · Retain the last-take-loses case | With one shell left, the player to move must lose. Piles of 2–5 can leave one. Inductively, after the player facing a pile of size 1 modulo 5 above one removes any legal amount, the other player can complete a pair of moves totaling five. The player who started that pair is again on turn facing a pile of size 1 modulo 5. All other piles can reach that losing class in one legal move. Take **2** to leave 16, then 11, 6 and 1. Openings 1, 3 and 4 let the opponent leave 16, 11 and 11 respectively. |
| M119 · Retain the separate last-take-wins case | A player facing no stars after a legal last move has lost. Piles of 1–4 allow an immediate win. From a positive multiple of five, each removal permits the complementary reply, eventually taking the last star. All nonmultiples can reach a multiple of five in one move. Take **3** to leave 15, then 10 and 5, and finish on the reply. Openings 1, 2 and 4 let the opponent leave 15, 15 and 10 respectively. |

The three editions agree on the removal range, terminal rule, unit and winning reply. M013's hint starts at one shell. M119's hint asks about replies from five stars. The solutions explain the complementary removal and address all other openings. Each revision 1 case owns its first original prompt figure and localized description. M013 shows three rows of six shells. M119 shows two rows of nine stars. Each description identifies a single shared pile.

### M050 and M120

Both ask for a count of **different five-digit numbers** using the multiset 0, 2, 2, 5, 8 once per tile. The two 2s are indistinguishable as digits. Leading zero would give fewer than five digits. Splitting by the final digit and then checking the leading digit avoids double counting. The parity switch changes the permitted endings and the count.

| Case and decision | Exhaustive count |
| --- | --- |
| M050 · Retain the odd case | Only ending 5 works. Beginning with 2 leaves three distinct middle digits, hence six orders. Beginning with 8 leaves two 2s and a 0, hence three orders by the zero's position. Total **9**. The number 20285 is one witness. Exclude 02285, which starts with zero. |
| M120 · Retain the separate even case | Ending 0 leaves four nonzero digits with two 2s, giving 4 × 3 = 12 positions for 5 and 8. Ending 2 leaves four distinct digits with three nonzero choices for the first, giving 3 × 6 = 18. Ending 8 gives six orders starting with 2 and three starting with 5, for nine. The disjoint endings give **39**. Together with the odd case this accounts for all 48 five-digit arrangements. |

In all three editions M050 implies the nonzero condition by asking for a five-digit number and states it in the solution. M120 makes that condition and the identical 2s explicit in the prompt. The hints direct attention to the first and last positions. Each solution makes the cases disjoint and accounts for every eligible arrangement. M050 has no illustration. The one-row tile grid and its localized descriptions belong to M120 revision 1 at the original prompt, first figure position.

The [published case drafts](data-model.md#related-problem-navigation) are keyed by ID. Following a comparison leaves the origin's answer, hint and disclosure state with that origin. Replacing the terminal rule under M013 or replacing odd with even under M050 would make the saved response and checked or revealed state describe a different task. The new rules have their own drafts under M119 and M120. Comparing or checking these library cases creates no assessed attempt or scheduled review.

## Temporary example decisions

These are applications of the parent method after a correct check or an explicit solution reveal. The parent retains its revision 1 public ID. Each example has its own key, givens, answer and three-step explanation. The `uk`, `ru` and `en` prompt and solution editions agree on the domains, boundaries and calculations below. See the [records](../content/library.json), [localized prompts and figures](../src/content/library-variant-content.ts), and [answer helper](../src/math/library-variants.ts). The derivations below use the questions and domains before comparing the stored keys.

### M045 · Use place value and carries

For multiplier `m`, find the digit `A` in `AB × m = BAC`. `A` and `B` range from 1 to 9, `C` from 0 to 9, and all three are distinct. Place value gives `10(m-1)A = (100-m)B+C`. For each `B` from 1 through `floor(99m/100)`, find the multiple of `10(m-1)` in the ten integers starting at `(100-m)B`. Keep only valid digits.

| Case and decision | Changed given and independent check |
| --- | --- |
| M045 · Retain the parent | For `m=6`, `B` is 1–5. Only `B=1` places a multiple of 50 in its interval, giving `50A=100` and `C=6`. The unique valid equation is 21 × 6 = 126, so **A = 2**. |
| M045-v1 · Keep as temporary | For `m=3`, `B` is 1–2. The intervals 97–106 and 194–203 give `A=5` and an invalid `A=10` respectively. The unique valid equation is 51 × 3 = 153, so **A = 5**. Neither candidate `B` sends a carry. |
| M045-v2 · Keep as temporary | For `m=9`, `B` is 1–8. The smallest nonnegative `C` needed for divisibility by 80 is respectively 69, 58, 47, 36, 25, 14, 3 and 72. Only 3 is a digit. The unique equation is 87 × 9 = 783, so **A = 8**. Multiplying the ones by 9 sends a carry of six. |

The parent's hints progress from the repeated B to bounding the hundreds digit and then checking the carry. The walkthrough is available before the solution and the method review afterwards. The examples' three-step solutions respectively explain the absence and presence of a carry. The first prompt figure for M045 revision 1 uses multiplier 6. The first prompt figures at positions 1 and 2 in that parent's example list belong to M045-v1 and M045-v2 respectively. Their visible multipliers and localized descriptions use 3 and 9 with the same column alignment. Each figure shows the question, leaving the digit assignment for the learner.

### M081 · Find the first total with the required leftovers

The total `N` is an integer strictly above the stated threshold. For each of three group sizes, make as many full groups as possible from the same `N`. Exactly `r` items remain each time, so `0 ≤ r <` every group size. The task asks for the **least** such total. All three group-size sets here are pairwise coprime. A valid total is `N=r+kL` for a nonnegative integer `k`, where `L` is the product of the sizes and hence their least common multiple. The last excluded candidate and the next candidate prove minimality.

| Case and decision | Changed givens and independent check |
| --- | --- |
| M081 · Retain the parent | Sizes 3, 4 and 7, `r=2`, `N>100`. `L=84`, so 86 is too small and **170** is first. `170-2=168` fits all three sizes. |
| M081-v1 · Keep as temporary | Sizes 2, 3 and 5, `r=1`, `N>80`. `L=30`, so 61 is too small and **91** is first. `91-1=90` fits all three sizes. |
| M081-v2 · Keep as temporary | Sizes 3, 5 and 8, `r=2`, `N>150`. `L=120`, so 122 is too small and **242** is first. `242-2=240` fits all three sizes. |

The parent's reminder restates both conditions, the next hint sets aside the two leftovers, and the most specific hint starts the search at 105 in steps of seven. A checked 86 prompts a separate threshold check. The walkthrough and method review connect the common multiples and the threshold. In each example the solution sets aside its own remainder, finds its own period and adds the remainder back. The threshold is applied to the total, so comparing the grouped count alone uses the threshold minus `r`. All three tasks are text-only.

### M090 · Count repeated exact divisions

Multiply the consecutive integers from 1 through `N`, inclusive. Each step divides the current product by the same prime `p` and must leave an integer. The answer is the largest possible number of successive divisions. Each multiple of `p^j` supplies one factor for round `j`. Counting those factors across the product proves both that the stated number of divisions is possible and that the next is impossible.

| Case and decision | Changed givens and independent check |
| --- | --- |
| M090 · Retain the parent | `N=32`, `p=5`. Six multiples of 5 contribute once and 25 contributes one more. `125>32`. Total **7**. |
| M090-v1 · Keep as temporary | Lower `N` to 29 and keep `p=5`. There are five multiples of 5, one extra contribution from 25 and none from 125. Total **6**. |
| M090-v2 · Keep as temporary | Use `N=28` and `p=3`. There are nine multiples of 3, three multiples of 9 and one multiple of 27. `81>28`. Total **13**. |

The parent's reminder counts one contribution per multiple of five, the next hint asks for a number that allows two divisions, and the most specific hint asks the learner to list and retest the multiples. Its feedback after a checked 6 points back to the second division. The walkthrough and method review return to first and higher powers. The two example explanations count at least one division per eligible factor and account for all higher powers. All three tasks are text-only.

Changing a parent to any of these example givens would invalidate its saved number and disclosure state. [W30 draft rules](data-model.md#problem-library-drafts) keep the six examples separate from catalogue records and from each other. A switch between examples and closing the panel preserve work during the current visit. Retrying one clears just that example. Retrying the parent, leaving it, switching language or reloading discards both temporary responses. Each example keeps its own solution hidden until a correct check or an explicit request. A correct example response after the parent solution is practice after exposure. It creates no durable attempt, mastery credit or queue entry. The 18 temporary presentations are additional to 123 catalogue IDs, 369 base presentations and 111 illustrated base presentations from 37 owners.

## Rejection rehearsal

These five hypothetical submissions are changes for a paper decision only.

| Proposed submission | Decision and evidence | Repair before resubmission |
| --- | --- | --- |
| Give the M050 task a new catalogue ID with a different story and the same odd-number question. | Reject as duplicate. The multiset, domain, parity, counted objects and partition into six plus three are identical. | Keep one identity if the copy is equivalent. A new task needs a mathematical change with a reason and a fresh proof. |
| Remove “more than 80” from M081-v1, still asking for the smallest and keeping 91. | Reject for missing bound. 31 already leaves one outside for every group size and has full groups in every size. If zero full groups are allowed, 1 also meets the remainder rules. Both are below 91. | State the strict bound in each edition and verify minimality against it. |
| Make a draft derived from M045-v1 ask for multiplier 9 with answer 8, while retaining the v1 three-step explanation. | Reject stale reasoning. A bound of 297 and the witness 51 × 3 = 153 apply to multiplier 3. The current question needs 87 × 9 = 783 and a carry of six. All three editions could share the same stale calculations and still agree on the numeric sequence across editions. The answer helper could also accept 8 for multiplier 9. Read the actual solution against the new prompt. | Bring the complete explanation and any figure or cue into agreement with the proposed givens. Review duplicate status against M045-v2 before admission. |
| Put the M119 original star grid in M013's prompt figure position. | Reject the wrong figure use. Two rows of nine stars conflict with the shell case and its three-row description. Updating the description alone would leave the wrong objects and owner. | Resolve the original figure and same-edition description owned by M013 revision 1. Review the rendered figure and wording together. |
| Omit the Ukrainian solution for M090-v1 while keeping the other editions. | Reject an incomplete edition. The Ukrainian prompt needs its own explanation of five first contributions, the extra from 25 and the total of six. | Supply and review all three Ukrainian steps, including the upper boundary for another factor. |

## Future generator requirements

A future proposal needs an explicitly reviewed finite parameter space. The [current schema](../src/content/library-publication.ts) provides useful outer bounds for these three families. Check the parameter grammar first, including types, enumerated choices and bounds. Then check mathematical validity and teaching value. The schema bounds alone do not ensure a usable example.

| Family | Finite domain and checks to require |
| --- | --- |
| Digit product | Integer multiplier 2–9. Check all 72 ordered pairs of distinct nonzero `A,B`, derive `C` and validate the resulting equation. Reject zero or multiple valid assignments and tasks where the requested reasoning step disappears. |
| Equal groups | Integer threshold 10–500, three distinct sizes 2–12 and integer leftover 1–11 smaller than every size. If the planned explanation multiplies the sizes, require pairwise coprimality. Otherwise use the least common multiple `L`. The first valid total must occur in the next `L` integers above the threshold, so the check can stop there. Check the preceding candidate and require actual full groups for the chosen learning goal. The current prompt copy assumes fixed singular or plural forms, such as “1 bead” in the first example. Other values require review of noun and verb agreement in each edition even when the arithmetic passes. |
| Successive divisions | Integer endpoint 5–150 and divisor 3 or 5. Count prime powers through the endpoint and stop at the first one above it. For practice with repeated contributions require the square of the divisor to occur in the product range. |

- Pin the template and its version, the ordered parameter domains and the selection order. For seeded selection also store the seed and algorithm version. Record the resulting tuples and the decision for each. The same inputs must give the same order and results. Enumerate without replacement or use a finite attempt budget, then report exhaustion if too few eligible examples remain.
- Check every candidate with an oracle that can be reproduced independently of the prompt and explanation. Reject invalid or ambiguous domains, contradictions, unwanted multiple answers, trivial shortcuts that bypass the goal, and scenarios where the expected teaching step is absent.
- Compare a canonical signature of the mathematical givens, constraints and requested result with the approved library, parent, siblings and other candidates. Normalize irrelevant presentation choices, such as a reorder of group sizes when their order plays no role. A matching answer alone does not establish a duplicate. Apply the separate current parent-and-sibling distinct-answer check when proposing a pair in the existing W30 format.
- Apply the same edition, proof, hint and figure review to generated candidates before assigning a public ID or admitting a temporary example. Keep the candidate's provenance and the source reconciliation under the [QA14 boundary](quality-assurance.md#problem-library-checks).

## Second review

The math-tester and math-reviewer independently reproduced the four published answers, the three parent answers and all six temporary answers from the prompts. Both also rejected all five hypothetical submissions. For a repeat review, use the same revision and read each prompt and owned figure before looking at its key or the decision tables. Derive the two sets of winning openings, enumerate the tile arrangements without labeling the two 2s, and solve each parent and example. Compare all three editions and phase-specific assistance with the solved task. Decide the five hypothetical submissions independently, then compare the evidence and record any disagreement by case and edition. [QA22](quality-assurance.md#related-problem-checks), [QA29](quality-assurance.md#related-example-checks) and [QA43](quality-assurance.md#library-audit-checks) define the evidence to record. A paper rehearsal establishes the specified mathematics and editorial decisions. Browser runs and learner observations have separate evidence.

## W59 tile draws

**Decision.** Admit two authored, temporary examples under M068 revision 1. The [W58 baseline](deployment.md#w58-publication-record) gives this level 1 Logic problem one hint and a solution. In [all three original editions](../content/library.json), the hint asks how many tiles can be drawn while keeping every shape below three. The solution gives a largest such draw and proves that the next one forces a triple. Keep that question, hint, solution and saved work unchanged.

**Goal and domain.** Practise grouping by shape and counting how long a match can be avoided. Draw whole tiles blindly, keeping each one out. Every listed shape has at least three tiles. Ask for the least number of draws that guarantees at least the target count of **some** shape in every possible draw order. The answer counts drawn tiles. A match can appear earlier by luck. Naming a particular shape in advance changes the question. For example, with three tiles of each of four shapes, the first nine could all be from the other three shapes.

| Owner or example | Change from M068 | Largest draw without a match | Why the next draw forces one |
| --- | --- | --- | --- |
| M068 · Retain | Five shapes, target three | Draw two of each. All 10 tiles can be held without a triple. | Avoiding a triple allows at most two per shape, so **11** forces a third. |
| M068-v1 · Admit at position 1 | Reduce the number of shapes to four. Keep the target at three. | Two of each give 2 + 2 + 2 + 2 = 8. | Without a triple, at most two per shape are possible. Any **9** tiles exceed that limit. |
| M068-v2 · Admit at position 2 | Keep all five shapes. Reduce the target to two. | One of each gives 1 + 1 + 1 + 1 + 1 = 5. | Without a pair, at most one per shape is possible. Among any **6** tiles a shape must repeat. |

Each largest draw is possible with the minimum stock and bounds all larger stocks as well. The first change affects the number of groups. The second affects the limit in each group. The answer six also occurs in M069, where the learner counts different pictures given a guarantee. The requested quantity and constraints differ.

### Edition handoff

The source review compared each [localized prompt](../src/content/library-variant-content.ts) and its three [solution steps](../content/library.json) with the decisions above. All six prompts ask for the minimum, specify blind draws without replacement and promise at least three tiles **per shape**. Each solution gives a possible draw, a bound and the minimum. The examples have no figures, hints or walkthroughs. Check rendered wording, feedback and accessible descriptions separately under [QA58](quality-assurance.md#checking-tile-guarantees).

| Example | Edition | Prompt check | Solution check |
| --- | --- | --- | --- |
| M068-v1 | uk | The box changes to four shapes. The target stays at three. | Taking two of each gives eight. Nine guarantee three alike. |
| M068-v1 | ru | The three tiles must share one of the four shapes. | Two per shape is the limit. Eight can miss and nine must succeed. |
| M068-v1 | en | The goal is still three alike, now among four shapes. | Eight can be split evenly. Any nine exceed two per shape. |
| M068-v2 | uk | The box keeps five shapes. The new target is two. | One of each gives five. Six guarantee two alike. |
| M068-v2 | ru | The goal is two alike among five shapes, with at least three available per shape. | One per shape is the limit. Five can miss and six must succeed. |
| M068-v2 | en | The five shapes stay the same. A pair now suffices. | Five can all differ. Any six include a pair. |

**Identity and help.** Replacing the original givens would invalidate a saved 11 and its disclosure state. Open [related examples](problem-practice.md#related-examples) only inside a visible parent solution after a correct check or an explicit request. An incorrect number leaves the reasoning for the learner. A correct check or a requested reveal shows only the selected explanation. Apply the [W30 visit rules](data-model.md#problem-library-drafts). Checking a number after seeing the method gives no independent proof or review credit.

The six original examples and this pair give eight examples in each language, or 24 presentations in addition to the 369 catalogue presentations. The 123 public IDs and 37 original figure owners stay fixed. Record [QA58](quality-assurance.md#checking-tile-guarantees) results separately by key and edition. This admission covers no new saved case, source import or generator.
