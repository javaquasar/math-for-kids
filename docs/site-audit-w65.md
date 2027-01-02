# Site audit after W65

**Start with [glossary consent](#a1) and [C09](#a2).** A single request for one word marked three unfinished answers as helped. In another exercise the question wording alone predicted the right choice in all 18 presentations. Both issues affect what a successful answer can tell us. Next, [make it safe to correct a puzzle](#a3) without losing the list the learner just made.

**Question.** Can a learner find something useful, practise without an unintended clue, recover unfinished work and know what a result means? This audit follows the [product vision](product-vision.md) across the workbook, including the areas beyond the [W60 library audit](library-teaching-usability-audit.md). The [development plan](site-development-plan-w65.md) translates the findings into separately testable proposals.

## Evidence and limits

The reference build is [W65 on Pages](deployment.md#w65-publication-record) at [2f64dcf](https://github.com/javaquasar/math-for-kids/commit/2f64dcff8d3b6a98387a2d3c7513fc4c10b5d79e). The [PR](https://github.com/javaquasar/math-for-kids/pull/85) and [main build](https://github.com/javaquasar/math-for-kids/actions/runs/53315887514) each passed 3,076 unit tests and 1,013 Chromium scenarios. The delivered package contained 1,095 files. Eleven successful HTTP responses and two expected 404 responses matched the release artifact byte for byte.

An independent release check read the same revision before and after **31 passing checks**. Fresh profiles covered English, Ukrainian and Russian separately at 1440 × 1000 with a keyboard and 320 × 680 with emulated touch and doubled text. All three library banks matched. In each profile the five subject results, three ways to open M075, the M028 hint, five scale readings and a partial plan after reload agreed with the approved candidate. This check is separate from the wider audit below.

**How to read the findings.** A browser observation describes a repeatable screen or state change. A source finding describes a reachable rule or a property of the published content. A design hypothesis identifies something to try. Priority reflects consequences for learning or recovery. It says nothing about how many children experience the issue. The team used synthetic profiles and agent review. Physical devices, spoken screen-reader output, independent language editing and observations of children remain open.

## Journey through the workbook

The wider Pages walkthrough used the same six language and viewport combinations in fresh Chromium profiles. The revision matched at both ends. The first run completed 66 of 72 route exercises and reported no browser or network errors. The Challenges probe expected a suggested link from another view in each profile. Repeating only that exercise with the actual P02 tile succeeded in all six profiles on the same revision. Opening the challenge, asking for a hint and returning restored focus to the tile. The two lesson links still need [distinct names](#a8).

| Learner journey | What worked and what to revisit |
| --- | --- |
| Choose a language and start | The first invitation opened Sharing in the chosen language. Compare a return after pausing with [how far the action sits down the page](#a8). |
| Learn from a picture | The three labs rendered sharing, a rectangle and a numeral. The walkthrough inspected model descriptions. Keep the link between a quantity, its drawing and the next question. Rendering alone cannot establish understanding. |
| Learn a word and recall it | The guide and glossary support study. A C06 draft and its hint description survived pausing and resuming from Today. Check [multi-word disclosure](#a1) and the [factor question](#a2) before interpreting independent success. |
| Choose practice | The hub led to the divisibility workshop, a puzzle, Arithmetic words and the library. The [puzzle action](#a3), [terminology round](#a4) and [divisibility route](#a5) offer opportunities for a clearer next step. |
| Reason about a fresh case | The library let the tester find M028 and open its hint. Keep W61–W65 protections and test reasoning separately from button presses. The [123-case register](library-audit-register.md) remains the detailed content inventory. The current sample covers routes. It does not regrade each translated problem. |
| Review progress and settings | The Sharing map exposed C06 and a return path. Check [the day’s summary](#a6) and [the saved preference](#a7). |
| Continue when conditions change | Explicit load errors can recover. Address [pending requests](#a9), [library weight](#a10) and the [remaining human questions](#a11) with separate evidence. |

The focused local probes used either the extracted Pages artifact or the previously verified W65 candidate built from the same reviewed source. The local candidate carries a synthetic marker beginning `87a59884`. Failure simulations and test histories stayed in disposable local contexts.

## Findings

### A1

**P1 · Tell the learner which unfinished word checks will receive help.** In a single language open C06, C11 and C15 in turn. Type a partial response and wait for each save. From Learn open Terms and rules. Compare **Keep trying**, accepting with all entries visible, and entering with an existing filter that returns no entries.

The [reference list](../src/reference.tsx) chooses the first unfinished card for its warning. The title and action both refer to one word. After the list appears, the [practice session](../src/practice-session.tsx) records cues for the set of displayed terms. Those sets can differ. The [review policy](../src/learning/review.ts) distinguishes an assisted answer from an independent one, so this is a decision about evidence as well as wording.

Chromium on the extracted W65 release, English, with three synthetic partial answers gave these results.

| Initial state | Action and result |
| --- | --- |
| All entries, cancel | Keep trying preserved all three drafts. No cue or attempt was added. |
| All entries, accept | One **Show the word** marked all three drafts helped and looked up. Three cues, zero graded attempts and all three original texts remained. |
| Saved search `zzzz` | A singular warning preceded an empty list. Acceptance recorded no cue. Clearing the search then helped all three cards without asking again. |
| Saved search `remainder` | Two titles matched one protected word. Acceptance helped C06 alone, then another singular warning replaced the list while C11 and C15 were filtered out. |
| Divisibility guide | With the same three pending words the guide warned about multiple words. |

The filter probes used seeded local search state. A repair should keep the original answers, explain the scope before disclosure and guard later changes without revealing whether a search guessed a protected word. Retest cancellation, a failed load and a switch to an untouched language.

### A2

**P1 · A question alone predicts every C09 choice.** The assessed skill is distinguishing a factor from a multiple. On [C09](https://javaquasar.github.io/math-for-kids/review/C09/) consider only the question and the positions of the two buttons. This rule still selects the correct position.

| Cases | English question | Correct position |
| --- | --- | --- |
| A, C, E | Which statement matches this multiplication? | Second |
| B, D, F | Which statement is true? | First |

Chromium on the accepted local W65 package confirmed the relationship in **18 of 18 presentations**, six per language. The tester evaluated the arithmetic behind each statement independently, then submitted the mathematically correct option. The interface accepted each one. Compare [case A](assets/audit-w65/c09-a.png) with [case B](assets/audit-w65/c09-b.png) before an answer. “This multiplication” and the shorter “true” question have equivalent cues in Ukrainian and Russian.

The [case builder](../src/content/review-cases.ts) reuses the A or B question and validates a fixed option order. [M2](methodology-plan.md) improved what the statements start with. For example, both options now begin with 3 for 3 × 7. That safeguard is useful. The correlation with the question survives changing the order of the cases. A correct selection cannot tell us whether the multiplication was used. Remove the cue without moving an already selected answer or invalidating saved attempts.

### A3

**P2 · A correction can clear the work needed for the next attempt.** Open [Math puzzles](https://javaquasar.github.io/math-for-kids/practice/puzzles/), choose Combinations and the picnic fruit case, then use Different roles. Make an incomplete list and check it. The [feedback](../src/content/puzzle-pairs.ts) says “Keep your list and look for another.” The nearby [Try again action](../src/workshop-response.tsx) calls a [reset of that mode](../src/learning/puzzle-pairs.ts).

**Local browser reproduction in English.** [The two saved rows](assets/audit-w65/fruit-list.png) were Apple → Pear and Pear → Peach. Both survived reload. Adding Peach → Plum directly preserved the first two. After checking again, **Try again** removed all three rows without confirmation. Reload restored the empty list. Saving worked. The action saved a reset at precisely the point where the feedback called for continuation.

The [logic grid](../src/learning/puzzle-logic-grid.ts) and [geometry tool](../src/learning/puzzle-geometry.ts) also have stateful retries. Treat them as source leads and test their different reset boundaries. The [library's W61 distinction](library-development-plan.md#w61) between correcting and starting over is a useful precedent. A full reset is still useful when explicitly chosen.

### A4

**P2 · Make a change of terminology round explicit.** In [Arithmetic words](https://javaquasar.github.io/math-for-kids/practice/terminology/) enter part of a word in Mixed and change practice. Selecting Division alone keeps the existing round available. [Start round](../src/routes/practice-terminology.tsx) writes a new round at index zero with an empty entry. Resume keeps the old one. The primary action gives no advance indication of replacement.

This is a [single saved round per language](data-model.md), by design. The [generator](../src/learning/terminology.ts) advances the sequence only for consecutive rounds in the same scope. Mixed → Division → Mixed therefore returns the first six mixed prompts. Replaying Division instead gives its seven roles in the opposite response direction. Make the current place, replacement and purpose of a replay clear before considering additional stored rounds. These are source findings. No abandonment rate is known.

### A5

**P2 · Connect a divisibility demonstration to trying the idea.** The [operations guide](../src/routes/reference-operations.tsx) offers a direct route to Arithmetic words. The [divisibility guide](../src/divisibility-guide.tsx) offers a working explorer and jumps for individual tests. Its eight group labels are static. A child who reaches the 4 and 6 example must find the matching group in the explorer above. The guide has no equivalent contextual action into the trainer. Practice remains available from the general menu.

All six live profiles found a non-focusable list item for 4 and 6 with no action inside it. Selecting 4 and 6 from the 25 explorer options produced both proofs for 24. The operations guide offered one direct trainer link. The divisibility guide offered none in the main content.

At both widths the guide and the trainer also had identical document titles and main headings in Ukrainian and Russian. In English the guide says “Divisibility rules” and the trainer says “Divisibility tests”. Test whether learners can tell which tab explains a rule and which asks them to practise.

The [guide](../src/content/divisibility-guide.ts) has 17 individual tests including 1. The [trainer](../src/content/divisibility-topics.ts) has [16 single divisors](../src/math/divisibility-divisors.ts) plus eight groups. Preserve this distinction. Use 36 and 48 to ask why passing both 4 and 6 does not require passing 24. Then try 18, which passes only 6. The worked example should never earn an independent answer or silently displace a saved round.

### A6

**P2 · The end screen can repeat yesterday’s work.** In an English synthetic profile on the extracted release, use a fixed clock. On 1 May complete C12-A correctly in a new Digits round, then end it. One card and one answer are expected. Open a new page in the same profile on 2 May. Today initially shows the next review on 4 May without any counts. Make no answers. Open My progress and choose **Finish for today**. The resulting Today panel shows “Cards tried · 1 Answers saved · 1” again.

The saved round remained closed with the same ID. The only receipt was still dated 1 May. The next review, skill history and empty pending queue were unchanged. The [finish action](../src/use-queue.ts) signals a finished visit while [Today](../src/today.tsx) reads the last round. Tie any count to the round actually finished. A second wording check is warranted because the queue also describes the broader assisted category as a hint even when a learner looked up a word.

### A7

**P2 · Settings promises the wrong lifetime.** [The dialog](../src/ui/motion-settings.tsx) says “This choice resets when you reload.” The [session](../src/navigation.tsx) uses [saved local state](../src/learner.tsx). On the local W65 candidate, each of the three languages began with Still steps off and the device preference for reduced motion off. Enabling the checkbox, waiting for a confirmed write and reloading left the box checked, the stored preference true and the page marked for reduced motion. All three translations promised a reset.

Keep the useful preference. Explain where it is remembered, distinguish temporary use when saving is unavailable and keep the device preference authoritative. The test established persistence. It did not measure every animation.

### A8

**P2 · A large header pushes the lesson below the first screen.** In direct visits to [Learn](https://javaquasar.github.io/math-for-kids/learn/), the headings began 189 CSS pixels from the top in all three desktop profiles. At 320 × 680 with 200% root text, the navigation occupied the initial view. The heading and the actual lesson links required scrolling. [Practice](../src/workbook-layout.tsx) already supports a compact menu.

| Top edge in CSS pixels from the start of the document | English | Ukrainian | Russian |
| --- | ---: | ---: | ---: |
| Today, first lesson | 610 | 669 | 625 |
| Today, resume the paused card | 749 | 862 | 818 |
| Home, Practice link | 2,635 | 2,814 | 2,804 |
| Learn, main heading | 787 | 1,055 | 1,011 |
| Learn, Sharing shortcut | 2,362 | 2,958 | 2,999 |

The first-lesson button extended below 680 px in every doubled-text sample. In a separate local check at 320 px with ordinary text the same button ended at 275 px in all three editions. The Sharing shortcut still started at 987, 1,093 and 1,130 px respectively. Compare [English](assets/audit-w65/learn-en.png), [Ukrainian](assets/audit-w65/learn-uk.png) and [Russian](assets/audit-w65/learn-ru.png) at the same text size. This measures scrolling distance from the document top. Arriving with restored focus can put the viewport elsewhere. The samples do not establish that learners miss these links.

On [Challenges](https://javaquasar.github.io/math-for-kids/challenges/) the two warm-up links `warm-P02` and `warm-P03` have identical accessible names in each language. The first opens Sharing, the second Arrays. Reading a list of links without the surrounding cards gives no way to tell them apart. Include the lesson in each name and preserve focus on return.

Prefer the existing compact navigation pattern and a short path to the primary task. Retain the illustrations, language controls and clear focus when the menu closes. Test the narrowest screens without shrinking text or tap targets.

### A9

**P2 · Distinguish a long wait from a failed load.** In two separate English contexts on the extracted release, hold the first response for ten seconds. Simulate a 503, then let a fresh request succeed. This exercise measures recovery during a controlled interruption. It gives no estimate of production outage frequency.

| Resource held | At ten seconds | After the simulated failure |
| --- | --- | --- |
| Saved language on Practice, `steps/edition-en.json` | Main contained only an ellipsis. No alert or retry. | The edition dialog explained the failure. Continue reopened Practice. |
| Optional library, `steps/library-en.json` | The title, opening status and Back to Practice were present. No retry. | The step offered retry. Search became editable. |

The [language loader](../src/language.tsx) and [step loader](../src/step.tsx) have different responsibilities. A pending request needs a way forward that preserves the chosen language and saved work. Keep the existing response to an explicit failure. Do not treat ten seconds as an automatic error threshold.

### A10

**P3 · Measure the cost of the catalogue separately from the rest of the site.** We repeated the [W42 measurement](library-delivery.md) using the [paired script](../scripts/measure-library.mjs), the retained W42 local prototype and the extracted W65 main artifact. Six alternating rounds on one Windows machine used compressed loopback responses, fresh English Chromium 160 profiles, 375 × 812 CSS pixels, a 2× CPU slowdown, 40 ms latency, 10 Mbit/s down, 2 Mbit/s up and disabled caching. Each cell covers six samples per build. Times are medians to the first useful control, rounded to the nearest millisecond. These comparisons describe one machine. Real-device performance on Pages remains open.

| Journey | Requests per build | Encoded JavaScript bytes, W42 → W65 | Time in ms, W42 → W65 |
| --- | ---: | ---: | ---: |
| Learn | 40 | 422,057 → 422,153 | 1,215 → 1,166 |
| Review | 39 | 422,057 → 422,153 | 1,229 → 1,201 |
| Practice | 40 | 422,057 → 422,153 | 1,257 → 1,234 |
| Library search | 43 | 469,649 → 515,355 | 1,326 → 1,354 |
| M045 via search | 43 | 469,649 → 515,355 | 1,482 → 1,543 |

The catalogue added 45,706 compressed script bytes (9.73%). Total encoded bytes went from 589,780 to 643,364. The [catalogue](../src/library-catalogue.tsx) script alone grew from 47,592 to 93,202 bytes. It imports the [case view](../src/library-case.tsx) even when the learner only opens search. The three shared routes added only 96 script bytes each. The timing ranges for the catalogue overlapped (1,292–1,403 and 1,277–1,474 ms). The growth in bytes is clear. A perceptible delay for learners remains unproven.

A further 36 save and reopen checks across the two packages at 0, 100 and 1,000 synthetic C07-B events restored the draft each time. At 1,000 events median save time moved from 37.2 to 33.1 ms with overlapping ranges. Retain the current profile format. Compare the cost of entering an activity as well as opening the catalogue before deferring any more code.

### A11

**Open question · Does a child come back and use the method?** [Today](../src/today.tsx) draws on saved places and a guided queue. [Review](../src/learning/review.ts) allows up to six answers and at most two new skills. A fresh eligible independent answer starts the 3, 7, 14 and 30 day sequence. An assisted success returns after one day. Reading a hint, constructing an explanation and choosing a correct option supply different evidence. Do not equate completing a library set or terminology round with mastering one of the 15 assessed skills.

Use the [existing two-visit guide](return-and-transfer.md) to separate resuming the right screen from independent reasoning on a fresh case. For instance, record the first method used on M051 and exclude prior exposure to M052 before calling it a transfer attempt. In M075 the strategy path explicitly prompts thinking in groups of six. Finding the ticket by exact ID and choosing Yes provides no proof by itself. Compare starts separately in the [W65 follow-up](quality-assurance.md#checking-the-weighing-hint-and-subject-label).

No eligible pairs were supplied to this audit. Preserve the [pilot](pilot-readiness.md), [M5](m5-session-review.md), [D16](divisibility-session-review.md) and [library](library-session-review.md) questions. Use anonymous aggregate outcomes and keep raw notes outside the site. Work on verified software issues can proceed while these questions remain open.
