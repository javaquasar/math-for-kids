# Problem library audit and interactive practice plan

This is the historical 118-problem baseline. The [W44 audit](library-quality-audit.md) reviews the current 123 problems and links to the [per-problem register](library-audit-register.md).

## Scope and evidence

Baseline [v0.4.0](https://github.com/javaquasar/math-for-kids/releases/tag/v0.4.0) at `565389d`. The editorial review covered the 118 public records, their answer forms and explanations. The catalogue has 103 whole-number questions and 15 yes/no questions. Of the 32 illustrated problems, 13 use grids and 19 use diagrams. Levels 1, 2 and 3 contain 22, 66 and 30 questions respectively. The three editions represent the same 118 problems.

The visual review used the packaged release in Chromium, with fresh local state. It compared the catalogue, empty search and six illustrated problems (M071, M079, M102, M104, M113 and M115) in Ukrainian, Russian and English. Two sizes per language gave 36 problem views across a 1280 px desktop and a 320 px viewport with text at 200%. The review also covered keyboard and touch input, return focus and hidden help. This is a design and content inspection. Learning outcomes, real device use and screen reader comprehension still need observation.

## What to preserve

- The learner chooses one language. The question, accessible figure description, checks and worked reasoning stay in that language.
- The [library](problem-practice.md#problem-library) already restores the case and draft. A saved trial is a useful starting point for the next visit. It gives no evidence of recall or independent mastery.
- The baseline had no horizontal page or figure overflow in the sampled views. Keyboard access to the answer, touch activation, return focus and clearing an empty query worked. Keep these checks when making the pictures editable.
- A well drawn figure can be enough. In M115, the labelled midpoints and distinct inner shape support an area argument without movement. A control that automatically subtracts the corners would do the reasoning for the learner.

## Findings and decisions

| Priority | Observed in the release | Learning risk | Decision and check |
| --- | --- | --- | --- |
| First | M102 uses two small pictures. At 320 px with enlarged text, the tile symbols occupy about 23 px each. A white square on a dark strip resembles the empty outline. | A child may confuse a tile with a gap. A completed pattern also gives no reason why fewer moves cannot work. | Offer a working board and a fixed target. Distinguish the two states with shape and contrast. Show the child's move count. Ask for the minimum separately. Accept either shortest path and allow a longer trial. |
| First | M071 and M079 ask for the number of possible arrangements. The only editable object was the final number. Both keys happen to be 3. | A child can remember the number without constructing a single arrangement. Finding one arrangement also leaves the question of completeness open. | Let the learner try, check, save and reopen distinct arrangements. Explain one failed condition at a time. Never disclose a total in advance. Keep the final explanation about exhausting cases. |
| First | M009 leaves sensor compatibility ambiguous. M100 gives away the join in its hint. M102 describes two missing tiles. M112 assumes the learner has already read the hint. | The problem may admit another reading, or the explanation may depend on hidden text. | Specify every pair in M009, ask about possible dimensions in M100, prove a lower bound in M102, and expand ABBA by place value in M112. Review all three editions with hints closed. |
| First | At 320 px with text at 200%, native filter values can be clipped even when the page itself fits. Ukrainian M071 and M079 questions take more than a screen before the diagram. | The selected constraint can be hard to identify. Returning to the givens takes extra scrolling. | Keep selected values readable and controls reachable at high zoom. Keep relevant counts and clues at the working board. Check long Ukrainian and Russian labels independently. |
| Next | M104's six lamps are legible, but the learner has to track seven snapshots mentally. M113 shows bars and the floor as separate lines of text. | Time steps and legal support positions are hard to compare. | The owner requested a [W21 prototype](interactive-models.md#snapshots-and-support) before child observations were available. Check whether learners can explain what changes in the first three boards and in the two new ones. |

## W16 · Three ways to try a solution

Start with **M102** for a visible goal. Continue with **M071** to compare arrangements with fixed totals. Use **M079** for a new constraint where even diagonally adjacent cells matter. These are suggested teaching steps. A learner may open any problem, use paper or enter an answer directly.

| Problem | Learner action | Useful question after a trial | What establishes the answer |
| --- | --- | --- | --- |
| M102 · Move tiles | Choose an occupied cell, then a free cell. Undo a move or reset the board. | Which target cells were empty at the start? How many can one move fill? | A lower bound and a construction that reaches it. Reaching the target alone proves only that the particular route works. |
| M071 · Mosaic | Fill squares, compare the row and column totals, then keep a valid board. | After the full row and column, where can the last shaded square in row 3 go? | In row 3 the extra square can be in column 2, 3 or 4. Each choice forces the other two placements in row 2. |
| M079 · Lights | Place lights, mark excluded cells, then check every numbered cell including zero. | Which neighbours are fixed by the two corners? What remains to choose? | After the corners, the clue 3 needs one of (1,3), (3,1) and (3,2). Each choice fixes the remaining light positions. |

```mermaid
flowchart TD
    Start[Read the question and givens] --> Try[Try a board]
    Start --> Answer[Enter a number]
    Try --> Move{What is the goal?}
    Move -->|Reach a target| Route[Compare the pattern and count moves]
    Move -->|Find distinct layouts| Test[Check the current layout]
    Test -->|Constraint missed| Revise[Inspect one row, column or clue]
    Test -->|Duplicate| Compare[Compare earlier layouts]
    Test -->|New valid layout| Keep[Save this layout]
    Keep --> Compare
    Revise --> Try
    Compare --> Try
    Route --> Try
    Route --> Answer
    Compare --> Answer
    Answer -->|Correct or explicit reveal| Explain[Compare the worked argument]
    Answer -->|Try again| Try
```

**Feedback boundary.** Only the learner's own trials can generate board feedback. Report a constraint and the observed count, never the missing coordinates. Show how many distinct layouts the child has kept, without a denominator or an “all found” state. Check the numerical response separately. Conflicting evidence is possible. A correct number and an unfinished board do not establish that the learner can prove the result.

**Teaching follow-up.** After a successful attempt, ask the learner to explain one constraint without the controls. At a later visit, offer a related but different case. Record whether the learner chose a first step independently, what assistance helped, and whether the argument transferred. Follow the [observation plan](m5-session-review.md) and keep personal information out of project files.

## Learning opportunities

The comparison covered the 118 adapted cases and the structure of the original set. At least 16 original tasks included linked questions or contrasting conditions. The current one-case-per-task mapping can preserve a mathematical idea while dropping a second decision. For example, M003 asks for the centre of a square. A child who knows the centre may still need help placing the other eight tiles. M013 covers one last-move rule. Changing that rule invites the learner to explain which positions become unsafe.

Only 22 of 118 cases carry level 1. Logic has one such case out of 19, counting one out of 14 and games one out of seven. A level describes the intended reasoning. These counts cannot establish how difficult a child actually finds a question. Check that the first step of a path is understandable before adding more advanced cases.

[W22](problem-practice.md#strategy-cards) gives the learner an illustrated example before trying a related question. After a break, offer a different problem with the card closed. Listen for which operation the learner undoes first, why a swapped pair counts once, or how one exception changes a claim. Record whether the learner requested the card. Opening it or reading its explanation gives no evidence of independent transfer.

**What to compare first**

| Cases | A useful change | What to listen for |
| --- | --- | --- |
| M012 and M083 | Both machines currently start with 20. Use a different starting value in a later transfer case. | Can the learner say which operation to undo first and check the result forwards? |
| M051 and M052 | Try five volunteers with two identical places, then the same five with two different jobs. | Swapping people keeps a pair together but changes who does each job. The counts are 10 and 20. |
| M067 | Ask for a second counterexample after checking the first. Compare 36, 72 and 108. | All three pass the first two tests. Only 36 and 108 fail the last one. A single exception settles a claim about every number. |
| M013 | Keep 18 shells and a choice of one to four. Change what happens on the last move. | Taking two leaves 16 when the last player loses. Taking three leaves 15 when the last player wins. Ask how to respond to each reply. |
| M104 | Compare seven snapshots with eight. Let the starting lights vary. | Every pair of snapshots contributes six lit positions. Eight snapshots always give 24. The unmatched frame makes the odd case depend on the starting state. |
| M113 | After placing A, try every starting column for B. | The bar fits in more places than allow C to follow. Only starts 1 and 4 leave three consecutive spaces. |

### First steps and transfer

The original review found few level 1 problems in logic, counting and games. [W24](problem-practice.md#first-steps) adds one starter in each topic. Watch for the difference between following a familiar example and choosing a method in a new setting.

- After M121, can the learner tell which positions in M046 are certain and which could change?
- After M122, can the learner explain why the first position in M094 needs separate treatment?
- After M123, can the learner compare the positions left by different opening moves in M024?

Ask for a first move before opening the hint. Record any help and whether the learner can explain the choice after a break. A correct number or a visit to both problems alone cannot establish transfer. No learner outcome is assumed.

### A problem for next time

[W26](problem-practice.md#a-problem-for-next-time) lets the learner choose the next case. This gives a way to revisit an idea without inferring which skills need work. On a later visit, ask what the learner remembers before opening the saved problem. For M121 → M046, listen for a first deduction from the boat clues. For the reverse direction, ask which robot must leave first and why.

Record whether the learner saw the comparison prompt, an old solution or a hint before that first step. A familiar case with its solution already open cannot demonstrate independent transfer to an unfamiliar problem. Saving or declining the offer says nothing about mastery. Use the [W27 adult guide](library-session-review.md) and follow the [anonymous session guidance](m5-session-review.md).

### What the two visits can show

For M051 and M052, both previews can appear together on the same catalogue page. The strategy trail also asks about reversing the choices. An adult should prepare each exact ID privately. Listen for the reason the learner counted each stall pair once. The result of M051 happens to equal the unrestricted subtotal in M052, so repeating the earlier number provides little evidence about the new method.

For M121 and M046, the comparison and the saved prompt can introduce the target before the second visit. Treat this as a chance to observe how the learner returns with support. Report each route [separately](library-session-review.md#anonymous-summary). Neither a successful browser test nor opening the saved problem establishes learning.

### Creative mathematics

[W25](problem-practice.md#creative-mathematics) gives a learner control of the cut, the opening move or the tile target. In a future session, ask the learner to explain their result before opening the argument. Can they rule out a shorter cut, handle an opponent's different reply or predict the fewest moves for a new target? Distinguish an independent explanation from one given after help. These are observation questions. A completed board alone provides no evidence of transfer.

### Comparing related problems

[W23](problem-practice.md#related-problems) takes up the last-move comparison in the table above. A second comparison keeps the tiles in M050 and changes the target from an odd to an even number. Both new stories and diagrams are original. The earlier coverage counts describe the audited release.

After trying each pair, ask what stayed the same and which step had to change. In the game, listen for a plan that handles every reply. With the tiles, listen for a reason to consider zero separately and count equal digits only once. Record whether the learner needed the original solution to explain the new case. These observations remain open.

### Feedback examples

[W19](problem-practice.md#help-with-a-problem) uses the five inputs below. Offer a small check the learner can perform. The same submitted value can arise from several lines of reasoning. Avoid attributing a misconception to a child on the strength of the number alone.

| Case | Try this input | Example teaching response |
| --- | --- | --- |
| M080 | 17 | You can remove that many. How many would you need to add? |
| M081 | 86 | The remainders work. Does the total meet the size condition? |
| M088 | 8 | Eight buttons sit in the last tray. How many empty spaces does it have? |
| M090 | 6 | Check whether any of the multiples contributes more than one factor of five. |
| M103 | 6 | Does every arrangement still make a four-digit number? |

[W20](problem-practice.md#checking-your-work) lets a learner test the bead counts in M067, compare different ticket lists in M020 and try grouping the same three numbers in M054. For an observation, ask the learner to explain why one example can settle M067 while one ticket cannot establish the count in M020.

The [development sequence](implementation-roadmap.md#library-learning-paths-and-extensions) starts with paths through existing problems. A useful observation is whether a learner can choose a first move on a related problem after a break. Keep separate notes on what the child did unaided, what help was visible and whether the child could explain the choice. Never use navigation or a familiar final number as evidence of transfer.

## Further development

These proposals came from the W16 review. [W17](problem-practice.md#strategy-paths) takes up the first two suggested strategy sequences below. The impossibility sequence remains a candidate for another path. Rank further interactions by the mathematical decisions they help a child make.

1. **[Time and support](interactive-models.md#snapshots-and-support).** In M104, offer one manual step and a comparison with the previous snapshot, without a running total. In M113, let the learner place bars on a labelled tray. Give a reason when a bar would float or overlap. Test whether children can predict the next frame or justify a legal placement.
2. **Strategy trails.** Offer reversible operations (M012 → M014 → M034), ordered roles versus unordered pairs (M051 → M052 → M058 → M009), and impossibility proofs (M005 → M033). Give the child a reason to compare the cases, and preserve the ordinary catalogue and saved answers.
3. **Explain before revealing.** For yes/no problems, prompt the learner to name an invariant or construct a counterexample before comparing the worked explanation. Keep this optional. Never interpret a button press as a proof.

Use the [board contract](interactive-models.md#problem-library-boards) and [verification scenarios](quality-assurance.md#interactive-library-checks) for implementation and regression review.
