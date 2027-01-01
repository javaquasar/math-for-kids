# Problem library development plan for W51–W60

Help a child find a mathematical idea, try it and explain why it works in a different problem. Start with the [W50 library](library-release-checks.md) at `41075b5`. The [roadmap](implementation-roadmap.md#library-exploration-and-reasoning) tracks delivery. [W51 reached Pages](deployment.md#w51-publication-record). The [subject index](../src/content/library-subjects.ts) and [filter](../src/content/find-library.ts) apply to the existing public cases. [W52 reached Pages](deployment.md#w52-publication-record). [W53 reached Pages](deployment.md#w53-publication-record). [W54 reached Pages](deployment.md#w54-publication-record). [W55 reached Pages](deployment.md#w55-publication-record). [W56 reached Pages](deployment.md#w56-publication-record). [W57 reached Pages](deployment.md#w57-publication-record). [W58 reached Pages](deployment.md#w58-publication-record). The [W59 examples](#w59) are implemented locally. W60 remains a separate proposal.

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

**QA59** — Record where the learner could act unaided, what help exposed and what remains untested. Distinguish a software defect from a teaching question. Prioritize leaked answers, incorrect models and lost work. Give each finding a reproducible example, proposed repair and retest. Keep personal notes private and leave unobserved learning outcomes open.
