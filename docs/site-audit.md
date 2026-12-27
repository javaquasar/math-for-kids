# Site audit after W32

**27 December 2026 · [v0.5.0](https://github.com/javaquasar/math-for-kids/releases/tag/v0.5.0) · [Open the workbook](https://javaquasar.github.io/math-for-kids/)**

The release is live. **Fix independent recall first.** In two English checks the library supplied the word being tested. The child could then receive independent credit and a longer wait before review. Resolve that before interpreting recall results from the pilot. The next priorities are keeping practice available during a partial failure, protecting unfinished work and shortening the route to a suitable activity.

Use the [development plan](site-development-plan.md) for the proposed work, dependencies and acceptance checks. This audit covers the site for children aged 8–12. Earlier [experience](experience-audit.md), [teaching](methodology-audit.md), [divisibility](divisibility-audit.md) and [library](library-audit.md) reviews describe their own releases.

## What was checked

| Evidence | Result and boundary |
| --- | --- |
| Release | [PR 58](https://github.com/javaquasar/math-for-kids/pull/58) combined W28–W32 in [one main commit](https://github.com/javaquasar/math-for-kids/commit/eac7ff76cb3be923237b7c3b126a7d690642b9cf). [PR checks](https://github.com/javaquasar/math-for-kids/actions/runs/52115930283) and [main verification](https://github.com/javaquasar/math-for-kids/actions/runs/52117136660) each passed 2,817 unit tests and 736 Chromium tests. |
| Delivery | [Pages](https://github.com/javaquasar/math-for-kids/actions/runs/52117136660/job/161157273629) deployed the tested package. The hosted check passed. The tag and [served revision](https://javaquasar.github.io/math-for-kids/revision.txt) matched `eac7ff76cb3be923237b7c3b126a7d690642b9cf` during the audit. Live links follow later releases. |
| Independent checks | All 66 route entries responded successfully. Separate browser journeys covered language selection, navigation, direct entry and reload on selected pages, W28–W32 and the controlled recall comparisons below. A first test incorrectly expected an unfiltered list after returning from M090. The rerun verified the retained search. The 66 responses alone establish reachability only. |
| Review method | The project tester exercised fresh Chromium profiles. The developer checked release evidence and local failure cases. The architect traced loading, storage and delivery. The reviewer inspected teaching and assessment boundaries. The coordinator compared the findings with the [product goals](product-vision.md) and inspected learner views. |
| Limits | These are synthetic visits and an editorial sample. No physical device, screen reader session with a learner, complete translation sign-off or paired child observations are claimed. No personal records, source worksheets or analytics were used. |

## Journey through the workbook

| Learner goal | What works and what to preserve | Question or weakness |
| --- | --- | --- |
| Start in one language | The language gate precedes study. [Today](../src/today.tsx) offers a picture-led first lesson and later prioritises a paused check, lesson, Garden problem or review. | The cover places Practice, Challenges and My progress below the large illustration. A returning child who chose a library problem has a different way back. |
| See the mathematics | [Learn](https://javaquasar.github.io/math-for-kids/learn/) leads to Sharing, Arrays and Digits. Change 14 oranges to 15, test 17 tiles in a 3 × 6 frame, or compare 132 and 142. A child can change one feature and explain what stayed fixed. | Ask for a prediction before a reveal. Verify separately that a child can explain why a group fits or why a rule applies on a fresh case. |
| Find a term or rule | Ten term entries, five rule entries and the [operations](https://javaquasar.github.io/math-for-kids/reference/operations/) and [divisibility](https://javaquasar.github.io/math-for-kids/reference/divisibility/) guides cover different needs. W28 keeps 27 tiles fixed and changes rows of two to rows of three. | The glossary protects disclosed words. Other routes need the same protection. A useful explanation can affect a later assessment. |
| Practise a name | The [terminology trainer](https://javaquasar.github.io/math-for-kids/practice/terminology/) supports both finding a number by its role and naming a marked number across four operations. Keep division with and without leftovers. | Recognition, production and translation are different tasks. Keep the two existing directions separate and entirely within the selected language. |
| Review and understand progress | [Review](https://javaquasar.github.io/math-for-kids/review/) offers a guided round and all 15 cards. [My progress](https://javaquasar.github.io/math-for-kids/progress/) presents the skill history. Limit a guided round to six checks and at most two new skills. | An incorrect independence decision can propagate into the next date. Keep self-comparison, guided practice, an independent calculation and recall of a word distinct. |
| Apply a method | [Garden club](https://javaquasar.github.io/math-for-kids/collections/garden-club/) and [Challenges](https://javaquasar.github.io/math-for-kids/challenges/) allow numerical work and comparison of a reason. The [divisibility workbook](https://javaquasar.github.io/math-for-kids/practice/divisibility/) offers 16 divisors, short paths and a workshop of 28 puzzles across six topics. | The Garden filters and the separate library search cover different sets. It is easy to offer a generic search label without making that boundary clear. |
| Explore and return | [Math puzzles](https://javaquasar.github.io/math-for-kids/practice/puzzles/) use pairs, logic grids and geometric transformations. The [library](https://javaquasar.github.io/math-for-kids/practice/library/) adds paths, creative work, one saved choice and mixed sets. A repeated problem retains its drawing and draft. | A saved choice, the current position in a set and a due review mean different things. Preserve the difference when simplifying navigation. |

## A1 · A disclosed word can earn independent credit

**P1 · Reproduced on Pages.** Use four separate clean English profiles. Start case A of [C06](https://javaquasar.github.io/math-for-kids/review/C06/) or [C11](https://javaquasar.github.io/math-for-kids/review/C11/), leave a draft and follow one of the two paths. Return, enter the correct term and check once. Inspect the saved attempt and the next date.

| Card | Practice → Library → Show hint | Control on the same card |
| --- | --- | --- |
| C06 | M030 asks for the **remainder** of 11 after division by 4. The exact answer appears in the hint. | Look up the word → Show the word. |
| C11 | M036 names prime **factors**. This discloses the inflected form of the target *factor*. | Look up the word → Show the word. |

Both library hints reached visible text and the accessibility tree without a warning. The drafts survived. Each subsequent check produced one independent result with `helped=false`, `exposed=false` and review in three days. Each glossary control warned first, produced one assisted result with both flags true and review in one day. The difference is in the recorded evidence, even when the answer is correct in both paths.

[Reference disclosure](../src/reference.tsx) records displayed words. The [library case](../src/library-case.tsx) displays the [hint](../content/library.json) without the same handling. Apply the [recall policy](spaced-repetition.md#protecting-recall) to what the learner actually sees or hears. Check previews, inflections, alternative text and solutions too. For example, the M078 question itself names the remainder in all three editions. The English comparison does not establish a defect rate or prove every edition takes the same path. Preserve the original events. There is no reliable way to identify all past exposures retrospectively.

## A2 · Finding an activity takes substantial scrolling

**P2 · Measured layout, untested effect on children.** In six clean profiles, measure Learn, Practice, Review, Reference, Library and Progress after the relevant content and fonts settle. For each of English, Ukrainian and Russian use a 1440 × 1000 desktop and a 320 × 680 viewport at normal and doubled root text size. These 54 views each had one main heading, no horizontal page overflow and no measured action target below 44 × 44 CSS px. Eighteen keyboard observations covered entry and compact menu navigation including Escape. These checks cover a subset of [QA02](quality-assurance.md#verification-matrix).

The table gives the top edge of each control from the document origin in CSS pixels, as a range across editions. Start from the direct route in a confirmed profile, with empty filters. Measure M001 after opening the first library result.

| Destination | Desktop | Narrow | Narrow with 200% text |
| --- | ---: | ---: | ---: |
| Practice → Divisibility tests | 653–700 | 910–1,074 | 2,966–3,593 |
| Practice → Garden search | 1,130–1,177 | 1,712–1,930 | 5,475–6,655 |
| Library → first result | 729–777 | 932–1,022 | 2,557–2,763 |
| M001 → answer field | 584–632 | 627–721 | 2,320–2,555 |

The layout uses large type, separate cards, distinctive icons and generous buttons to distinguish activities. At 320 px the Russian Practice header occupies several rows. The [Practice page](../src/problem-area.tsx) then stacks four entry areas, short paths, a workshop and Garden controls. On narrow screens at 200% the first viewport on Practice contains Back and Challenges but no complete activity link. The [library](../src/library-page.tsx) has a second search for its own 123 entries. Label the scope of each search and offer a short jump to a chosen activity. Do not shrink targets, truncate the question or push the answer above a required figure.

The [cover](../src/routes/home.tsx) builds a heading from two English fragments. In Russian and Ukrainian that joins the subject and the noun for a workbook in English order. Ask an editor for whole, natural long and short labels in each edition. Recheck the accessible name and avoid cutting off longer words.

## A3 · Number size gives away the role

**P2 · Confirmed in the [operand tables](../src/content/terminology.ts).** In all 11 addition examples and all 11 multiplication examples, the first operand is smaller than the second. In every subtraction the amount removed is smaller than the difference. For all 11 exact divisions the divisor exceeds the quotient. A learner could use rank to answer some prompts without attending to the mathematical role. No learner has been observed using that shortcut.

A useful contrast is 19 − 6 = 13 followed by 19 − 13 = 6. The same numbers exchange roles. Ask which number was taken away and how the learner knows. For exact division compare 21 ÷ 7 = 3 with 21 ÷ 3 = 7. These are editorial examples to screen against the assessed case inventory before use. Preserve nonzero divisors, the bound on remainders and unambiguous choices. Some inequalities, such as a remainder smaller than its divisor, are mathematically necessary.

## A4 · Help and transfer have uneven coverage

**P2 · Inventory and teaching hypotheses.** The current [catalogue](../content/library.json) contains 123 problems, 107 with whole-number keys and 16 with yes/no keys. It has 37 catalogue figures. The six temporary examples after a solution include two more drawings. Each edition represents the same problems. Counting translations, drawings or attempts as extra problems would overstate the supply.

| Topic | Level 1 | Level 2 | Level 3 | Total |
| --- | ---: | ---: | ---: | ---: |
| Counting | 2 | 7 | 7 | 16 |
| Divisibility | 7 | 14 | 6 | 27 |
| Games | 2 | 3 | 4 | 9 |
| Geometry | 2 | 8 | 2 | 12 |
| Logic | 2 | 9 | 9 | 20 |
| Motion | 3 | 3 | 1 | 7 |
| Numbers | 5 | 19 | 3 | 27 |
| Patterns | 2 | 3 | 0 | 5 |
| **Total** | **25** | **66** | **32** | **123** |

- [First steps](problem-practice.md#first-steps) gives M121, M122 and M123 a picture and a bridge to a challenge. The combined method choice, staged reasoning and two related examples are on M045, M081 and M090 only. All three are at levels 2–3 in Numbers or Divisibility. This specific sequence covers no level 1 case. Existing hints and other interactive models still matter.
- [Mixed sets](../src/learning/library-mixed.ts) select two entries per topic, starting in level and ID order. They create four or six alternating positions. The next set avoids the immediately preceding IDs, without promising an unseen or level-matched case. In Patterns, two sets of two use four of the five available entries. A third set must reuse at least one earlier entry.
- In Counting, M051 and M122 come first, then M009 and M052. A learner may have opened M052 through mixed practice before [observation route A](library-session-review.md#choose-a-question). Prior viewing matters even if a different filter is restored. Route B with the saved M046 prompt remains a supported return. Neither opening a set nor completing it measures transfer.

**Two ways a correct answer can hide a gap.** The added [C04 cases](../src/content/sharing-review.ts) D–G each permit exactly one more round. The two P02 prompts also require continuing. A [comparison with one's own explanation](../src/learning/problems.ts) can influence scheduling while remaining a self-rating. Use the existing contrast of 3, 4, 5 and 8 objects outside four plates to ask when to stop, continue once or continue twice. Keep the self-rating visible in Progress. A correct selection alone cannot demonstrate both sides of the rule.

On M045, choosing the solution immediately or solving before using W29 leaves the child with an algebraic argument involving `50A = 94B + C`. The [walkthrough](../src/library-worked-reasoning.tsx) hides its control when the problem is done and no step was revealed. On Pages, direct solution without earlier steps hid this control in English, Ukrainian and Russian, including after reload. The full solution and W30 examples remained available. A child who tried independently may still want the simpler reasoning afterwards. Separate a replay of the explanation from a prediction made before disclosure.

## A5 · A partial failure can hide unrelated activities

**P1 · Reproduced on the local W32 preview.** After confirming English on Home, return HTTP 503 for just `steps/problems-en.json` and open Practice. The main area contains a retry. The Library, Puzzles, Terminology and Divisibility links are missing. Repeating while the failure persists has the same result. Opening the library directly in the same profile succeeds and M045 is available.

The [Practice entry list](../src/problem-area.tsx) sits inside the Garden catalogue load. [Language preparation](../src/language.tsx) also requires that catalogue on Practice. Isolate that dependency. Keep the existing completeness checks for Garden problems and their required pictures. There was no reported Pages outage.

## A6 · Recovery needs two different decisions

| Failure and evidence | Consequence |
| --- | --- |
| **P1 · Two open tabs.** On the local preview open M045 in A and B. Save 17 in A, then type 28 in stale B. B shows the newer confirmed 17 and a stale warning. Entering 28 a second time succeeds. Both tabs then show 28 after reload, without an attempt. Automatic refresh on physical tab switching remains unverified. | The confirmed value survives. The first unconfirmed 28 disappears. The [save coordinator](../src/learner.tsx) has a rejected-edit path for Full groups. An equivalent explicit recovery choice would help here. Never merge competing answers automatically. |
| **P1 · Changed resource.** Locally substitute different bytes at the same library edition URL. Retry fails while the mismatch remains. The expected bytes restore loading. An already verified view can reuse its cached copy. | [Content verification](../src/content/read-step.ts) correctly rejects the change. [Retry](../src/step.tsx) still expects the original file. A tab left open over a deployment could keep expecting an obsolete version. The experiment simulates a mismatch. A real release transition remains to be rehearsed. |

The browser profile holds the work. Recovery must preserve the chosen edition, response, assistance, picture and case together. Do not clear site data to fix a failed load. Do not reload over an unconfirmed edit.

## A7 · Resuming optional work is a separate task

**P2 · Source inspection and design hypothesis.** [Today](../src/today.tsx) and [library position](../src/learning/library-mixed.ts) serve different purposes. A child who has used only W32 can return to a first-lesson invitation even with an unfinished mixed set. The current Practice entry does not name that set. English also uses “Mixed practice” in [the library](../src/content/library-mixed-copy.ts), [divisibility](../src/content/divisibility-navigation-copy.ts) and [terminology](../src/content/terminology.ts). Test one optional return within Practice, with the activity named. Respect an explicit choice to return to the catalogue. Do not promote a saved problem into the review queue.

## A8 · Delivery checks and workload

**P2 · Measured sample and source inspection.** One cache-disabled English library visit on Pages recorded 34 responses and 582,024 encoded network bytes, including 464,199 bytes across 24 scripts. The shared workbook script accounted for 180,670 bytes. That figure includes other features. The [route table](../src/routes.ts), [workbook](../src/routes/workbook.tsx) and [Practice area](../src/problem-area.tsx) import the library interface on shared paths. Establish a paired baseline before deciding whether to defer more code. One request trace does not establish slow interaction.

The [profile store](../src/storage/learner.ts) processes the whole profile on a flushed save. Measure longer synthetic histories before changing storage. No user-visible latency or storage failure rate has been established.

The [delivery workflow](../.github/workflows/delivery.yml) verifies the package before Pages receives it. The [hosted check](../scripts/smoke.mjs) covers core routes, review, progress, Garden and divisibility. This release relied on additional operator checks for the new library and factor interactions. Routine hosted coverage should include a small sample of these, puzzles and terminology. Retain the package checks and the served revision check.

## Evidence still needed

The [pilot](pilot-readiness.md), [M5](m5-session-review.md), [D16](divisibility-session-review.md) and [W27](library-session-review.md#evidence-register) have different questions. Their human evidence is still open. Keep editorial observations, automated outcomes, learner behaviour and learning effects separate. Prioritise observed assessment and recovery faults now. Decide on broader teaching changes after the [two-visit work](site-development-plan.md#working-with-learners).
