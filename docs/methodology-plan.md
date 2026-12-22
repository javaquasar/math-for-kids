# Teaching improvement plan

**Plan · 17 December 2026** · [Audit and reproductions](methodology-audit.md) · [Current pilot](improvement-plan.md#5-decide-with-learners) · [Assessment rules](learning-architecture.md)

**M1 was published through [PR 21](https://github.com/javaquasar/math-for-kids/pull/21).** See the [worked results and lab entry rules](spaced-repetition.md#worked-results-and-lab-entry) and [verification scenarios](quality-assurance.md#independent-evidence). M2 was published through [PR 22](https://github.com/javaquasar/math-for-kids/pull/22). M3 reached Pages through [PR 23](https://github.com/javaquasar/math-for-kids/pull/23) and [PR 24](https://github.com/javaquasar/math-for-kids/pull/24). M4 reached Pages through [PR 25](https://github.com/javaquasar/math-for-kids/pull/25). The [technical checks](quality-assurance.md#explaining-a-decision) cover the interactions. The [M5 session record](m5-session-review.md) identifies the published build, adult materials and missing observations. M6 is a separate curriculum decision. This plan authorizes no implementation, collection import or deployment.

## The learning sequence to test

```mermaid
flowchart TD
    Start["One goal in the chosen language"] --> Predict["Predict before a clue"]
    Predict --> Model["Point to the relevant quantity or relationship"]
    Model --> Reason["Give a reason in the child's own words"]
    Reason --> Check["Check one previously unseen case"]
    Check -->|Independent| Later["Return after a real delay"]
    Check -->|Help needed| Help["Show one cue and record the support"]
    Help --> Guided["Try supported work, then pause or return later"]
    Guided --> Later
    Later --> Recall["Recall a name, compute or explain as separate tasks"]
    Recall --> Decide["Choose the next skill or stop"]
```

This is a teaching sequence across visits. A learner may stop at any point. Do not require speech recording, typing a proof or completing every step in one sitting. The diagram does not change the [review policy](spaced-repetition.md#pilot-settings). Keep one active edition throughout a task, including feedback, speech and references.

## M1 · Repair independent evidence

**M1 · QA03, QA10–QA13.** The architect specifies which displayed facts answer a later question. The developer implements this in the existing Learning Engine and content records. The tester reproduces [both routes](methodology-audit.md#1-two-routes-disagree-about-prior-help) before and after the change.

| Work item | Change | Required proof |
| --- | --- | --- |
| M1a · Worked answers | Inventory worked results across lessons, cards, references and problems. Prefer fresh, non-overlapping quantities for new cases. For legitimate overlap, record which later decision a revealed result supplies. Record actual display or speech, never a background load. | P02 B solution → P01 A and P02 A solution → C05 C cannot earn fresh independent credit on the exposed calculation. An unrelated distribution with the same final number stays eligible. Opening an unanswered prompt does not reveal the result. |
| M1b · Fresh-card links | Use the same eligibility decision for the lab invitation, destination and final grade. Give a saved run or reserved round its established precedence. Recheck on arrival if history changes. | P03 A reveal → Arrays lab skips C10 A when promising fresh work. Repeat after A+B, after reload, in a second tab and after switching editions. With no fresh case, offer clearly labelled supported practice or a stop. |
| M1c · Historical evidence | Keep existing event IDs, skill identities and attempts. Define how confirmed prior disclosures can be reconstructed without guessing at missing history. State any remaining uncertainty in the pilot report. | Reopen old profiles and interrupted comparisons. Preserve unrelated due dates, drafts and language-specific cues. Replaying a write adds no second attempt or award. |

Do not merge the skills for computing a remainder and explaining a stopping decision. A disclosed result can constrain later evidence without transferring credit. Preserve P03/C10 equivalence, the exception for comparing one's own work and the existing [recovery contract](spaced-repetition.md#saving-and-recovery). A persistent schema or scheduling change requires its own reviewed migration decision.

## M2 · Sample contrasting decisions early

**Local implementation · QA04–QA10 and QA12.** The [delivery order](learning-cards.md#early-contrasts) uses the current scored bank. The new [Garden club comparisons](problem-practice.md#optional-comparisons) are unscored. See [verification](quality-assurance.md#early-contrast-checks) and [compatibility](data-model.md#m2-delivery-and-saved-answers). Learner observation is still pending.

| Target | Smallest useful change | Acceptance check |
| --- | --- | --- |
| C10 and C13 | Try C10 A, B, G and C13 A, G, H as the first three eligible opportunities on an unused profile. Keep the remaining eligible cases reachable, including the opposite one-sided answer. | On an uninterrupted fresh path the first three include spare, exact and gap for C10, and one, both and neither for C13. Compare direct practice and scheduled review. Under prior exposure, skip ineligible cases. Do not reorder a paused attempt or change the intervals. |
| C04 and P02 | Keep the current oversized-remainder task. Adapt the [existing unscored comparison](../src/content/contrasts.ts) with 3, 4, 5 and 8 loose oranges for four plates. Collect a stop-or-continue decision before showing the reasons. Ask for the number of rounds separately. | Always choosing No fails on the valid stop. Check the final amounts, objects outside, narration and explanation. The one-round solver must not silently grade the new cases. Review the objective and validator before adding scored variants. |
| C01 and C09 | Vary the location of loose objects while retaining unambiguous groups. Start both factor statements with the same number and vary the relation. | A fixed screen region or smaller-first rule cannot identify the correct answer across the set. Check the corresponding touch targets and keyboard and spoken choices. |
| C14 and P03 | Break the alternating numeral pattern. Challenge the use of a last digit even when the conclusion happens to be true. Add a genuinely unseen shortage to the tray comparison. | Ask for a reason before feedback. Verify that too few and too many remain distinguishable in the picture and description. Keep product and exact fit as one submitted outcome. |

Preserve case IDs, previous delivery orders for active drafts, selected language and equivalence groups. Review answer distribution by **delivered order** as well as by case ID. Shuffling alone cannot fix a constant logical answer.

## M3 · Make words and instructions precise

**Can run alongside M2 after M1 · QA03, QA05, QA09.** A mathematics reviewer and an editor for each edition should review the [language findings](methodology-audit.md#4-language-and-answer-format) separately. Each reviewer sees the entire single-language journey.

1. Clarify rounds versus amounts on a plate in C05 B. Explain both conditions for exact fit in C10. Use a question about each class in C13 so no singular answer is implied.
2. For C11, ask for a name rather than a side length. For C15, use an order-neutral clue. Check the question, progress link, accessible name, glossary return and feedback for premature disclosure.
3. Use the same [format policy](learning-cards.md#response-rules) on C06, C11 and C15. Request a word or phrase for empty or numeric entries. Accept a single trailing full stop because it ends a sentence without changing the term. Test a valid phrase, extra whitespace, case, punctuation, an unrelated word, a word from another edition and an empty response. Preserve language isolation. Never infer a translation from the answer.
4. Ask a learner to locate a quantity, name it and explain a decision on separate occasions. If a cue supplied the word, keep the attempt supported. Record the three results separately on the [private observation sheet](pilot-observation.md#record-separately-for-each-visit). The [technical checks](quality-assurance.md#term-recall-and-instructions) cannot establish learner understanding.

**Exit.** All nine term-card and edition combinations follow the reviewed format policy. No format reminder adds a miss, changes a date or supplies the term. Wrong concepts still receive truthful feedback.

## M4 · Explain why and test transfer

**After M2 and M3 · QA07–QA09, QA12–QA13.** Prototype one optional learning interaction per lesson. The following teaching moves use existing concepts. They do not specify new public tasks.

| Lesson | Before revealing the explanation | After the prediction | Independent observation |
| --- | --- | --- | --- |
| Sharing | Ask which objects matter for the next round. | Compare the loose amount with the number of groups. Give one to each only if a full round fits, then compare again. | A different arrangement. Can the learner say when to stop and why? |
| Arrays | Ask whether every space will be occupied and every tile used. | Overlay the frame. Mark an empty space and an outside tile differently, with text as well as shape. | A different capacity and supply. Can the learner distinguish a gap from a spare without trial and error? |
| Digits | Ask what happens when a ten or hundred is grouped in threes. | Show 10 as 9 + 1 and 100 as 99 + 1. Remove full groups and regroup the remaining units. Include a zero place. | Use previously unseen numerals. Ask why the digit sum works before the options appear. A correct C12 total alone remains numeric evidence. |

For P02, ask learners to compare two parts of their work with the example. Did they show whether another full round fits? Did they explain why the final round is the last one? Allow paper work. Test a bare answer, a complete reason and partial work. Keep the method visible as **Self-check**. Viewing the comparison alone earns no independent result.

**Implemented scope.** The [lesson comparisons](interactive-models.md#explaining-a-prediction) use the existing optional panels and preserve the original scored inventory. [P02 reflection](problem-practice.md#comparing-an-explanation) supports paper and typed work. Use the [observation sheet](pilot-observation.md#transfer-after-an-explanation) for evidence beyond the demonstrations.

**Exit.** Drawing, notation, spoken description and final values agree in every edition. Test at 320 px with double text, with reduced motion, keyboard and touch. Provide a non-drag control. Optional demonstrations add no graded attempts. Relevant clues and exposures still affect later eligibility.

## M5 · Decide from real sessions

Use the [private observation sheet](pilot-observation.md) before and after a repair on comparable unseen work. The old release remains useful for finding navigation and wording problems. Exclude contaminated cases from conclusions about independent recall.

| Visit | What the adult observes | What to keep separate |
| --- | --- | --- |
| First | Let the child choose a language and start. Observe the first independent action, use of the picture, request for help and a reason on unfamiliar work. | Independent, neutral prompt, targeted help, unfinished and unobserved. Record technical barriers separately. |
| Return | Use the same profile when possible and the actual due opportunity. Record both elapsed intervals. Ask what changed, what to practise next and where to stop. | A copied term, a computed value, an explained rule and a self-report are different evidence. If nothing is due, leave that check open. |

The tester checks physical phone input, rotation and a real screen reader. Editors review the three editions independently. The reviewer applies the [release criteria](quality-assurance.md#what-counts-as-complete). The coordinator records only anonymous patterns, affected cases, help and retest outcomes. Keep decisions provisional where a language, device or real return remains unobserved.

## Additional practice within the pilot

**D1 · Vary the decisions.** In [divisibility practice](problem-practice.md#divisibility-practice), a learner could use position to predict how many answers to select or how much to add. Vary these outcomes across rounds. Increase the reasoning required by moving a missing digit, linking two places or offering numbers that pass only part of a combined test. Accept any valid digit when one is requested. Check the entire set when all are requested. Finding that set alone gives no evidence that the learner can explain why it is complete.

**D2 · Explain one test at a time.** Let the learner inspect why a rule works, follow a worked example and predict an outcome on a different number. For a group, return to the original exercise with every condition still in force. A prediction after a demonstration is guided practice. Use the [workbook session guide](divisibility-session-review.md) to distinguish prior help from independent use on unseen work.

**D3 · Combine tests.** Ask which digits work for each divisor separately, then which survive every test. A digit that passes one test and fails another helps distinguish a mistaken rule from a mistaken intersection. Check each whole set even when the final answer is right.

**D4 · Build a number.** Distinguish finding any arrangement from finding the smallest or largest. When a learner thinks none works, ask what rules out the other arrangements. Compare that reasoning with the count of distinct numbers left after each test. The workbook checks a construction or an impossibility claim. It cannot assess the learner's proof.

**D5 · Reasoning.** A correct conclusion can follow a faulty step. Ask which step first fails and why. For a general claim, distinguish one counterexample from an argument covering all cases. Let the learner revisit the same example after an explanation. The workbook checks selected reasons and numeric counterexamples. It cannot assess an original proof. Treat a repeated case as practice and use unseen work for observations of transfer.

**D6 · Mixed practice.** Let the learner choose the applicable tests before naming a candidate to explain. A rule must work for every number, even when the example fails the test. Check the divisor set and the rule together. A correct selection alone cannot establish that the learner can give a proof.

**D7 · Full groups.** After the first attempt, ask whether any objects are outside the groups. If so, compare removing those objects with adding just enough to finish another group. Both changes start from the same total. Contrast 50 with 48 in groups of six. When everything already fits, changing nothing works in both directions. The workbook checks the three amounts. Ask separately how the learner knows that a smaller change cannot work.

**D8 · All solutions.** Ask how the learner knows the search is complete. Start at the first number in range with the required last digit. Adding ten preserves that digit and reaches the very next candidate. Test each candidate against every condition until the next would exceed the upper bound. In the [opening pair](problem-practice.md#d8--all-solutions), narrow the range to exclude the two original solutions and ask why none remain. The workbook checks the submitted set. It cannot assess the learner's explanation.

**D9 · Story problems.** Ask what each layout must use and what the story allows the learner to change. In the [opening pair](problem-practice.md#d9--story-problems), the same 50 badges must fit packs of four and, separately, packs of six. Why can we choose 48 only when setting badges aside? When adding, why does 54 fail? Have the learner explain why the first total that fits both plans gives the smallest change. Revisit the 48 stickers and ask why the permitted action is still addition when zero extra stickers are needed.

**D10 · Practice after a mistake.** Use [one optional example](problem-practice.md#d10--practice-after-a-mistake) to revisit the decision that went wrong. For a missed or extra divisor, keep the same six tests and change the number. For a rule choice, find a number that separates the two rules. For example, 4314 fails both 12 and 15, so that result alone cannot distinguish the rules. For comparison, 4212 equals 351 × 12 and ends in 2, so it passes 12 and fails 15. Ask for each decision separately before showing the calculations.

Return to the original draft and let the learner decide what to change. Success on the extra example carries no scheduled credit. The [workbook plan](implementation-plan.md#divisibility-workbook-plan) leaves the M5 evidence requirements and the M6 decision open.

**D13 · Learn from an answer.** Use the [worked comparisons](divisibility-development-plan.md#d13-learn-from-an-answer) to ask which decision mattered. In D1 and D4, ask what excludes the remaining possibilities. In D2, keep the first prediction visible while studying the result. In D10, compare predictions with the two results before returning to the original problem. A worked explanation alone cannot establish independent reasoning.

**D14 · Better rounds.** Ask which place controls the answer. For example, any digit can fill `6?90` for divisibility by 10, but only 0 completes `619?`. For [All solutions](problem-practice.md#d8--all-solutions), ask whether widening the range could make an empty answer change. A different first question or a rearranged choice alone cannot establish independent transfer.

**D15 · Apply the idea.** Use the [lesson paths](problem-practice.md#lesson-paths) to separate following a method from choosing one. Can the last digits alone settle the question? Must the smallest total equal the product? Which change is actually possible with the supplies available? Ask for the reasoning after the learner has chosen. Record no inference about independent transfer from a reveal, a repeat or a scripted browser check.

**D16 · Observe and decide.** No workbook observations are available yet. At the first visit, watch the learner start, try a familiar task and choose whether to use help. At the return, observe resuming saved work separately from choosing a method on an unseen case. Each D15 path has just one final situation. If possible, reserve it for the return. A retry or a translation repeats the same case. If prior exposure is uncertain, leave independent transfer open.

Record the actual delay and support used on the private paper sheet. Distinguish navigation problems from mathematical errors and a skipped exercise from an unsuccessful attempt. Keep [D16 findings](divisibility-development-plan.md#d16-observe-and-decide) separate from [M5](m5-session-review.md), QA13 B and any decision to assess another topic.

## Reasoning in free practice

The owner approved [D30–D32](divisibility-development-plan.md#math-workshop) for optional practice. Use the puzzles to invite an explanation. The automatic check can verify the construction or selection. It cannot establish how the child reasoned.

- **D30 · Combinations.** Swap the same two children. Ask what changes when one is captain and the other navigates. Ask how the learner knows the list includes every team or assignment before introducing counting notation.
- **D31 · Logic grids.** Ask which clue rules out one cell and which choice that forces next. Clear a mark and let the learner rebuild the argument. A filled grid alone gives no evidence that the learner can explain a deduction.
- **D32 · Geometry.** Ask what stays the same when a piece turns. Have the learner point to both a gap and an overlap in a failed arrangement and explain why counting squares alone missed the mistake.

Keep these drafts and checks separate from the 15 assessed skills. A solved puzzle changes no review date and supplies no evidence for [M5](m5-session-review.md) or QA13 B.

## M6 · Future curriculum options

**Separate decision after pilot review.** Review evidence of learning before adding an assessed topic. Choose one option and author original material with a clear objective. Do not put an unfamiliar response type into a scheduled round until its grading and recovery rules are reviewed.

| Opportunity | Learner action | New requirement |
| --- | --- | --- |
| Construct a number | Change a digit, predict its effect, then explain which alternatives work. | Separate one valid example from a complete answer set. Define leading zero, repetitions, order and duplicates. |
| Investigate arrangements | Hold the total fixed, change dimensions and rotate a construction. | Distinguish an equivalent rotation from a different solution. A compatible area alone does not establish a tiling. |
| Reason from a remainder | Compare removing the loose amount with adding enough to finish the next group. | Define direction, minimality and the case where zero change is valid. |
| Introduce counting | Compare two distinct roles with choosing an unordered pair. Swap the same objects and explain what changed. | Start with visible small sets. Introduce notation only after the learner can explain double counting on a fresh example. |
| Later visual challenges | Build a configuration, justify a bound or explain why every allowed move preserves a property. | Validate constraints and legal steps. Keep general arguments self-assessed until a suitable evaluation method exists. |

Keep figures attached to their case, edition, phase, step and position. A diagram containing a clue must be accessible without revealing the solution. A missing required diagram blocks grading. Follow [figure ownership](problem-practice.md#figure-ownership-and-recovery) and the [separate collection decision](implementation-roadmap.md#separate-collection-import).

## Handoff for each approved change

The architect records the affected skill, evidence and risk. The developer writes the failing regression first and implements one scoped change. The tester repeats it on a clean and an upgraded profile, then checks the saved outcome. The reviewer inspects the final diff and visible states. Run the [local checks](deployment.md#local-commands) and report technical verification separately from learner observations.
