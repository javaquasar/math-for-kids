# Information architecture

This document maps the six [learner areas](architecture.md#learner-experience) to screens and return paths. The Learn and Review detail routes follow the [card entry contract](learning-cards.md#entry-and-navigation). Other paths and the navigation arrangement are proposed pilot defaults. The layouts below describe information order. Use the [design system](design-system.md#layout-and-focus) for appearance and focus behavior.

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
    Progress --> Topic
    Problem --> Reference
    Check --> Reference
```

The map shows discovery paths. A direct link can enter any published detail screen. The active area stays visible while navigating inside it. Today is the home screen. Challenges has a dedicated address and an entry in Practice. Settings is available from the shared header. Terms and rules are available from Learn and from the current activity.

**Wide layout.** Keep Today, Learn, Review, Practice, Challenges and My progress in the navigation rail. Put the language control and Settings in the header. In a focused activity, keep Back, language and Pause close to the work.

**Narrow layout.** Use a labeled navigation menu for the six areas. Keep the current area and the main action visible. Stack the diagram, response and actions vertically. Never require opening the menu to request help or return from an explanation.

## Screen contracts

| Screen and proposed path | First content and main action | Empty state or recovery |
| --- | --- | --- |
| Today · `/` | Show one leading action. Resume unfinished work, otherwise start due review, otherwise choose a topic. | On first use, offer the pilot topic. With nothing due, offer exploration or finish for today. |
| Topic map · `/learn` | Show available topics, their connections and a direct link to terms and rules. Open a topic. | Show only published topics in this language. Explain an unavailable link. |
| Topic · `/topics/:topicId` | Show the goal, suggested prerequisites, lesson order and associated terms. Continue or choose a lesson. | Let the child revisit a prerequisite without locking the chosen lesson. |
| Lesson · `/learn/:lessonId/:stepId` | Show one step, picture and control. Advance, try a fresh card or ask for help. | If the step has retired, offer the closest valid entry in that lesson. |
| Terms and rules · `/reference` | Browse by topic and type. Open a definition, visual explanation or rule condition. | Clear a filter with no results. Keep the selected language. |
| Reference detail · `/reference/:kind/:id` | Use a term or rule ID. Show its diagram, explanation and example. Return to the caller. | For an unavailable explanation, keep the original activity and offer an available same-language alternative. |
| Review · `/review` | Show the next eligible card, topic and a brief reason for review. Start or resume. | Until scheduling exists, use a clearly labeled practice list. Once scheduled, show a calm completion state. |
| Card · `/review/:cardId` | Show one cue, one response and help. Check the answer. | On an invalid ID, offer Review. On an incomplete case, keep the draft and prevent scoring. |
| Problem catalogue · `/practice` | Offer search, topic, collection and illustration filters. Open a problem or an ordered set. | Keep the query and offer to clear filters. |
| Collection · `/collections/:collectionId` | Show set title, ordered entries and current position. Continue or choose one. | Mark an unavailable entry in place. Preserve the order of the rest. |
| Problem · `/problems/:problemId` | Keep the condition, figures and response in reading order. Offer help and check or self-assess. | Preserve work on a missing required figure. Offer retry or return to the same list. |
| Challenges · `/challenges` | Show harder applications and the skill each one develops. Open the shared problem screen. | Offer related practice when no challenge is ready. |
| My progress · `/progress` | Separate mathematical skills from terms in this language. Show a next review and a link to practise. | With no evidence, suggest a first lesson. Unknown skill status is distinct from a failed check. |
| Skill detail · `/progress/skills/:skillId` | Resolve a stable, answer-safe public key. Show recent evidence, assessment method and the next action. | Preserve the caller through a review. For a retired skill offer the original lesson or My progress. |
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

For the interaction itself, compare the [lesson and worked solution](design-system.md#one-idea-across-three-screens), [card pairs](learning-cards.md#seven-visual-examples) and [independent phone prompts](interactive-models.md#card-visibility). See [Today](spaced-repetition.md#today), [review feedback](spaced-repetition.md#after-a-miss) and [pause and finish](spaced-repetition.md#pause-and-finish) for daily review states. See [the catalogue](problem-practice.md#find-a-problem) and [the two-figure layout](problem-practice.md#read-the-problem-with-its-figures) for practice. See [My progress](progress-and-motivation.md#my-progress) and [skill details](progress-and-motivation.md#review-and-return) for returning learners. Remaining visual studies for Learn topic navigation, the reference library and settings belong to the [design backlog](implementation-plan.md#design-backlog).

## Return and recovery

[First visit and return](language-selection.md#first-visit-and-return) applies to both home and direct links. Hold the requested destination through initial language confirmation. The header and Settings open the same chooser. On cancellation return focus to the opener. During a [language change](language-selection.md#switch-and-return), preserve the caller behind a reference entry. If the destination cannot be opened, offer a safe way back before leaving the current view.

1. **Enter.** Capture the originating route, focused control, list position and active filters. A lesson launch also keeps the exact step. A deep link without an origin uses its parent area.
2. **Leave temporarily.** Save the case, quantities, selection, draft, clue history and disclosure status before opening help, a reference or Settings. The destination has a visible return action. Browser Back follows the same path.
3. **Return.** Resolve the same revision and selected language. Restore the draft and focus. A glossary entry that exposed the answer affects assistance on that case. Navigation alone creates no attempt.
4. **Finish.** Return to the initiating lesson, list or session. Preserve the item position. A fresh case clears previous markings and responses while retaining the relevant skill.
5. **Recover.** A stale link offers its parent and a valid next action. A missing required variant stays unavailable. Never fill a language gap with another locale. A failed save keeps the original event and permits retry.

Before Stage 6, guarantee in-session return and correct routing after refresh. Stage 6 adds durable drafts and recovery after a browser restart. Keep learner text, assessed answers and disclosure flags out of shared URLs. The static host must resolve real assets separately from navigation routes.

## Walkthroughs to verify

- **Daily review** — Resume from Today after one intervening skill. Complete another, revisit the missed word on a fresh case and stop. Return through Review and check that both routes reflect the same saved history. See [the queue](spaced-repetition.md#building-the-queue).
- **First visit** — Confirm a language, open Today, choose the pilot topic, enter Sharing, try C04, ask for help and return to the same step. Until Today is introduced, start at Learn.
- **Returning learner** — Resume one pending case. Finish it, then review the next due skill. Pause before submitting and confirm that the previous step and current draft remain distinct.
- **Reference from practice** — Open a filtered set, visit a problem, read a visual rule and return twice. First restore the response, then restore the filtered list with the same item focused.
- **Skill return** — Open a word from My progress, review a fresh case and return to the focused skill. Verify the updated date, unchanged mathematics history and [answer-safe labels](progress-and-motivation.md#language-and-privacy). An achievement opens its skill without scoring it.
- **Language switch** — Change language with a partial term answer. Keep equivalent quantities and load only the new locale's draft. Returning restores the previous word. A missing variant never displays a mixed card.
