# Information architecture

This document maps the six [learner areas](architecture.md#learner-experience) to screens and return paths. The Learn and Review detail routes follow the [card entry contract](learning-cards.md#entry-and-navigation). Other paths and the navigation arrangement are proposed pilot defaults. The layouts below describe information order. Use the [design system](design-system.md#layout-and-focus) for appearance and focus behavior.

## Published walkthrough

W13 adds [My progress](progress-and-motivation.md#my-progress) to the [shared destinations](deployment.md#paths-and-direct-visits) for all three languages. Today opens at `/` above the workbook cover. Review shares the same queue and keeps the catalogue available. The globe and Settings open the language chooser. Settings also controls motion. The wider navigation map below describes the full pilot.

| Address | What opens | Return without a caller |
| --- | --- | --- |
| [Today](https://javaquasar.github.io/math-for-kids/) | Resolve pending work, resume, start review or choose a lesson. The workbook preview remains below. | Home |
| [Learn](https://javaquasar.github.io/math-for-kids/learn/) | Topic map with direct links to all three lessons and the reference library | Today |
| [Terms and rules](https://javaquasar.github.io/math-for-kids/reference/) | Search and filter ten terms and five rules in the active language | Learn |
| [Term detail](https://javaquasar.github.io/math-for-kids/reference/term/remainder/) and [rule detail](https://javaquasar.github.io/math-for-kids/reference/rule/R5/) | Definition or rule, illustration and example. R2 retains its original lesson route. | Terms and rules |
| [Equal groups and patterns](https://javaquasar.github.io/math-for-kids/topics/divisibility/) | Topic goal, suggested background and a lesson link | Learn |
| [Sharing](https://javaquasar.github.io/math-for-kids/learn/sharing/another-round/) | Sharing lab with a link to C05, study S, expandable remainder rule and a decision about stopping in C04 | Topic |
| [Arrays](https://javaquasar.github.io/math-for-kids/learn/arrays/rows-and-tiles/) | Arrange tiles, verify a frame and open C10 from the lab. Study four terms and two rules or try C07–C11 | Learn |
| [Digits](https://javaquasar.github.io/math-for-kids/learn/digits/adding-digits/) | Change one place and open C12 from the lab. Compare 105 and 115, study two terms and the test for three or try C12–C15 | Learn |
| [Review](https://javaquasar.github.io/math-for-kids/review/) | The same eligible round as Today and fifteen numbered cards grouped by lesson | Today |
| [C01](https://javaquasar.github.io/math-for-kids/review/C01/) through [C15](https://javaquasar.github.io/math-for-kids/review/C15/) | A picture, manual working on C05, C10 and C12, an explicit check, optional help and a second case when available | Review |
| [C04](https://javaquasar.github.io/math-for-kids/review/C04/) | Checkable cases with a clue, replay and a return to the caller | Review |
| [R2](https://javaquasar.github.io/math-for-kids/reference/rule/R2/) | The remainder rule with study S | Sharing |
| Practice · `/practice` | Open the problem library when installed, math puzzles, arithmetic terminology or divisibility practice. [Return to a mixed library set](#returning-to-a-library-set) when one is active. Filter Garden problems by topic, set and pictures. | Today |
| [Problem library](problem-practice.md#problem-library) · `/practice/library/` | Search the optional catalogue by number or wording. Filter by topic, level and illustrations. Open one problem, check an answer and compare the reasoning. Choose a [mixed set](problem-practice.md#mixed-library-sets), revisit [one saved problem](problem-practice.md#a-problem-for-next-time) or explore [three creative investigations](problem-practice.md#creative-mathematics). Each option is independent of the catalogue filters. | Return to filtered results or to Practice. Restore the current case on reload. |
| [Math puzzles](problem-practice.md#math-puzzles) · `/practice/puzzles/` | Choose a topic and puzzle, try an answer, ask for a hint or inspect a worked solution. Restore saved work on reload. | Return to Practice. Restore the launch link when returning to the same catalogue visit. |
| [Divisibility tests](problem-practice.md#divisibility-practice) · `/practice/divisibility/` | Start in Practice or resume the last activity. Open the [activity picker](problem-practice.md#choosing-an-activity-and-returning) to see all eight choices. **To the task** bypasses settings. [Practice after a mistake](problem-practice.md#d10--practice-after-a-mistake) stays within Mixed divisibility tests. | Restore the invoking link in Practice or Digits, with the heading as a fallback. |
| Garden club · `/collections/garden-club` | All three entries in authored order, including entries outside the query | Practice |
| `/problems/P01`, `/problems/P02`, `/problems/P03` | One problem and its required context. Restore a compatible local draft. | Practice |
| Challenges · `/challenges` | Continue an explanation or exact-fit task, or find related practice | Practice |
| My progress · `/progress/` | Expand Sharing, Arrays or Digits to find the 15 skills and their next opportunities | Today |
| Skill details · `/progress/skills/s01/` through `/progress/skills/s15/` | Recent confirmed results, method, next action and earned achievements for one skill | My progress |

```mermaid
flowchart LR
    Today --> Learn
    Today --> Review
    Today --> Cover
    Today --> Progress[My progress]
    Progress --> Skill[Skill detail]
    Skill -->|Review a ready skill| Review
    Review -.->|Return on request| Skill
    Practice --> Garden[Garden club]
    Practice --> Problems[Problem view]
    Garden --> Problems
    Challenges --> Problems
    Problems -->|P01 rule detour| R2
    R2 -->|Return to the draft| Problems
    Cover --> Learn
    Learn --> Topic
    Learn --> Sharing
    Topic --> Sharing
    Sharing -->|Explain when to stop| C04
    Sharing -->|Find how many are left| C05
    C05 -->|Return to the same arrangement| Sharing
    Learn --> Arrays
    Learn --> Digits
    Review --> C04
    Review --> Cards[Other review cards]
    Sharing --> Cards
    Arrays -->|Arrays lab| C10
    C10 -->|Return to the same frame| Arrays
    Digits -->|Digits lab| C12
    C12 -->|Return to the same numeral| Digits
    Arrays --> Cards
    Digits --> Cards
    Cards -->|See the lesson| Notes[Matching lesson]
    Notes -->|Back to card| Cards
    C04 -->|Hint then See the rule| R2
    R2 -->|Return to the choice| C04
    C04 -.->|From lesson| Sharing
    C04 -.->|From list or direct link| Review
```

A visit records the caller and invoking link in the current browser session. Back restores that link, the open rule and the scroll position. A direct visit has a safe parent. Reload restores the requested screen and checks for a compatible saved draft in the active language. URLs contain no learner response. The [help flow](learning-cards.md#working-c04-card) restores the active choice and clue after a rule detour. The [W06 return checks](quality-assurance.md#first-lesson-audit) cover browser history, text enlargement and a change of case. A matching entry restores the saved control and adjusts the scroll only if needed. A stale entry focuses the current heading. The tab title stays neutral through both questions, results and replay.

[Garden club navigation](problem-practice.md#routes-and-return) keeps the outer calling list while a rule is open. From a filtered catalogue, open the full set, enter P01 and visit R2. Return first to the response, then the original entry, then the focused result with the query intact. Opening P02 later from Challenges changes the return destination while retaining the same work. A direct problem link uses Practice as its parent.

[Return from a skill review](progress-and-motivation.md#review-and-return) to the selected skill or continue the current round. Keep the original lesson expanded when returning to the map. Restore the row and scroll anchor, or focus the lesson heading if the row is no longer visible. Opening a detail directly must offer a route back to the overview.

![Review groups the 15 cards by lesson](assets/w07/review.png)

![Original W04 Sharing step at 360 CSS pixels](assets/w04/sharing.png)

![Interactive C04 prompt at 1080 CSS pixels](assets/w05/card.png)

The [earlier W04 prompt](assets/w04/card.png) records the original navigation preview.

## Navigation map

```mermaid
flowchart TD
    Start[Open the site] --> Today[Today]
    Today --> Learn[Learn]
    Today --> Review[Review]
    Today --> Practice[Practice]
    Today --> Progress[My progress]
    Learn --> Topic[Topic overview]
    Topic --> Lesson[Lesson step]
    Topic --> Reference[Terms and rules]
    Review --> Check[Card]
    Lesson --> Check
    Practice --> Set[Collection]
    Practice --> Challenge[Challenges]
    Set --> Problem[Problem]
    Challenge --> Problem
    Progress --> Skill[Skill detail]
    Skill --> Check
    Skill --> Lesson
    Problem --> Reference
    Check --> Reference
```

The map shows discovery paths. A direct link can enter any published detail screen. The active area stays visible while navigating inside it. Today is the home screen. Challenges has a dedicated address and an entry in Practice. Settings is available from the shared header. Terms and rules are available from Learn and from the current activity.

**Wide layout.** Keep Today, Learn, Review, Practice, Challenges and My progress in the navigation rail. Put the language control and Settings in the header. In a focused activity, keep Back, language and Pause close to the work.

**Narrow layout.** Use a labeled navigation menu for the six areas. Keep the current area and the main action visible. Stack the diagram, response and actions vertically. Never require opening the menu to request help or return from an explanation.

On the divisibility workbook page at widths up to and including `44rem`, **Menu** opens the five main navigation links. Pressing Escape within the open navigation closes it and returns focus to **Menu**. The home link and **To the task** remain available with the menu closed.

## Screen contracts

In the [Stage 3 entry flow](improvement-plan.md#3-shorten-the-route-from-the-question-to-the-answer), offer a single primary first lesson action on Today and on empty Review. Leave the cover link, catalogue and option to finish available. Opening Sharing starts no round. Return to the invoking link on Today, Review, Learn or the topic when known. A direct lesson visit uses the parent in the [route table](#published-walkthrough).

Keep the neutral **Terms and rules** link near the Learn heading. Within Sharing, move focus to the model, guided explanation, terms or practice without leaving the lesson. Preserve the current arrangement, drafts and help. The practice list includes C01–C06. A learner returning from C04 or C05 should reach the link they used, whether in a section or in the list.

| Screen and proposed path | First content and main action | Empty state or recovery |
| --- | --- | --- |
| Today · `/` | Resolve a pending save first, then resume unfinished work or start eligible review. | On first use, offer Sharing. With nothing due, offer exploration or finish for today. |
| Topic map · `/learn` | Show available topics, their connections and a direct link to terms and rules. Open a topic. | Show only published topics in this language. Explain an unavailable link. |
| Topic · `/topics/:topicId` | Show the goal, suggested prerequisites, lesson order and associated terms. Continue or choose a lesson. | Let the child revisit a prerequisite without locking the chosen lesson. |
| Lesson · `/learn/:lessonId/:stepId` | Show one step, picture and control. Advance, try a fresh card or ask for help. | If the step has retired, offer the closest valid entry in that lesson. |
| Terms and rules · `/reference` | Browse by topic and type. Open a definition, visual explanation or rule condition. | Clear a filter with no results. Keep the selected language. |
| Reference detail · `/reference/:kind/:id` | Use a term or rule ID. Show its diagram, explanation and example. Return to the caller. | For an unavailable explanation, keep the original activity and offer an available same-language alternative. |
| Review · `/review` | Offer the same eligible work as Today and keep the practice list available. | On first use, suggest Sharing. Keep stopping easy and preserve an active round’s lesson. |
| Card · `/review/:cardId` | Show one cue, one response and help. Check the answer. | On an invalid ID, offer Review. On an incomplete case, keep the draft and prevent scoring. |
| Problem catalogue · `/practice` | Offer [direct practice choices](#practice-choices) and Garden search. Open a problem or an ordered set. | Keep the query and offer to clear filters. |
| Collection · `/collections/:collectionId` | Show set title, ordered entries and current position. Continue or choose one. | Mark an unavailable entry in place. Preserve the order of the rest. |
| Problem · `/problems/:problemId` | Keep the condition, figures and response in reading order. Offer help and check or self-assess. | Preserve work on a missing required figure. Offer retry or return to the same list. |
| Challenges · `/challenges` | Show harder applications and the skill each one develops. Open the shared problem screen. | Offer related practice when no challenge is ready. |
| My progress · `/progress` | Separate mathematical skills from terms in this language. Show a next review and a link to practise. | With no evidence, suggest a first lesson. Unknown skill status is distinct from a failed check. |
| Skill detail · `/progress/skills/:key/` | Resolve a public key from `s01` through `s15`. Show recent evidence, assessment method and the next action. | Preserve the caller through a review. For a retired skill offer the original lesson or My progress. |
| Settings · `/settings` | Show the single language choice, motion preference and where progress is stored. Return to the caller. | An unavailable variant offers a choice to stay or choose another activity. Preserve the previous state. |

Use the same stable problem address from Practice, Challenges and a collection. The entry context determines the return destination and collection position. The problem retains one identity. See the [Garden club walkthrough](problem-practice.md#one-set-and-several-entry-points) for the return path through an ordered set, a problem and a rule. The full set preserves unavailable entry positions even when search omits them.

## Screen layouts

These compact wireframes specify the first reading pass. Each bracket represents an action. Show the applicable action for the current state. The longer lists remain below the main task.

```text
TODAY                              TOPIC
Current language     [Settings]    [Back]        Topic name
One reason to return               What I will learn
[Resume / Review / Choose topic]   [Continue lesson]
Next review or completion          Lesson sequence
[Explore topics]                   [Terms and rules]

LESSON OR CARD                     REFERENCE OPENED FROM A CARD
[Back]   Step   [Language] [Pause] [Return to my card]
Question or prediction             Term or rule
Picture and nearby labels          Picture and definition
Response or model controls         Example and condition
[Get a hint]       [Check]         [Return to my card]

TOPIC MAP                          DAILY REVIEW
Current topic and related topics   Why this skill is due
[Open topic]                       [Resume / Start review]
[Browse terms and rules]           [Finish for today]

PROBLEM                            SETTINGS
[Back to set]   Item position      [Back to activity]
Condition and figures in order     Language for this session
Draft response                     Motion preference
[Get a hint]       [Check]         Where progress is stored

PRACTICE                           MY PROGRESS
Search and filters                 Skills I have practised
Current set and position           Words in my language
[Open problem]                     What comes next and why
[Challenges]                       [Practise this skill]
```

For the interaction itself, compare the [lesson and worked solution](design-system.md#one-idea-across-three-screens), [card pairs](learning-cards.md#seven-visual-examples) and [independent phone prompts](interactive-models.md#card-visibility). See [Today](spaced-repetition.md#today), [review feedback](spaced-repetition.md#after-a-miss) and [pause and finish](spaced-repetition.md#pause-and-finish) for daily review states. See [the catalogue](problem-practice.md#find-a-problem) and [the two-figure layout](problem-practice.md#read-the-problem-with-its-figures) for practice. See [My progress](progress-and-motivation.md#my-progress) and [skill details](progress-and-motivation.md#review-and-return) for returning learners. See the [navigation studies](#navigation-studies) for topic selection, the reference library and Settings.

### Practice choices

The [W38 Practice page](implementation-roadmap.md#practice-navigation) opens at the Practice heading. Choose an activity directly or move to the Garden search field on the same page. Each activity keeps its existing address. An in-page jump must preserve the current filters. A Garden failure must leave the other destinations usable. Omit the library choice when the package deliberately excludes it.

Keep short paths, examples and the workshop below the choices. On return, restore the originating control and its position for the same visit. Use the heading for a fresh entry. Garden and Library each name the collection in the visible search label. An empty list offers a reset within its own collection.

A delayed catalogue response can arrive while a child is choosing something else. Transfer focus from the waiting section only while it still has focus. Leave focus alone if the child has moved on.

```mermaid
flowchart TD
    Start[Practice heading] --> Choose[Activity choices]
    Choose -->|Open an activity| Page[Activity heading]
    Page -->|Return| Origin[Original choice and position]
    Choose -->|Find a Garden problem| Garden{Catalogue status}
    Garden -->|Ready| Field[Garden search field]
    Garden -->|Loading| Wait[Focus the waiting section]
    Wait -->|Still focused| Result{Request outcome}
    Wait -->|Moved away| Stay[Keep the new focus]
    Result -->|Ready| Field
    Result -->|Failed| Retry[Retry button]
    Garden -->|Failed| Retry
    Retry -->|Loaded| Field
```

When a child returns from the compact site menu, focus the visible Menu button if the original link is now hidden. Escape closes an open menu and returns focus to its button. Returning from an activity keeps the menu closed. See [QA37](quality-assurance.md#choosing-an-activity-on-practice) for the navigation checks and measurements.

### Returning to a library set

The [audit](site-audit.md#a7--resuming-optional-work-is-a-separate-task) found the same English label on three activities. Use the activity names below in English and the matching local words in the other editions. Show only the selected language.

| Activity | What varies |
| --- | --- |
| [Mixed-topic library set](problem-practice.md#mixed-library-sets) | Two or three topics selected by the learner |
| [Mixed divisibility tests](problem-practice.md#d6--mixed-practice) | The divisors and the rule to explain |
| [Mixed arithmetic operations](#arithmetic-terminology) | The operation and which part of the expression to name or select |

[W41](implementation-roadmap.md#return-to-a-mixed-library-set) keeps the five [Practice choices](#practice-choices) in place. A child who was working on a mixed-topic set can take one extra link straight back to their place. Keep the catalogue accessible. The wording identifies the library and gives the position in the set. For example, “Library · mixed topics” and “Problem 3 of 4” identify a location. The position gives no score and makes no claim about how many problems the learner has solved.

```mermaid
flowchart TD
    P[Practice] --> B[Browse the library]
    P -->|Active library set| R[Return to the set]
    R -->|Problem was open| Q[Same problem and draft]
    R -->|Overview was open| O[Overview with marked position]
    Q --> O
    O -->|Leave the set| C[Catalogue]
    C -->|Choose to resume| O
    B --> C
    C -->|If saved separately| L[Problem chosen for later]
```

On the way into an open problem, move keyboard focus to its heading. When returning to Practice, restore the control that opened the library. If the set is no longer active, use the library entry. If the library is absent, use the Practice heading. A delayed response must respect any focus movement the learner has already made.

Someone who left the set for the catalogue can still resume it from there. Keep the separate [problem saved for later](problem-practice.md#a-problem-for-next-time) in the library. A due card retains its usual place on Today and Review. See [QA40](quality-assurance.md#return-to-a-library-set) for return and privacy checks.

## Return and recovery

[First visit and return](language-selection.md#first-visit-and-return) applies to both home and direct links. Hold the requested destination through initial language confirmation. The header and Settings open the same chooser. On cancellation return focus to the opener. During a [language change](language-selection.md#switch-and-return), preserve the caller behind a reference entry. If the destination cannot be opened, offer a safe way back before leaving the current view.

1. **Enter.** Capture the originating route, focused control, list position and active filters. A lesson launch also keeps the exact step. A deep link without an origin uses its parent area.
2. **Leave temporarily.** Save the case, quantities, selection, draft, clue history and disclosure status before opening help, a reference or Settings. The destination has a visible return action. Browser Back follows the same path.
3. **Return.** Resolve the same revision and selected language. Restore the draft and focus. A glossary entry that exposed the answer affects assistance on that case. Navigation alone creates no attempt.
4. **Finish.** Return to the initiating lesson, list or session. Preserve the item position. A fresh case clears previous markings and responses while retaining the relevant skill.
5. **Recover.** A stale link offers its parent and a valid next action. A missing required variant stays unavailable. Never fill a language gap with another locale. A failed save keeps the original event and permits retry.

Before Stage 6, guarantee in-session return and correct routing after refresh. Stage 6 adds durable drafts and recovery after a browser restart. Keep learner text, assessed answers and disclosure flags out of shared URLs. These paths are logical, relative to the project root. [GitHub Pages delivery](deployment.md#paths-and-direct-visits) maps published paths to static entries under `/math-for-kids/` and keeps real assets separate. An unknown direct path gets a 404 with a return link. An in-app unknown ID uses the recovery state above.

## Walkthroughs to verify

- **Daily review** — Resume from Today after one intervening skill. Complete another, revisit the missed word on a fresh case and stop. Return through Review and check that both routes reflect the same saved history. See [the queue](spaced-repetition.md#building-the-queue).
- **First visit** — Confirm a language, open Today, choose the pilot topic, enter Sharing, try C04, ask for help and return to the same step.
- **Returning learner** — Resume one pending case. Finish it, then review the next due skill. Pause before submitting and confirm that the previous step and current draft remain distinct.
- **Reference from practice** — Open a filtered set, visit a problem, read a visual rule and return twice. First restore the response, then restore the filtered list with the same item focused.
- **Skill return** — Open a word from My progress, review a fresh case and return to the focused skill. Verify the updated date, unchanged mathematics history and [answer-safe labels](progress-and-motivation.md#language-and-privacy). An achievement opens its skill without scoring it.
- **Language switch** — Change language with a partial term answer. Keep equivalent quantities and load only the new locale's draft. Returning restores the previous word. A missing variant never displays a mixed card.

## Navigation studies

These are static studies for the proposed routes. The phone states show focused tasks. Wider studies show the content area inside the shell. Preserve the [design system](design-system.md) focus order and touch targets. At 320 CSS px or enlarged text, stack columns, wrap labels and allow vertical scrolling. Never hide Back behind a hover action.

| Surface | Work item | Evidence |
| --- | --- | --- |
| Topic map and topic detail | W04 | QA02 and QA04 including direct entry, unpublished topic, Back and focus |
| Terms and rules | W05 for the R2 detour, W10 for browsing and language changes | QA06 A and QA09 including missing explanation, empty filters and disclosure |
| Settings | W02 for motion, W10 for the chooser and W11 for persistence | QA02, QA09 and QA11 including cancellation, interrupted save and reload |

### Find a lesson

![Tablet topic view showing equal sharing, three lesson links and a way to open terms and rules.](assets/navigation/learn.png)

![Phone screens for choosing the topic, opening one of three lessons and recovering from an unavailable topic.](assets/navigation/topic.png)

Use the same stable topic ID for the neutral display title “Equal groups and patterns”. The overview opens the topic or a specific published lesson. Suggest Sharing first and keep the other lessons available. With a single topic the overview still offers the library. If none are available, explain the missing edition and offer an explicit language choice. On a stale link preserve the caller and any valid draft. Only claim a place was kept if a valid origin exists.

### Visual arithmetic guides

Open either guide directly from Learn or from Terms and rules. Each guide has its own address under the project prefix. The two pages are available even when the optional problem library is absent. Use the same language as the current lesson throughout.

| Destination | A question to start with | What to look at |
| --- | --- | --- |
| `/reference/divisibility/` | How can I tell whether 336 divides evenly by 12? | Both tests must work. The digit sum is 12, which is divisible by 3. The last two digits form 36, which is divisible by 4. Compare 318, then try a number of your own. |
| `/reference/operations/` | In a sharing problem, which number tells me how much each group gets? | Match each number to its label and to the picture. Compare 12 shared among three groups with 14 shared among three groups. What changes? |

**Find a divisibility test.** Pick a divisor in the overview to jump to its examples. From a card, return to the overview or try that divisor with your own number. Enter up to 12 digits and choose a single test or one of the eight sets. Compare an example that works with one that fails. The guide covers every single divisor in the workbook and adds the special case of 1. For a different positive divisor, check whether making equal groups leaves zero objects outside.

| Look at | Divisors | A useful contrast |
| --- | --- | --- |
| The whole number | 1 | Every whole number is divisible by 1. Zero can be divided by every positive divisor. Division by zero is undefined. |
| The last digit | 2, 5, 10 | Both 35 and 40 pass the test for 5. Only 40 passes the test for 10. |
| The last two or three digits | 4, 25, 50, 100, 8 | In 1,008 the ending 008 has value 8. Keep the zeros visible. |
| The sum of the digits | 3, 9 | The sum for 123 is 6, enough for 3 but insufficient for 9. |
| Two tests together | 6, 12, 15, 20 | For 20 check 4 and 5. Passing just one test does not suffice. |
| A repeated reduction | 7 | For 203, compare 20 with twice 3. The difference is 14. |
| Two alternating groups of digits | 11 | For 121 the two sums are equal. A difference of zero passes. |

The eight workbook combinations require every listed test to pass. Both 36 and 48 are divisible by 4 and 6. Requiring divisibility by their product, 24, would incorrectly exclude 36.

**Name the parts of an operation.** Choose an operation, then select a labelled number to highlight its role. For division, switch between the two examples to compare the leftovers. Find the same quantity in the picture. Use the terms in the active edition. The English vocabulary below identifies the mathematical roles for authors.

| Action | Roles in reading order | What the picture should explain |
| --- | --- | --- |
| Addition | Addend, addend, sum | Two parts form a total. |
| Subtraction | Minuend, subtrahend, difference | Start with the whole quantity and remove a part. |
| Multiplication | Factor, factor, product | Equal groups give the total. |
| Exact division | Dividend, divisor, quotient | Every item has a place. The remainder is zero. |
| Division with a remainder | Dividend, divisor, whole-number quotient, remainder | Rebuild the dividend from full groups and leftovers. For 14 objects and three groups, `14 = 3 × 4 + 2` and `0 ≤ 2 < 3`. |

A number can have a different name in another operation. For example, 12 is the product in `3 × 4 = 12` and the dividend in `12 ÷ 3 = 4`. Ask the child to explain what 3 means in each picture. Keep the guides open for exploration without creating an assessed attempt. Apply the [lookup warning](language-selection.md#glossary-and-term-practice) before a reference supplies a protected recall word.

### Factor and multiple

[W28](interactive-models.md#equal-rows-and-multiples) adds a comparison to three places in the existing reference. The list still contains ten terms and five rules.

| Entry | How to reach the comparison |
| --- | --- |
| `/reference/operations/` | Choose Multiplication. The original picture of three rows of four and its selectable labels remain available. |
| `/reference/term/factor/` | Open Factor in Terms and rules. Explore equal rows after the existing study example. |
| `/reference/term/multiple/` | Open Multiple and choose the option to compare equal rows. Keep this option neutral so that the initial entry cannot supply the name being recalled on C11. |

A learner can change the total or the number of tiles in each row independently. Invite the learner to predict which totals fit before trying the new row size. The example uses the selected language. A pending recall of the protected word still requires the [lookup decision](language-selection.md#glossary-and-term-practice).

### Arithmetic terminology

Open `/practice/terminology/` from Practice or the [operations guide](#visual-arithmetic-guides). Choose one operation or a mix. Division includes exact sharing and sharing with leftovers. The table above gives 16 positions across five kinds of example. Each position can be practised in both directions.

The two question types alternate. Addition, subtraction and multiplication each take six questions, so a learner sees both directions for every position in one round. Division takes seven questions. Play again to reverse the direction for each position. The mixed arithmetic round visits all four operations in short rounds of six. Replaying changes the numbers.

| Direction | Example | What the learner does |
| --- | --- | --- |
| Name a number | In `13 − 5 = 8`, the 5 is marked. | Type “subtrahend”. The prompt identifies 5 visually and in words without naming its role. |
| Find a number | In `13 − 5 = 8`, find the minuend. | Choose 13. The values are distinct, and the controls leave the choice to the learner. |

Use the precise position when asking for one of two addends or factors. When the child names a marked number, accept the shared term as well as the correct positional name. If the child gives the opposite position, let them try again. A clue explains what the number does. Showing the answer is a separate choice.

For division with leftovers, accept “quotient” for the number in each group and use the more precise “whole-number quotient” in feedback. Distinguish that result from the amount left over. For example, sharing 23 counters among five groups puts four in each group and leaves three. The check is `23 = 5 × 4 + 3`. The 4 counts counters in each group and the 3 counts counters outside the groups.

Keep the question, response and feedback in one language. Switching languages opens that edition's own practice. Finishing a round offers another try. These activities award no credit and schedule no reviews. Apply the [lookup warning](language-selection.md#glossary-and-term-practice) before showing a word that would supply an answer to a pending recall card.

#### Same numbers, different roles

[W39](implementation-roadmap.md#arithmetic-role-contrasts) places a contrast in the first round for each operation. Each row below shows two questions from the same round. The learner sees one expression at a time. Ask what changed for the number being followed. Keep the terms in the selected language.

| Family | Earlier example | Later example | What to notice |
| --- | --- | --- | --- |
| Addition | 13 + 4 = 17 | 4 + 13 = 17 | The 13 moves from first to second addend. |
| Subtraction | 24 − 9 = 15 | 24 − 15 = 9 | The 9 is first the amount taken away and then the amount left. |
| Multiplication | 12 × 4 = 48 | 4 × 12 = 48 | The 4 moves from second to first factor. |
| Exact division | 28 ÷ 4 = 7 | 28 ÷ 7 = 4 | The 4 changes from divisor to quotient. |
| Division with a remainder | 43 ÷ 8 gives 5 with 3 left | 43 ÷ 5 gives 8 with 3 left | The number of groups and the amount per group exchange roles. Three stay outside. |

In `23 ÷ 9` the whole-number quotient is 2 and the remainder is 5. This gives a counterexample to always picking the smallest number for the remainder. The remainder must still be smaller than the divisor. Preserve these distinctions when adapting examples.

### Revisit a term or rule

![Tablet reference index with type and topic filters, example terms and two rules about sharing.](assets/navigation/library.png)

![Phone views show the meaning of remainder, a stopping rule using two loose oranges and three plates, and recovery from an obsolete topic filter.](assets/navigation/detail.png)

The index illustrates a subset of entries. Browse all reviewed entries for the chosen topic in the active language. Use the same drawing to answer two different questions. A term explains what an object or quantity is called. A rule states when it applies and tests the condition with a picture. Return to the same entry, filter and focus. Clear obsolete filters without changing language or deleting a draft.

If recall is active, intercept a revealing list or detail **before** its heading, search result, image description or speech can supply the word. Apply the [glossary warning](language-selection.md#glossary-and-term-practice). Cancel returns unchanged. A confirmed reveal records assistance and the local [word cue](spaced-repetition.md#protecting-recall). The ordinary index above assumes no protected answer is active. The R2 detour uses a different example from the live C04 check.

### Adjust the experience

![Settings on a tablet with one study language, still steps, a browser storage explanation and a return to the lesson.](assets/navigation/prefs.png)

![Phone settings, a motion preference that could not be saved and a failed rule picture with a return to the card.](assets/navigation/recovery.png)

Settings opens from the shell header. Do not stack another Settings screen when already there. Reuse the [single language chooser](language-selection.md#first-visit-and-return). Honor reduced motion immediately. A still step preserves the mathematical change, Next and Replay. Return to the invoking control without submitting work. Before W11 describe in-memory scope truthfully. Once storage is connected, only show a saved state after confirmation. A failed preference save keeps the current choice for this session and the previous durable value for reload. Offer retry. If a rule picture fails, stay in the same edition, preserve the draft and provide retry or return.
