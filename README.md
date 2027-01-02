# Math for Kids

Math for Kids is a learning site in development for children roughly 8–12 years old. Learners explore a mathematical idea through a picture, try it with an interactive model, and practise recalling and applying it. They choose Ukrainian, Russian or English. Each lesson, glossary entry and review stays in that one language.

The current pilot covers **Divisibility and remainders**. Children learn a term from a picture and a definition, then recall it in the same language. Each language has its own term reviews. A missed word leaves mathematical progress unchanged.

## Start here

Read [project instructions](AGENTS.md) and the [product vision](docs/product-vision.md) first. The [implementation plan](docs/implementation-plan.md#delivery-status) distinguishes the development preview from later milestones.

After choosing a language, open [Today](https://javaquasar.github.io/math-for-kids/) to resume work or see what is due. [Review](https://javaquasar.github.io/math-for-kids/review/) uses the same queue and keeps the full catalogue of 15 cards. A guided round allows up to six submitted answers, including at most two new skills. You can stop earlier. The workbook cover and pattern activity remain below Today.

Start in [Learn](https://javaquasar.github.io/math-for-kids/learn/) for illustrated notes on ten terms and five rules. In the [Sharing lab](https://javaquasar.github.io/math-for-kids/learn/sharing/another-round/), change 14 oranges to 15 and compare the two distributions. Use **Share by hand** to make your own groups or [open C05](https://javaquasar.github.io/math-for-kids/review/C05/) to practise without a worked answer. [C04](https://javaquasar.github.io/math-for-kids/review/C04/) asks when to stop. Choose a reason, check it and compare both drawings. See the [walkthrough](docs/interactive-models.md#working-sharing-lab) and [first-lesson audit](docs/quality-assurance.md#first-lesson-audit).

W09 adds the [Arrays lab](https://javaquasar.github.io/math-for-kids/learn/arrays/rows-and-tiles/) and [Digits lab](https://javaquasar.github.io/math-for-kids/learn/digits/adding-digits/). Try 17 tiles in a 3 × 6 frame, or change 132 to 142 and compare the groups of three. Each lab links to a fresh check when one is available. See the [walkthrough](docs/interactive-models.md#working-arrays-and-digits-labs) and [verification notes](docs/quality-assurance.md#arrays-and-digits-audit).

W10 adds **Ukrainian, Russian and English** throughout the [lessons](https://javaquasar.github.io/math-for-kids/learn/), [reference library](https://javaquasar.github.io/math-for-kids/reference/) and [review cards](https://javaquasar.github.io/math-for-kids/review/). Confirm a language before starting. Change it with the globe or Settings. The model stays in place and the chosen language has its own answers and clues. See the [walkthrough](docs/language-selection.md#working-language-selection) and [QA09 checks](docs/quality-assurance.md#language-audit).

W11 adds [scheduled review and recovery](docs/spaced-repetition.md#today). Saved drafts, help and attempts belong to this browser profile. Clearing site data can remove them. A different browser or device has its own history. If a save fails, keep the tab open and retry. The [QA10 and QA11 checks](docs/quality-assurance.md#review-and-recovery) cover dates, case supply, reloads and duplicate submissions.

W12 adds [Practice and Challenges](docs/problem-practice.md#garden-club-walkthrough). In the English catalogue, search for **seeds** and open the full **Garden club** set. The three original problems ask you to share seeds, explain when to stop and decide whether a tray fits exactly. You can compare a written or paper explanation with an example and record your own assessment. See the [QA12 checks](docs/quality-assurance.md#practice-and-challenges).

W13 adds [My progress](docs/progress-and-motivation.md#my-progress) at `/progress/`. Expand Sharing, Arrays or Digits and choose a skill to see recent work, how it was checked and when to practise again. The 15 skills include five word skills with separate histories for each language. [Achievements](docs/progress-and-motivation.md#achievements) link to the skills that earned them. Only confirmed results count.

| When you need to… | Read |
| --- | --- |
| Find a screen, entry point or return path | [Information architecture](docs/information-architecture.md) |
| Define identity, fields, media ownership and progress | [Data model](docs/data-model.md) |
| Select a development task and its prerequisites | [Implementation roadmap](docs/implementation-roadmap.md) |
| Understand CI/CD, static URLs and release recovery | [Deployment](docs/deployment.md) and [ADR 0002](docs/adr/0002-github-actions-and-pages.md) |
| Verify a change and record evidence | [Quality assurance](docs/quality-assurance.md) |

Use the [implementation readiness review](docs/implementation-readiness.md) for the first lesson, outstanding decisions and audit outcomes. The [four project agents](docs/implementation-agents.md) cover architecture, development, verification and independent review.

## Delivery status

**W33–W36 shipped together in [v0.6.0](https://github.com/javaquasar/math-for-kids/releases/tag/v0.6.0).** [PR 59](https://github.com/javaquasar/math-for-kids/pull/59) protects unfinished word reviews, keeps Practice links available when Garden cannot load, and helps learners recover from conflicting numeric drafts and site updates. See the [release checks](docs/deployment.md#w33w36-release-record) and [next work](docs/implementation-roadmap.md#publication-checks).

**W28–W32 shipped together in [v0.5.0](https://github.com/javaquasar/math-for-kids/releases/tag/v0.5.0).** [PR 58](https://github.com/javaquasar/math-for-kids/pull/58) published the [visual comparison](https://javaquasar.github.io/math-for-kids/reference/term/factor/) and [library activities](https://javaquasar.github.io/math-for-kids/practice/library/) at `eac7ff7`. See the [site audit](docs/site-audit.md) and [proposed development plan](docs/site-development-plan.md).

**D1 and D2 reached Pages** through [PR 28](https://github.com/javaquasar/math-for-kids/pull/28). Open [Divisibility tests](docs/problem-practice.md#divisibility-practice) from Practice or the Digits lesson. Choose a level and work through six examples. Explore a rule, predict the result on another number and return to your exercise.

**D3 and D4 reached Pages** through [PR 29](https://github.com/javaquasar/math-for-kids/pull/29). In **Combine tests**, find the digits that pass every rule. In **Build a number**, arrange all the tiles or decide that no arrangement works.

**D5 reached Pages** through [PR 30](https://github.com/javaquasar/math-for-kids/pull/30). The [Reasoning tab](docs/problem-practice.md#d5--reasoning) adds five activities. Find the first mistake, give your own counterexample or choose a reason that covers every case. Each activity has six examples you can revisit.

**D6 reached Pages** through [PR 31](https://github.com/javaquasar/math-for-kids/pull/31). In [Mixed divisibility tests](docs/problem-practice.md#d6--mixed-practice), choose every divisor that works, then explain one divisibility test. Check both choices together.

**D7 reached Pages** through [PR 32](https://github.com/javaquasar/math-for-kids/pull/32). In [Full groups](docs/problem-practice.md#d7--full-groups), find how many objects stay outside complete groups. Starting from the same total each time, find the fewest to remove and the fewest to add.

**D8 reached Pages** through [PR 33](https://github.com/javaquasar/math-for-kids/pull/33). In [All solutions](docs/problem-practice.md#d8--all-solutions), find every number in a range with the required last digit that passes all the divisibility tests. If none work, choose **No solutions**.

**D9 reached Pages** through [PR 34](https://github.com/javaquasar/math-for-kids/pull/34). In [Story problems](docs/problem-practice.md#d9--story-problems), find the smallest change that makes the same supply fit two different layouts. Compare two stories about 50 badges. One allows only additions. The other allows setting badges aside.

**D10 reached Pages** through [PR 35](https://github.com/javaquasar/math-for-kids/pull/35) at `171a445`. [Practice after a mistake](docs/problem-practice.md#d10--practice-after-a-mistake) offers one optional example in **Mixed divisibility tests**. Try a different number with the same six divisors or compare two rules. You can skip the example or return to your original answer. All eight [workbook activities](docs/implementation-plan.md#divisibility-workbook-plan) leave scheduled reviews unchanged.

**D11 and D12 reached Pages** through [PR 36](https://github.com/javaquasar/math-for-kids/pull/36) at `61aa1d9`. In the [workbook](docs/problem-practice.md#choosing-an-activity-and-returning), open the current activity name to see all eight choices. Use **Change** to edit round settings and **To the task** to jump to the question. Wait for saving to finish before reloading. If two tabs edit Full groups, review any rejected entry while the tab is still open. See the [release checks](docs/quality-assurance.md#d11-and-d12-publication).

**D13 reached Pages** through [PR 37](https://github.com/javaquasar/math-for-kids/pull/37) at `b830806`. [Learn from an answer](docs/divisibility-development-plan.md#d13-learn-from-an-answer) keeps the first prediction visible, compares chosen digits and yes/no answers with the results and explains why some sets of tiles have no solution. See the [release checks](docs/quality-assurance.md#d13-publication).

**D14 reached Pages** through [PR 38](https://github.com/javaquasar/math-for-kids/pull/38) at `b2afe6e`. [Better rounds](docs/divisibility-development-plan.md#d14-better-rounds) introduces more varied gaps and choices. The workbook checks new rounds for repeated questions and explains when one divisibility test covers another. Saved work keeps its original questions and choices. The workbook remains ungraded.

**D15 reached Pages** through [PR 39](https://github.com/javaquasar/math-for-kids/pull/39) at `27e91f0`. From Practice or a lesson, resume the saved question or [follow a lesson path](docs/problem-practice.md#lesson-paths). Try the same idea in a new setting with recordings, lamps or lanterns. Your regular workbook and scheduled review keep their place. See the [D14 and D15 release checks](docs/quality-assurance.md#d14-and-d15-publication).

**D16 published the adult materials** through [PR 40](https://github.com/javaquasar/math-for-kids/pull/40) at `aaf6e5f`. Use the [workbook session guide](docs/divisibility-session-review.md) and print one blank A4 sheet per visit in the chosen language. Keep completed sheets private and offline. No learner observations have been reported.

**D17 published on Pages** through [PR 41](https://github.com/javaquasar/math-for-kids/pull/41) at `eb43a3b`. Practice, Digits and Review open without the workbook exercises. See the [paired comparison](docs/divisibility-delivery.md), [D18 generator audit](docs/divisibility-generators.md) and [D17–D23 plan](docs/divisibility-development-plan.md#workbook-priorities).

**D18–D23 reached Pages** through [PR 42](https://github.com/javaquasar/math-for-kids/pull/42) at `e315d96` ([v0.1.0](https://github.com/javaquasar/math-for-kids/releases/tag/v0.1.0)). From Practice, open Divisibility tests. Choose [Why does it work?](docs/problem-practice.md#d21--compare-examples) and then Compare numbers to explore 36 examples across 16 divisors. Choose [Try from memory](docs/problem-practice.md#d22--retrieve-and-apply) to reconstruct a relationship or recall a rule before applying it. Both sessions leave assessed progress unchanged. See [edition checks](docs/divisibility-editorial.md), [mobile coverage](docs/quality-assurance.md#d20-mobile-access) and the [design for a possible future import](docs/divisibility-import-design.md). The pilot has no dependency on that collection.

**[Divisibility workshop](docs/problem-practice.md#divisibility-workshop).** Open Practice and choose Divisibility workshop, or use the activity chooser inside Divisibility tests. Try 28 original puzzles across six topics. Fill two gaps, build a number, prove a claim or break it, pack trays, work with sums and products, and meet two conditions. Each puzzle has a hint, a worked solution and a saved draft. The workshop leaves grades and scheduled reviews unchanged. See the [D24–D29 plan](docs/divisibility-development-plan.md#workbook-expansion).

**[Visual arithmetic guides](docs/information-architecture.md#visual-arithmetic-guides).** From Learn or Terms and rules, open `/reference/divisibility/` to compare divisibility tests and try a number. Open `/reference/operations/` to see what each number is called in addition, subtraction, multiplication and division. Compare equal groups with and without leftovers. Both pages follow your selected language.

**[Factor and multiple](docs/information-architecture.md#factor-and-multiple).** In Terms and rules, open Factor or Multiple. You can also choose Multiplication in the operations guide. Try 27 tiles in rows of two. Predict what will happen if you keep all 27 tiles and change the row size to three. Which number is the factor? Which is the multiple?

**[Arithmetic terminology](docs/information-architecture.md#arithmetic-terminology).** Open `/practice/terminology/` from Practice or the guide to arithmetic operations. Type the name of the marked number, or pick the number that matches a name. Try one operation or mix all four. Each language keeps its own practice draft.

**[Problem library](docs/problem-practice.md#problem-library).** In a build with the optional library, choose Practice → Problem library or open `/practice/library/` under the project prefix. Browse 123 problems in eight topics and three levels. Search by number or wording, find illustrated problems, check an answer and compare the worked solution. Each problem is available in Ukrainian, Russian and English. Work here stays separate from graded lessons.

**[First steps](docs/problem-practice.md#first-steps).** In the problem library, choose **First steps** under **Activity**. Put robots in order, count badge designs or plan a game with two apple trees. Open the linked challenge when you want to try the same idea in a different setting. You can return with your work intact.

**[Creative mathematics](docs/problem-practice.md#creative-mathematics).** Open the problem library to try three experiments. Divide a rectangle into equal parts, play against the computer or invent a target for five tiles. Try a second approach before opening the explanation. Can you tell why a shorter solution is impossible?

**[A problem for next time](docs/problem-practice.md#a-problem-for-next-time).** Open M121 and save its linked challenge M046. Return to the catalogue on another visit. Which idea about ordering robots can you use in a boat race? Open the saved problem when you want to try it, or remove it. This browser keeps one choice.

**[Two visits to the problem library](docs/library-session-review.md) · Adult guide.** Pick one route for both visits. Use M051 and M052 to observe how a learner starts an unfamiliar problem, or M121 and M046 to observe a return with a saved prompt. Print two blank A4 sheets in [Ukrainian](tools/library/uk.html), [Russian](tools/library/ru.html) or [English](tools/library/en.html). Keep completed sheets private and outside the project.

**[Related problems](docs/problem-practice.md#related-problems).** Search for M013 and compare it with M119. What changes if taking the last object wins? Try M050 and M120 with the same five digits but a different rule about the last digit. Each problem keeps its own answer and hint.

**[Boards and visual models](docs/problem-practice.md#working-on-a-picture).** The [Activity filter](docs/problem-practice.md#finding-a-work-area) groups six problems under this name. Move tiles in M102, shade a mosaic in M071 or place lights in M079. Predict how the lamps change and keep a tally in M104 or try different places for a bar in M113. Use [the jump model](docs/interactive-models.md#library-visual-aids) in M107 to see where a robot lands. You can still answer on paper and enter the result yourself.

**Help with a problem.** In the [library](docs/problem-practice.md#help-with-a-problem), try M045, M081 or M090 to choose how much of a clue to read. A checked answer can also suggest a small step to try. For example, enter 8 on M088 to compare occupied and empty spaces on a tray. The full solution is always a separate choice before a correct answer.

**W42 is on [Pages](https://javaquasar.github.io/math-for-kids/practice/).** Learn, Review and Practice can open without loading the library activities. See the [comparison of page loads and draft saves](docs/library-delivery.md).

**[Return to a mixed library set](docs/information-architecture.md#returning-to-a-library-set).** With a mixed library set open, go to Practice. Follow the link showing your position to return, or choose the main library entry to browse. Once you leave the set for the catalogue, you can still resume it from there.

**[Mix library topics](docs/problem-practice.md#mixed-library-sets).** Choose two or three topics in the problem library. Try two problems from each topic in alternating order. Revisit any question from the overview, resume after a break or ask for another set. A problem keeps the same answer and drawing wherever you open it. To try a solved problem again, use the restart action in its worked solution.

**[Choose a first step](docs/problem-practice.md#choosing-a-method).** In the problem library, open M045, M081 or M090 before viewing the solution. Compare two ways to start or choose your own. Explain your choice aloud or on paper, then return to your answer. You can change your mind.

**[Work through a solution](docs/problem-practice.md#worked-reasoning).** In the problem library, search for M045, M081 or M090. Try the first question on paper before opening its explanation. For example, on M090, how many times can you divide 25 by 5? Use that observation to check your count for the whole product.

**[Try a related example](docs/problem-practice.md#related-examples).** Find M045, M068, M081 or M090 in the problem library. After solving it or opening its solution, choose one of two new examples. Try the other one before comparing the explanations. Switching examples or closing the section keeps both answers. Leaving the problem, reloading the page, changing language or starting the whole problem over clears both.

**Check your work.** In the [problem library](docs/problem-practice.md#checking-your-work), list the tickets you found in M020, try a bead count in M067 or build an expression in M054. Each problem still accepts its original short answer if you prefer to work on paper.

**Strategy paths.** Choose one of [six short paths](docs/problem-practice.md#strategy-paths) in the optional problem library. Compare two ways of counting, work backwards or try a board. Start at any step and reopen the same work from the catalogue.

**[Strategy cards](docs/problem-practice.md#strategy-cards).** In the library, choose Work backwards, Does order matter? or Does it always work? You can also search for M012, M052 or M067. Open the card to explore a picture and a worked example. Try a new question on paper before opening its explanation. Close the card to continue your problem.

**[Math puzzles](docs/problem-practice.md#math-puzzles).** Open Practice and choose Math puzzles, or [go directly to the puzzles](https://javaquasar.github.io/math-for-kids/practice/puzzles/). Compare pairs and roles, swap two objects and discover when the order changes the answer. Mark and revise a logic grid to find the only assignment that fits the clues. Cut a figure into two pieces, turn them and fit them into a new outline. See the [D30–D32 plan](docs/divisibility-development-plan.md#math-workshop).

**W14 pilot review is open.** [M4 reached Pages](docs/m5-session-review.md#published-build). The [M5 review](docs/m5-session-review.md) still needs real first visits and delayed returns, physical device checks, assistive technology sessions and human editorial review.

For a two-visit session, use the [blank observation sheet](docs/pilot-observation.md). Open the printable adult guide from a local checkout in the child's chosen language — [Ukrainian](tools/pilot/uk.html), [Russian](tools/pilot/ru.html) or [English](tools/pilot/en.html). Keep completed paper copies private and outside Git.

See the [experience audit](docs/experience-audit.md) and [improvement plan](docs/improvement-plan.md#5-decide-with-learners) for the pilot decisions.

The [teaching audit](docs/methodology-audit.md) examines what the 15 skills actually measure. The [proposed work](docs/methodology-plan.md) starts with two reproducible issues in how the site handles previously seen answers.

[Open the pilot](https://javaquasar.github.io/math-for-kids/) · [Check GitHub Actions](https://github.com/javaquasar/math-for-kids/actions/workflows/delivery.yml)

The first visit starts with a language choice. Confirming it opens the requested activity or Today. Garden club uses newly authored examples. The [W15 scope](docs/implementation-roadmap.md#separate-collection-import) covers adaptations only. Pull requests verify the proposed change. A passing current push to `main` publishes the same tested client to GitHub Pages and checks the hosted revision. See the [release path](docs/deployment.md#release-path).

## Two visits with a learner

Use the [W43 adult guide](docs/return-and-transfer.md) to choose one question for two visits. Open a local sheet in [Ukrainian](tools/visits/uk.html), [Russian](tools/visits/ru.html) or [English](tools/visits/en.html) with the adjacent stylesheet. Print the chosen pair. Keep the notes private. The public site does not include these sheets. Learner observations remain open.

## Run locally

Use Node 24.6.0 and npm 11.6.1. From a clean checkout run the following commands.

```sh
npm ci
npx playwright install chromium --only-shell
npm run verify
npm run preview
```

Open `http://127.0.0.1:4173/math-for-kids/`. For live development run `npm run dev` and follow the Vite URL with the project prefix. See [local commands](docs/deployment.md#local-commands) for the individual checks and Linux setup.

## Diagrams

- [Specification map](docs/architecture.md#how-the-specifications-fit-together), [site navigation](docs/information-architecture.md#navigation-map) and [record relationships](docs/data-model.md#relationships) connect the learner experience to delivery.

- [Learning flow](docs/architecture.md#learning-flow) follows a learner from core concepts to independent practice, review, and challenges.
- [Component diagram](docs/architecture.md#component-diagram) shows how the interface, learning and math engines, content, and storage work together.
- [Pilot diagrams](docs/learning-architecture.md#concept-map) cover prerequisites, [content relationships](docs/learning-architecture.md#content-relationships), the [lesson journey](docs/learning-architecture.md#lesson-journey), [review decisions](docs/learning-architecture.md#review-decisions), and [saving an attempt](docs/learning-architecture.md#recording-an-attempt).
- [Design diagrams](docs/design-system.md#layout-and-focus) show reading order, [help and retry paths](docs/design-system.md#help-and-feedback), and [localized illustrations](docs/design-system.md#languages-and-illustrations).
- [Card diagrams](docs/learning-cards.md#entry-and-navigation) cover navigation, [help and return](docs/learning-cards.md#help-and-return), [media references](docs/learning-cards.md#content-and-media) and [publication checks](docs/learning-cards.md#publication-checks).
- [Model diagrams](docs/interactive-models.md#calculation-and-controls) show guided sharing, [learning modes](docs/interactive-models.md#learning-modes), [component responsibilities](docs/interactive-models.md#component-responsibilities) and [rapid input during motion](docs/interactive-models.md#state-and-interruption).

## Project documents

Start with the [W44 library audit](docs/library-quality-audit.md) for the findings across all 123 problems. Look up a problem in the [review register](docs/library-audit-register.md) or use the [W45 skill map](docs/library-skill-map.md) to see what the problem asks the learner to do, what helps and how it relates to other activities. The [development plan](docs/library-quality-plan.md) tracks the [published W45 clarifications](docs/deployment.md#w45-publication-record), the [published W46 feedback changes](docs/deployment.md#w46-publication-record), the [published W47 visual aids](docs/deployment.md#w47-publication-record), the [published W48 drawing fixes](docs/deployment.md#w48-publication-record) and the [open device checks](docs/library-access.md). For a future problem, use the [W49 admission worksheet](docs/library-admission.md#intake-worksheet) to decide whether it needs its own identity, belongs under a solved problem or needs revision.

When editing the library, follow the [W50 release checks](docs/library-release-checks.md). Run the focused content and library checks first, then verify the packaged client. The release requires all three complete editions.

The [W51 release](docs/deployment.md#w51-publication-record) adds **Subject** to the [library catalogue](docs/problem-practice.md#problem-library). Try **What are the chances?** for M118 or **Letters for digits** for a cryptarithm. The eight primary topics still determine mixed sets. The [W52 release](docs/deployment.md#w52-publication-record) includes [two activities](docs/problem-practice.md#trying-a-square-or-a-letter-puzzle) for testing a solution. Search for **M003** to arrange a magic square or **M038** to give each letter a digit. Check a trial, undo a change and leave the final answer for the learner.

In the [published W53 activities](docs/problem-practice.md#building-a-complete-list), try packing 90 rolls in **M064** or building products from four different primes in **M072**. A child can check one entry and then ask whether the list covers every possibility.

The [published W54 weighing planner](docs/problem-practice.md#planning-balance-comparisons) opens inside **M028**. Choose what to put on the scale and decide what to try next for each possible reading. Check whether the plan always finds the odd tile.

The [W55 release](docs/deployment.md#w55-publication-record) includes [geometry activities](docs/problem-practice.md#cutting-and-assembling-shapes) that let a child cut a square and measure a new rectangle in **M100**, then explore how cuts from the centre divide a square in **M109**. The original drawing and the ordinary answer stay available.

The [W56 release](docs/deployment.md#w56-publication-record) adds [game and network activities](docs/problem-practice.md#testing-a-strategy-and-drawing-a-network). Play both sides of **M013** or **M119**, then test a plan against every move the other player could make. What changes when taking the last object wins? In **M022**, join nine markers with paths and try to reduce the number of markers with even counts.

The [W57 release](docs/deployment.md#w57-publication-record) adds a [probability experiment](docs/problem-practice.md#comparing-draws-with-all-possible-pairs) to **M118**. How often will two tiles differ in both number and shape? Draw a pair, try ten more draws and compare the results with your own list of all possible pairs.

The [W58 release](docs/deployment.md#w58-publication-record) adds [walkthroughs](docs/problem-practice.md#building-an-argument) to three problems. Try **M075**. Finding one pair of stops that works is a start. How can you be sure every ticket has such a pair? Follow one step at a time or try your own explanation first. In **M022**, explain why a smaller count is impossible. In **M118**, explain why the next few draws might give a different percentage. The site checks your choice or number. You can compare your own reasoning with the solution.

The [W59 release](docs/deployment.md#w59-publication-record) adds two [related examples](docs/problem-practice.md#related-examples) to **M068**. Solve the problem or open its solution. Choose **Try a related example**. How many tiles could you draw without getting three of the same shape if the box held only four shapes? Go back to five shapes and try to avoid even a pair. Each time, enter the smallest number of draws that guarantees a match. Switch between examples to compare your answers during this visit.

The [W60 teaching and usability audit](docs/library-teaching-usability-audit.md) follows the published library from choosing a subject to revising an answer and returning to related work. See which actions keep a drawing, a list or an explanation and which start over. The [two-visit questions](docs/library-teaching-usability-audit.md#questions-for-two-visits) still need learner observations.

The [W61 and W62 release](docs/deployment.md#w61-and-w62-publication-record) addresses the first two findings. [W61](docs/problem-practice.md#correcting-an-answer-or-starting-over) separates fixing an answer from starting the problem over. [W62](docs/problem-practice.md#finding-a-work-area) helps a learner find a game or experiment hidden by the Activity filter while keeping the search. The [W63 release](docs/deployment.md#w63-publication-record) returns the learner to the move identified by a [strategy check](docs/problem-practice.md#testing-a-strategy-and-drawing-a-network). The [W64 release](docs/deployment.md#w64-publication-record) explains when [example answers](docs/problem-practice.md#related-examples) disappear. The [W65 release](docs/deployment.md#w65-publication-record) clarifies the [English weighing hint](docs/problem-practice.md#planning-balance-comparisons) and gives five problems a neutral subject label in all three languages.

The [site audit after W65](docs/site-audit-w65.md) follows the learner across lessons, checks, practice and return visits. The **local W66–W68 candidate** explains how the [glossary](docs/language-selection.md#glossary-and-term-practice) can help with several word cards, removes a [C09 wording cue](docs/learning-cards.md#early-contrasts) and separates [correcting a puzzle](docs/problem-practice.md#math-puzzles) from clearing it. The [plan](docs/site-development-plan-w65.md) and [checks](docs/quality-assurance.md#checks-after-w65) also cover eight proposals for W69–W76.

- [Stage 1 learning architecture](docs/learning-architecture.md) maps the pilot curriculum to assessed skills and follows [one learner across several days](docs/learning-architecture.md#worked-learner-journey).
- [Stage 2 design system](docs/design-system.md) shows a [lesson](docs/design-system.md#lesson), [recall card](docs/design-system.md#recall) and [worked solution](docs/design-system.md#worked-solution) on phone and tablet. See the [visual foundations](docs/design-system.md#visual-foundations) and [rule examples](docs/design-system.md#three-visual-models).
- [Stage 3 learning cards](docs/learning-cards.md) pairs [seven questions with their visual explanations](docs/learning-cards.md#seven-visual-examples) and specifies [all 15 pilot checks](docs/learning-cards.md#check-inventory).
- [Stage 4 interactive models](docs/interactive-models.md) illustrates [sharing](docs/interactive-models.md#division-model), [factor pairs](docs/interactive-models.md#factor-pair-model) and [divisibility by three](docs/interactive-models.md#divisibility-model). See [what stays hidden on each card](docs/interactive-models.md#card-visibility).
- [Stage 5 language selection](docs/language-selection.md) shows [first use](docs/language-selection.md#first-visit-and-return), [one lesson in three separate sessions](docs/language-selection.md#one-lesson-in-three-separate-sessions), [a switch with a draft](docs/language-selection.md#switch-and-return) and [glossary help during recall](docs/language-selection.md#glossary-and-term-practice).
- [Stage 6 spaced repetition](docs/spaced-repetition.md) shows [Today](docs/spaced-repetition.md#today), [a missed word returning](docs/spaced-repetition.md#after-a-miss), [the calendar](docs/spaced-repetition.md#review-decisions) and [recovery after a failed save](docs/spaced-repetition.md#saving-and-recovery).
- [Stage 7 problem practice](docs/problem-practice.md) follows the Garden club set from [search](docs/problem-practice.md#find-a-problem) to [a problem with two required pictures](docs/problem-practice.md#read-the-problem-with-its-figures), [visual help](docs/problem-practice.md#hints-and-visual-rules) and [comparison with a worked solution](docs/problem-practice.md#comparing-an-explanation).
- [Stage 8 progress and motivation](docs/progress-and-motivation.md) connects [the skill map](docs/progress-and-motivation.md#skill-map) to [a review and return](docs/progress-and-motivation.md#review-and-return), [earned achievements](docs/progress-and-motivation.md#achievements) and [the pilot observation guide](docs/progress-and-motivation.md#pilot-observation).
- [Architecture](docs/architecture.md) covers the learning experience, content relationships, visual design, and review model. See [reusable cards and models](docs/architecture.md#reusable-cards-and-models) and [term practice](docs/architecture.md#term-practice).
- [Technology stack](docs/technology-stack.md) maps the selected tools to their responsibilities.
- [ADR 0004](docs/adr/0004-foundation-practice.md) defines which problems appear in First steps and how the library grows to 123 entries.
- [ADR 0003](docs/adr/0003-related-library-cases.md) explains how new problems keep existing IDs and saved work intact.
- [ADR 0001](docs/adr/0001-pilot-technology-stack.md) explains the pilot stack decision, trade-offs, and reasons to revisit it.
- [Implementation plan](docs/implementation-plan.md) defines nine milestones and their acceptance criteria.
- [Agent instructions](AGENTS.md) record the project-wide rules. Write documentation and plans in English.

The analyzed problem collection and its media stay outside this repository until the owner requests a separate import.
