# Problem library development plan for W51–W65

Help a child find a mathematical idea, try it and explain why it works in a different problem. Start with the [W50 library](library-release-checks.md) at `41075b5`. The [roadmap](implementation-roadmap.md#library-exploration-and-reasoning) tracks delivery. [W51 reached Pages](deployment.md#w51-publication-record). The [subject index](../src/content/library-subjects.ts) and [filter](../src/content/find-library.ts) apply to the existing public cases. [W52 reached Pages](deployment.md#w52-publication-record). [W53 reached Pages](deployment.md#w53-publication-record). [W54 reached Pages](deployment.md#w54-publication-record). [W55 reached Pages](deployment.md#w55-publication-record). [W56 reached Pages](deployment.md#w56-publication-record). [W57 reached Pages](deployment.md#w57-publication-record). [W58 reached Pages](deployment.md#w58-publication-record). [W59 reached Pages](deployment.md#w59-publication-record). The [W60 audit](library-teaching-usability-audit.md) covers the published work. The [follow-up plan](#follow-up-to-the-w60-audit) starts with W61. Learner observations remain open.

## W51

**Find a problem by subject.** The [catalogue](problem-practice.md#problem-library) groups M118 under Games. A learner looking for probability should also be able to find it there by choosing a subject. Keep all eight primary topics in order. Preserve the 123 problem IDs, their levels and the 37 original figure owners. Changing primary topics would also change [mixed sets](problem-practice.md#mixed-library-sets).

### Subject coverage

Review the [public problems](../content/library.json) against the [W45 skill map](library-skill-map.md). Assign one or more distinct subject keys by hand to each ID. Include a subject when the learner uses that idea to solve the problem. A picture or story setting alone is insufficient. Use one language-independent assignment across all 369 presentations. Keep private materials and editorial source references outside the project.

| Editorial subject | Examples a learner should find | Mathematical action |
| --- | --- | --- |
| Sequences | M001, M097 | Continue a rule for successive changes. |
| Digits and number systems | M023, M031, M045 | Read place values or constrain a digit. |
| Arithmetic and word problems | M012, M091 | Undo operations or combine rates. |
| Divisibility and remainders | M073, M075 | Reason about equal groups and differences. |
| Primes and factorization | M072, M090 | Track repeated prime factors. |
| Counting | M051, M052, M118 | Decide which pairs count as different. |
| Pigeonhole principle | M068, M075, M078 | Decide when a repeated choice is guaranteed. |
| Graphs | M022, M030 | Count incident paths or follow connections. |
| Games and strategies | M013, M119 | Choose an opening that covers every reply. |
| Logic | M046, M121 | Deduce a forced order from clues. |
| Cryptarithms | M038, M045 | Keep letter assignments consistent across columns. |
| Grids and colouring | M071, M079 | Meet row totals or local neighbourhood clues. |
| Geometry | M100, M115 | Rearrange pieces or measure area. |
| Probability | M118 | Compare favourable pairs with all equally likely pairs. |

### Catalogue behaviour

- Add one optional **Subject** selector with an unrestricted choice and 14 options at `/practice/library/`. Give each stable key a short, distinct label in `uk`, `ru` and `en`. Use child-friendly wording that protects [recall](spaced-repetition.md#protecting-recall). For example, try “Dividing into groups” and “Prime numbers and products”. Keep the editorial names above out of automatic UI copy.
- Intersect the selected subject with Topic, Level, Illustrations, Activity and the current language's search. Preserve search by number, primary topic and question. Keep subject labels out of search text and result cards. Count each matching ID once in catalogue order. Changing the selection starts at page one. Keep eight results per page and Previous and Next within the selection.
- Save the optional key with [existing filters](data-model.md#problem-library-drafts) in `library-v1/filters`. Treat a missing or unknown subject as unrestricted and retain other valid fields. On language change keep the key, resolve its label again and restore that language's query. After saving, reload and return from a problem to its filtered page and focused result. Clamp an unavailable page and keep a reachable return target if the result disappears.
- Offer Clear for a subject alone and for an empty list. Clear all selectors and the active query, focus search and preserve other languages' queries. Keep paths, related problems, a saved choice and mixed sets available independently of the filter. Reuse the same case draft from every entry point.
- Preserve neutral previews, including M078 in all three languages. Check options, captions, accessible names and announcements for protected terms or clues. Browsing creates no assistance, attempts, grades or progress entries. Keep the [library loading boundary](architecture.md#library-loading), package format, review policy and release workflow unchanged.

**[QA50](quality-assurance.md#checking-library-topic-filters).** Compare all 14 result sets by ID across languages. Reject an unclassified ID, an unknown assignment, a repeated key or a missing translation. Find M118 through either Counting or Probability. Combine Games, Probability, level 3, an illustration and the query M118 to get one result. Change the primary topic to Logic to get none. Clear and recover all 123. Check a pre-W51 save, a language switch, a later page and a return with an unfinished answer.

## Shared checks for later work

W52–W57 can proceed independently after W51. Coordinate edits to shared case controls, content and drafts. Use the [existing library boundaries](architecture.md#optional-problem-package). Keep paper answers available. A trial never fills the answer field or reveals a solution. Let the learner revise a trial, request help and return to the same problem. Keep all work outside the 15 assessed skills and scheduled reviews.

For [QA51–QA59](quality-assurance.md#checking-library-extensions), derive expectations independently. Check each affected edition, the drawing and its spoken equivalent, keyboard operation, touch, a 320 CSS px view at 200% text and a wide view. Record revision, case, language, expected and actual result, failure and retest. Use the [release checks](library-release-checks.md#run-order) for implementation. Keep physical checks, editorial review and learner observations separate.

## W52

**Magic squares and cryptarithms.** Try placements in M003 and assign digits to letters in M038. Ask how a move affects several lines or columns at once.

**[QA51](quality-assurance.md#checking-squares-and-letter-puzzles)** — Accept a rotated valid square. Require each tile exactly once and equal sums on all eight lines, including both diagonals. Verify `494 + 494 = 988`. Reject repeated digits for different letters and leading zeroes.

## W53

**Primes, factors and exhaustive lists.** Build factor pairs for M064 and compare them with the exponent choices in M072. Ask how the learner knows the list is complete.

**[QA52](quality-assurance.md#checking-complete-lists)** — Derive all 12 positive divisors of 90. Exclude 90 as a bag size because it would fill only one bag. Accept reordered lists of the 11 valid sizes. Catch a duplicate replacing a missing size. In M072, check all 24 choices of copies, including the empty product and the original number. Ask the learner to explain how they know the list is complete.

## W54

**Balance scales and decision trees.** In M028, choose a weighing and plan a next move for each possible outcome. The goal is to identify the odd tile even when its weight difference is unknown.

**[QA53](quality-assurance.md#checking-weighing-plans)** — Trace all four tiles as both lighter and heavier. Require a strategy that identifies the tile in at most two weighings. One weighing has only three outcomes. Reject a tree that succeeds only when the odd tile is heavier. Accept a path that leaves two possible weights for the same tile. Ask separately why a shorter plan cannot work.

## W55

**Geometric constructions.** Cut and reassemble the two pieces in M100 and explain how a length on the grid becomes a measurement. In M109, draw segments from the centre and inspect which regions have the centre as a vertex. Both [construction activities](problem-practice.md#cutting-and-assembling-shapes) use the [picture controls](problem-practice.md#working-on-a-picture) for keyboard and touch.

**[QA54](quality-assurance.md#checking-geometric-constructions)** — Accept both orientations of a 2 × 8 rectangle and check the longer side at 2 cm per cell. Reject an overlap, a gap and the original square even when the total area is right. In M109, check the four-triangle construction and separately explain why all four sides need a triangle.

## W56

**Game strategies and graphs.** [Play both sides](problem-practice.md#testing-a-strategy-and-drawing-a-network) from one pile of 18, then test a repeating reply for every choice the opponent can make. Taking the last shell loses in M013. Taking the last star wins in M119. In M022, draw paths between pairs of markers so each of the nine markers touches a path. Minimize the number of even counts while keeping at least two.

**[QA55](quality-assurance.md#checking-games-and-graphs)** — Check every legal reply after taking two in M013 or three in M119. Reject a strategy that relies on one cooperative reply. A triangle and three disjoint pairs attain three even counts in M022. Require the separate argument that counting both ends of each path rules out exactly two.

## W57

**Probability and counting experiments.** In [M118](problem-practice.md#comparing-draws-with-all-possible-pairs), offer a prediction before the first draw. Draw two tiles without replacement and return both before the next trial. Follow [W53](#w53) by checking the learner's entries separately from the completeness of the list. A run with two wins in five draws can match the exact chance by coincidence. Only the complete list establishes the fraction in this experiment.

**[QA56](quality-assurance.md#checking-chance-and-frequency)** — Exclude self-pairs and reversed duplicates from the list. Verify 6 wins among 15 equally likely pairs. Showing 40% automatically on a successful list check would answer the original question. Show the fraction and leave the conversion to the learner. Compare the exact percentage with the observed frequency after a correct answer or an explicit solution request.

## W58

**Stepwise arguments.** A learner can select Yes on M075 after testing just 8 and 14. The check accepts the choice even though one example says nothing about a ticket missing those stops. Use [two intermediate explanations and a final question](problem-practice.md#building-an-argument) to draw attention to what is still missing. After a correct answer or an explicit reveal, offer the method again inside the solution. A different valid argument is welcome.

W58 extends [W29](problem-practice.md#worked-reasoning) and [W40](problem-practice.md#reviewing-a-method-after-solving) to three cases. M075 asks for a guarantee. In M022 a learner can [draw a network](#w56) and still need to rule out a smaller count. In M118 even a [sample frequency](#w57) that matches the exact chance can be a coincidence. The work areas are optional. Keep the existing single hints on these problems. Using a walkthrough cannot establish independent understanding. Leave broader adoption open pending the [W43 comparison](return-and-transfer.md#w40--what-carries-over-after-solving).

**[QA57](quality-assurance.md#checking-stepwise-arguments)** — Reveal one justification at a time. Keep the walkthrough's conclusion behind a correct answer or explicit reveal. A checked Yes never certifies the proof. Preserve the hint and solution safeguards, earlier trials, saved work and scheduled reviews.

## W59

**Try the same guarantee with one change.** The [admission review](library-admission.md#w59-tile-draws) selects two authored examples for M068. Start from five shapes and a target of three alike. In the first example, reduce the number of shapes to four. In the second, return to five shapes and seek a pair. Each box holds at least three tiles of each shape. Draw without looking and keep each tile out.

**[QA58](quality-assurance.md#checking-tile-guarantees)** — For four shapes show how eight draws can avoid a triple and why nine force one. For five shapes show how five draws can avoid a pair and why six force one. Use the [W30 panel](problem-practice.md#related-examples) after a correct response or solution request. Check the three editions, separate temporary work and the unchanged parent draft. A separately saved case, new import or generator needs its own decision.

## W60

**Teaching and usability audit.** Review the delivered W51–W59 journeys. Follow a child from choosing a subject through a first attempt, a clue, a revised argument and a return to a related problem. Use the [two-visit guide](library-session-review.md) for any observed sessions.

**[QA59](quality-assurance.md#checking-library-extensions)** — Record where the learner could act unaided, what help exposed and what remains untested. Distinguish a software defect from a teaching question. Prioritize leaked answers, incorrect models and lost work. Give each finding a reproducible example, proposed repair and retest. Keep personal notes private and leave unobserved learning outcomes open.

The [audit of W59 revision `c95ac15`](library-teaching-usability-audit.md) traces each stage to its publication and checks how the activities work together. Use [the priorities and retests](library-teaching-usability-audit.md#priorities-and-retests) to scope a possible repair. Keep [questions for two visits](library-teaching-usability-audit.md#questions-for-two-visits) separate from the software results. The audit itself changed no application behaviour.

## Follow-up to the W60 audit

The owner selected five stages in [priority order](library-teaching-usability-audit.md#priorities-and-retests). [W61 and W62 reached Pages](deployment.md#w61-and-w62-publication-record). [W63 reached Pages](deployment.md#w63-publication-record). [W64 reached Pages](deployment.md#w64-publication-record). [W65 reached Pages](deployment.md#w65-publication-record). The [roadmap](implementation-roadmap.md#library-follow-up) and [QA60–QA64](quality-assurance.md#checking-the-audit-follow-up) track each stage separately.

Keep the existing 123 problems, 37 illustrated problems and eight temporary examples. Preserve the [library loading boundary](architecture.md#library-loading), [draft format](data-model.md#problem-library-drafts), disclosure safeguards and all routes to the same draft. These changes add no assessments, help records, awards or scheduled reviews. Apply each change in Ukrainian, Russian and English. Keep child-facing words in the content layer.

## W61

**Correct an answer or start the problem over.** In [the W60 comparison](library-teaching-usability-audit.md#correcting-a-number-without-starting-over), editing 4 to 3 in M022 kept six paths and a note. **Try again** erased both. The same choice in M118 erased a prediction, two trials and a partial list. A learner should be able to fix the number without wondering which work will survive.

1. After an incorrect check, offer **Edit my answer** before the restart action. Focus the existing number field or the selected Yes or No choice, including No. Retain the answer, feedback, hint and separate work. Moving focus causes no edit, check, disclosure or save. Keep direct editing available.
2. Use **Start this problem over** for the whole-problem action after a miss and inside a visible solution, whether earned or requested. If there is no separate work, keep a single activation. The ordinary answer, an open hint, reading a walkthrough, choosing a method or opening and checking an empty tool alone need no confirmation.
3. When [separate work](#work-at-risk) exists, ask first. Give the dialog a visible, accessible name and description. Explain that starting over clears this problem's answer and help state. Name the work at risk in familiar terms, such as the drawing and notes in every language or the prediction, draws and pair list. Include temporary answers where applicable. Keep the existing saved-layout warning visible and associated with the restart button. Never quote a note, supply an answer or reveal protected words.
4. Focus **Keep my work** first. Keep keyboard focus inside the dialog. That button, Escape and any other dismissal cancel without changing the draft, its history, recovery controls, disclosure state or visit-only work. Restore focus to the initiating button. Only an explicit restart in that dialog can confirm. Never apply a pending confirmation to a different problem or visit.
5. On restart run the existing whole-problem retry once. Clear the current problem's answer, feedback, help and solution state, work areas, notes across languages, histories, saved layouts and both temporary examples. After a miss focus the answer field or first radio. From the solution focus the question heading. After a successful save, reopening must show the fresh draft. Preserve unrelated work and [recovery after a rejected save](quality-assurance.md#competing-drafts).

### Work at risk

Use the current problem's validated draft, including meaningful work recoverable through Undo, plus both temporary example entries. A closed panel can contain work. Default pieces, an empty check, selecting a blank square or choosing tray coordinates without trying a placement do not count. A saved object or an open flag alone is insufficient.

| [Draft](../src/learning/library.ts) or visit state | Examples requiring confirmation even in isolation |
| --- | --- |
| Boards, M071, M079 and M102 | A mark, exclusion, pending move, changed position or saved layout. Compare with the actual starting board. |
| Explorations, M104 and M113 | A later snapshot, any recorded tally including zero, a placed bar or the retained coordinates of a rejected placement. |
| Jumps, M107 | A changed jump count or recoverable earlier counts. |
| Constructions, M020, M054 and M067 | A nonempty list, expression or counterexample, including unfinished input. |
| Arrangements, M003 and M038 | A single placed number or assigned digit, including zero. |
| Products, M064 and M072 | A size being typed or edited, a changed choice of prime copies or a listed entry, including the empty product. |
| Balance, M028 | A chosen comparison, even in an unfinished plan. |
| Geometry, M100 and M109 | A cut, transformed piece, measurement entry or selected segment. |
| Games, M013 and M119 | A played move, opening or reply, even if the opening is missing. |
| Graph, M022 | A first endpoint, path or nonempty explanation in **any** edition, even on an empty drawing. |
| Probability, M118 | Prediction text, a saved prediction including 0%, a trial, one tile of a pair or a listed pair. |
| [Temporary examples](../src/library-variants.tsx), M045, M068, M081 and M090 | An entry in either example, including incomplete input or an answered example hidden by switching or closing. Keep these attempts in memory only. |

Use the [case view](../src/library-case.tsx) for the two entry points and focus. Keep the decision about saved work with the learning rules. The example panel need only report whether either answer is at risk. Preserve the behaviour of each tool's own reset, clear and undo controls and the retry for a single example. Leave save recovery, word consent and solution gates independent.

**[QA60](quality-assurance.md#checking-a-problem-restart)** — Verify correction, cancellation and confirmed restart as distinct outcomes. Check all rows above against their empty states. Repeat with saved, hidden and temporary work, after a miss and from a solution. Only a deliberate restart may discard separate work.

## W62

**Find games and experiments through the catalogue.** In the [W60 audit](library-teaching-usability-audit.md#priorities-and-retests), **Interactive** hid M013 even with the right subject and ID. Label the option and badges **Boards and visual models**. Keep the [saved value](data-model.md#problem-library-drafts) and the same six IDs, M071, M079, M102, M104, M107 and M113. Offer [a change to Activity alone](problem-practice.md#finding-a-work-area) beside an empty list when a match can be shown without confirming a hidden word.

**[QA61](quality-assurance.md#checking-work-area-discovery)** — Recover M013 and M118 by changing only Activity. Keep a genuine miss accurate. Verify all six results, a saved filter, a language switch and focus on return under the [W51 rules](#catalogue-behaviour).

## W63

**Return to the move that needs attention.** In the [W60 comparison](library-teaching-usability-audit.md#priorities-and-retests) a blank strategy took five presses of Shift+Tab to reach the opening after a check. In both [W56 games](#w56), use the [reported result](problem-practice.md#testing-a-strategy-and-drawing-a-network) to focus the missing or illegal choice and associate its explanation with the field. Preserve the played line, other choices and the existing priority of a concrete counterexample over a gap on another branch.

**[QA62](quality-assurance.md#checking-focus-after-a-strategy-error)** — In M013 and M119 check a blank opening, one missing reply, an illegal reply and complete losing and winning plans. Check focus and feedback together. A restored draft must never move focus as if a new check had been requested.

## W64

**Explain when examples start fresh.** In [the example panel](problem-practice.md#related-examples), closing and reopening preserves both answers. Reloading restores the parent solution with both examples empty. Place a short notice under **Choose an example** before either option and use it as the group's accessible description. Explain that switching examples or closing this section keeps both answers. Leaving the problem, reloading, changing language or starting the whole problem over clears both.

**[QA63](quality-assurance.md#checking-the-example-notice)** — Check the notice and each return boundary on all four parents. A single-example retry clears only that example. Reuse the [W61](#w61) decision for a parent restart. Cancelling keeps both answers. Keep all eight examples temporary.

## W65

**Review two possible clues.** These decisions address the [W60 findings](library-teaching-usability-audit.md#priorities-and-retests). The comparison baseline is [W64](deployment.md#w64-publication-record) at `def8089`. The editorial review was limited to the architect agent and an independent reviewer agent. External language review and observations of how children interpret the wording remain open.

| Edition | [M028 hint](../content/library.json) | [Subject label](../src/content/library-subjects.ts) |
| --- | --- | --- |
| English | Use “Weigh one tile against another. For each possible reading, find a tile that must have the standard weight.” The old “either outcome” could suggest only two readings. The planner distinguishes both directions of tilt. | Use **Matches and guarantees**. “When matches are certain” could favour Yes in M075. The new label names the idea without predicting the answer. |
| Ukrainian | Keep “За будь-якого результату”. It already includes balance and either tilt. | Use **Збіги й гарантії**. Removing “неминучий” avoids telling the learner that a match is inevitable. |
| Russian | Keep “При любом результате”. It lets the learner consider every reading without giving the number of readings. | Use **Совпадения и гарантии**. The previous “неизбежно” implied certainty before the learner considered the ticket. |

**Why a label?** “Can you guarantee a match?” and “Can you be sure of a match?” leave the answer open but read like another task. The shorter noun phrases fit all five cases. In M028, put A on the left and B on the right. The left pan drops if A is heavy. It also drops if B is light. Two possible causes give the same reading. In M068 and M069 the matches involve shapes and stamp pictures. In M075 and M078 they involve numbers in the same group.

Keep the `pigeonhole` key, assignments, case revisions, answers, saved work and disclosure rules. The two wording decisions leave the mathematical tasks unchanged.

**[QA64](quality-assurance.md#checking-the-weighing-hint-and-subject-label)** — Explain the three readings for A against B and the two for AB against CD. Compare direct and supported starts on M075. Recheck all five subject assignments, the [W62](#w62) filter behaviour, neutral previews and protected words. Keep any inference about independent reasoning open for observation.
