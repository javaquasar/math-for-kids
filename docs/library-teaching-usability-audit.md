# W60 · Teaching and usability audit of the problem library

**Show how to correct an answer without erasing the work behind it.** In M022 a learner can draw a correct network, write a reason and still mistype the answer. Editing the number keeps the drawing and note. **Try again** clears both without warning. In M118 it clears the prediction, trials and pair list. This is the [first proposed repair](#priorities-and-retests).

**Keep the opportunity to test an idea before answering.** In M013 and M119 exactly the same moves produce different winners. Checking a plan can then expose a reply that defeats it. A correct number alone tells us little about whether a learner noticed why the plan works.

This [QA59 review](quality-assurance.md#checking-library-extensions) covers [W51–W59](library-development-plan.md). It records software behaviour and teaching questions. No learner sessions were available.

## Evidence and limits

| Source | What was checked on 1 January 2027 |
| --- | --- |
| [W59 publication](deployment.md#w59-publication-record) | Main and Pages matched at `c95ac1526782362480c5e994edf9096ab10e3a56`. The release verification and 25 independent smoke checks are historical evidence. |
| W60 on [Pages](https://javaquasar.github.io/math-for-kids/practice/library/) | The [revision](https://javaquasar.github.io/math-for-kids/revision.txt) matched before and after the repeat. Discovery, related games and the ticket strategy path passed 18 of 18 journeys in Chromium 160.0.8195.19. Each ran in English, Ukrainian and Russian with keyboard activation at 1,440 × 1,000 CSS px and emulated touch at 320 × 680 with 200% root text. The narrow driver used browser selection events for native menus. |
| W60 local package | All 942 files in the W59 source snapshot matched the release tree after normalizing line endings. The separate 1,095-file client had synthetic marker `75b22748c4fe6acd1ea2e9048cc3cbea76e26c57` and SHA-256 `d38680dd8413d53a90643ee0203af330953b20f190ba85044a97b494303ff254`. All 66 selected browser scenarios across eight W52–W59 suites passed without retries or skips. The selection focused on M022 for W56 and excluded tests named for M013, M119 or M075. |
| Local retry comparison | Six more checks compared editing and restarting in M022 and M118. English used a 1,280 px keyboard view. Ukrainian and Russian used 320 px emulated touch with 200% text before reload. |

The initial local rehearsal reused profiles across journeys and treated review initialization and permitted word cues as assessment changes. Separate profiles and separate checks for cues and assessed evidence resolved those discrepancies. The first hosted run passed 15 of 18 checks. The driver read menu options too early and tried to initialize language storage on a blank page. Waiting for the option and limiting setup to web pages removed the failures on the same release. The repeat reported no browser errors.

For a broader local repeat, use the [release checks](library-release-checks.md#run-order) with `npm run test:e2e -- tests/e2e/library` on a fresh packaged build and synthetic profiles. For a live comparison, check the release marker before and after the visit. Record a changed build separately.

**Inventory.** The [public cases](../content/library.json) span eight topics and 14 overlapping [subjects](../src/content/library-subjects.ts). The three editions have 369 presentations of 123 problems and 111 localized originals for 37 figure owners. Six problems offer a walkthrough and a method review. M045, M068, M081 and M090 each own two temporary examples, giving 24 further presentations outside the catalogue. The six **Interactive** results are a separate set. W60 examined the mathematics of the 13 problems in the table below. The [full register](library-audit-register.md) remains the earlier review of all 123.

**Access and language.** Browser checks compared visible instructions with accessible names, statuses and focus, including M038 column addition, M028 pan direction, both game descriptions and M075 reading order. Browser snapshots cannot establish what a screen reader actually spoke. Keep [physical phone, tablet and assistive technology sessions](library-access.md#hands-on-sessions), human language review and [two-visit questions](#questions-for-two-visits) open.

## Stage checks

Each release link identifies the original publication. To repeat these checks on W59, open **Practice → Problem library**, clear filters and search by ID. Compare the trial with the reasoning in the last column before submitting the ordinary answer.

| Release and check | What to try | What the result establishes |
| --- | --- | --- |
| [W51 · `5cebd3a`](deployment.md#w51-publication-record) · [QA50](quality-assurance.md#checking-library-topic-filters) | **What are the chances?** finds M118 under Games. Logic as Topic rules it out. Clear and use **Counting and choices** to find it again. | Filters intersect. The second subject gives another route to the same draft. The subject index has 178 assignments across 123 IDs, including 30 under Counting and one under Probability. |
| [W52 · `d6165c4`](deployment.md#w52-publication-record) · [QA51](quality-assurance.md#checking-squares-and-letter-puzzles) | M003 rejects `10 6 14 / 2 16 12 / 18 8 4`. One diagonal totals 48 while seven lines total 30. Rotate a working square to `8 6 16 / 18 10 2 / 4 14 12`. In M038 try A, B, C = 3, 7, 4. The units fail. Change to 4, 9, 8. | All eight valid squares have centre 10. The four lines through it count all tiles once and the centre three extra times, so it must be (120 − 90) ÷ 3. Only `494 + 494 = 988` works in M038. The tens carry one. The learner still enters the value of ABA. |
| [W53 · `4464985`](deployment.md#w53-publication-record) · [QA52](quality-assurance.md#checking-complete-lists) | In M064 a size of 90 fills one bag. Try 45, then check the incomplete list. In M072 add the full product and 1, try a repeat and fill the gaps. | The smaller members of the six factor pairs of 90 are 1, 2, 3, 5, 6 and 9. Both orders give 12 sizes, leaving 11 after excluding 90. In M072 each of three possible counts of A goes with eight choices for B, C and D. That gives 24 divisors. |
| [W54 · `68f72d3`](deployment.md#w54-publication-record) · [QA53](quality-assurance.md#checking-weighing-plans) | In M028 test AB against CD. If the left pan is heavier, try A against B. If the right is heavier, try C against D. Left then level still permits a light C or D. Try A against B first, then A against C for every reading. | When A and B balance, both are standard. When they tilt, C is standard. The revised plan identifies the tile in all eight weight cases. One weighing gives at most three readings for four identities. That lower bound supplies the missing reason for two. |
| [W55 · `6e7be7c`](deployment.md#w55-publication-record) · [QA54](quality-assurance.md#checking-geometric-constructions) | M100 rejects a square and overlapping pieces. Join their short edges, then check 8 cells and 8 cm. Correct the length to 16 cm. In M109 join O to two opposite corners, then all four. | Eight edges at 2 cm each span 16 cm. Counting every cell also gives 16, in a different unit. Ask the learner to trace the length. A single diagonal leaves O on an edge. Four cuts work, and each triangle with vertex O can cover only one outer side. |
| [W56 · `7694439`](deployment.md#w56-publication-record) · [QA55](quality-assurance.md#checking-games-and-graphs) | Swap the opening moves in M013 and M119. Follow the failing reply, then correct the plan. In M022 draw a triangle and two separate pairs. Two markers have no path. Join those two. | Each game has one winning opening. A network with three positive even counts attains a minimum. Its drawing alone cannot exclude two. See the [games](#changing-the-last-move-rule) and [drawing](#correcting-a-number-without-starting-over). |
| [W57 · `6df9355`](deployment.md#w57-publication-record) · [QA56](quality-assurance.md#checking-chance-and-frequency) | In M118 add a pair and its reverse. Try checking 14 distinct pairs, then all 15. Compare the list with a sample of two wins in five draws. | A reversed pair adds nothing to the list. The sample can show 40%. The complete list shows six wins in 15 and leaves conversion to the learner. A match can occur by chance. |
| [W58 · `69ac86c`](deployment.md#w58-publication-record) · [QA57](quality-assurance.md#checking-stepwise-arguments) | In M075 a ticket with 8 and 14 works. What if neither appears? Check No, ask for help and revise the argument. Compare M022 and M118 before and after the second explanation. | The walkthroughs offer grouping, counting ends or listing pairs in order. The solution completes each argument. The site checks a choice or number and leaves the proof for comparison. |
| [W59 · `c95ac15`](deployment.md#w59-publication-record) · [QA58](quality-assurance.md#checking-tile-guarantees) | In M068 try 10. After solving, try 11 in each related example. Eleven still guarantees a match but fails the request for the least count. | Each change calls for a new example that just misses, then a reason why one more always succeeds. The parent stays saved. Both related responses last for this visit. |

## Learner journeys

Use fresh synthetic profiles. The reasoning shows what an adult could listen for. No child supplied it. The English control names identify equivalent actions in each chosen language.

### Changing the last move rule

1. Choose **Game moves and strategies** under Subject and search for M013. With **Any activity**, open the shells. The picture and its accessible description show one pile of 18 in three rows. The comparison already points out the change of rule. The first move is still open.
2. Enter 4 and check. The answer remains editable. **Show hint** asks what happens with one shell left. Play both sides with `2, 1, 4, 1, 4, 1, 4, 1`. The opponent takes the last shell and loses. This is only one possible play.
3. In **Play a game and plan**, try opening with 3. Against takes of 1, 2, 3 and 4, reply with 4, 3, 2 and 1. The trace `3, 1, 4, 1, 4, 1, 4` leaves the first player taking the last shell. Change only the opening to 2. Now the opponent faces 16, 11, 6 and finally 1. The plan passes. The ordinary answer is still 4 until edited. Change it to 2 and check.
4. Choose **Try problem M119**. The two rows of nine stars form one pile. This problem starts with its own blank response. Try 2, then ask for the hint about leaving five. Replay the first line. Now the opponent wins. The plan with opening 2 also fails. Use the same four replies and open with 3 to leave 15, 10, 5 and finally 0. Independent enumeration reached 64 winning terminal lines per corrected plan.
5. Leave the wrong 2 in M119, wait for saving and reload. The input, hint and successful plan return together. Choose **Show solution**. The result records a reveal. Return to M013 and then to the list. The original solved draft remains, focus returns to the related link and then to M013, and the subject and query survive.

**Teaching decision.** Keep this comparison. The same eight turns produce opposite winners. Ask which positions the opponent should face before opening the second hint. A correct plan after reading the first solution is supported practice. To justify uniqueness, show how the opponent can take control after each other opening.

### Moving from one ticket to every ticket

Find M075 under **When matches are certain**. Open the **Does it always work?** strategy path and choose M075, step 4. The path already asks about leftovers after making groups of six. A direct search by ID with Subject unrestricted removes these two prompts.

Check No. The negative feedback leaves only one other choice. The hint names the grouping method. In **Step-by-step reasoning**, request each explanation separately. Group seven stop numbers by how many are left over after making groups of six. With six boxes labelled 0 through 5, at least two stops must share a box. Next, the equal extra amounts cancel. A final question remains. For two stops in one box, subtracting the smaller leaves a positive difference of whole groups of six. This explains every ticket. Six consecutive numbers can all occupy different boxes. Enumerating all 2,035,800 seven-element subsets of 1–30 also found no counterexample, but larger stop numbers still need the argument.

Back out to the path and reopen. No and the hint return, with the walkthrough closed. Check Yes. **Right choice. How can you show it always works?** confirms the choice. **Review the method** now gives the conclusion at step three. Open M067 on the same path and return. M075 keeps its solution and position after reload, with the review closed. M067 suggests a useful contrast for discussion. One count of 36 beads fits trays of 12 and 18 but fails for 24. A single counterexample settles that question.

**Protected words.** The [earlier W58 check](deployment.md#w58-publication-record) covered cancellation with an unfinished [C06 recall](spaced-repetition.md#protecting-recall). To repeat the [English regression](../tests/e2e/library-stepwise.spec.ts), leave C06 unfinished and cancel the hint, direct reveal and last-step reveal separately. The walkthrough avoids the protected word. Even a checked Yes and a reload leave the solution and method behind the word decision. **Keep trying** returns to the question. Confirming **Show the word** allows the solution. W60 followed the disclosure route on Pages and recorded a C06 cue only in the active language, with no new attempt or scheduled review. The separate cancellation test was outside this replay. A cue can affect when independent recall is eligible.

### Correcting a number without starting over

Choose **Paths and connections** for M022. Draw AB, BC, AC, DE, FG and HI. Add a note and check the drawing. The count shows 3 and the feedback says the drawing is minimal. Open the hint and check 4 as the ordinary answer. Both messages remain visible. The drawing is correct and the typed number is wrong. The [approved feedback](quality-assurance.md#checking-stepwise-arguments) helps a learner recover the number once they have constructed an example. It also makes that number available to copy.

Follow the hint about counting ends. Each path adds two ends. Exactly two even counts among nine would leave seven odd counts and an odd total. Three chains of three markers give another drawing with three even counts. The walkthrough can help with parity. The note stays ungraded. Replace 4 with 3 in the input and check again to keep the drawing and note.

Try the same distinction in M118. Predict 30%, draw twice and enter a winning pair and a losing pair in the list. For example, pair the 1 circle with the 2 triangle and then with the 1 triangle. In a controlled run there was one win in two trials. The list also contained one winner in two entries. Both ratios equal 50%. Neither establishes the exact chance. Ask for the hint about the other row and a different column. Fixing **any** first tile leaves two winning partners out of five. Alternatively, list each pair once in row order, giving 5 + 4 + 3 + 2 + 1 pairs and six winners. The checked complete list gives the fraction. A correct response or a visible requested solution allows the exact percentage beside it. In the partial-list run, replacing 41 with 40 kept the experiment intact.

### Changing one condition after a solution

Open M068. Try 10 and ask for the hint about delaying a triple. Two of each of five shapes can still miss. The eleventh must match. A checked 10 and a hint keep both examples hidden. A correct 11 or a requested solution gives access to **Try a related example**. Each box has at least three tiles of every shape. Keep each drawn tile out.

- With four shapes and a target of three, two of each can still miss at eight. Nine force a triple.
- Return to the original five shapes and seek a pair. One of each can still miss at five. Six force a pair.

Put different answers in the two examples. Switch, close and reopen. Each keeps its own response. Retry one and check the other. Reload the problem. The original solution returns with both examples fresh. These are [temporary examples](library-admission.md#w59-tile-draws) inside a visible solution. That makes this supported practice. Listen for both the last possible miss and the first guaranteed match.

## Priorities and retests

The completed checks found no premature disclosure of a solution or protected word, incorrect model result or loss of a confirmed draft on an ordinary return. Any such failure would take precedence over the proposals below. The proposals have not been implemented or retested.

### 1. Say what a whole-problem retry clears

**Reproduced usability issue.** Repeat the [correction path](#correcting-a-number-without-starting-over) in fresh profiles. After checking 4 or 41, the English feedback invites another idea. The button below the help controls says **Try again**. In each language the button has no warning in its visible or accessible name or description. It acts immediately. The [case view](../src/library-case.tsx) supplies a warning for saved board layouts, which these two activities do not use.

| Immediately before retry | After retry, completed save, reload and reopening the work area |
| --- | --- |
| M022 has six paths, three positive even counts, a checked minimum, a note and an open hint. | Zero paths, empty note, no minimum result and no open hint. Undo is unavailable. |
| M118 has a 30% prediction, two trials with one win, two listed pairs, an incomplete result and an open hint. | No prediction, zero trials, wins and pairs, no list result and no open hint. Undo is unavailable. |

Both ordinary answers clear. Pressing Enter on Undo after reload restored nothing. Editing the numbers directly preserved the separate work in all six comparisons. The full reset follows the [draft contract](data-model.md#problem-library-drafts). Its label gives little reason to expect the loss of a written explanation or an experiment. No child was observed pressing it by mistake.

**Proposed change.** After a miss, offer **Edit my answer** to focus the existing field. Name the destructive action **Start this problem over**. For nonempty work, describe the effect before clearing anything and offer **Keep my work**. For example, “Starting over clears your answer, hint, drawing and notes in every language.” In M118 name the prediction, draws and pair list instead. Provide equivalent reviewed wording in each edition.

**Retest.** Repeat both branches after a miss and the reset after a solution. Check focus, the warning and cancellation with keyboard and touch, including a closed work area. Opening an unused panel alone should produce no loss warning. In M022 distinguish **Reset drawing**, which keeps the notes, from a confirmed whole-problem retry. Check other languages’ notes, another case and the existing saved-layout warning. A confirmed reset must still clear only this problem. Neither action should add an assessment.

### 2. Help learners find the work areas

**Reproduced discovery issue.** Choose **Game moves and strategies**, search for M013 and change Activity to **Interactive**. The result disappears. **Any activity** restores it with **Play a game and plan** inside. The empty message suggests a different word or clearing filters even though the query is right. In the Russian view at 320 px with double text, the ID and this message were more than one screen apart. The [current filter](../src/content/library-models.ts) deliberately selects M071, M079, M102, M104, M107 and M113. None of the 11 work areas added in W52–W57 belongs to that set.

**Proposed change and retest.** Preserve the six IDs and saved filter value. Clarify the label, for example **Boards and visual models**, and explain “Choose Any activity to find games, experiments and other work areas.” Test M013 and M118 with the correct query before and after the switch. Check the six results, a saved filter, a language switch, the empty message and return focus. A broader filter would need a separate decision about membership.

### 3. Shorten the route back to a missing move

**Reproduced keyboard cost.** In either game leave the strategy blank and activate **Check strategy**. The [opening selector](../src/library-game.tsx) is marked invalid and associated with the status asking for a first move. Focus stays on the check button. In all six desktop combinations of game and language, reaching the opening took five presses of Shift+Tab, past replies 4, 3, 2 and 1. The Ukrainian 320 px view also put the opening and check button more than one screen apart.

**Proposed change and retest.** On an explicit check with a missing opening or missing reply, focus the field named by the message. Keep the associated description, current game and other choices. In both games check an empty plan, one omitted reply, an illegal reply, a losing complete plan and a winning plan in every edition. Verify focus and the announcement on a physical device. A valid but losing plan should still lead to its counterexample.

### 4. Explain when examples start fresh

**Intended limit with a wording risk.** The [example panel](../src/library-variants.tsx) lets a child close and reopen two answers but gives no indication that a reload discards both. The surrounding M068 solution survives. Try the same return with M119 and its saved draft. The difference matters if a child plans to come back later.

**Proposed change and retest.** Near **Choose an example**, explain “You can switch examples here. Leaving this problem, reloading, changing language or starting the whole problem over clears both answers.” Check this before typing and with a screen reader. Test each boundary, single-example retry and same-visit reopening on all four parents. Preserve the [eight temporary examples](problem-practice.md#related-examples) and the original saved solutions.

### 5. Review two clues before changing instruction

| Editorial risk | Proposed comparison and retest |
| --- | --- |
| The [M028 English hint](../content/library.json) says “In either outcome”. Balance and tilt are two useful cases for finding a standard tile. A against B has three readings, since the tilt can go either way. Ukrainian and Russian allow any outcome. | Try “For each possible reading, find a tile that must have the standard weight.” Check the three readings for A against B and the two for AB against CD in text, pan positions and accessible descriptions. Ask why one weighing cannot suffice before showing the planner. Its depth already suggests a candidate count. |
| The [subject label](../src/content/library-subjects.ts) **When matches are certain** may favour Yes before M075 is attempted. All three labels suggest inevitability. The selector supplies context without displaying the correct choice or the proof. | Consider **Can you guarantee a match?** Compare a direct, privately prepared M075 with the support available through the catalogue and strategy path. Check all five assignments, neutral M078 previews and C06 protections in each language. An unsupported Yes remains inconclusive. |

## Questions for two visits

Use [one existing route per pair](library-session-review.md#choose-a-question). The observations are open in Ukrainian, Russian and English. These comparisons inform specific decisions. None directly measures the effect of a new W51–W59 control.

- **W27 A · Can the learner explain what counts once?** Privately open M051 by exact ID. After a genuine break prepare an unseen M052 in the same way, keeping previews and strategy prompts out of view and earshot. Listen for why swapping the jobs matters but reversing the two stalls repeats a pair, and how the forbidden pair is removed. Record any help before that reasoning. This informs how to discuss reversed M118 pairs.
- **W27 B · Can the learner find saved work?** Let the learner choose whether to save M046 from M121. Only a confirmed voluntary save followed by another visit creates a return opportunity. Ask what they remember before showing the catalogue. Separate finding the link, declining or opening it and explaining a deduction. That is a supported return. It says nothing about saving an M068 example.
- **W43 · What remains after a method review?** Before extending walkthroughs, use the [W40 comparison](return-and-transfer.md#w40--what-carries-over-after-solving). Record the M045 solution route and voluntary use of the review. On return present one unseen example on paper before showing the screen. Listen for the role of the carry. Keep the two targets separate. A self-selected comparison cannot establish that the walkthrough caused a result.

Use the same verified release, language and browser profile. Check prior exposure and record the intervals since the first visit and since the last relevant cue. Separate independent starts, later support, technical barriers and voluntary stops. Follow the [privacy and counting rules](return-and-transfer.md#decision-record). Keep completed materials private and offline. There are no eligible learner counts to report. No change to the 15 assessed skills, scheduled reviews or pilot readiness follows from this audit.
