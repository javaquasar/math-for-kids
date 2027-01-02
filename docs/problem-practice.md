# Problem practice

**Stage 7 design specification** · [Implementation plan](implementation-plan.md) · [Screen contracts](information-architecture.md#screen-contracts) · [Data model](data-model.md#authored-records) · [Acceptance checks](#acceptance-checks)

A learner can choose a problem, inspect every picture, try an idea and return from a rule without losing their work. The same problem can appear in a set, a search result and a challenge. Its identity, figures, assistance and evidence travel with it.

## Divisibility practice

Open **Divisibility tests** from Practice or any of the three lessons. The workbook at `/practice/divisibility/` offers [16 divisors and eight groups](../src/content/divisibility.ts). For a group, every test must pass. For example, 12 is the first positive number divisible by both 4 and 6.

**Practice** is the default activity, with five exercises and optional rule explanations. **Combine tests**, **Build a number**, [Reasoning](#d5--reasoning), [Mixed divisibility tests](#d6--mixed-practice), [Full groups](#d7--full-groups), [All solutions](#d8--all-solutions) and [Story problems](#d9--story-problems) share this route. The workbook remembers the last activity.

| Goal | What to check |
| --- | --- |
| Decide | Predict whether a number passes every selected test. |
| Select | Choose every matching number from four. A valid subset still needs another choice. |
| Insert | Supply one working digit. Any valid completion is enough. |
| Enumerate | Find the complete set of digits. In linked gaps, use the same digit twice. |
| Adjust | Find the smallest nonnegative increase to reach a common multiple. Accept zero for an exact match. |

A leading gap cannot be zero. A wrong answer stays editable. A hint can highlight the relevant ending. The solution shows the tested number and arithmetic for each condition. The [math checks](../src/math/divisibility.ts) and [answer evaluator](../src/learning/divisibility.ts) use the same values across editions.

### Choosing an activity and returning

Open the current activity name to see all eight choices. Selecting one closes the picker and restores its question. **To the task** moves keyboard focus to the question. In Practice, Combine tests and Build a number, use **Change** to edit the settings. **Apply** opens the chosen settings with their own round and draft. **Cancel** keeps the original question and answers.

After **Try again** in Practice, focus the question or an answer so that the keyboard reaches the choices before **Check**. For a wrong action in Story problems, return to the whole action group with the error available and both choices reachable. On leaving the workbook, restore the exact link that opened it from Practice or a lesson. Use the page heading if the link is unavailable.

An answer can appear while saving is still in progress. Wait for confirmation before reloading. If a save fails, keep the page open and retry. In Full groups, review a [rejected entry](data-model.md#full-groups-recovery) before leaving the tab.

### Lesson paths

Open the regular workbook or resume the named activity at the displayed question number out of six. A separate link starts or continues the path for the current lesson. Practice offers all three. Each path keeps [its own place](data-model.md#lesson-path-drafts). Stop at any point without changing the saved round.

| Lesson | Familiar work | A new situation |
| --- | --- | --- |
| Digits | Explain why adding digits works for 3. Predict whether a different number passes in D2, try D1, then choose tests without a highlighted ending in D6. An eligible mistake can offer D10. | The two recording counts end in the same digits. Choose a method and decide which collection can fill batches of three. |
| Arrays | Compare tests for 3 and 4 with tests for 4 and 6. For 4 and 6, intersect digit sets in D3 and arrange all the tiles in D4. | Choose both conditions and find the smallest positive number of lamps that can fill rows of either size. |
| Sharing | Separate the number in a group from the number of groups in D7. Compare two D9 stories that start with 50 and allow opposite changes. | Use the available lanterns and the option to set some aside to choose the direction and the smallest change. |

Check each final task or explicitly reveal its explanation. A retry revisits the same situation. Neither action records an attempt or awards progress.

### D1 · Six-question rounds

Choose a level separately from the activity. Start at level 1. The generator varies the numbers and the positions of correct choices. Decide includes both yes and no answers. In Select, the number of matches varies from one to three. In Adjust, an exact match can appear at different points in the round.

| Level | Numbers | Reasoning to practise |
| --- | --- | --- |
| 1 | Four digits from 1,000 to 8,999 | Work with a single gap, nearby alternatives and small increases. |
| 2 | Five digits | Consider other places, including the first digit. In Enumerate, distinguish a single gap from linked gaps. |
| 3 | Six digits | Use one digit in both gaps throughout Enumerate. Check plausible near misses against every condition in a group. |

In new level 1 rounds for 2, 5 and 10, each gap activity has at most one question where every digit works. Use it to explain why moving the gap away from the units leaves the result unchanged. For 100 at every level, include a number ending in a single zero that fails the test in both **Yes or no?** and **Choose all numbers**.

Starting a new round gives six more questions with the same divisors, activity and level. The browser profile keeps the current round and one previous round for that combination. Switching between them restores the position, choices or typed value, hint and feedback. The version, divisors, activity, level, seed and position identify each generated exercise. Reloading or changing language preserves the numbers and option order.

The earlier workbook used a fixed bank of 720 prompts per language. A saved version 1 position or draft reopens the original six examples for that divisor selection and activity. Keep the original question, option order and response together. Starting a new round uses the new generator and preserves the old draft under its original identity.

In **Find all digits**, show the comparison only after success or reveal. Explain why the complete set works and account for excluded digits. For `6?98` with divisors 2 and 3, the ending 8 already works for 2. The known digits add to 23. Of the possible totals 23 through 32, only 24, 27 and 30 work for 3. The missing digit can therefore be 1, 4 or 7. Compare with the [original selection](data-model.md#workbook-explanations) when it is available.

### D2 · Explore a rule

Open the optional explanation for a divisor. For a group, select one member to study. Follow the visual reasoning, reveal a worked example if useful, then predict whether another number passes that rule. The first choice opens the explanation and stays visible. Disable both answers until **Try another number** starts a fresh prediction. Return directly to the same exercise with its draft intact. Generated exercises leave 9,000–9,999 for the panel's examples. Its reveals and predictions are temporary.

| Divisors | Why the test works |
| --- | --- |
| 2, 5, 10 | Each full ten divides evenly by the selected divisor. The last digit decides. |
| 4, 25, 50, 100 | Every complete hundred divides evenly. Keep both ending digits visible, including zeros. |
| 8 | Every complete thousand divides evenly. Check the last three digits together. |
| 3, 9 | Replacing each ten, hundred or higher power of ten by one removes a multiple of the divisor. Add the digits to test what remains. |
| 6, 12, 15, 20 | Check both parts of the corresponding pair (2 and 3, 3 and 4, 3 and 5, or 4 and 5). The two numbers in each pair have no common divisor greater than one. |
| 7 | Compare the prefix with twice the last digit. Subtracting 21 times the last digit from the number leaves ten times that difference. Since 7 and 10 are coprime, testing the absolute difference is enough. |
| 11 | Alternating place values contribute like +1 and −1 because 10 is one less than 11. The test passes when the absolute difference between the two totals is a multiple of 11, including zero. |

### D21 · Compare examples

In the regular workbook choose **Why does it work?** and open the visual library. Its selector covers all 16 divisors, independently of round settings. The Digits path keeps its original focus on 3. Switching the study example never changes the assigned exercise.

1. Choose a divisor and a number. Predict whether the number passes. Keep the verdict, calculation and their accessible descriptions out of the interface until the learner checks the prediction.
2. On disclosure, show which digits matter and how the calculation follows from them. Mark success and failure with text. Keep the original prediction visible for comparison. Each divisor has a passing example and a failing one.
3. For 12, compare the two conditions independently. 24 passes both, 18 passes only the test for 3 and 20 passes only the test for 4. A single successful check cannot decide the result.
4. Predict again, choose another example or return to the same draft. A repeat is practice. It creates no evidence for a skill or a word.

The [visual checks](../tests/e2e/divisibility-visual.spec.ts) exercise the regular entry, comparison and return. Study data stays in the lazy workbook module. Use a static view for every decision and provide keyboard and touch access to the same examples.

### D22 · Retrieve and apply

**Try from memory** opens directly from regular practice before a learner asks for the D2 explanation. A learner may also study first. No outcome here changes the estimate of what the learner can recall independently.

| Moment | Total in groups | Divisibility test |
| --- | --- | --- |
| Retrieve | For three boxes of five and two loose pencils, supply both operations in the order shown. Keep the result hidden. | Select a divisor and state the test aloud or on paper. The site does not capture speech or written text. |
| Compare | Accept a multiplication sign followed by addition. A blank needs both signs. A different relationship prompts another look. | Compare the learner's own wording with the complete rule. Self-comparison cannot establish whether the spoken answer was correct. |
| Apply | Move to four boxes of six and one loose pencil. Remove the earlier equation. The new total is 25. | Decide whether another number passes. Show the result and the arithmetic for every required test. |
| Revisit | Start with new quantities. Keep a direct route back to the original exercise. | Change the example on retry, even after revealing the rule. |

A hint supports reasoning without giving an operation. Explicit disclosure makes the example guided. A retry or a reveal earns no credit. No mathematical result is reported as successful terminology recall. Keep the original exercise and any active term draft intact. Display a single language at a time. A language switch starts a new temporary turn and preserves the reminder that a topic has been studied during this visit. With help open, four signs are also available as touch buttons. This assisted input does not establish unaided recall.

The [browser checks](../tests/e2e/divisibility-recall.spec.ts) inspect headings, accessible names, calculations, blank and incorrect responses, help, reveal, retry and return. The [unit checks](../tests/unit/divisibility-recall.test.ts) compare all 16 pairs with direct division. Protect [term recall](spaced-repetition.md#protecting-recall) in prompts, controls, feedback and accessible descriptions.

### D3 · Combine tests

Choose one of the eight groups. For each divisor, select all the digits that work and check that set before moving on. Then select the digits common to all the sets. Use the same digit in linked gaps and exclude a leading zero. Every question has at least one joint solution.

New rounds use a separate sequence from **Find all digits**. Keep the introductory example below. Compare [aligned starting prompts](quality-assurance.md#better-rounds) separately from a learner’s actual history.

The opening example uses `24?2` for 4 and 6. The last two digits form a multiple of 4 for **1, 3, 5, 7, 9**. The number is always even. Its digits add to a multiple of 3 for **1, 4, 7**, so those digits pass the test for 6. Only **1 and 7** pass both tests, giving 2412 and 2472. The explanation marks eliminated digits and shows why each candidate passes or fails. For example, 2442 passes the test for 6 but fails the test for 4.

### D4 · Build a number

Choose a single divisor or a group and a goal for the round — any matching number, the smallest or the largest. Use each tile exactly once. Two tiles showing the same digit are separate copies. Zero cannot go first. If no arrangement works, indicate that there is no solution. Each round mixes possible and impossible tasks.

The explanation counts distinct legal numbers, then shows how many still pass after each successive test. Swapping equal digits leaves the count unchanged. With tiles **0, 1, 1, 2**, six different numbers start with 1 and three start with 2. Of these nine, only **1012** and **1120** pass the test for 4. Either works when any match is allowed. The smallest is 1012 and the largest is 1120. Adding the test for 6 leaves none because the digits always add to 4.

After a correct **No solution** or an explicit reveal, offer a proof the learner can expand. For 11, group arrangements by the digits in alternating places. With **6, 4, 1, 5**, the two totals can be 5 and 11, 6 and 10, or 7 and 9. Their differences are 6, 4 and 2. None is divisible by 11. For 7, group numbers by how many are left after division and let the learner inspect individual calculations. Count each legal number once.

### Returning to a round

D3 and D4 each have six questions per round. Levels 1, 2 and 3 use four, five and six digits respectively. Higher levels of D3 include linked gaps. Both tabs keep their own current and previous rounds for the selected divisors and level. D4 also separates rounds by goal. Starting a new round leaves the previous one available with its position and answers. Reloading or [switching languages](language-selection.md#switch-and-return) preserves the same mathematical work.

In every generated activity, **New round** compares each of six proposed questions with every question in **both** saved rounds, including after a swap. Reordering choices or rearranging the same tiles alone leaves the task unchanged.

Try up to 32 seeds for a round with no repeats. If none qualifies, minimize matches with the current round, which remains available. Then minimize matches with the round being replaced. Take the earliest candidate if there is still a tie. The comparison covers only these two rounds.

### D5 · Reasoning

Choose an activity and revisit its six original cases in a fixed order. Each case keeps its own draft. This tab has no generated rounds, levels or divisor selector.

New [Reasoning books](data-model.md#workbook-versions) vary the positions of methods and reasons independently. They also revise wording in **Choose a method** and the reasons in **Find every digit** to reduce length cues. Choose the method that proves the claim and judge the reason on its own merits. The order stays stable when changing language or returning to a saved question.

| Activity | What counts as a correct answer |
| --- | --- |
| Find the mistake | Identify the first flawed step and choose the reason it fails. A later error may follow from that step. |
| Give a counterexample | Enter a positive integer that meets every premise and makes the conclusion false. Accept any such number from 1 to 999,999, written with ASCII digits 0–9 and no leading zero. |
| Find every digit | Select all permitted digits and choose a reason that rules out every other digit. Repeat the same digit in linked gaps and exclude a leading zero. |
| Always, sometimes or never? | Consider all positive integers ending in the given digit. Choose a classification and a reason. A reason for *sometimes* must show both a passing and a failing example. For *always* or *never*, the reason must cover every case. |
| Choose a method | Select the only sound method and the reason it works. A lucky result alone cannot justify the method. |

For example, 4316 is even and its final two digits form a multiple of 4. Neither observation establishes divisibility by 3. Its digits add to 14, so 4316 fails the test for 6. In the method example, 2745 ends in 5 and its digits add to 18. Those checks establish divisibility by both 5 and 3, hence by 15.

In the four choice activities, making a selection reveals the reasons without marking the answer. Check the answer and reason together. The counterexample uses only the number field. Errors stay editable. A correct answer or an explicit reveal opens the explanation. Keep a revealed solution distinct from a successful check and offer a retry. The workbook accepts no free-form proofs.

### D6 · Mixed practice

In the [W41 preview](information-architecture.md#returning-to-a-library-set), choose **Mixed divisibility tests** in the workbook. Each seeded round has six questions. The first two use four digits, the next two five digits and the last two six digits.

1. Choose all matching divisors from six candidates. Between one and five will match. No test is selected in advance.
2. After selecting at least one divisor, move to the explanation step without a verdict. The workbook now names one candidate and offers three rules. Choose the rule that works for that divisor in general, whether or not the current number passes.
3. Check both choices together. Correct an error in the draft or reveal the solution. A successful check and a reveal have distinct feedback. The worked view shows each of the six candidates alongside its rule calculation. Retry to start the question again.

**Opening example.** For 4314 the choices are 2, 3, 4, 6, 9 and 12. The number is even and its digits add to 12, so 2, 3 and 6 work. The total 12 is not a multiple of 9. The ending 14 fails the test for 4. To test any number for 12, check **both 3 and 4**. Here only the first of those two tests passes, so 12 stays out of the selected set.

Move between questions without submitting work. Start a new round or return to the previous one. Each question keeps its own draft and step through a reload or language switch. Other workbook tabs retain their work.

A mistake can lead to [practice after a mistake](#d10--practice-after-a-mistake) within this tab.

### D7 · Full groups

Each seeded round has six questions with totals from 40 to 89. Group sizes start at 3–6 for two questions, then rise to 7–9 and finally 10–12. Compare an exact fit, one object left outside and one object short of another full group.

Enter how many objects stay outside complete groups, the fewest to remove and the fewest to add. Calculate each change from the original total.

| Opening question | Outside | Remove | Add |
| --- | --- | --- | --- |
| 50 in groups of 6 | 50 = 8 × 6 + 2, so 2 stay outside | Remove 2 to reach 48 = 8 × 6 | Add 4 to reach 54 = 9 × 6 |
| 48 in groups of 6 | 48 = 8 × 6, so 0 stay outside | Remove 0 to keep 48 | Add 0 to keep 48 |

Check all three fields together. Each requires a whole number from 0 to 999 written in ASCII digits without leading zeros, signs or spaces. Keep blanks distinct from zero. Let learners edit their answers after feedback on reversed changes, enough loose objects for another group or a change that reaches a multiple but goes farther than necessary.

Only a successful check or an explicit reveal opens the grouping diagram and equations. Show the closest multiple in each direction. When the total already fits, both equations leave it unchanged. Keep a reveal distinct from a correct response. Retry the question, start another round or switch back to the previous round. Restore each question's own draft across reloads and language changes.

### D8 · All solutions

Each seeded round has six questions. Find every four-digit number between the two bounds, including the endpoints. Each answer must end in the given digit and pass every test for the two or three named divisors. There may be one, several or no solutions.

Enter one number at a time from 1000 to 9999 using four ASCII digits. **Add** checks the format, bounds and duplicates. Enter numbers in any order and remove individual entries to correct the list. **Check** includes a valid pending entry, then tests the last digit, divisibility and completeness. Malformed, repeated or out-of-range entries stay in the field for correction and block the check, even if the list is complete.

If nothing fits, leave the list and field empty and choose **No solutions**. A blank response alone is incomplete.

The opening pair asks for numbers ending in 4 and divisible by both 3 and 4.

| Inclusive range | Candidates ending in 4 | Complete answer |
| --- | --- | --- |
| 1300–1460 | 16 numbers from 1304 through 1454 | 1344 and 1404 |
| 1345–1403 | 5 numbers from 1354 through 1394 | No solutions |

Feedback distinguishes missing or extra entries and failed conditions. Only a successful check or an explicit reveal shows the full comparison. Start with the first matching ending in range and advance by ten. Show a yes or no for every divisor on every candidate. This accounts for all possible answers, including the case where every candidate fails at least one test.

In the worked view for three divisors, compare the divisors with each other. Explain when one test already covers another. A number divisible by 8 is divisible by 4 because every group of eight splits into two groups of four. Keep all requested checks in the table.

After success or reveal on the second opening question, compare its range with a different restriction. Both 1344 and 1404 end in 4 and pass the tests for 3 and 4, but they lie just outside 1345–1403. A number ending in 5 can never pass the tests for 2 and 3 together because it is odd. Widening the interval cannot help in that case.

Keep a reveal distinct from a correct response. Retry, start a new round or return to the previous round. Each question keeps its own draft through a language change or reload.

### D9 · Story problems

Each seeded round has six stories about badges in packs, stickers on pages and tiles in rows. For each theme, one story allows only adding items and another allows only setting some aside. The same positive total must fill either layout completely. Use one size throughout a layout, then regroup all the items using the other size.

Choose the two sizes named in the story from three options. Choose the permitted operation even when the amount is zero. Enter the smallest nonnegative change and the final total separately. Both fields accept one to three ASCII digits, including leading zeros. Check all parts together.

| Opening story | Change and final total | Two ways to use every item |
| --- | --- | --- |
| 50 badges, add only | 50 + 10 = 60 | 60 = 15 × 4 = 10 × 6 |
| 50 badges, set aside only | 50 − 2 = 48 | 48 = 12 × 4 = 8 × 6 |
| 48 stickers, add only | 48 + 0 = 48 | 48 = 12 × 4 = 8 × 6 |

After success or an explicit reveal, answer in context and show both layouts with diagrams and equations. Every possible final total must be a multiple of the larger size. List those multiples in the permitted direction, including the starting total if it qualifies. Stop at the first one that also fits the smaller size. For the first story, 54 fills packs of six but fails in fours. The next candidate, 60, works for both, so 10 is the least we can add.

Keep a reveal distinct from a correct response. Allow retry, a new round and a return to the previous round. Each story keeps its own draft across reloads and language changes.

### D10 · Practice after a mistake

In Mixed divisibility tests only, offer one optional example when a learner checks a complete but incorrect answer. Explain why it might help and let the learner start or skip. Require both a nonempty divisor selection and a rule choice. Blank or incomplete work, a correct answer, reveal, reload and repeated checks of the unchanged answer create no offer.

Use the first applicable row below. Choose a number different from the original and from any worked example in the feedback.

| Error in the original response | New task |
| --- | --- |
| Extra divisor | Select all matches from the same six divisors. The new number still fails the extra test. |
| Missed divisor | Select all matches from the same six. The new number passes the missed test. |
| Right set, wrong rule | Compare the intended test and the chosen one. The new number passes exactly one. Give a separate yes or no for each. |

Allow checking and correction. Show the rule and calculation for each test after success or explicit reveal. Distinguish a reveal from success. Return at any point with the original choices intact. An error on the extra example never starts another one.

After success or reveal on the two-test comparison, put the learner’s prediction and the result together for each divisor. Mark skipped answers separately from No. Explain what the tests share and which step distinguishes them. For 9756, both the test for 12 and the test for 15 require divisibility by 3. The digits add to 27, so both pass that step. The ending 56 passes the test for 4, but the final 6 fails the test for 5. Thus 9756 works for 12 only.

The [saved offer or example](data-model.md#mixed-practice-draft) survives a language change, tab change or reload. Skip or return to dismiss it. Changing the original response, revealing or resetting it, moving to another mixed divisibility question or changing rounds also ends the extra practice.

### Divisibility workshop

Open the workshop from Practice or from the workbook activity chooser. Pick a puzzle, try an answer and check it. A hint suggests a next step. A worked answer explains the solution even if the learner cannot finish. Try again clears just that puzzle. Changing the puzzle keeps unfinished work. Return to the regular workbook to continue the question that was open before the visit.

- **D24 · Two missing digits.** Enter the digits independently. They may be equal. Add a number to the list or select a number to remove it. Start a number with a nonzero digit. Look for every match, including cases with more than one test. If none can fit, choose that answer explicitly. The check distinguishes an incomplete list from one containing a number that fails a test. Compare the results with the arithmetic in the worked answer.
- **D25 · Number construction.** Build a number one digit at a time. Tiles can be used again. Check the length, the required digits and every divisibility test. Undo a choice to try another ending. For a smallest or largest number, a candidate that passes every test might still have a better alternative. For the list puzzle, keep every match.
- **D26 · Always or sometimes.** Decide whether every positive whole number satisfying the starting conditions also passes the last test. For a universal claim, select an explanation that works for every such number. For a claim with exceptions, provide a number that passes all the starting tests and fails the last one. Compare a counterexample with a number that passes all tests.
- **D27 · Grouping.** Pack objects into equal trays. Decide how many full trays fit and how many objects stay outside. From the same starting total, find the smallest number to add and the smallest number to remove so that all trays are full. Compare other tray sizes. In the reverse puzzle use the full trays and loose objects to recover the total.
- **D28 · Sums and products.** Use the two counts shown outside the trays to predict what stays outside for a sum or product. Combine the two counts and form full groups again. Compare addition and multiplication using the same inputs. For a missing value, check every possibility from zero to one below the group size. Several answers can work. A single answer of zero is different from no answer.
- **D29 · Several conditions.** Find the positive divisors two numbers share. Then look for totals in a closed interval that meet two grouping conditions. Both endpoints count. Sometimes every matching total is needed, sometimes just the smallest or largest. Check how changing one condition can make a solution impossible.

### Evidence across the workbook

Use the chosen language for every prompt, visual description, control and explanation. Keep the words tested by C06, C11 and C15 out of the workbook. These exercises and demonstrations create no graded attempts, due dates or awards. They remain separate from Garden club search results and the scheduled card inventory.

## Problem library

Open **Problem library** from Practice or visit `/practice/library/` under the project prefix. The optional library contains 118 adaptations from W15, two [related problems](#related-problems) from W23 and three [first steps](#first-steps) from W24. A learner can start with one small question, try a strategy and compare their reasoning with a worked solution. No timed round, streak or due date applies.

[W51](library-development-plan.md#w51) adds a subject filter alongside the eight primary topics. For instance, in English leave Topic unrestricted and choose **What are the chances?** under Subject to find M118. Switch to **Counting and choices** to find the same problem alongside other counting questions. Choose one subject at a time. Other filters still apply, so a conflicting topic can leave the result empty. Clearing the filters restores the full catalogue. The child can also clear just the subject by choosing its unrestricted option. The catalogue never lists the same problem twice.

[W65](library-development-plan.md#w65) uses **Matches and guarantees** for M028, M068, M069, M075 and M078. This label leaves the question open. In M075 the child still needs to decide whether every ticket works. The [strategy path](#strategy-paths) offers a separate prompt about full groups of six. Keep the subject name out of result cards and search text.

- Search by problem number (for example, **93** or **M093**), topic or words from the question. Combine the topic, subject, level, illustration and activity filters. The list shows up to eight results at a time. If Activity hides a match, [change just that filter](#finding-a-work-area).
- Choose a difficulty using levels 1 to 3. Level 1 usually asks for a direct step. Level 2 asks for a connection between steps. Level 3 may require systematic cases, a proof or a construction. These are editorial suggestions, not estimates of mastery.
- Use the drawing or its text alternative to find the same givens. For M093, count how often a path contributes to the station totals. The picture, description and question must leave the decision to the learner.
- Enter a whole number or select Yes or No. A hint suggests a way to start. A wrong answer keeps the question available. A correct answer or an explicit request opens the worked solution. For a proof or construction, compare the argument yourself. The check covers only the requested value or decision.
- [Correct an answer or start over](#correcting-an-answer-or-starting-over). Use previous and next within the selection, or return to the list. [Saved work](data-model.md#problem-library-drafts) stays separate from the workshop, Math puzzles and assessed practice.

### Finding a work area

Choose **Boards and visual models** under Activity for [six problems](#working-on-a-picture). To find a game, select **Game moves and strategies** under Subject and enter M013. The board filter excludes this game. The message beside the empty list explains how **Any activity** can include games and experiments. Choose **Search all activities** to keep the query and all other filters. Focus moves to the first result on page one. Open the problem to try the game. **Clear filters** remains a separate choice that returns focus to search.

[W62](library-development-plan.md#w62) offers this shortcut only when the board filter leaves the list empty and removing it gives a match. Keep the [ordinary search](../src/content/find-library.ts) unchanged. For a text query, at least one of those same matches must also satisfy the query using its ID, localized topic and [safe preview](../src/content/library-recall-words.ts). This prevents the advice from confirming a word hidden in the question. Empty queries and exact numbers keep their usual matching rules.

### Correcting an answer or starting over

A learner can draw a valid network in M022, explain the count and still mistype the number. After an incorrect check, let the learner edit directly or choose **Edit my answer** to return to the number field or the selected Yes or No choice. Moving focus keeps the checked response and feedback. Changing the response clears the old feedback and leaves the drawing, explanation and hint in place.

Offer **Start this problem over** after an incorrect check and in a visible solution. If there is [separate work to lose](library-development-plan.md#work-at-risk), first describe what will be cleared in the selected language. Include work behind closed panels, notes in other languages, work recoverable through Undo and answers in either [temporary example](#related-examples). An ordinary answer, a hint or an unused tool alone allows an immediate restart.

In the confirmation dialog, focus **Keep my work** first. That choice or Escape returns to the restart button with everything intact. Confirming starts only this problem afresh. After a miss, return focus to the answer field or first choice. From a solution, return to the question heading. Resetting the drawing still keeps the notes. Retrying one example still keeps the other.

Use the same [W61 rules](library-development-plan.md#w61) wherever the learner opens the problem. [QA60](quality-assurance.md#checking-a-problem-restart) checks both restart locations and the independent controls inside the work areas.

### Editorial skill map

Use the [W45 map](library-skill-map.md) to choose problems for an editorial review. The primary action describes what a learner needs to work out. The response unit identifies what to enter. For example, M043 asks for a player's position in the turn order. The number of valid moves is an intermediate result. A trail shares a strategy and a starter offers a simpler entry. Neither requires previous completion. The map adds no controls, automatic assignments, scores or review dates.

When editing a rule, compare the catalogue, question, drawing, accessible description, help and feedback before changing the level or links. [QA44](quality-assurance.md#library-clarification-and-map-checks) uses the W44 counterexamples to check all seven clarifications.

### Mixed library sets

W32 invites a child to switch between different kinds of reasoning in a short session. Choose two or three of the eight topics. The set contains two problems per topic. The overview gives the position, ID and topic of each problem. Open any position, move in either direction or return to an earlier problem. The marked position tells the child where to resume. It makes no claim about mastery. After the last problem, use the button below it to return to the set and choose any problem to revisit.

For example, choose patterns and geometry. Try one pattern, one geometry problem, a different pattern and a different geometry problem. After the second geometry problem, revisit the first one and explain which detail helped. The child can stop at any point.

```mermaid
flowchart TD
    A[Problem library] --> B[Choose two or three topics]
    B -->|Start| C[See four or six problems]
    C --> D[Open a problem]
    D -->|Previous or next| D
    D -->|Revisit any position| C
    C -->|Another set| C
    C -->|Change topics| B
    B -->|Cancel a change| C
    C -->|Return to the list| A
    A -->|Resume| C
```

**How the set is built.** Use the full library, even when the current search has no matches. Keep topics in library order. Within each topic, start with the lowest level and use the problem ID to break ties. Take one problem per topic, then repeat the same topic order with the next problem in each list. The pool includes solved problems. When a solution is already visible, the child can reread it or retry that problem.

**Another set.** For the same topics, continue after the last problem used in each topic, wrapping at the end. Exclude both problems just used in each topic. An immediate replacement needs at least four distinct problems in every selected topic. Preserve the current set if a replacement is unavailable. Changing the topic selection takes effect only when the learner starts the new set.

**Two choices on Practice.** With an active mixed set, [return to the set](information-architecture.md#returning-to-a-library-set) to pick up the open problem or its overview. Choose the main library entry to browse the catalogue instead. For example, a learner who stopped at the fourth problem of four may want to inspect the drawing again. Keep that position available until the learner leaves the set or chooses another one. Neither action removes a problem saved for later.

**After a break.** Reopen a saved problem at its current position. If the learner returned to the catalogue, resume from the overview. The [saved position](data-model.md#mixed-library-position) and existing problem drafts follow the same problems in the selected language. The original drawing and explanations remain attached to their problem. See [QA31](quality-assurance.md#mixed-library-set-checks).

### A problem for next time

A learner can choose what to try after a break. Open a problem with a related case. Use the existing link to try the other case now or save it for a later visit. Both actions are available before answering. The learner can also carry on without choosing either.

| Starting point | Possible choice | What to think about next time |
| --- | --- | --- |
| M013 ↔ M119 | Change who wins the last move. | Would you leave the other player the same number of objects? |
| M050 ↔ M120 | Keep the digits and change the parity. | Which digits can go last now? |
| M121 ↔ M046 | Move between three robots and a boat race. | Which positions follow from the clues even if the whole order is unknown? |
| M122 ↔ M094 | Move between badge designs and numbers. | Does every first choice allow the same second choices? |
| M123 ↔ M024 | Move between the small game and its challenge. | Which reply could spoil your plan? |

The choice works in either direction. A learner can pick a simpler example to rebuild an idea or a harder case to test it. The library uses the learner's decision alone. A wrong answer never assigns work.

The catalogue shows the current choice immediately and on later visits, even with no matching search results. The prompt invites the learner to think before opening the problem. A resumed activity stays open. Return to the catalogue to see the choice. Opening it reuses that problem's work, including any help already revealed. Retry starts that problem again.

The browser keeps [one chosen problem number](data-model.md#saved-library-choice). To change it, explicitly replace the earlier choice. Removing it leaves both problems' work intact. Ignoring the offer leaves it available. There is no due date or credit for saving, opening or removing a problem.

### Creative mathematics

Open the creative activities from the library catalogue. Choose any investigation and try a move. A learner can change their mind, undo a move or come back to an unfinished idea. There is no required order or grade. The three experiments share the library's language and leave the numbered problems and their drafts alone.

| Investigation | What the learner does | Question for discussion |
| --- | --- | --- |
| Cut a rectangle | Mark six of the twelve squares. Check whether each half stays in one piece. Count the edges along the cut. | Could another cut be shorter? How could we rule out every shorter cut? |
| Play for the last counter | Start with eleven counters. Take one, two or three and watch the computer respond. Replay from a different opening. | If the opponent takes a different amount, can you still win? |
| Design a target | Mark a different pattern of five cells. Lock it, then pick up a tile and choose an empty square. Try to reach the same target in fewer moves. | Which squares must receive a tile at least once? |

Give the learner time to explain a trial. A working construction or a win shows what happened once. Open the [mathematical explanation](interactive-models.md#creative-investigations) by choice to compare the argument. The site does not evaluate a child's proof. Record any [observations](library-audit.md#creative-mathematics) separately from assessed progress.

### First steps

In **Activity**, choose **First steps** to find three short problems. Each uses a picture and one question. The learner can check an answer, ask for a hint or go straight to the linked challenge. When a challenge feels difficult, follow its link back to a smaller example. Neither direction requires a correct answer.

| First step | What to try | What changes in the challenge |
| --- | --- | --- |
| M121 · Robots | Use two clues to put three robots in departure order. The labels identify the robots in the garage. | M046 has five boats and only some of the positions are certain. Ask which boats must be ahead of A. |
| M122 · Badges | Choose one letter and one shape. Keep one choice fixed while listing every choice from the other group. | M094 has three digit positions. Ask whether the same choices are allowed at every position. |
| M123 · Apple trees | Consider what the second player can do after either opening move. Explain why a reply works against every legal follow-up. | M024 starts with three trays and asks the first player to empty one. Ask what position that leaves for the other player. |

The filter selects the three starting problems. Level 1 also includes other problems. When switching to a challenge, the filtered list stays in place. Each side keeps its own draft and drawing. See [return behaviour](data-model.md#related-problem-navigation) and [observation questions](library-audit.md#first-steps-and-transfer).

### Related problems

Search for any member of a pair. Read its question, then use the comparison control to try the other rule. You can switch before answering. Each side keeps its own response, hint and solution. The comparison prompt asks what changes without giving away either result.

| Pair | What stays the same | What to think about |
| --- | --- | --- |
| M013 ↔ M119 | One shared pile of 18 objects. Take one to four per turn. | Taking the last object loses in M013 and wins in M119. Which pile would you like to leave for the other player? Can you respond to every move? |
| M050 ↔ M120 | Use 0, 2, 2, 5 and 8 once each. Count distinct five-digit numbers. | Change odd to even. Which digits can come last now? When do the two identical tiles give the same number? |

Return to the first problem to compare your reasoning or go back to the filtered list. A related problem can be opened even when the current filter excludes it. The list keeps the original place. Each problem also has an independent catalogue entry. See [saved comparisons](data-model.md#related-problem-navigation).

### Working on a picture

Choose [Boards and visual models](#finding-a-work-area) to find six activities. Five have an [original figure](interactive-models.md#problem-library-boards). Move tiles in M102, shade a mosaic in M071 or place lights in M079. In [M104 and M113](interactive-models.md#snapshots-and-support), compare consecutive snapshots or build a tray one bar at a time. In [M107](interactive-models.md#library-visual-aids) a learner can try a jump selection on a number line. The full question fits in text, so M107 also appears when the learner selects **Without an illustration**. The number field remains available even if the learner works on paper. Undo revises the trial. A board reset lets the learner start another construction without erasing the answer or previously recorded arrangements. Retrying the whole problem starts fresh.

A valid board answers a smaller question. For M102 the trial shows how to reach a target. Ask why fewer moves would fail. For M071 and M079 each recorded board shows one possibility. Ask how to rule out any others. In M104, ask what happens to one lamp over two frames and let the learner record a separate count for each picture. In M107, ask how changing the number of short jumps moves the landing point. Reordering the same jumps leaves the selection unchanged. In M113, ask whether moving the second bar could leave a better space for the last one. Keep the final explanation available after a correct number or an explicit reveal.

### Strategy paths

From the catalogue, open **Strategy trails** and choose a path to practise a way of thinking. Read its goal and open any step. A short question invites you to compare ideas. Think about it or talk it through on paper. Enter your answer to the problem as usual. The step number shows your place. You can move on without entering an answer.

| Path | Order | What changes across the steps |
| --- | --- | --- |
| Work backwards | M012 → M014 → M034 | Undo a chain of different operations, undo a repeated exchange, then trace transfers between three boxes. |
| Does order matter? | M051 → M052 → M058 → M009 | Compare two roles with an unordered pair. Count the stations left out. Finally work out how many pairs a new object creates. |
| Work with leftovers | M073 → M088 → M080 → M095 | Find what stays outside, fill the gaps, compare adding with removing and reason from remainders alone. |
| Does it always work? | M065 → M066 → M067 → M075 | Ask what the givens guarantee. Compare a working example, a counterexample and an argument covering all cases. |
| Clues on a board | M102 → M071 → M079 | Compare a short route with a minimum. Save distinct arrangements, then try a new neighbourhood constraint. |
| Split and count | M007 → M070 → M043 → M041 | Follow how a split changes the piece count. Change the starting pieces and players, then compare the time needed for two cutting plans. |

```mermaid
flowchart TD
    Catalogue[Filtered catalogue] --> Choices[Choose a strategy]
    Choices --> Steps[Pick any step]
    Steps --> Case[Read the problem and reflection question]
    Case --> Adjacent[Previous or next in this path]
    Adjacent --> Case
    Case -->|Return| Steps
    Steps -->|Return to catalogue| Catalogue
    Catalogue --> Ordinary[Open a search result]
    Ordinary -->|Return| Catalogue
    Ordinary -.-> Draft[One draft per problem]
    Case -.-> Draft
```

Catalogue filters do not hide path steps. For example, a search for M058 can stay in place while you follow the path to M009. Return to the catalogue to see your search again. Open M058 from either place to continue the same answer, hint or worked solution. Board trials work the same way. All wording follows the selected language. A path has no required order, completion award or scheduled review.

### Strategy cards

Choose a [strategy path](#strategy-paths) below and open its card before choosing a step. The same card is available inside any problem on that path, including a problem opened directly from the catalogue. The button inside a problem keeps the strategy hidden until the learner asks for it. The other three paths keep their existing prompts.

| Path | Read the picture and example | Try a new question |
| --- | --- | --- |
| Work backwards | A machine doubles a number, then adds 5. Start from 23. Undo the addition before undoing the doubling. | What went in if the machine added 3, then doubled the result to make 28? |
| Does order matter? | Make each pair of different shapes once using a circle, a triangle and a square. Compare swapping the shapes with swapping two different jobs. | Add a star. Which pairs are new? How many pairs are there now? |
| Does it always work? | Six objects can form pairs and groups of three. Eight can form pairs but leave two objects outside the triples. One exception settles the claim about every collection of pairs. | Can every collection made of complete groups of six be regrouped in threes? Explain what happens to each group. |

Ask the learner to draw, explain aloud or work on paper. Reveal the explanation of the new question only on request. Closing the card hides both the worked example and the extra explanation. Opening it again presents a fresh question with its explanation closed. Keep the problem's own hint, answer, trial and solution separate. See [QA21](quality-assurance.md#strategy-card-checks).

### Help with a problem

**W18 · Choose how much help to read.** Start with every clue closed. Pick a reminder to revisit the goal, a next step to try on paper, or a more specific clue to narrow the search. Open any one directly. Choosing another replaces the visible clue. Choose the active level again to close it. The learner can check an answer or request the solution at any time.

| Problem | Keep the decision with the learner |
| --- | --- |
| M045 · Letter multiplication | Use the place values and the diagram to narrow the possible digits. Leave the choice of A and the final check to the learner. |
| M081 · Seedlings | Use the same two seedlings outside each grouping. Ask which possible total first clears the lower bound. |
| M090 · Repeated division | Look for a number in the product that can be divided by 5 twice. Let the learner count the divisions. |

The other 120 problems keep their single hint. Reading a clue preserves the answer field. Returning to the problem restores the selected support in the active language. [Starting the problem over](#correcting-an-answer-or-starting-over) closes the hint.

**W19 · Reconsider a checked answer.** Use the [five feedback examples](library-audit.md#feedback-examples) to offer one action a learner can carry out. For M088, 8 describes the buttons already in the last tray. Ask how many spaces are still empty. A number alone cannot tell us how a child reasoned. Avoid claiming to know which mistake they made.

Only a checked, matching incorrect value gets this message. Editing clears the previous message. Checking another value evaluates it afresh. A blank, invalid entry or other wrong answer keeps its usual feedback. A correct answer or a request for the worked solution opens the explanation. Neither type of help creates a grade, a new review or an award.

**W46 · Choose a check that fits the question.** A learner who submits 7 on M020 can compare the numbers made by adding a digit on either side of 66. Submitting the same number on M104 invites the learner to consider how to record a lamp that appears in more than one picture. Neither question gives the numerical answer. A separate list check or a change to the lamp board leaves the ordinary answer available.

For M054 and M066 a Yes or No supplies too little information to infer a method. Keep the normal answer feedback. A learner can ask for one hint about combining two fours or identifying the quantity shared among the children. Show the final operation or counterexample only in the worked solution, which opens on request or after a correct answer. The [editorial record](library-quality-plan.md#w46-editorial-decisions) explains how the shorter questions and fuller solutions fit together.

### Choosing a method

W31 lets a learner decide where to start while the problem is still open. Offer both first steps together, with neither selected. A child who already has a plan can choose their own approach or go straight to the answer field. Both suggested starts are mathematically sound. In the [D5 proof exercise](#d5--reasoning) the learner instead has to identify which argument establishes a claim.

| Problem | One way to begin | Another way to begin | What to think about |
| --- | --- | --- | --- |
| M045 · Letter multiplication | Bound the product to narrow the possible hundreds digits. | Try a units digit and record the last digit of the product and the carry. | Which part of the multiplication could you check next? |
| M081 · Seedlings | Put two aside and find a count that fills groups of all three sizes. | Start with the smallest total above 100 that leaves two outside groups of seven. Add seven at a time and test the other two group sizes. | How will you know you have found the smallest total? |
| M090 · Repeated division | List the numbers that divide evenly by five and check each for further divisions. | Count how many numbers allow the first division, then the second, and so on. | How will you avoid missing an extra division? |

Ask the learner to explain their choice aloud or on paper. Give a specific question for each approach, including a plan of their own. An optional comparison explains what each start helps them notice. Leave the calculation to the child. Keep the original question, drawing and entered answer available.

```mermaid
flowchart TD
    A[Read the problem] --> B[Compare two starting points]
    A --> F[Enter a numerical answer]
    B --> C[Choose a suggestion or a different idea]
    B -->|Compare first| E[Read what each start helps you notice]
    E --> C
    C --> D[Explain the choice aloud or on paper]
    D -->|Reconsider| B
    D -->|Compare| E
    D --> F
    E --> F
    F --> G[Check the number]
```

The child can change their choice or leave without choosing. No method receives a score. A correct number establishes only the result of the ordinary check. See [temporary state](data-model.md#problem-library-drafts) and [QA30](quality-assurance.md#method-choice-checks).

### Worked reasoning

W29 offers a second way to use the three problems with [graduated hints](#help-with-a-problem). [W58](#building-an-argument) applies the same sequence to three more problems. A clue can help a child who wants to keep working alone. The walkthrough is for a child who wants to follow an argument one decision at a time.

```mermaid
flowchart TD
    A[Read the original problem] --> B[Open the first question]
    B --> C[Predict the next step on paper or aloud]
    C --> D[Ask to see one explanation]
    D --> E[Explain what changed]
    E -->|Another question| C
    E -->|Ready to solve| F[Try an answer or request the solution]
    A --> F
    F -->|Correct or explicitly revealed| G[Read the full solution]
    F -->|Needs another try| A
```

| Problem | What to notice | What to leave for the learner |
| --- | --- | --- |
| M045 · Letter multiplication | Read the units and hundreds in the same diagram. Bound the hundreds digit, then use the carry from the units to reason about the tens. | Find the digit A. Check that the product matches every letter and that the three digits differ. |
| M081 · Seedlings | Set two aside. Look for counts that can form complete groups of 3, 4 and 7. Explain why consecutive possible counts are 84 apart. | Restore the two seedlings and explain why no smaller total over 100 works. |
| M090 · Repeated division | Find the numbers that contribute a five to the product. Check whether any of them contributes more than one. | Count all the divisions and explain why another division is impossible. |

Keep the original question, its drawing when present, the answer field and the ordinary help available while the child explores. Opening the walkthrough shows only the first question. The first two reveals each add an explanation and a new question. The third question asks the learner to finish the problem. Keep the final calculation behind the usual solution controls. Returning to the question keeps the current step. Close and reopen the walkthrough to resume it during the same visit. Use the separate restart control to return to the first question without clearing the answer.

The learner can submit an answer or request the full solution directly at any point. On M045, after both explanations, finish the carry argument in the solution whether the child checks a correct answer or requests the solution. A child who requests the solution directly before those steps sees the original argument. Opening an intermediate explanation never submits an answer. Keep predictions private and leave assessed review unchanged. See [draft behavior](data-model.md#problem-library-drafts) and [QA28](quality-assurance.md#worked-reasoning-checks).

### Reviewing a method after solving

[W40](implementation-roadmap.md#method-review-after-solving) gives the learner a second way into the reasoning. During the [site audit](site-audit.md#a4--help-and-transfer-have-uneven-coverage), opening the solution of M045 directly showed the equation `50A = 94B + C` and hid the simpler carry argument. The same gap appeared on returning to that solution.

Keep the [predictive walkthrough](#worked-reasoning) available while the problem is open. After a correct answer or an explicit reveal, offer a closed review inside the visible solution. Give both routes the same reading choices. Keep the distinction between an answer the learner found and one the learner requested. Show explanations in order, in the selected language. Leave out invitations to guess, check or submit the result again.

```mermaid
flowchart TD
    Open[Unfinished problem] -->|Optional| Predict[Predict before revealing a step]
    Predict --> Open
    Open -->|Correct answer or requested solution| Gate[Apply the existing word checks]
    Saved[Return to a saved solution] --> Gate
    Gate -->|Solution visible| Solution[Read the solution]
    Solution -->|Optional| Method[Review the method]
    Method -->|Close| Solution
    Solution -->|If available| Examples[Try either related example]
```

| Problem | First observation | Reasoning | Conclusion |
| --- | --- | --- | --- |
| M045 | Even 99 × 6 gives only 594, so B is between 1 and 5. | The carry is at most 3. Only a zero carry lets 5 × A plus the carry end in 0. This forces B = 1. | The units give C = 6. From 6 × A = 10 + A, obtain A = 2. Check 21 × 6 = 126 against the original drawing. |
| M081 | Set two seedlings aside. More than 98 remain. | The remaining count must be a multiple of 3, 4 and 7. The smallest positive common multiple is 84. | The first multiple above 98 is 168. Put back the two seedlings to get 170. |
| M090 | The multiples of 5 through 32 are 5, 10, 15, 20, 25 and 30. | Only 25 supplies a second five. A third would need at least 125. | Six first divisions and one extra division give seven. |

Opening the review shows the first explanation. Each request for the next step adds one explanation below the earlier ones. After the third step all three remain readable. Close the panel with its button or Escape. Reopen it during the same visit to read the steps already shown.

Keep the parent result, any original drawing and any [related examples](#related-examples) in place. Opening the review should never require a retry or a prior walkthrough. After a reload, offer it again on the saved solution. See [draft boundaries](data-model.md#problem-library-drafts) and [QA39](quality-assurance.md#method-review-checks).

### Building an argument

W58 adds **Step-by-step reasoning** and **Review the method** to M075, M022 and M118. Together with [the first three walkthroughs](#worked-reasoning), six problems now offer both routes. Each new walkthrough leaves the problem's single hint in place. Open any of them from **Practice → Problem library**. The walkthrough works even if the child has never opened the hint or used a work area.

**Before solving**, ask for a prediction aloud or on paper. Choose **Explain this step** once to see one reason and the next question. After two explanations, let the child finish the argument. They can go back to the original question, change their answer or ask for the full solution at any time.

| Problem | First explanation | Second explanation | What is left to explain? |
| --- | --- | --- | --- |
| M075 · Seven stops | A ticket with stops 8 and 14 gives one example. Sort any seven numbers by how many are left over after making groups of six. With six possibilities, from 0 to 5, at least two numbers land in the same group. | Subtract the smaller stop number from the larger within that group. The equal amounts left over cancel. | What does subtracting the full groups tell you? Why does that settle the question for every ticket? |
| M022 · Nine markers | Each path contributes one end at each of two markers. The total is even. | The odd counts must come in pairs. With nine markers, that leaves an odd number of markers with even counts. | How few markers can touch an even number of paths under both rules? How can you draw it and rule out every smaller count? |
| M118 · Drawing two tiles | The share of wins can change between experiments. For the exact chance, consider every equally likely pair. | Read across the first row and then the second. Pair each tile only with the ones after it so that each possible pair appears once. | How many pairs differ in both number and shape? What percentage of all possible pairs is that? |

**After a correct answer**, the feedback confirms only the choice or number. A correct Yes on M075 leaves the proof for the child to judge. Asking to see the solution earns no credit. Once the solution is visible, compare the child's own argument with the explanation. Open [Review the method](#reviewing-a-method-after-solving) to read the reasons one at a time, including the conclusion. For example, the M022 solution uses a triangle and three separate pairs. The method review uses three separate chains of three markers. Which markers have even counts in each drawing?

Keep the [strategy card](#strategy-cards) on M075, the [drawing and notes](#testing-a-strategy-and-drawing-a-network) on M022 and the [tile grid, trials and list](#comparing-draws-with-all-possible-pairs) on M118 available independently. Reading a step never fills in an answer or generates a trial. See [draft behavior](data-model.md#problem-library-drafts) and [QA57](quality-assurance.md#checking-stepwise-arguments).

### Related examples

Open **Practice → Problem library**. In M045, M068, M081 or M090, check a correct answer or open the full solution. Choose **Try a related example** to practise the same idea with new givens. W30 introduced this choice on the three problems with [graduated hints](#help-with-a-problem). [W59](library-development-plan.md#w59) adds it to M068, which has a single hint and no walkthrough.

| Problem | First example | Second example | What to reconsider |
| --- | --- | --- | --- |
| M045 | AB × 3 = BAC | AB × 9 = BAC | The carry can change. Assign different digits to A, B and C, with A and B nonzero. Read the diagram for the selected example and find A. |
| M068 | Draw from four shapes. Guarantee three of one shape. | Draw from five shapes. Guarantee two of one shape. | How many tiles of each shape can you take while still avoiding the match? |
| M081 | Groups of 2, 3 or 5 always leave one. Find the smallest total above 80. | Groups of 3, 5 or 8 always leave two. Find the smallest total above 150. | Set aside the common remainder. Which full groups clear the new lower bound once the remainder is restored? |
| M090 | Divide the product from 1 through 29 repeatedly by 5. | Divide the product from 1 through 28 repeatedly by 3. | Count every exact division. Does any number contribute a third division? |

In M068, start from five shapes and a target of three. Each example changes one of these conditions. The box holds at least three tiles of every shape. Draw without looking and keep the tiles out. Ask for the fewest draws that guarantee a match of **any** one shape. A child who finds one lucky draw can try to make the match happen as late as possible.

**Before typing.** For [W64](library-development-plan.md#w64), show one [localized notice](../src/content/library-variant-copy.ts) in the open [example panel](../src/library-variants.tsx), immediately after **Choose an example** and before both options. The first sentence explains that switching examples or closing the section keeps both answers. The second explains that leaving the problem, reloading the page, changing language or completing a [whole-problem restart](#correcting-an-answer-or-starting-over) clears both. Cancelling the restart keeps both.

Use the notice as the group's accessible description. Keep the existing group name and the answer field's question and feedback. The notice adds no tab stop, live announcement or clue. Check each return path in [QA63](quality-assurance.md#checking-the-example-notice).

Let the learner choose either example first. Keep the other example’s answer and explanation hidden. A wrong answer leaves room for another attempt. A correct check or an explicit request opens the selected explanation. The child can retry just that example, switch to the other one or return to the original solution.

These eight examples belong to four solutions. The [W23 pairs](#related-problems) have separate catalogue entries and saved drafts. Here, unfinished work lasts only for the [current visit](data-model.md#problem-library-drafts). Use [QA29](quality-assurance.md#related-example-checks) for the original six examples and [QA58](quality-assurance.md#checking-tile-guarantees) for the two tile problems. Success after a worked solution supplies no evidence of unaided recall.

### Checking your work

W20 lets a child try an idea before deciding on a final answer. Open the optional panel beneath the ordinary answer. Enter a trial and check it. Read the explanation, change the trial and check again. The learner can skip the panel entirely and keep working on paper.

| Problem | What the learner tries | What the check establishes |
| --- | --- | --- |
| M020 · Ticket printer | List the ticket numbers in any order. | Each entry has three digits, starts with a nonzero digit, comes from adding one digit beside 66 and divides evenly by 3. State the first-digit rule in both the question and the invalid-entry message. Count a ticket only once even if two operations print it. Distinguish an invalid ticket, a repeated ticket and an incomplete list. Leave missing tickets and the final count for the learner. |
| M067 · Trays of beads | Try a positive whole number of beads against trays of 12, 18 and 24. | First check both starting conditions. A number that fills all three tray sizes is one working example. It cannot establish that the rule always holds. One count that passes the first two conditions and fails the last settles the question. Invite a different example. |
| M054 · Three fours | Use three separate 4s, two arithmetic signs and optional parentheses to make 2. | Use the usual operation order and respect parentheses. Give different prompts for a malformed expression, a disallowed number, division by zero and a valid expression with the wrong value. Leave the working expression for the learner to discover. |

**Entering a trial.** Separate tickets with spaces, line breaks, commas or semicolons. Use one whole number for a bead count. For an expression, type the signs or use the on-screen controls. The keyboard equivalents `-`, `*` and `/` work alongside `−`, `×` and `÷`. The middle dot and colon are also valid multiplication and division signs. Use parentheses for grouping. Joining digits to make 44 changes the given numbers and is invalid.

**Two independent decisions.** Checking the trial never fills the number field, selects Yes or No, submits an answer or opens the solution. Typing clears feedback from the previous trial. Clear the trial to start a new one with the original response intact. Retry the whole problem to start both again. Keep the existing diagram for M067 available from the catalogue and its strategy path. All three activities use the current language and remain outside the assessed skills.

### Trying a square or a letter puzzle

From **Practice** open **Problem library** and search for M003 or M038. A child can answer on paper, or open the optional work area below the ordinary answer. Both problems keep their original numbers and questions. The two work areas follow the [trial rules](#checking-your-work) and stay separate from the six activities under [Boards and visual models](#finding-a-work-area).

**M003 · Magic square.** Choose a cell, then one of the nine even tiles from 2 through 18. The highlighted lines and their names show what the move affects. To use a tile somewhere else, select its current cell and remove the tile first. Check once before the grid is full, then try filling every space. With a complete set, compare the three rows, three columns and both long diagonals. A rotated or reflected solution works too. Ask which lines a corner changes and which lines the centre changes. A working square gives an example. A further explanation is needed to show why the centre must always have that value.

**M038 · Letter puzzle.** Choose a digit in each of the A, B and C selectors. Follow each change in the vertical addition. Every occurrence of the chosen letter changes together in ABA + ABA = BCC. Different letters need different digits. A and B start three-digit numbers, so neither can be zero. Read the addition from the units column towards the hundreds. If a column fails, check what the previous column carries into it. A carry beyond the hundreds cannot fit the result.

Let the child act on the feedback before offering a hint. A trial check never fills in the answer, submits the problem or opens the worked solution. Try changing one value and undoing the change. Closing and reopening keeps the trial. Clearing leaves the paper response and any open hint in place. A whole-case retry starts over. See [draft recovery](data-model.md#problem-library-drafts) and [QA51](quality-assurance.md#checking-squares-and-letter-puzzles).

### Building a complete list

Search for **M064** or **M072** in **Practice → Problem library**. Open the work area below the ordinary answer. Ask the child to find a single example first. After a few more entries, ask how they could tell if they missed one. Adding an entry checks that example. The list check considers only entries already added. Ask whether they cover every possibility.

**M064 · Packing rolls.** Keep the original tree from 90 to 9 and 10 in sight. Enter 9 rolls per bag and look at the pair with 10 bags. Swap their roles. The same product now describes another possible size. Try swapping 1 and 90. Which arrangement breaks the rule about using at least two bags? Ask the child to look for pairs in order of their smaller number and explain when the next pair would repeat an earlier one.

**M072 · Choosing copies.** A stands for the prime used twice. B, C and D stand for the three other primes. Choose how many copies of each to keep and look at the product. Choosing none gives 1. Choosing every copy gives the original number. Ask the child to hold the number of As fixed and vary the other choices. What changes if they keep one more A? Compare how they looked for gaps in the two lists. In the bakery, swapping the roles can change the bag size. Here, rearranging the same letters keeps the same product.

Let the child correct or remove entries and undo a change. Check the list again after editing. A partial list does not reveal the missing entries. A complete list leaves the counting and explanation to the child. Keep the final answer, hints and solution separate from the work area. Clearing the list preserves the ordinary response. Retrying the whole problem starts over. See [draft recovery](data-model.md#problem-library-drafts) and [QA52](quality-assurance.md#checking-complete-lists).

### Planning balance comparisons

Open **Practice → Problem library** and search for **M028**. Before expanding the work area below the ordinary answer, ask whether one weighing could distinguish all four tiles. The letters A, B, C and D help track the four tiles. Any one of them might be lighter or heavier than the others.

The [W65 hint](library-development-plan.md#w65) asks for a standard tile for each possible reading. If A and B balance, both have standard weight. If either pan is heavier, C and D have standard weight. Leave the choice of a standard tile and the next comparison to the child.

Choose a comparison with the same number of tiles on each pan. A tile can appear only once in the comparison. Equal counts let the scale reveal a difference without assuming how much heavier or lighter the odd tile is. Try one tile on each side, then try using all four. Which readings are possible in each case?

Plan a next comparison for each reading the scale could give. The lower pan is heavier. A level beam means equal weight. Read the branch labels as alternatives. Only one of them would occur on a real scale. Changing the opening clears the old branches. Undo brings the earlier plan back.

Check the plan. A missing move points to a reading that still needs a decision. If different tiles can produce the same sequence of readings, trace that sequence with each candidate and change the comparison. The checker leaves the choice of a new move to the child. Two different weights for a single remaining tile are fine because the question asks which tile differs.

A successful plan shows that its moves are sufficient. Ask the child to explain why fewer moves could not work. The planner leaves the ordinary answer blank until the child enters it. It does not award credit for an explanation. See [draft recovery](data-model.md#problem-library-drafts) and [QA53](quality-assurance.md#checking-weighing-plans).

### Cutting and assembling shapes

Search for **M100** or **M109** in **Practice → Problem library**. Open the work area below the ordinary answer. Compare the working drawing with the original figure, which stays in the question. Use the same [picture controls](#working-on-a-picture) with a keyboard or touch. Neither activity requires dragging.

**M100 · Piece assembly.** Cut the starting square along the boundary between A and B. Choose a piece and move it one cell at a time or turn it. Its position is the row and column of its upper left corner. Ask the child to trace the outside of the new shape. Do the two pieces cover every cell inside that outline exactly once? A square uses all the cells but does not meet the question.

Check the shape. Once it is a rectangle with unequal sides, count the cells along the longer edge. Enter that count and the length in centimetres separately. Each cell edge measures 2 cm. Ask why counting every cell in the rectangle would measure something different. Turn the pieces and compare the measurements in another orientation.

**M109 · Centre cuts.** Choose corners to draw or remove segments from O. Try joining O to opposite corners. Follow the straight line through O. Is O a corner of either triangle? Change one segment and check again. After a successful partition, ask the child to trace the outer sides and explain whether fewer triangles could work. A correct drawing shows what is possible. The explanation establishes the minimum.

Undo a move or reset the work area without changing the ordinary answer or open hint. A whole-case retry resets that problem. See [draft recovery](data-model.md#problem-library-drafts) and [QA54](quality-assurance.md#checking-geometric-constructions).

### Testing a strategy and drawing a network

In **Practice → Problem library**, find **M013**, **M119** or **M022**. Open the work area below the ordinary answer. The child can still work on paper, ask for a hint and enter a number independently.

**M013 and M119 · Play a game and plan.** Start with one pile of 18. Choose how many objects each player takes in turn. Read the moves and the number left. Whoever takes the last shell loses in M013. Whoever takes the last star wins in M119. Use the [related problem](#related-problems) to try the same moves under the other rule. Who wins now?

**Test a plan.** A child who wins one game can ask what might happen if the other player changed a move. Choose an opening and decide how to respond when the other player takes one, two, three or four. Reuse those replies on every turn. Check the plan against all possible opposing moves. If it fails, trace the moves to find where the plan breaks down. Change one reply and try again. Choose **Start a new game** to try another play with the same plan. Ask why another opening might allow the opponent to take control.

**Correct a move.** Each time the learner chooses **Check strategy**, including a repeat with no edits, [W63](library-development-plan.md#w63) uses the [strategy result](../src/math/library-game.ts) to decide where to focus. For a missing opening, return to **Your first move**. For a missing reply or one that takes more than the pile holds, focus the reply for the reported opponent move. Mark only that field invalid and associate it with the feedback. Keep the other choices and the game in progress.

A concrete loss or impossible reply takes priority over an omitted reply on another branch. If the check reports a loss, keep keyboard focus on **Check strategy** and show the counterexample. A guaranteed win also leaves focus on the button. Editing the plan clears the previous result. Restoring a checked plan can show the feedback again without moving focus. See [QA62](quality-assurance.md#checking-focus-after-a-strategy-error).

**M022 · Draw paths between markers.** Choose two different markers to join them. Watch both counts change. Before removing a path, predict which counts will change back. Give every marker at least one path and keep at least two markers with even counts. Can the child reduce the number of even counts while both conditions still hold?

Could exactly two markers have even counts? Ask the child for a reason that applies to every drawing. They can write their reasoning in the work area or on paper and compare it with the solution when ready. The drawing check evaluates the paths. The learner judges the explanation.

Closing a work area preserves the trial. Resetting it leaves the ordinary answer and hint alone. Retrying the whole problem starts that case over. See [draft recovery](data-model.md#problem-library-drafts) and [QA55](quality-assurance.md#checking-games-and-graphs).

### Comparing draws with all possible pairs

In **Practice → Problem library**, search for **M118**. Look at the six tiles in the question. A winning pair needs two different numbers and two different shapes. For example, a 1 with a circle and a 2 with a circle have different numbers. Which condition do they miss?

**Try a few draws.** Open the experiment below the ordinary answer. Before the first draw, the child can save a prediction as a whole percent or go straight to drawing. Draw two tiles and read them in order. The first tile stays out until the second one is drawn. Both go back before the next trial. Run ten more trials and compare the number of wins with the total number of trials. What changed about the observed percentage? Would another ten trials have to give the same result?

**Make a list.** The child can start here without a prediction or any draws. Choose two different tiles, add the pair and see whether it wins. Try swapping the tiles. Why can a pair turn up again in a later draw but count only once in the list? Keep one tile fixed and vary its partner. How could the child tell when every pair is present?

**Compare the results.** Check the list. An incomplete list leaves the missing pairs for the child to find. A complete list gives the fraction of all possible pairs that win. Ask the child to convert that fraction to a percentage and enter it in the ordinary answer. After a correct answer or a request to see the solution, compare the exact percentage with the results of the draws. The two percentages can agree by chance.

Undo or reset the experiment without changing the answer or hint. Closing the work area keeps the experiment. Retrying the whole problem starts over. See [draft recovery](data-model.md#problem-library-drafts) and [QA56](quality-assurance.md#checking-chance-and-frequency).

### Choosing a starting point

The current library has 37 illustrated problems. The topic counts below refer to distinct mathematical questions. Changing the language keeps the same problem number.

| Topic | Problems | Try this first |
| --- | ---: | --- |
| Numbers | 27 | M012 · Undo the steps of a number machine. |
| Divisibility | 27 | M088 · Fill the last tray, then try M095 with only the remainders known. |
| Logic | 20 | M121 · Find which robot leaves first. |
| Counting | 16 | M122 · List the possible badges. |
| Geometry | 12 | M102 · Spot the tiles that can stay in place. |
| Games | 9 | M123 · Predict the other player's reply. |
| Motion | 7 | M091 · Compare the three printers’ rates. |
| Patterns | 5 | M104 · Look for what changes and what stays the same over two snapshots. |

## Math puzzles

Open **Math puzzles** from Practice or visit `/practice/puzzles/` directly. Use one language throughout the activity. Try an answer, ask for a hint and check the reasoning in the worked solution. Moving on keeps the [saved work](data-model.md#math-puzzle-drafts) for a return. Results stay outside the assessed lessons and scheduled reviews.

**Correction and restart (W68).** After an incomplete or incorrect check, focus the feedback. The first action helps the learner continue. It moves focus without changing the draft, supplying a solution or submitting another check. The learner can also edit directly. A completed puzzle or a requested solution keeps its worked explanation and offers a separate restart.

| Puzzle | Continue after a check | Deliberate restart |
| --- | --- | --- |
| Combinations | **Continue my list** focuses the second choice if only the first is filled, otherwise the first choice. | **Clear this list** names the active mode in the warning. Keep the other mode. |
| Logic grid | **Edit my marks** focuses an existing match in the conflicting row or column, an undecided cell in an unmatched row, or a mark related to the reported clue. Fall back to an existing mark or the first cell. Never consult the solution to choose a cell. | **Clear this grid** removes the marks in this grid only. |
| Cut and rearrange | **Continue building** returns to the source before a cut, to a piece after a cut, or to **Place piece here** for a pending preview. The learner still decides whether to place the piece. | **Start this puzzle over** clears this construction. **Undo cut** still returns to the existing marks. |

The separate restart is available before and after checking. Always ask for confirmation. Focus **Keep my work** first. Keeping the work or pressing Escape restores the restart button and the original draft. After confirmation, focus the first choice, first grid cell or first source square. Keep the warning readable and keyboard-scrollable on short screens. See [QA67](quality-assurance.md#checks-after-w65).

### D30 · Does order matter?

Choose two different objects. With two separate jobs, swapping the objects changes who does what. With one team, swapping the same members gives the same team. Build the whole list and check for omissions. A duplicate cannot stand in for a missing answer.

For example, three objects give six ways to assign two jobs. Each team appears twice among those six assignments, once in each order. Pair the opposite orders to see the three different teams. Then reason through another case before counting it.

### D31 · Logic grids

Each row needs one match. Each column can be used once. Read the clues and mark a possible match, rule it out or clear a mark. A blank cell means you have not decided. Keep your other marks when you change one cell. Look for a row or column with a single remaining choice.

Check the full assignment against every clue. A complete set of positive matches is enough. You do not have to cross out every other cell. A failed check should identify a conflict and let you repair it. Use the worked explanation to trace the deductions.

### D32 · Cut and rearrange

Select the cells for the first piece. The remaining cells make the second piece. Cut along the boundary. Both pieces need at least one cell and each must stay connected along edges. Touching only at a corner is insufficient.

Turn and place the pieces to cover the target. Select a target cell to preview a move. Place the piece or cancel the preview before checking. Each piece must keep its shape. Every target cell needs exactly one layer and no part of either piece can extend outside the outline. Two pieces can have the right total area and still overlap. Change a placement or go back to revise the cut. The worked answer shows one legal construction. Another exact cover is equally valid.

## Garden club practice

**Garden club** is a newly authored set for the divisibility pilot. The seven static studies illustrate the design in English. Review each Ukrainian, Russian and English edition separately. The [W15 library](#problem-library) runs independently of Garden club.

## Garden club walkthrough

W12 adds six [destinations](information-architecture.md#published-walkthrough) under the project prefix. Open `/practice` and search for **seeds** in English. Open the full set at `/collections/garden-club` to see all three positions. Each problem has two cases, A and B. The table below describes case A.

1. In `/problems/P01`, inspect both packs and the row of pots. Enter a count, visit the remainder rule and return. The draft stays editable. Check the answer when ready.
2. In `/problems/P02`, write an explanation or mark the work as done on paper. Compare the original with the example before choosing a rating. Reopen the same task from `/challenges` to check the return path.
3. In `/problems/P03`, give both the tray capacity and the exact-fit decision. Confirm them together. A previously explained C10 example keeps its assistance when it appears as a tray problem.

The client requests the active edition as needed. P02 and P03 share a context. Each direct link must resolve that context once without a prior visit to the set. The [QA12 checks](quality-assurance.md#practice-and-challenges) include missing material, a language change and a repeated save.

## Find a problem

![Practice with the query seeds, the Garden club set and the picture filter. Five pots and One more round match. The full set and Challenges remain available.](assets/problem-practice/catalogue.png)

At `/practice`, offer a topic, a set and a search field. Let a child browse without typing. A result names the task and shows the kind of response expected. “Find a number” and “Explain your idea” tell a child how to begin. Keep worked answers and complete solutions out of thumbnails, snippets, speech and accessible names.

| Control | W12 behavior |
| --- | --- |
| Search | Search reviewed titles, short descriptions, prompt text and topic labels in the selected language. Exclude clues, solutions, learner input and foreign editions. Trim and collapse spaces, compare without case and require each query word to match a whole word. Preserve spelling and internal apostrophes. |
| Topic | Include a problem when it belongs to the selected topic through a reviewed concept link. Include a multi-concept problem once. |
| Set | Select a collection by stable ID. A worksheet or a competition round can use the same control. **Open full set** opens all authored positions, including those outside the current search. |
| Pictures | Offer Any, With pictures and Without pictures. Count meaningful prompt figures, including required shared figures. Ignore decorative art, result icons and solution-only images. A broken illustration never turns into a text-only problem. |
| Clear and return | Clear the query separately from filters. Offer Clear all when nothing matches. Preserve topic, set, picture filter, search text, focused result and scroll position across an ordinary return. |

Apply all filters together after resolving the active edition. Keep the selected set's authored order. Across sets, use reviewed topic order, then problem order and stable ID as a tie-breaker. Deduplicate catalogue hits by problem ID. A set retains every authored position. Announce the result count once after a change. Keep keyboard focus in the search field while editing.

**Worked search.** The word “seeds” matches the first two Garden club prompts. The third uses “seedlings”, a different word. The full set still has three entries. A search for “snow” shows no matches and offers Clear all. A switch of language restores that language's own query or an empty field. Retain valid topic and set IDs and resolve their labels again. Never translate a query or expand it into another language.

## One set and several entry points

![Three phone views show the full Garden club set, a return focused on entry two and the same unfinished problem reached from Challenges.](assets/problem-practice/garden-club.png)

These problem IDs remain stable across placements. The card column identifies an existing skill. Solving a problem creates one problem attempt against that skill.

| Entry | New problem and mathematical goal | Check and target | Response |
| --- | --- | --- | --- |
| 1 · P01 · Five pots | Share seeds from packs of 9 and 8 equally among five pots. Plant as many as possible and find the leftover count. | Find the remainder · `division.find-remainder` · C05 | Exact whole number |
| 2 · P02 · One more round? | Four pots hold two seeds each. Six remain. Judge Mia's claim that she can stop and explain the stopping rule. | Explain the bound · `division.explain-bound` · C04 | Written reasoning or work on paper, followed by self-assessment |
| 3 · P03 · Room for all? | A tray has three rows of six spaces. Can 19 seedlings fill every space, one in each, with none left over? | Verify the proposed rectangle · `factors.verify-pair` · C10 | Capacity and fit decision together |

```mermaid
flowchart TD
    Search[Filtered results] --> Set[Ordered collection]
    Search --> Problem[One problem ID]
    Set --> Problem
    Challenge[Challenges] --> Problem
    Direct[Direct link] --> Problem
    Problem --> View[Reviewed case and current draft]
    View --> Help[Clue or visual rule]
    Help --> View
    View --> Back[Return to the recorded origin]
    View --> Check[Submit one check]
    Check --> History[One skill history]
```

### Routes and return

| Origin | What to keep | Back or finish |
| --- | --- | --- |
| Filtered catalogue | Active locale, query, filter IDs, scroll anchor and focused problem ID | Restore the same list. If the item disappeared, explain why and focus the nearest available result or list heading. |
| `/collections/:collectionId` | Collection revision, entry ID, display label and originating results | Return to that entry. A second Back restores the filtered catalogue. **Next problem** moves in set order only when requested. |
| `/challenges` | Challenge selection, current item and offered practice link | Restore Challenges and its place. Retain unfinished work even if the child originally started in a set. |
| Direct `/problems/:problemId` link | Resolve required shared blocks from the published problem context | Offer Practice as the parent. Never guess a set from the first placement. |
| Hint, rule or help opened from the problem | Caller, revision, check, case, response, focus, help and disclosure history | Return to the response, within the same problem. Keep the outer return destination unchanged. |

Use the same problem route for every placement. Keep answers, disclosure flags and learner text out of shareable URLs. A refreshed page restores a compatible local draft. Opening another placement can change where Back goes without changing the assessed skill or clearing a hint. Preserve source numbering separately from list position. After reordering, locate the entry by ID. If an entry disappears, retain history and return to the collection with an explanation.

An unavailable position stays in the full set with its number and a short local reason. Offer the next available position explicitly. Do not silently jump, renumber or mark it solved. At the final entry offer **Back to set** and a summary of attempted and remaining positions. Finishing a list never creates a score.

### Challenges

Offer a reviewed task that requires an additional decision, explanation or combination of ideas within a familiar topic. Show what skill the child will practise. P02 asks for a justification after the child has explored equal groups. P03 asks the learner to compare a capacity with a supply. A larger number alone does not establish a harder task.

Prefer an unfinished challenge, then a fresh reviewed case related to the current topic. Use authored order to break ties. Recommend revisiting a prerequisite when useful and allow the learner to continue. When no suitable case exists, link to related practice. A previously disclosed case can be revisited with help. Independent evidence requires a fresh case. Keep timers, rankings and confidential competition grading outside the pilot.

## Read the problem with its figures

![Five pots on a wide screen. The first figure shows packs of nine and eight seeds. The second shows five empty pots. The response asks how many seeds remain.](assets/problem-practice/five-pots.png)

In P01 both pictures carry information the learner needs. The first supplies the two quantities. The second gives the number of equal groups. A decorative picture of a plant in the catalogue cannot replace either figure.

| P01 block order | What belongs here | Prompt-safe accessible wording or action |
| --- | --- | --- |
| 1 · Instruction | Use the seeds from both packs. | Read the instruction before describing the supply. |
| 2 · Required supply figure | One picture with two labeled packs, or two ordered panels in an equivalent edition. | “One pack has 9 seeds. The other has 8.” Leave the addition to the child. |
| 3 · Instruction | Share the seeds equally among the pictured pots. | Preserve the relationship to the next picture. |
| 4 · Required group figure | Five empty pots. | “Five empty pots in a row.” Give no count per pot or remainder. |
| 5 · Question and response | Plant as many as possible. Ask how many are left. | Associate the visible unit label with the field. Read the question before the controls. |
| Explanation only | Five pots with three seeds each and two outside, then the equality. | Describe the completed distribution after the learner requests or earns the explanation. |

The wide screen places the question beside the figures. Reading order still follows the table. On a phone, stack the material and keep each caption beside its picture. A compact version may combine the instructions above the figures while retaining both constraints and figure order. Provide a labeled enlarge action for detailed pictures, with zoom, close and focus return. Never crop meaningful labels to make a tile fit.

### Figure ownership and recovery

```mermaid
flowchart TD
    Entry[Problem revision and case] --> Variant[Exact reviewed language]
    Shared[Required shared context] --> Blocks[Ordered blocks for this phase]
    Variant --> Blocks
    Blocks --> Use[Figure role, position and description]
    Use --> Asset[Exact asset revision]
    Asset --> Ready{All required uses ready?}
    Ready -->|Yes| Render[Show the complete task]
    Ready -->|No| Hold[Keep place and draft, block grading]
    Hold --> Retry[Retry the missing use or return]
```

In the P01 design study for case A, the English prompt's supply use points to the English pack labels. The pot use points to a neutral drawing. Its description still belongs to the English prompt. A Ukrainian edition may split the supply into two panels. The pots then follow both panels. Resolve by [explicit block and figure references](data-model.md#localized-blocks-and-illustrations), never by file proximity, translated paragraph number or a fixed image index.

- Keep owner kind, ID, revision, language, case, phase, step, block order and figure role with each use. Resolve the specific asset revision and retain provenance. Recheck all dependent uses when artwork changes.
- A shared condition, table or diagram belongs to an identified context with its own revision and localized blocks. Every dependent problem must resolve it even on a direct visit. Render it once in the specified place. A collection introduction that changes the mathematical givens requires a distinct case or problem.
- Validate required references in the prompt, clues and worked solution before publishing. Report the exact failing use. Restrict each phase to its own allowed content, including alt text, enlarged views and accessible SVG labels.
- A known incomplete edition stays out of playable results. A runtime failure preserves the place of the missing use and the response. Disable checking, comparison and self-assessment while required material is missing. Retry the same revision and case. A different edition or a solution picture cannot fill the gap. A previously committed answer survives any later failure.

![A missing pot diagram leaves the two seed packs and the draft of three in place. Retry restores the five pots in the original slot and makes checking available again.](assets/problem-practice/missing-figure.png)

## Hints and visual rules

![The learner enters three, asks for a clue, opens a different worked example of ten seeds in three pots and returns to the original draft with focus restored.](assets/problem-practice/hint-and-return.png)

Offer one useful step at a time. Keep the child in control of disclosure. The P01 design study illustrates the following sequence.

1. **Get a hint.** “Start by adding both packs.” Keep the entered value visible. A second request can ask “How many seeds does one full round use?” Avoid filling in the arithmetic.
2. **View a rule.** Open R2 at `/reference/rule/R2` with a separate arrangement. Ten seeds in three pots give three in each and one outside. Another full round needs three. Label this as another example so the child does not copy its answer.
3. **Back to my problem.** Restore the original two packs, five pots, draft and help history. Place focus in the response. Leave submission to the child. Back from the problem still returns to the original list.
4. **Show why.** Warn before disclosing the current solution. Let the child cancel. If confirmed, explain the total, equal distribution and stopping rule in that order. Keep the earlier attempt and offer a fresh case.

Record a clue or targeted rule as assistance when the relevant content is actually shown. Opening a menu, canceling a warning, zooming a figure or reading equivalent accessible text adds no help. A revealed solution affects that case across equivalent mathematics editions. Keep the wording, draft and open hint in their own language. A visit to help alone never changes a due date.

## Checking a number

![Three P01 response states. A decimal needs a format correction. Three is a valid but incorrect answer. The worked solution shows two left after distributing fifteen seeds.](assets/problem-practice/number-feedback.png)

**W12 scope.** Use exact nonnegative whole numbers for counts. Provide a visible label and keep the unit outside the editable field. Accept surrounding whitespace and leading zeros. Compare the entire trimmed sequence of decimal digits 0 through 9 by exact value. Do not silently round, truncate, evaluate an expression or parse a numeric prefix. Avoid floating-point conversion that changes a long integer. Fractions, signed values, measurement conversions, approximate answers and decimal tolerances need a separately reviewed answer definition before use.

| Input or action | Child-facing response | Evidence |
| --- | --- | --- |
| Empty or whitespace only | “Enter how many seeds are left.” | Keep focus. No attempt. |
| `2.5`, `2,0`, `-2`, `2 seeds`, `1 + 1` or `2e0` | “Enter a whole number using digits.” | Preserve the text for editing. No attempt or schedule change. |
| `0` | Treat zero as a number. For P01 ask the child to check the distribution. | A miss for P01. Zero is correct for a different case with 15 seeds and five pots. |
| `3` | “Is 3 in each pot or left over?” | A miss on the remainder skill. This targeted feedback helps a later correction. |
| `2`, `02` or ` 002 ` | Confirm the count and show the reason. | One correct submission. Use the actual assistance history to decide independence. |

The Math Engine derives 9 + 8 = 17 and 17 = 5 × 3 + 2. Two is less than five, so the child cannot give every pot another seed. The Learning Engine checks the reviewed response and records one outcome. UI components display it. A format error never reaches grading. A valid wrong count does, even if it is too large to be a remainder.

**Previously seen mathematics.** Use the [published C10 identities](data-model.md#problem-views). P03 A and C10 A share `C10-A` for 19 items in a 3 × 6 frame. P03 B and C10 B share `C10-B` for 20 items in a 4 × 5 frame. A new picture, route or language cannot restore independent credit for a disclosed group. Offer the other case only as fresh if it is still unseen. Both cases require both controls.

**One decision with two controls.** For P03 ask for the tray's capacity and whether the seedlings fill the tray exactly. The capacity is 18 and the fit decision is No. Wait for both controls. If the learner enters 18 and Yes, acknowledge the capacity and ask them to compare it with 19. Record one miss on `factors.verify-pair`. Do not award separate multiplication credit. Independently assessed parts instead use distinct check IDs, separate drafts and one event per submitted check. Help that discloses a later part must follow that part.

```mermaid
flowchart TD
    Start[Complete local case] --> Kind{Response kind}
    Kind -->|Number or choice| Input{Valid and complete?}
    Input -->|No| Edit[Keep draft for editing]
    Input -->|Yes| Grade[Evaluate the whole check]
    Kind -->|Explanation or drawing| Compare[Compare completed work with rubric]
    Compare --> Choice[Confirm a self-assessment]
    Grade --> Event[One event with method and help]
    Choice --> Event
    Event --> History[Update the target skill once]
```

## Comparing an explanation

![P02 starts with a written explanation and four pots with six loose seeds. A worked example shows the final distribution. The last view asks the child to choose how they solved it.](assets/problem-practice/compare-work.png)

For a drawing, proof or strategy, let the learner type a short explanation or choose **I worked on paper**. The paper option requires no upload. Make the distinction between writing, comparing and recording a result explicit.

1. **Finish an idea.** Require a nonblank explanation or an explicit indication of completed work on paper before comparison. Offer help or a separate “I don’t know” action if stuck. Never treat a blank field as a miss.
2. **Compare my work.** Preserve the original response and prior help before revealing a worked example. Let the child reread their own response alongside or immediately above the criteria. A requested comparison after finishing is part of self-assessment. It creates no event on its own.
3. **Check the reasoning.** In P02, six loose seeds are enough for one more in each of four pots. That uses four and leaves two. Two are fewer than four, so another full round cannot fit. A drawing with arrows, a subtraction or a verbal explanation can show both ideas. A bare “No” leaves the reasoning unfinished.
4. **Choose and save.** Start with no selection. The illustration shows a choice already made. Record only on **Save my choice**. Keep the reported choice, the observed help and the effective outcome distinct. Describe the result as the learner's own assessment.

| Self-assessment | Schedule decision for this check |
| --- | --- |
| I solved it myself | Apply independent rules only for eligible fresh work completed before comparison with no earlier help. Known help takes precedence and yields an assisted result. |
| I used a hint | Record assisted success, including help the learner reports getting away from the screen. Return tomorrow. |
| I need more practice | Record a self-reported miss. Offer a fresh retry under the normal gap rules. Leave prerequisite histories unchanged. |

If the child opens a solution before finishing, mark exposure on this case. If the child edits after comparison, preserve the original comparison state and treat the revised answer as helped. A return to the frozen original can finish its pending self-assessment. No second independent attempt can be created from the exposed view. Resuming or canceling comparison never saves a default rating. The app does not automatically judge the correctness of a drawing or proof.

## Optional comparisons

During P02 comparison, pair each verified criterion with a question. Did I show why another full round fits? Did I explain why there are too few seeds to repeat it? A child can mark either, both or neither while comparing their writing or paper drawing. The marks are optional reminders. Never infer a score, select a rating or block a save from them. Preserve them with the relevant comparison. Keep the original and revised versions separate. Only an explicit rating and save records a self-check.

After the P02 self-rating, offer the [two sharing predictions](learning-cards.md#early-contrasts). Keep the original frozen explanation and the one-round check intact. The optional activity never rates the learner's reason.

After the P03 result with its explanation, offer another tray. The original 19 seedlings for 18 spaces leave one outside. The comparison asks the learner to distinguish that situation from too few seedlings. Check the entered capacity and the reasoned fit choice together. The prompt shows the empty tray and all seedlings separately. After submission, place each seedling in one space, mark the gaps and report both empty spaces and seedlings outside, including zero.

| Seedlings | Rows × columns | Capacity | Empty spaces | Outside |
| ---: | --- | ---: | ---: | ---: |
| 29 | 5 × 6 | 30 | 1 | 0 |
| 26 | 4 × 7 | 28 | 2 | 0 |
| 20 | 3 × 7 | 21 | 1 | 0 |

On first opening, prefer the first tray absent from known model history, including a rotated frame. If all three were seen, identify the revisit as practice. Keep the selected tray through edits and reloads. These original comparisons use the [frame calculation](../src/math/arrays.ts) and [prediction checks](../src/learning/contrast.ts). They add no scored case, attempt, award or review date.

## Evidence and recovery

```mermaid
sequenceDiagram
    actor Child
    participant Set as Garden club
    participant Task as Problem
    participant Rule as Visual rule
    participant Store as Local storage
    Child->>Set: Open entry one
    Set->>Task: Resolve P01 and origin
    Task->>Store: Keep draft and caller
    Task->>Rule: Open a different example
    Rule-->>Task: Restore draft and record help shown
    Child->>Task: Check the corrected count
    Task->>Store: Commit one assisted result
    Store-->>Task: Confirm the saved outcome
    Task-->>Set: Restore entry one and list position
```

**Example on 1 May.** A learner types 3 into P01 without checking, reads R2 and then submits 2. Only one attempt exists. The assisted result schedules `division.find-remainder` for 2 May. The rule explanation skill and the word for the remainder remain untouched. Reopening P01 through a different route contributes no attempt. If the learner had checked 3 first, that miss would remain alongside the later correction.

- **A shared history.** Follow [Stage 6 review decisions](spaced-repetition.md#review-decisions). A fresh eligible application can satisfy a due skill from another route. Early independent practice preserves its date. A miss or assisted result follows the corresponding rule. Optional practice outside a guided round does not spend a round slot.
- **A separate draft.** Restore by learner, problem ID and revision, check, case and active locale. Save answer fields, selected choices, help, comparison phase and return context. Preserve the attempted language on every event. Keep search text and open responses local. A language switch never transfers the learner's wording or a hidden term.
- **A single submission.** Reuse the event ID after a failed save. A deliberate new submission gets a new ID. If the confirmation was lost, recover the original result first. Keep the response and route until confirmed. Follow [saving and recovery](spaced-repetition.md#saving-and-recovery).
- **A changed edition.** Reject a stale draft when the case or revision no longer matches. Preserve earlier evidence, explain the change and offer the current entry. Never swap in a different illustration or language to restore availability.

## Acceptance checks

Use these scenarios for [W12](implementation-roadmap.md#practice-and-challenges) and [QA12](quality-assurance.md#practice-and-challenges). Exercise each language independently with reviewed equivalents. The counts below refer to Garden club examples and boundary tests.

| Scenario | Expected observation | Evidence to collect |
| --- | --- | --- |
| Search and clear | “seeds” returns P01 and P02 in English. Full set shows all three entries. A word found only in a solution yields no hit. Clearing restores the list. | Search tests and keyboard walkthrough |
| Navigate and reorder | Open P02 from the set, pause, reopen through Challenges and return. Reorder entries. Match the same draft and history by ID. | Playwright route, focus and reload traces |
| Lose a required image | Remove the P01 pot use, replace a label with the wrong language and break the asset path in separate trials. Reject incomplete packages. At runtime block grading and restore the correct position on retry. | Validation diagnostics, visual inspection and browser trace |
| Open a shared figure directly | Use a newly authored shared context in two entries. Open the second by direct link. Show the context once in the right place. Reject a missing dependency without borrowing from a neighbor. | Package and browser checks |
| Request a rule | Start P01 with 3, open R2, return, change to 2 and submit. Preserve figures, focus and draft. Observe one assisted result and the original filters on return. | Playwright and local history |
| Check a number and a combined response | Exercise all input rows and the exact-division zero case. Check all P03 choice combinations with a correct and incorrect capacity. For 17, 18 and 19 seedlings require 18 spaces and No, Yes and No respectively. Repeat in all editions with spoken prompts. Incomplete input creates no attempt. | Vitest evaluation table |
| Compare work on paper or in text | Try both modes, all three choices, a prior reveal, post-comparison edits and a canceled comparison. Preserve self-report and enforce the assistance rule. | Browser trace and recorded method |
| Change language and retry a save | Keep the local draft separate. A stale delivery keeps its original language and applies once. An unavailable edition offers recovery. | QA09 and QA11 regression checks |
| Inspect accessibility | Verify 320, 360, 768 and 944 CSS px, tablet rotation, 200% text, 44 × 44 CSS px targets, keyboard, touch and speech. Check reading order, zoom return and hidden answers. | QA02 and editorial review |

Observe whether a child can find both quantities, explain what the field asks for, return from a rule and compare a different valid drawing. Record where they hesitate. Validate search wording, challenge selection and the paper workflow before pilot sign-off. These checks cover newly authored material only.
