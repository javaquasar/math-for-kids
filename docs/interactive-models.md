# Interactive models

**Stage 4 · Working models and design specification**

An interactive model lets a child change one quantity, predict the effect and use the picture to explain a rule. The pilot has three models. Each uses the same mathematical relationships in Learn, free exploration and a fresh card. The amount of information shown depends on what the child is trying to learn.

The seven original design illustrations are static studies. They show proposed controls, transitions and card states. The illustrations on this page show English sessions. [W10](language-selection.md#working-language-selection) also provides Ukrainian and Russian controls, descriptions and results. The product uses [one selected language throughout](learning-cards.md#one-language-throughout). The English activities use the ranges below. Wider mathematical domains remain valid outside these controls.

| Model | Child's question | What changes | What to keep fixed for the comparison |
| --- | --- | --- | --- |
| [DivisionModel](#division-model) | When can every plate get one more? | Number of oranges | Number of plates |
| [FactorPairModel](#factor-pair-model) | Which rectangles fill exactly, with no spare tiles? | Number of rows or orientation | Tile supply |
| [DivisibilityModel](#divisibility-model) | Can changing one digit change the result? | One chosen digit | All other place values |

[Modes](#learning-modes) · [Card visibility](#card-visibility) · [Component responsibilities](#component-responsibilities) · [Accessible interaction](#accessible-interaction) · [Acceptance checks](#acceptance-checks)

## Equal rows and multiples

The [W28 reference](information-architecture.md#factor-and-multiple) asks two questions about one arrangement. How many tiles fit in each full row? Can those equal rows use all the tiles?

Start with six tiles in rows of two. Count the three complete rows. Read the picture both ways. Two is a factor of six. Six is a multiple of two. Keep the row size and add one tile. It cannot fill a new row by itself, so neither statement holds with seven as the total. Count a loose tile in the total exactly once.

| Total | Two tiles per row | Three tiles per row |
| --- | --- | --- |
| 6 | Three full rows. Even. | Two full rows. |
| 7 | Three full rows and one outside. Odd. | Two full rows and one outside. |
| 27 | Thirteen full rows and one outside. Odd. | Nine full rows. |

With 27 tiles, switch from pairs to groups of three. Now every tile fits. The number 27 is odd and a multiple of three. Only the arrangement in pairs tests parity. The example avoids the assessed three-by-three square in C08-D and the factor relationships used for 15 and 21.

Draw each full row on its own horizontal line. Align the tiles in columns so a child can count the rows directly. Show a separate loose tile by position or shape. A learner using the description must be able to recover the same total, row size, number of full rows and number outside. Preserve the direction of both statements in each language. [QA27](quality-assurance.md#factor-and-multiple-checks) covers the diagram, arithmetic and recall boundaries.

## Problem library boards

The [library audit](library-audit.md) identified three boards for W16 and [two more for W21](#snapshots-and-support). Their boards help a learner construct a candidate or compare trials. The learner can still solve on paper and submit just a number. The library keeps its original assessment boundary and existing case IDs.

| Case | Givens from the owned figure | Work and feedback |
| --- | --- | --- |
| M102 | Two equally sized boards, one start and one target. | Select a tile, then choose a free cell. Selecting a tile alone costs no move. Keep the target fixed. Report when the pattern matches and how many moves the learner used. A longer route is still a valid construction. |
| M071 | Row totals at the left, column totals above. | Toggle squares and check a layout. Identify a mismatched row or column with its target and the observed count. Retain valid layouts for comparison. |
| M079 | Numbered cells and empty positions. | Choose lights or exclusion marks. Count lights in cells sharing an edge or a corner. A zero is a fixed clue. Marks are notes, so changing only the marks cannot create a new solution. |

Keep coordinates one-based in visible labels, accessible names and feedback. Keep fixed clues out of the set of editable cells. Use reachable buttons and a visible focus indicator. Do not require dragging or distinguish a selected tile from an empty position by colour alone. The target and original givens must remain recoverable before and after the learner moves a piece.

The Math Engine derives the board from the selected problem's rows and compares layouts. The Learning Engine handles the learner's actions and duplicate decisions. Localized content names actions and describes feedback. Keep a [draft](data-model.md#problem-library-drafts) for each problem. Never expose the answer through a remaining count or automatic completion of the number field.

### Geometry work areas

The [W55 activities](problem-practice.md#cutting-and-assembling-shapes) keep the original drawing above the ordinary answer. Open an independent work area for the same problem. Operate it with visible buttons, keyboard or touch. Keep focus visible and name every action in the selected language. Avoid colour-only cues. The six catalogue activities keep their existing membership.

| Case | Working drawing | Feedback boundary |
| --- | --- | --- |
| M100 | Start from the four rows marked A, A, B and B. Cut along the shared boundary. Show both rigid pieces on an eight-by-eight grid. Use the upper left cell as the anchor. Distinguish A, B and overlaps. | Check cell coverage and unequal side lengths before showing the length trial. Ask for the long edge in cells and centimetres. Leave the conversion and the ordinary answer to the learner. |
| M109 | Keep A at the upper left, then B, C and D clockwise around O. Toggle the segments from O to the corners. A completed triangular region needs both segments to the ends of its outer side. | Show which segments are present and which regions close. A straight line through O alone does not make O a vertex. Reserve the lower-bound explanation for the existing help and solution. |

Use [QA54](quality-assurance.md#checking-geometric-constructions) to compare the drawings, accessible descriptions and mathematical decisions in each language.

### Game moves and paths

In the [W56 activities](problem-practice.md#testing-a-strategy-and-drawing-a-network), use buttons and selectors reachable by keyboard and touch. Keep focus and the selected state visible. Give the same information through text and accessible names in the chosen language.

| Case | What changes | What a check establishes |
| --- | --- | --- |
| M013 and M119 · one play | Keep the original picture of 18 objects. Each move connects the previous pile to the remaining pile. Identify whose turn it is and show the takes in order. Disable moves larger than the remaining pile and stop at zero. | The last move determines the winner of this play under the current rule. |
| M013 and M119 · strategy | Keep the opening and the four repeating responses separate from the played moves. Leave the choices to the learner. | Identify an incomplete plan or show where a plan can fail. A successful plan covers every legal reply from the chosen opening. Ask separately why the opening is the only one that works. |
| M022 · paths | Select two different endpoints on a ring of nine markers labelled A to I. Each pair can have one path. Show the selected endpoint, each marker's count and the list of paths. Remove a path by its two ends. Crossings create no extra connections. | Check for unused markers, then the required number of even counts and whether the drawing reaches the minimum. The existing solution supplies the general argument on request or after a correct answer. |

Use [QA55](quality-assurance.md#checking-games-and-graphs) to compare the work areas with independent calculations. The working network belongs to the case draft. It adds no original illustration or catalogue activity.

### Drawing and counting tile pairs

For [M118](problem-practice.md#comparing-draws-with-all-possible-pairs), keep the original two rows of three tiles in the question. In the experiment, name each tile by number and shape in the chosen language. Mark the first and second tiles of the latest draw in the working grid. Give the same order and outcome in text. Use keyboard and touch controls with visible focus.

| Activity | What the learner sees |
| --- | --- |
| Prediction | Let the child save a whole percent from 0 to 100 or draw without guessing. Treat zero as a prediction. Keep the saved prediction fixed once drawing starts. |
| Draws | Draw once or run ten trials. Report the last pair, cumulative wins and trial count. Show the observed percentage only after a trial. Mark a rounded value as approximate. Disable a batch that would exceed 1,000 trials. At the limit explain how to start over. |
| List | Choose both tiles, add a pair or remove a row. Identify a repeated tile or an existing pair in either order. Classify the learner's entries without supplying missing pairs. Editing the list invalidates its check. |
| Comparison | After a complete list check, show the winning fraction. Add the exact percentage once the child answers correctly or chooses to see the solution and it opens. Label observations separately, even when the percentages match. |

Keep the list independent of the draws. An observed percentage can rise or fall after more trials. Use [QA56](quality-assurance.md#checking-chance-and-frequency) to compare visible and accessible information before and after each disclosure.

### Snapshots and support

**M104 · What changes in one second?** Start with snapshot 1, the six lamps in the original two rows. Ask the learner to point to a lamp and predict its next state. Advance one second on request. Show the previous and current snapshots with their numbers and distinguish lit and dark positions by shape and accessible text. Stop at snapshot 7. A step back returns to the preceding comparison. Reset returns to the single starting picture.

The learner can compare one position across two frames, then decide how to group seven snapshots. Keep the timing manual and omit running totals. A different starting pattern or an eighth snapshot would change the question.

**M113 · Where can the next bar rest?** Keep the five column labels and two fixed cells visible. Place horizontal bars in order A, B and C by choosing a row and the column of the bar's left end. Check that the entire bar fits in the tray, occupies empty cells and rests on the floor or filled cells along its full length. Explain a failed condition in the selected language. Leave the bar available to try again.

A legal placement may leave a gap that is too short for the next bar. Let the learner try, undo the last placement and compare another choice. Both full trays demonstrate a possible arrangement. Ask the learner to explain whether the right end of C could be any further left. Keep the minimum and the worked argument behind the ordinary answer check or explicit solution request.

Both boards retain the original figure and its localized description. See [draft recovery](data-model.md#problem-library-drafts) and [QA20](quality-assurance.md#snapshot-and-tray-checks).

### Library visual aids

**W47 · Read a symbol, keep a count or test one selection.** Use the question to decide which action helps. In M065 and M067 a visible key resolves the ambiguity. In M104 the learner needs to compare counts made at different times. In M107 the learner can change a count and see how the landing point moves. Each activity keeps the normal answer and the full solution separate. See [QA46](quality-assurance.md#checking-library-visuals).

#### Reading the symbols

| Original | What the drawing and its description must communicate |
| --- | --- |
| M065 | N is the number of tiles on one shelf. K counts groups of four on that shelf. Six copies of N represent all shelves together. |
| M067 | N counts the beads. Each square represents a whole number of filled trays. The two numbers need not be equal. The question mark leaves the division by 24 unresolved. |

Use the same localized description for the visible key and accessible name. Announce it once. Keep the original rows and symbols in place. A child can follow the diagram without opening a hint or checking the construction.

#### Keeping a tally in M104

Ask the learner to predict the next picture. After counting the lamps in the current picture, the learner can record a number from 0 to 6. An empty entry means no count was recorded. Zero is a deliberate entry. Display the seven entries in frame order so the learner can compare earlier counts. Going back allows a correction.

For example, enter 3 for the first picture, advance and enter 0 for the second. Return to the first picture and revise its count. The second entry stays 0. No automatic check or sum appears, even after the seventh entry. The board supports making a record. Deciding what to count and how to add it remains the learner's task.

#### Trying jumps in M107

A robot must reach position 10. The count table records the selection independently of the order in which the learner changes controls. A number line from 0 to 16 adds the positions visited and the location of the endpoint relative to the fixed target. The following comparison is for editors.

| Jumps of 4 | Jumps of 2 | Jumps of 1 | What the line shows |
| ---: | ---: | ---: | --- |
| 1 | 2 | 0 | 0 → 4 → 6 → 8. The endpoint is two spaces short. |
| 1 | 3 | 0 | 0 → 4 → 6 → 8 → 10. One more jump of two reaches the target. |
| 1 | 3 | 1 | 0 → 4 → 6 → 8 → 10 → 11. Passing through the target differs from finishing there. |

Keep both representations. The table makes the allowed counts easy to compare. The line makes it possible to point to a jump that crosses the target or continues beyond it. Always draw lengths 4, 2 and 1 in that order. The order is a drawing convention. Two edit histories that reach the same three counts describe the same selection.

Show one selection at a time. List the stops in the selected language, starting at zero. Include each landing so a learner can follow the same path without reading the arcs. Keep the endpoint and target distinguishable even when they coincide. Allow a learner to close the model, work on paper and enter the number of possible selections independently. Never list successful selections, count successes or transfer the distance to the answer field.

### Creative investigations

[W25](problem-practice.md#creative-mathematics) keeps the result of an attempt separate from the explanation. Show the child's own cut length, the turns in the game or the moves used to reach a target. Keep the following arguments out of the initial instructions, accessible descriptions and automatic feedback.

**Cut a 3 × 4 rectangle.** Both groups of six squares must connect through shared sides. Corner contact alone cannot connect two pieces. Count each side between different groups once. The outside border adds nothing. Splitting between the middle columns gives a cut of length three. To see why two cannot work, look along the rows. If each row contains both groups, each contributes at least one cut edge. Otherwise one row belongs to a single group. The six squares of the other group occupy at least three columns in the two remaining rows. Each of those columns contains both groups and contributes at least one edge.

**Take the last counter.** The player who empties the pile wins. Take three from eleven to leave eight. Whatever the other player takes, complete the pair of turns to four. This leaves four, then zero. A different first move allows the opponent to leave eight. A winning strategy must cover every legal reply even when the computer chooses only one of them.

**Set a target for five tiles.** Number the nine squares from left to right, top to bottom. Start on 1, 4, 5, 6 and 9. Choose five target cells with at least one change. A tile may move to any empty cell, regardless of distance. Count only completed moves. For a requested explanation, compare the target with the starting board. If it has *k* initially empty target cells, each move can fill at most one. Exactly *k* tiles start outside the target. Moving each to a different missing cell reaches the bound. A longer route can still reach the target.

See [QA24](quality-assurance.md#creative-mathematics-checks) for independent checks of the three arguments.

## Working Sharing lab

W08 adds an English [Sharing lab](https://javaquasar.github.io/math-for-kids/learn/sharing/another-round/) to the lesson. The images here show the packaged client. The design studies below remain references for later work.

| Choose | Try | Notice |
| --- | --- | --- |
| Explore | Add an orange to 14 on three plates. Use **Compare**, then **Replay**. | The two loose oranges and the new one complete a round. Each plate now holds five. No orange remains outside. |
| Guided steps | Start at 12. Predict the loose count before each increase through 16. | The sequence is 0, 1, 2, 0, 1. Nothing advances until the learner acts. |
| Share by hand | Choose a loose orange, then a numbered plate. Use the minus button to move one back. | **Check arrangement** asks about unequal groups first. With equal groups it checks whether another round fits. |

![Fifteen oranges shared among three plates with a comparison to fourteen](assets/w08/round.png)

In Explore the green counts tell how many oranges each plate holds. In manual mode the purple labels identify the plates. Tap the loose group and then a plate, or use **Select a loose orange** and the named plate controls. Escape cancels the selection. **Give one to each** is available in the lesson when a full round can be made from equal groups.

![Manual sharing with unequal plates and thirteen oranges still to share](assets/w08/manual.png)

The Sharing lab offers [C05](https://javaquasar.github.io/math-for-kids/review/C05/) to find how many oranges are left. Offer a fresh case when one is eligible. If none remain, offer practice with help. An open card keeps its case, draft and working arrangement. Returning to the lesson restores the lab.

In the [Stage 3 layout](quality-assurance.md#stage-3-entry-and-layout-checks), the C05 board stays visible with the manual tools initially closed. The learner can type a number directly or open the tools to give and take back oranges on each plate. Keep the same board, selection and typed answer when the tools close. Escape cancels a selection. Provide a short return to the board from the response area.

The learner supplies the number. Moving an orange never fills the field or submits an answer. The card has no automatic round, arrangement verdict or completed equation until the explanation. Reset clears the working picture while preserving the field and the help already used. See the [division audit](quality-assurance.md#division-audit).

![Independent C05 with empty numbered plates and a blank answer](assets/w08/check.png)

## Working Arrays and Digits labs

W09 uses the same lesson addresses, notes and review cards. These screenshots show the packaged English client. Explore freely, then use **Try a fresh card**. W11 preserves exposure to worked examples across Reset and reload. If no fresh case remains, offer guided practice and keep any due date. A started card keeps its existing case and response.

### Explore the tiles

In [Arrays](https://javaquasar.github.io/math-for-kids/learn/arrays/rows-and-tiles/), turn 3 × 6 into 6 × 3. Use **Show pairs** to check whether the list grew. Set **Rows** to 4. The drawing and spoken result stay at the last arrangement until **Arrange**. **Count by row** lists the occupied and empty places in each row, even in a long thin frame.

![Four equal rows of four and two spare tiles in the dashed tray.](assets/w09/arrays.png)

Select **Check a frame**. Both sides are now fixed when the supply changes. Select 17 tiles and press **Check fit**. Try 18 and then 19 with the same frame. Compare the empty place, exact fit and extra tile. Each side selector permits only choices that keep the frame within 36 places.

![Seventeen tiles leave one empty place in the same three by six frame.](assets/w09/frame.png)

### Change one digit

In [Digits](https://javaquasar.github.io/math-for-kids/learn/digits/adding-digits/), **Tens** starts selected. Press **4**, then **Compare**. The outlined digit and addend refer to the same place. The small groups represent the sum. The two lines beside the picture give the groups for the sum and the whole number separately. Try **6** and then **0**.

![The tens digit changes from 3 to 4. The comparison shows 132 and 142 with their sums and remainders.](assets/w09/digits.png)

Replay revisits the previous change. With reduced motion, the comparison opens as two still views. The child can hide or restore it. Pause and resize settle the latest values. On [C10](https://javaquasar.github.io/math-for-kids/review/C10/) and [C12](https://javaquasar.github.io/math-for-kids/review/C12/) the learner can mark rows or individual digits while working. Clearing those marks preserves the answer fields. See the [visibility and return checks](quality-assurance.md#arrays-and-digits-audit).

## Division model

![DivisionModel in Explore. Fourteen oranges are shared among three plates. Two are outside the plates. Separate controls change the number of oranges or plates.](assets/interactive-models/division-lab.png)

**Learning goal** — Explain why the remainder is smaller than the divisor. Connect the plates to the [sharing rules R1 and R2](learning-architecture.md#pilot-inventory). Count the plates for the divisor and count the objects on one plate for the quotient.

### Discover the next round

Start with 12 oranges and 3 plates. Ask the child to predict the number left over before each increase. After 14, pause for a prediction. Let the child add one orange and explain where all three loose oranges went.

| Oranges | Plates | On each plate | Left over | What to notice |
| --- | --- | --- | --- | --- |
| 12 | 3 | 4 | 0 | All three plates have four. |
| 13 | 3 | 4 | 1 | The new orange starts a group outside the plates. |
| 14 | 3 | 4 | 2 | Two oranges cannot supply three plates. |
| 15 | 3 | 5 | 0 | A complete round raises every plate count by one. |
| 16 | 3 | 5 | 1 | The next group starts again. |

![Three still frames show 14, 15 and 16 oranges. The outside count changes from two to zero to one while the number of plates stays at three.](assets/interactive-models/division-round.png)

**Ask next** — “With three plates, could three oranges ever be left at the end? Show me why.” Then change the plate count to four. Ask the child to predict the largest possible remainder before trying another total. This checks whether the explanation transfers beyond the sequence just seen.

### Calculation and controls

For a whole-number total $n$ and a positive plate count $d$, the completed distribution has $q = \lfloor n/d \rfloor$ objects per plate and $r = n - dq$ outside. Every completed view must satisfy $n = dq + r$ and $0 \leq r < d$.

| Action | Expected behavior |
| --- | --- |
| Change oranges | Allow 0–24 in steps of one. Keep the plate count fixed. Show the added or removed object and settle the new distribution. |
| Change plates | Allow 1–6. Keep the total fixed. Repartition the same objects and update the prompt for the new plate count. |
| Share by hand | In a guided activity, select a loose object and then a plate, or use *Give one to each*. Support moving an object back. Keep the number of objects constant. |
| Check the arrangement | First compare plate counts, then ask whether another round fits. Describe the first issue the child can fix. |
| Reset | Restore the starting quantities and arrangement for this activity. A reset during a check retains the help already used. |

A partial arrangement is useful evidence of the child's thinking. Keep its actual plate counts and loose objects visible. Use “still to share” until the distribution is complete. An even split with five still outside three plates is possible during construction. It cannot be the final division result.

```mermaid
flowchart TD
    Start[Count the objects on and off the plates] --> Total{Total preserved?}
    Total -->|No| Restore[Restore the last valid arrangement]
    Total -->|Yes| Equal{Same count on every plate?}
    Equal -->|No| Balance[Ask which plates differ]
    Equal -->|Yes| Round{Enough outside for another round?}
    Round -->|Yes| Share[Give one to each plate]
    Round -->|No| Done[Name the quotient and remainder]
    Balance --> Move[Child moves an object]
    Move --> Start
    Share --> Start
```

This diagram describes guided sharing. During a card, apply the [visibility rules](#card-visibility) before showing a clue or result. A broken object count is a model error. Restore the last valid view without assigning a mistake to the learner.

### Motion and mistakes

- **14 to 15** — Place the new orange beside the two outside. Move one of the three to each plate together. Update all count labels and the equation at the end. The brief intermediate group of three is waiting to be shared.
- **15 to 14** — Remove one orange, then redistribute so every plate again has four and two are outside. Show the before and after counts so the child can explain why the quotient fell.
- **Fewer objects than plates** — Show every empty plate and every loose object. With two oranges and five plates, each plate gets zero and two remain. Zero objects also yields zero on every plate and zero outside.
- **Likely confusion** — If the child treats the quotient as the remainder, ask “Which number tells us how many are on a plate?” Then ask them to point to what is still outside. Keep word recall separate from this calculation.

## Factor pair model

![FactorPairModel shows 18 tiles arranged as four rows of four and two spare tiles. A row selector and Arrange button let the child test another rectangle.](assets/interactive-models/array-lab.png)

**Learning goal** — Link exact division to a full rectangle. Discover that either side can be counted first. Connect [R3 and R4](learning-cards.md#terms-and-rules) to a test that uses every tile.

### Turn the same rectangle

Give the child 18 tiles. Ask for three equal rows, then let them turn the rectangle. Ask “Which numbers changed places? Did we find a new pair?” Next ask them to try four rows and account for the two spare tiles.

![Three views of the same 18 tiles. Three by six turns into six by three. Four equal rows hold four each and leave two tiles outside.](assets/interactive-models/array-turn.png)

| Action | What changes | What the learner can conclude |
| --- | --- | --- |
| Select rows | Change a proposed row count. Label it as pending until *Arrange* is pressed. | The old rectangle still describes the last completed arrangement. |
| Arrange | Fill equal rows with the fixed supply. Put unused tiles in the dashed tray. | A complete fit with no spares gives a factor pair. |
| Turn array | For a complete fit, swap rows and columns. Keep the total. Label the new orientation. | $3 \times 6$ and $6 \times 3$ describe the same pair for 18. |
| Compare another row count | Retain the previous complete view for *Replay*. | Four equal rows can account for 16 of 18 tiles. Four is not a factor of 18. |
| Reset | Restore the original tile supply and selected rows. Clear any pending choice. | The child can try another arrangement from the same starting point. |

### Two questions about fit

**Exploration.** Use a fixed supply $N$ from 1 to 36 and a proposed row count $a$ from 1 to $N$. The model finds the greatest equal row length $b = \lfloor N/a \rfloor$ and places $N - ab$ spare tiles outside. When none remain, the pair is valid. For the pair list, store the smaller side first and count a square once. A square may turn without creating a new pair. When tiles remain, explain why *Turn array* becomes available only after all tiles fit.

**Verification.** A card may supply both dimensions. Preserve them even when the supply does not fit. Require $ab = N$ for an exact fill. Every cell must hold one tile and none may remain outside. “Will they all fit?” asks a different question because a partly empty rectangle could pass. Use the same equality test for [P03](problem-practice.md#one-set-and-several-entry-points). Use positive proposed sides within a 36-cell pilot frame. Do not silently resize a proposed rectangle to make the answer work.

| Supply for a proposed 3 by 6 rectangle | Show after the answer | Feedback |
| --- | --- | --- |
| 17 | 17 tiles and one outlined empty place | “One more tile would fill this rectangle.” |
| 18 | All 18 cells filled, no spare tiles | “Every tile fits. Three and six are a factor pair of 18.” |
| 19 | 18 cells filled and one tile outside | “One tile is still outside. This pair makes 18.” |

**Motion** — Keep tile identities stable. For a turn, transpose the rows and columns in one short movement. For a different row count, move tiles into their new rows and leave the spares visible. Use equal tile sizes in side-by-side comparisons. Keep a single long row intact by offering a countable overview and a labeled row description.

**Likely confusion** — A child may call 18 a factor of 3 after seeing the rectangle. Trace one side, then all the tiles. Say “Three is a factor of 18. Eighteen is a multiple of three.” Follow with another exact rectangle in the same language.

## Divisibility model

![DivisibilityModel compares 132 and 142. Only the tens digit changes. The sums are six and seven. Place buttons and a keypad let the child try another digit.](assets/interactive-models/digits-lab.png)

**Learning goal** — Explain [R5](learning-architecture.md#pilot-inventory) by comparing numbers that end in the same digit. The child should be able to predict divisibility using the sum of all the digits.

### Change one place

1. Start with 132. Ask whether it can be grouped into threes. Add $1 + 3 + 2 = 6$ and show that six makes two threes.
2. Select *Tens* and replace 3 with 4. Keep the hundreds and ones in place. Compare $1 + 4 + 2 = 7$ with the previous sum. The two numbers still end in 2.
3. Ask the child to find a different tens digit that restores divisibility. With hundreds 1 and ones 2, the choices 0, 3, 6 and 9 all work. Accept any valid prediction that meets the particular prompt.
4. Ask “What happens if the tens digit goes up by three?” Try 132 and 162. Their digit sums differ by three and both numbers are divisible by three.

### Zeros and place value

![The sequence 102, 112 and 12 shows an internal zero, a change to the tens digit and removal of the hundreds digit. The sums are three, four and three.](assets/interactive-models/digits-zero.png)

| Action | Expected behavior |
| --- | --- |
| Choose a place | Use hundreds, tens or ones for a whole number from 0 to 999. Label the selected place. Selecting it alone leaves the number unchanged. |
| Choose a digit | Replace only the selected place with a digit from 0 to 9. Use the previous committed numeral as *Before*. Selecting the existing digit is a no-op. |
| Set an internal digit to zero | Keep the zero visible in both the numeral and the addition. With 407 the sum is $4 + 0 + 7 = 11$. |
| Clear the leading place | Show that 112 becomes 12 when hundreds becomes zero. Read “zero hundreds, one ten, two ones” before presenting 12. Keep place controls available to build a larger number again. |
| Clear every place | Show the single numeral 0, a digit sum of 0 and zero groups of three with nothing left. |
| Reset | Restore the starting numeral, selected place and initial comparison. |

The Math Engine obtains the digits from base ten and computes their sum $S$. The remainder of the number on division by three equals the remainder of $S$ on division by three. The model tests divisibility by three only. Keep the calculation for the sum distinct from the calculation for the whole number. For 142, it is the **sum** 7 that makes two groups of three and leaves one. The **number** 142 makes 47 groups and leaves one.

**Motion** — Outline the selected place and replace that digit in position. Highlight the matching addend, update the sum and then show the decision. Retain the preceding numeral so the child can compare the two. A still view uses aligned *Before* and *Now* labels.

**Likely confusion** — If the child relies on the last digit, keep it fixed and change only the tens digit. If they report the digit sum as the quotient, point separately to the sum and to the complete groups of three.

## Explaining a prediction

M4 extends the optional [lesson comparisons](../src/lesson-contrast.tsx). Leave every lesson usable with the comparison closed. Learners can predict, inspect a worked view and reset as often as they like. Derive the explanation from the same quantities as the picture. Preserve the active language, prior help and worked disclosures. None of these controls submits an attempt.

### Sharing

Ask the child to point out what to compare. Four plates already have four oranges each. Ask whether to stop, then how many full rounds can still be given. Show the final board only after both decisions. Let the learner revisit the start and each completed round. Compare the loose oranges with the plate count at each position. The equation accounts for the oranges that started outside.

| Start | After one round | After two rounds | Reason to stop |
| ---: | ---: | ---: | --- |
| 3 | — | — | Three cannot supply all four plates. |
| 4 | 0 | — | Equality allows one complete round. |
| 5 | 1 | — | One cannot supply all four plates. |
| 8 | 4 | 0 | The first round leaves exactly enough for another. |

The [round controls](../src/learning/contrast.ts) use the same [full-round move](../src/math/division.ts) as the lab. At each step every plate gains one orange and the loose group loses four. The total stays fixed. The [post-card comparison](learning-cards.md#early-contrasts) remains separate.

### Arrays

In a two-by-four frame, place one tile in each space until the frame is full or the tiles run out. Predict both conditions before seeing the filled picture. Keep contradictory predictions available for discussion. A dashed cell marks a gap and a filled tile in a separate tray marks a spare. Text and the accessible description give both counts, including zeros.

| Tiles | Every space filled? | Every tile used? | Empty spaces | Outside |
| ---: | --- | --- | ---: | ---: |
| 7 | No | Yes | 1 | 0 |
| 8 | Yes | Yes | 0 | 0 |
| 9 | Yes | No | 0 | 1 |

### Digits

In the [grouping demonstration](../src/digit-proof.tsx), predict what stays loose after grouping a ten and a hundred into threes. Unpack 10 as 9 + 1 and 100 as 99 + 1. Set aside the complete groups. Each hundred and each ten contributes one unit to regroup, while the ones stay as they are. An empty place contributes zero.

- For 102, set aside 99. The remaining 1 + 0 + 2 makes one more three.
- For 112, set aside 99 and 9. The remaining 1 + 1 + 2 makes one three with one left.

The two numbers end in the same digit. Taking away complete threes cannot change how many units are left after grouping. Ask for the child's explanation before showing choices for a different pair. Keep the sums and decisions hidden until a prediction. A pair shown earlier in the lab is unsuitable for a fresh observation.

## Learning modes

| Mode | Child's action | What the model may show | Evidence |
| --- | --- | --- | --- |
| Guided lesson | Predict the effect of one change, then make it. | A short prompt, a staged transformation and the relevant rule. | Exploration only. Let the child revise a prediction freely. |
| Free exploration | Vary allowed quantities, compare, replay and reset. | Full counts, explanations, notation and a still alternative. | No attempt. Preserve the starting point for reset. |
| Independent check | Work on a fresh case and submit the requested response. | Only the givens and permitted working tools. Withhold solution-bearing output. | One submitted check can affect one skill. |
| Explanation after a check | Review the reasoning and choose a next action. | Completed model, rule, replay and another case when available. | Replay has no score. Keep prior help and outcomes intact. |

```mermaid
flowchart TD
    Lesson[Guided lesson] --> Predict[Predict one change]
    Predict --> Explore[Explore and compare]
    Explore -->|Try a fresh card| Choose[Select an unseen case]
    Review[Review entry] --> Choose
    Choose --> Check[Show givens and response]
    Check -->|Ask for help| Clue[Keep draft and mark help]
    Clue --> Check
    Check -->|Submit| Result[Evaluate one skill]
    Result --> Explain[Offer feedback and explanation]
    Explain -->|Try another| Choose
    Explain -->|Finish| Back[Return to original step or list]
```

*Try a fresh card* retains the originating step and requests a different arrangement, number or reasoning case. If none is eligible, offer a return to the lesson or clearly labeled guided practice. A view the child just explored cannot become independent evidence by hiding its labels again. Follow the [Stage 3 help and return policy](learning-cards.md#help-and-return) for incomplete input, misses, retries and answer disclosure.

## Card visibility

![Three phone prompts. C05 starts with loose oranges and empty plates. C10 shows the proposed rectangle without resolving the fit. C12 shows an unfinished addition.](assets/interactive-models/check-mode.png)

The three screens above are independent English checks. In C05 a learner sees eleven oranges and four empty plates. In C10 nineteen tiles are available for a proposed rectangle with eighteen places. In C12 a zero stays visible in the addition. None of the screens gives the requested result.

Use the [card inventory](learning-cards.md#check-inventory) to decide which quantities may be shown. Apply the same decision to labels, highlights, animations, control states, captions, audio descriptions, accessible names and live announcements. A disabled control, a count badge or a preselected option can disclose an answer as easily as text.

| Card | Allowed before submission | Withhold until help or explanation |
| --- | --- | --- |
| C01 | The supplied term and equally emphasized regions. | The loop or pointer selecting the correct region. |
| C02 | Two arrangements at the same scale and the requested comparison. | The winning picture and derived comparison labels. |
| C03 | Group count, group size and loose objects. | The total, including the total stepper and any spoken total. |
| C04 | The proposed unfinished distribution and candidate reasons. | Automatic correction, next-round animation and final remainder. |
| C05 | Loose objects, empty plates and manual moves if the case allows them. | Automatic distribution, remainder badge and computed equation. |
| C06 | A neutral depiction or definition of what remains. | The term in all answer-bearing channels. |
| C07 | A countable array and any spare objects. | The exact-division verdict and highlighted reason. |
| C08 | A rectangle and dimension choices. | Correct pair markers, dimension labels that give the answer and pair list. |
| C09 | A multiplication fact and candidate relationship statements. | Labels assigning factor and multiple roles. |
| C10 | Tile supply, proposed dimensions and unfilled frame. | Completed product, spare or missing tile count and fit decision. |
| C11 | A rectangle and a cue pointing to one side. | The requested word in the chosen language. |
| C12 | Numeral and unsolved addition, including zero. | Computed sum and any divisibility feedback that narrows it. |
| C13 | Two numerals, unfinished sums and unmarked candidate reasons, including the ticket context in G–J. | Computed sums, highlighted answers and the rule verdict. |
| C14 | The learner claim based on the last digit and a comparison case. | Corrected reasoning, final sum and verdict. |
| C15 | Numeral, addition and result, because the child must name it. | The name of the result, including in glossary previews. |

For [C10 G–I](learning-cards.md#contrast-cases), show the empty 3 × 5 frame and the entire supply separately before checking. In the explanation, show 14 filled places and one empty place, all 15 places filled, or 15 filled places and one tile outside. Keep the outer frame intact in the shortage case. The visible counts and accessible description must agree.

**Worked return path.** A learner enters C10 from an 18-tile exploration. The new check offers 19 tiles and a 3 by 6 frame. The child enters 18, requests a clue and returns to the card. Preserve the product and leave the fit decision unanswered. The clue asks the learner to compare the product with the supply. After a correct submission, show the extra tile. Return assisted evidence only for `factors.verify-pair`. The original 18-tile exploration remains available at its previous step.

## Component responsibilities

Use the [existing component boundaries](architecture.md#module-boundaries) and [accepted stack](technology-stack.md#selected-technologies). Each model supplies the quantities and picture for its activity. The card controls disclosure and submission. A single computed result feeds every representation.

```mermaid
flowchart TD
    Content[Reviewed case and media] --> Session[Session coordinator]
    Action[Tap or keyboard action] --> Session
    Session --> Validate{Allowed change?}
    Validate -->|No| Keep[Keep last state and explain the limit]
    Validate -->|Yes| Math[Math Engine]
    Math --> Values[Exact result and constraints]
    Values --> Visible[Apply mode and card visibility]
    Session --> Visible
    Visible --> Frame[Picture, notation and spoken summary]
    Values --> Grade[Learning Engine]
    Submit[Explicit card submission] --> Grade
    Grade --> Evidence[One outcome for the target skill]
```

The connection from the Math Engine to the Learning Engine supplies values for a submitted check. Changing the model alone never requests grading. The animation layer receives only what the current view may disclose.

| Owner | Inputs and responsibilities | Boundary |
| --- | --- | --- |
| Content loader | Resolve model kind, revision, case, starting values, allowed actions, localized prompt, static view and figure references. | Reject invalid authored cases before publication. |
| Session coordinator | Track mode, originating step, case, selected locale, starting state, last committed state, pending selection, draft, help and disclosure. | Keep UI actions separate from submission events. |
| Math Engine | Validate integer domains. Compute distribution, rectangle capacity, digit decomposition and rule outcomes. | Use the same calculations for visualization and checking. Reject invalid divisors before division. |
| React controls and SVG | Present the approved quantities. Emit named learner actions. Retain logical focus across updates. | Never derive a mathematical result from positions or animation frames. |
| KaTeX and localized descriptions | Express the same result using a readable equation and a spoken equivalent. | Preserve blanks in both versions. Avoid duplicate announcements. |
| Motion for React | Explain a change between valid snapshots using the visible quantities. | Completion of an animation has no effect on correctness, history or eligibility. |
| Learning Engine | Evaluate a complete submitted response against the original case and help record. | Emit one outcome. Stage 6 owns durable progress and scheduling. |

### State and interruption

Keep a distinction between the **starting state** for Reset, the **committed state** that supplies the current equation, and a **pending choice** such as a row count awaiting *Arrange*. Replay shows the last transition without changing those values. An unfinished hand-built arrangement remains a learner draft until checked.

```mermaid
sequenceDiagram
    participant Child
    participant Session
    participant Math as Math Engine
    participant View as Model view
    Child->>Session: Add one to 14
    Session->>Math: Share 15 among 3
    Math-->>Session: 5 each, 0 left
    Session->>View: Show change to 15
    Child->>Session: Add one during motion
    Session->>Math: Share 16 among 3
    Math-->>Session: 5 each, 1 left
    Session->>View: Replace motion and show 16
    View-->>Child: Announce the settled result once
    Child->>Session: Reset
    Session->>View: Restore the starting snapshot of 14
```

| Event | Required behavior |
| --- | --- |
| Rapid input | Compute each accepted action from the latest committed values. Cancel obsolete movement. Present the newest result once. Two increases from 14 produce 16. |
| Reset during motion | Cancel outstanding transitions and pending selections. Restore the authored start and discard stale animation callbacks. Keep assistance history on the same check. |
| Pause, resize or rotate | Settle the current result. Keep the quantities, selected place, draft and previous comparison. Reflow without rerunning a check. |
| Switch language | Preserve equivalent model quantities and step. Save text, help and reveal state under the outgoing locale. Restore the incoming locale’s own state. Prevent a shared mathematics case already exposed from counting as fresh. |
| Missing view or figure | Offer a reviewed equivalent in the selected language when it preserves the same challenge. Otherwise preserve work and offer retry or return. Never grade an incomplete case. |

### Extending the model library

A future model should name one relationship to investigate, the valid inputs, what stays fixed, the exact calculation, a reversible comparison and a useful boundary case. Define its diagram, spoken description, still states and visibility for each linked skill before adding motion. Reuse the lesson, card and session contracts. For example, a future fraction model could hold the whole fixed while changing its partition. Adding that model or any other [later candidate](architecture.md#reusable-cards-and-models) needs its own scope decision.

## Accessible interaction

- **One language** — Use the active language for every prompt, control, label, clue, example, error and spoken update. Keep text separate from the drawing. Bind each still view to its case, step, locale, phase and role using the [figure ownership rules](learning-cards.md#keeping-pictures-attached). Never substitute another language when an equivalent is missing.
- **Phone and tablet** — Follow the [layout and focus order](design-system.md#layout-and-focus). A narrow view stacks the question, picture, controls, explanation and actions. Put comparisons in reading order with persistent *Before* and *Now* labels. A wide view can show controls beside the model.
- **Targets** — Provide at least 44 × 44 CSS pixels per interactive target. For a dense diagram, use named external buttons, a row or plate selector, or a list of positions. A miniature tile or fruit need not be a touch target. Do not require dragging or precise pointer placement.
- **Keyboard** — Tab follows reading order. Enter or Space activates a button. Escape cancels a pending selection or closes the active dialog. Keep focus at the initiating control. Provide an accessible name such as “Add one orange” or “Select tens”. Expose selected and unavailable states in words.
- **Nonvisual access** — Provide a short overview and a navigable detail view when counting matters. Use a single polite update when a change settles. For C01, describe the locations neutrally. For C05, list the loose objects and empty plates. Avoid announcing any calculated remainder before submission.
- **Reduced motion** — Use the same calculations and reading order. Replace movement with the final still and a concise change summary. Let the child revisit the preceding state. Start short explanatory motion only on request, with roughly 300 ms as the initial design target. No timed response, autoplay or color-only clue.

| Model | Child action | Example of a settled update during exploration |
| --- | --- | --- |
| DivisionModel | Increase 14 to 15 with three plates. | “Five on each plate. None left.” |
| FactorPairModel | Turn three rows of six. | “Six rows of three. All 18 tiles still fit.” |
| DivisibilityModel | Change the tens digit of 132 to 4. | “142. The digits add to seven. One is left when we divide by three.” |

## Acceptance checks

These are proposed checks for implementation and pilot review. The static studies establish expected states. Browser behavior, screen-reader support and child comprehension still need observation.

### Mathematical cases

| Case | Expected result |
| --- | --- |
| Share 0 among 6 | Six empty plates, zero on each, zero remaining. |
| Share 2 among 5 | Five empty plates, two remaining. |
| Share 24 among 1 or 6 | Respectively 24 or 4 per plate, zero remaining. |
| Share 23 among 6 | Three per plate and five remaining. Adding one makes another complete round. |
| Attempt 0 plates, a fractional total or an out-of-range value | Reject the input, explain the limit and preserve the previous valid values. |
| Arrange 1 tile, 13 tiles and 36 tiles | One pair for 1, only 1 and 13 for the prime, and five unordered pairs for 36 including 6 and 6 once. |
| Arrange 18 tiles in 4 rows | Four per row, two spare. The arrangement fails the exact-fit test. |
| Compare 7, 8 and 9 tiles in the guided 2 × 4 frame | The eight places stay fixed. Show one gap, an exact fit and one spare. Keep the response unscored. |
| Check 17, 18 and 19 tiles against a 3 by 6 frame | Product 18 in all three cases. Expect No, Yes, No for exact fill. Show one empty position, an exact fit and one spare respectively. |
| Change 132 to 142 and then 162 | Digit sums 6, 7 and 9. Divisibility changes from yes to no and back to yes. |
| Inspect 0, 407 and 999 | Digit sums 0, 11 and 27. Division by three leaves 0, 2 and 0 respectively. |
| Change 112 to 12 | Removing one hundred preserves the tens and ones. The sum falls from 4 to 3. |

W08 tests all 150 sharing combinations. W09 tests enumerate all 666 tile-supply and row-count combinations and all 1,000 numerals. Check conservation, the remainder bounds, reversal of a complete array after two turns and equivalence of the two divisibility tests. Keep proposed-frame verification separate from row arrangement.

### Interaction and learning checks

| Walkthrough | Passing observation | Verify in stage |
| --- | --- | --- |
| Use each model with touch, keyboard and reduced motion | The same actions reach the same quantities and explanations. The latest result is announced once. | 4 |
| Operate at 320 px, rotate a tablet and enlarge text | Labels, controls and equations remain readable. No state disappears during reflow. | 4 |
| Interrupt replay or reset while objects move | No old label or position replaces the current result. The number of objects remains correct. | 4 |
| Compare the prompt and explanation of every pilot card | The [visibility table](#card-visibility) holds across text, graphics, keyboard labels and speech. | 4 |
| Return from a clue or an unavailable model | The same case and draft return. Help stays recorded. Missing required media blocks evaluation. | 4 and 5 |
| Switch language with a pending draft | Quantities persist, local drafts remain separate and no term crosses languages. | 5 |
| Explore, replay, then submit a fresh case | Exploration generates no attempt. The completed check changes only the relevant skill history. | 6 |
| Ask a child to predict a new case | The child can explain why a new round fits, why an array fails or how the digit sum changes the decision. Record any hesitation and retest after revision. | 8 |

**Handoff** — W08 implements the 14-to-15 sharing transition, a still equivalent and the independent C05 view. This sequence exercises conservation, visibility and interruption. W09 applies those boundaries to the tile and digit models. Test dense layouts and animation timing with children before expanding the pilot.
