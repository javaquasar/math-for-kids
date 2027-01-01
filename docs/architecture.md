# Learning architecture

Math for Kids will help children roughly 8–12 years old recall a term, understand a rule, and use it in a new situation. A learner can ask for a visual reminder while solving a problem and return to the same step. The first pilot covers **Divisibility and remainders**.

The [Stage 1 specification](learning-architecture.md) expands this overview with a [prerequisite map](learning-architecture.md#concept-map), [skill definitions](learning-architecture.md#skill-evidence), and a [worked review schedule](learning-architecture.md#worked-learner-journey).

## How the specifications fit together

The [product vision](product-vision.md) defines the learner outcomes. The [implementation plan](implementation-plan.md) scopes milestones, the [roadmap](implementation-roadmap.md) orders deliverable changes and the [quality plan](quality-assurance.md) sets the evidence for completion. These are separate views of the same pilot.

```mermaid
flowchart TD
    Start[Agent instructions] --> Goal[Product vision]
    Goal --> Learning[Learning architecture]
    Goal --> Screens[Information architecture]
    Goal --> System[Technical architecture]
    Learning --> Cards[Cards, models and review]
    Screens --> Design[Screen layouts and navigation]
    System --> Data[Data model and media]
    System --> Stack[Technology stack and ADRs]
    Cards --> Plan[Milestones and roadmap]
    Design --> Plan
    Data --> Plan
    Stack --> Plan
    Plan --> QA[Verification and learner review]
```

| Boundary | Decision | Governing document |
| --- | --- | --- |
| Learning and presentation | The assessed skill controls what may appear in the picture, prompt, notation and spoken version. | [Skill evidence](learning-architecture.md#skill-evidence) and [card visibility](interactive-models.md#card-visibility) |
| Navigation and storage | A route identifies the resource. Session state holds the origin, active case, local draft, assistance and focus target. | [Screen contracts](information-architecture.md#screen-contracts) and [learner records](data-model.md#learner-records) |
| Content and UI | Reviewed records supply teaching material and ordered figures. Components implement interaction and layout. | [Authored records](data-model.md#authored-records) and [visual foundations](design-system.md#visual-foundations) |
| Calculation and progress | The Math Engine supplies exact results. The Learning Engine evaluates deliberate submissions. The storage adapter commits each event once. | [Engine boundaries](learning-architecture.md#engine-boundaries) and [writes and revisions](data-model.md#writes-and-revisions) |

Keep the accepted [technology decision](adr/0001-pilot-technology-stack.md) in force until a later ADR supersedes it. The diagrams and PNG studies explain the design. Production views require semantic controls, live mathematical representations and reviewed localized text.

## Learner experience

| Area | What the learner can do |
| --- | --- |
| Today | Resume a short session, review due skills, and try a small amount of new material. |
| Learn | Browse a topic map, revisit prerequisites, and explore illustrated lessons and models. |
| Review | Recall terms, rules, formulas, and methods through short cards with immediate feedback. |
| Practice | Solve problems by topic or collection, request help, and compare a solution with a worked example. |
| Challenges | Justify a stopping decision or compare capacity with supply. Reopen the same problem from Practice. |
| My progress | Expand a lesson, check how a skill was assessed, review it and return to the same place. |

The [navigation map](information-architecture.md#navigation-map) locates each screen. Today and Review share a queue. The workbook cover remains below Today. Reference views and Settings serve the six areas and preserve the caller's context.

### Starting a session

After [language confirmation](language-selection.md#first-visit-and-return), open the requested destination or default to Today. Let the learner resume unfinished work or choose a topic for new activities. Show due reviews first, including earlier mistakes and hint-assisted attempts. Then offer a few new activities in the selected topic, progressing from introductory examples to independent tasks.

[Practice](problem-practice.md#garden-club-walkthrough) offers a searchable catalogue in the selected language. Filter by topic, set and presence of illustrations. A learner can open the entire Garden club set in its original order or a single problem. Keep the active filters when the learner returns.

[Stage 7 problem practice](problem-practice.md) follows a filtered list into a set and a challenge. One problem ID resolves to the same activity across placements. The session coordinator keeps the [return destination](problem-practice.md#routes-and-return) separate from the learner's response and assessment history. The content repository resolves shared conditions and [ordered figures](problem-practice.md#figure-ownership-and-recovery) even on a direct link.

W12 loads the selected problem edition on demand. P02 and P03 reference one shared context. Resolve its reviewed local blocks once per view, including on direct links. Missing required material must preserve the draft and prevent checking, comparison and self-assessment. A retry resolves the same problem revision, case and language.

### Learning flow

```mermaid
flowchart TD
    A[Topic] --> B[Core concepts]
    B --> C[Visual explanation]
    C --> D[Rules and formulas]
    D --> E[Step-by-step worked example]
    E --> F[Short practice]
    F --> G[Independent problems]
    G --> H[Spaced review]
    H -->|Ready to advance| I[Challenge problems]
    H -->|Needs more practice| C
```

The [optional comparisons](interactive-models.md#explaining-a-prediction) use the same Math Engine values for pictures, equations and speech. The Learning Engine compares predictions without submitting attempts. Only the learner's explicit P02 rating creates self-assessment evidence. Keep these teaching views outside the queue and preserve the [rules for prior help](spaced-repetition.md#worked-results-and-lab-entry).

During review, ask the learner to apply the idea in a different setting. If a gap appears, return to the relevant visual explanation and preserve the learner's place. After the explanation, offer a fresh check before moving on.

Collections retain the original worksheet or round order and numbering. The same problem can appear in a collection, a topic, and a review session with one shared history.

### Topic map

Start with numbers and numeral systems, arithmetic, parity, divisibility and remainders, prime numbers, combinatorics, logic, geometry, graphs, mathematical games and strategies, the pigeonhole principle, cryptarithms, and probability.

Use concept prerequisites to guide the route through these topics. For example, understanding a divisor prepares a learner to recognize a prime number. Topic order is a suggested route. Learners can open an earlier explanation directly.

## Visual learning materials

Design each card around one idea. Put a short question next to the relevant picture. Give the learner time to predict, then reveal a short explanation and offer a fresh check. In review mode, hide the answer and any labels that disclose it until the learner responds or requests help.

| Card type | Suggested component | Learning interaction |
| --- | --- | --- |
| Term | TermCard | Recognize a supplied term by choosing the corresponding part of a diagram. |
| Rule | RuleCard | Predict whether a rule applies, then highlight the evidence and its conditions. |
| Formula | FormulaCard | Match each symbol to a quantity in a picture and observe what changes. |
| Method | WorkedExampleCard | Reveal one reasoning step at a time and ask the learner to supply the next step. |
| Comparison | ComparisonCard | Change one feature of two illustrations and identify the mathematical difference. |
| Common mistake | CommonMistakeCard | Find the first incorrect step, repair it, and explain why the correction works. |
| Term recall | VocabularyCard | Supply the term from a picture or definition in the selected language. Reveal a definition and usage example in that language. |

### English card inventory

The [W07 walkthrough](implementation-roadmap.md#english-card-inventory) covers six Sharing cards, five Arrays cards and four Digits cards. The Review list and a direct link resolve the same card ID. The session keeps the active case, draft, help and return destination separate from the public address. At W11, recover compatible drafts by revision, case and study language after a reload.

The [Sharing package](data-model.md#sharing-package) continues to supply C04 and the R2 example. The additional English material in `content/inventory.json` has its own review digest. The build checks content before generating the static entries. The browser requests the new teaching notes, prompts, clues and solutions separately and checks their digests. A missing or mismatched response must preserve the draft and prevent a new grade until the required material is available.

Apply [card visibility](interactive-models.md#card-visibility) to the question, picture, accessible description, field labels and page title together. React renders the new static SVG scenes from the case quantities. The Math Engine supplies mathematical results. The Learning Engine evaluates one complete response for the linked skill.

| Check | What the learner can see before answering | What a complete response establishes |
| --- | --- | --- |
| C05 | Loose objects, empty plates and any moves the child makes by hand | The count left after all full rounds. Zero is a possible answer. |
| C10 | Tile supply and a proposed frame | The product and whether every place can be filled with no tiles left. Both controls contribute to one outcome. |
| C12 | A numeral and its unfinished addition, including zero | The child can add all the digits. |
| C15 | A numeral, the addition and its result | The child can name the result in the study language. A term error leaves C12 unchanged. |

C01 and C08 check recognition. C06, C11 and C15 check recall. Keep these five skills specific to the study language. The Learning Engine checks for a word before the UI requests a solution. A blank or a numeral gets a local format reminder without an attempt, disclosure or scheduling change. Compare the response with [reviewed local forms](learning-cards.md#response-rules) after trimming, collapsing whitespace, ignoring case and allowing one final full stop. Preserve spelling distinctions. A new picture counts as fresh only when it represents a different [equivalence group](data-model.md#learner-records).

### Reusable cards and models

The [Stage 3 specification](learning-cards.md) shows [each card type before and after a response](learning-cards.md#seven-visual-examples). A Flashcard is the authored record. LearningCard presents one case of that record. Its [ordered figure references](learning-cards.md#keeping-pictures-attached) distinguish the prompt, clue and explanation. Keep the [return destination](learning-cards.md#entry-and-navigation) with the session.

A LearningCard provides a common layout for the prompt, illustration, optional clue, response, and feedback. The seven card types above select the teaching interaction. A WorkedExampleCard presents a method one step at a time. A VocabularyCard uses the current lesson language for both the cue and the answer.

An InteractiveModel takes parameters from the activity. Reuse it across lessons, review cards and independent problems. In exploration, a quantity change updates the computed result, picture and explanation together. In a scored check, keep the original case fixed and treat the child's moves as a draft. Apply the [card visibility rules](interactive-models.md#card-visibility) before rendering the picture, notation or spoken summary.

The [Stage 4 specification](interactive-models.md) defines [model responsibilities](interactive-models.md#component-responsibilities), [interrupted actions](interactive-models.md#state-and-interruption) and [extension guidance](interactive-models.md#extending-the-model-library). Only an explicit submission can produce skill evidence.

| Model | Learner action | Scope |
| --- | --- | --- |
| DivisionModel | Distribute objects among equal groups. Change the total or group count and watch the remainder change. | [W08](#interactive-sharing) |
| FactorPairModel | Arrange tiles in equal rows, turn a complete array and test a proposed rectangle. | [W09](#arrays-and-digits) |
| DivisibilityModel | Change one place and compare the number and its digit sum in groups of three. | [W09](#arrays-and-digits) |
| NumberLine | Move a point and compare positions or distances. | Later candidate |
| FractionModel | Change the partition of a whole and compare shaded parts. | Later candidate |
| GeometryGrid | Resize a rectangle and compare its area with the count of unit squares. | Later candidate |
| GraphModel | Connect towns and inspect the number of roads meeting at each town. | Later candidate |
| CombinationsModel | Rearrange selected objects and decide when order changes the outcome. | Later candidate |
| BalanceScale | Move objects between pans and predict which side will move down. | Later candidate |

### Interactive sharing

The [division model](interactive-models.md#division-model) has two jobs. In the Sharing lesson it explains how a complete round changes the quotient and remainder. In C05 it lets the learner work out a remainder for a fixed case. The [W08 walkthrough](implementation-roadmap.md#interactive-sharing) uses the existing lesson and card addresses.

| State | Responsibility |
| --- | --- |
| Starting quantities | Explore opens with 14 oranges on three plates. Guided begins with 12 oranges on three plates. C05 uses the quantities from the chosen case. Reset restores the starting arrangement for the current activity. |
| Completed distribution | The [Math Engine](../src/math/sharing.ts) computes the number on each plate and the remainder. For 15 oranges on three plates the result is five each and zero outside. The lesson drawing, equation and spoken summary use the same result. |
| Manual arrangement | Keep one count per plate and the loose objects. Their sum must equal the original total. Unequal groups or enough loose objects for another round mean the work is unfinished. Only the lesson offers feedback on the arrangement. |
| Card response | Keep the typed answer separate from the manual arrangement. The Learning Engine checks the submitted number against the original C05 case. Moving an orange never fills the field or records a result. |

When the total rises from 14 to 15, the new orange joins the two loose ones for a complete round. The three waiting oranges are still to share. Present zero as the final remainder only after that round. Each accepted input uses the latest committed quantities. Replay shows the preceding change without committing it again. Reduced motion keeps the comparison available without movement. Follow the [interruption rules](interactive-models.md#state-and-interruption) for reset, resize and rapid input.

Apply [C05 visibility](interactive-models.md#card-visibility) before rendering visuals, labels, control states or announcements. The child can inspect the loose objects and individual plates. Keep the computed result and completed equation out of the independent prompt.

Seeing a completed lesson example can affect eligibility without creating an attempt. For `division.find-remainder`, match the total and plate count to the [case equivalence group](data-model.md#learner-records). A demonstration of 12 oranges on three plates leaves the four-plate case unseen. Showing 12 on four plates exposes C05 B, even if the learner later resets or leaves the model. Preserve this distinction across reloads in the [learner records](data-model.md#learner-records).

### Arrays and Digits

The [W09 walkthrough](implementation-roadmap.md#arrays-and-digits) uses the same separation between lesson exploration and card responses as Sharing. The Math Engine supplies exact results. The session keeps the selected controls, the last completed change and the earlier view for comparison. The displayed picture, equation and spoken summary must describe the same quantities.

**Arrays.** Keep the [two questions about fit](interactive-models.md#two-questions-about-fit) separate.

| Question | Fixed quantities | Result |
| --- | --- | --- |
| How can I arrange these tiles? | Once the child chooses **Arrange**, use the selected supply and row count. The supply ranges from 1 to 36 and the row count from 1 to the supply. | Find the longest equal rows and show any spare tiles. Allow a turn only when every tile fits. Count a pair and its rotation once, including a square. |
| Does this frame fit exactly? | Keep the proposed sides fixed as the supply changes. Both sides are positive whole numbers and the frame has at most 36 places. | Compare the supply with the product. A smaller supply leaves gaps. A larger supply leaves spares. Only equality gives an exact fit. |

Pending changes to the supply or rows leave the committed arrangement in view. A turn swaps its dimensions. The list of factor pairs uses the smaller side first. A 36-tile square contributes the single pair 6 × 6.

**Digits.** Start at 132. Choosing hundreds, tens or ones selects a place. A keypad action changes just that digit. Choosing the existing digit leaves the comparison intact. Keep internal zeros in the addition. When the hundreds digit of 112 becomes zero, describe the place change and display 12. Keep all places selectable even at zero.

For 142, the number makes 47 groups of three and leaves one. Its digit sum, 7, makes two groups and also leaves one. Keep the two group counts distinct when explaining [the test for three](interactive-models.md#divisibility-model).

**Independent work.** C10 and C12 keep the original givens fixed. Manual marks and moves belong to the draft. They never submit a response. Apply [card visibility](interactive-models.md#card-visibility) to every channel, including button states and speech. On C10 withhold the computed product, the gap or spare count and the fit decision. On C12 withhold the sum and divisibility verdict. C15 shows the sum because the child must recall its name.

When a lesson shows the solution to a matching case, retain that exposure independently of any draft. Match C10 by the tile supply and both dimensions, allowing a turn. Match C12 by the original numeral. Two different numerals can have the same sum and still require different work. Preserve prior help when returning to an unfinished card. If no unseen case remains, offer guided practice or a return.

### Visual and interaction guidelines

The [Stage 2 design system](design-system.md) specifies the [card patterns](design-system.md#card-patterns), [visual models](design-system.md#three-visual-models) and [help states](design-system.md#help-and-feedback). Its [phone and tablet studies](design-system.md#one-idea-across-three-screens) follow the same quantity from picture to equation. Use the [language and illustration rules](design-system.md#languages-and-illustrations) to choose which labels and descriptions a learner can access before reveal.

- Use an illustrated workbook style with a light background, a few soft accent colors, large rounded type, and distinct mathematical symbols. Keep the same quantity identifiable through labels, shape, and color.
- Place the diagram, labels, and active step together. Let a learner change one quantity and see the objects and notation update together. Provide a reset action and a readable static equivalent.
- Use short, replayable motion to show a mathematical change. Respect reduced motion. Give each diagram a localized text alternative that preserves the challenge before the reveal.
- Support tablets, narrow screens, keyboard input, and touch targets of at least 44 by 44 CSS pixels. Provide a tap or keyboard alternative to dragging.
- In tablet layouts, keep the current illustration and large controls within reach in portrait and landscape. Use story illustrations and a friendly guide to connect objects to the concept. After a mistake, offer one specific clue and let the learner retry or pause.
- Let learners revisit earned achievements from My progress. Tie each achievement to a learning action, such as explaining a rule or applying it independently. Link it to the relevant topic on the map.

### Progress and motivation

[Stage 8](progress-and-motivation.md) uses confirmed attempts, their assessment methods and the existing review queue. The Learning Engine determines eligible skills and [earned achievements](progress-and-motivation.md#achievements). The session coordinator restores the caller after practice. The interface displays one next action, a skill map and dated evidence. Opening a record never recalculates a grade or commits an attempt.

The [W13 overview](implementation-roadmap.md#my-progress) groups six skills in Sharing, five in Arrays and four in Digits. Map each public key to the existing skill before selecting history. P01, P02 and P03 contribute to the rows for C05, C04 and C10. A placement or language switch creates no additional skill.

Count distinct eligible due and retry keys before applying the round limit. The queue can offer new activities when nothing is due. Exclude those suggestions from the ready count. A pending save takes priority over resume or a new review. On return, reread confirmed results and restore the caller's lesson, row and focus.

Use a neutral display label when a topic name could reveal a word. Review the [language switch example](progress-and-motivation.md#language-and-privacy) for how the same mathematics date can accompany different word histories. Treat incomplete saves and unavailable cases separately from a first visit. Report the last result, how it was assessed and the next opportunity separately. A [self-check](problem-practice.md#comparing-an-explanation) can affect a date while remaining ineligible for an automatic achievement.

## Content and learning records

The [logical data model](data-model.md) defines required fields, references, uniqueness and write behavior for these records. Separate versioned teaching material from each learner's activity. Give reusable content stable IDs that survive translation and reordering.

| Record | Purpose and relationships |
| --- | --- |
| Topic | Groups concepts and lessons in a suggested order. |
| Concept | Describes one idea and links to prerequisite concepts, terms, rules, and skills. |
| Term | Identifies one mathematical meaning with names, definitions, and usage in each locale. |
| Rule | Stores a statement, when it applies, a supporting example, and a counterexample or common mistake where useful. |
| Lesson | Orders explanation blocks, diagrams, models, worked steps, and checks for a concept. |
| Flashcard | Targets one skill with a prompt, reveal, feedback, and references to its supporting content. |
| InteractiveModel | Defines adjustable quantities, valid ranges, linked visual states, and a static alternative. |
| Problem | Links a stable ID to topic and skill IDs, difficulty when reviewed, and collection positions. |
| Skill | Defines an observable outcome, such as explaining a rule or recalling a term. |
| Localized variant | Provides the language, review status, ordered content blocks, hints, worked solution where applicable, and source references. |
| Media asset | Records a relative path, provenance, source page when applicable, localized alternative text, and language dependencies. |
| Answer definition | Defines accepted values and normalization rules or a rubric for self-assessment. |
| Attempt | Records a unique event ID, activity ID, assessed skill, attempted language, time, outcome, and help used. |
| Mastery | Summarizes evidence per learner and skill. Term recognition and recall also include the selected locale. |
| ReviewSchedule | Uses the same key as mastery. Today selects eligible activities in the active language only. |
| Achievement | Links the first qualifying committed event to a learning action, skill and applicable language. Rebuild from history without advancing the schedule. |

A problem can involve several skills. Each check identifies the skill it actually assesses. An open-ended failure alone cannot identify which prerequisite needs practice. Offer a short diagnostic check before changing prerequisite mastery.

### Languages and illustrations

The [W10 preview](implementation-roadmap.md#language-selection) adds Ukrainian and Russian editions to the English inventory. Each edition has the same lesson, step, card, case, choice and equivalence IDs. Local text and accepted words can differ. The build checks all 45 card variants, including both cases per language. Resolve the [answer definition](data-model.md#answer-resolution) by revision, case and exact study language. Internal reference keys identify meanings across editions. Render the name, definition and example from the active edition.

Track the **requested language**, **active language** and **saved preference** separately. On first use, a browser language can suggest a choice. Wait for confirmation before opening the original destination or Today. Store only a confirmed language code in browser local storage. If the write fails, keep the active view usable and let the learner retry saving the latest choice. A valid saved preference takes precedence over a later browser suggestion.

A [switch](language-selection.md#switch-and-return) prepares the destination while the current view remains available. Apply the interface, document language, lesson text, illustrations, accessible descriptions and matching draft together. Canceling or superseding a request invalidates late responses. A failed change keeps the original view and preference. A first visit with missing material needs a way to choose an available destination in the confirmed language.

- One language choice controls the learner experience in Ukrainian (`uk`), Russian (`ru`) or English (`en`). Apply it to navigation, lessons, cards, models, practice, glossary and feedback.
- Preserve stable activity and step IDs, committed model quantities and exploration controls across reviewed variants. Keep numeric, text and choice drafts for assessed cards and problems with their locale. Restore a choice by ID even if the order changes. On those checks, a first visit to a language starts with an empty response and closed clues. Reopening a draft restores the matching help state.
- The unscored [divisibility workbook](problem-practice.md#divisibility-practice) keeps the same mathematical work across languages. Render the controls, prompts and explanations in the selected edition.
- A switch never submits an answer. Keep recognition and recall specific to the study language. On the other ten cards, track assistance across reviewed equivalents separately from the visible clue. Seeing C04 A explained in one language prevents an independent result on C04 A in another. An unseen C04 B can still qualify.
- Preserve the reading order of text, notation, tables and media. Keep illustrations next to their steps. Reuse language-neutral drawings. Require a reviewed replacement or overlay that fully replaces embedded wording for each locale.
- Validate IDs, prerequisite cycles, skill links, locale codes, ordered media references, and file availability. Report incomplete translations and distinguish authored content from future imports.

### Term practice

Start with the picture and name the relevant part. Give a short definition and a sentence using the term. Ask the child to recognize the term on a diagram, then recall it from a fresh cue with the label hidden. All parts of this sequence use the selected language. English follows exactly the same path as Ukrainian and Russian.

The [visual arithmetic guides](information-architecture.md#visual-arithmetic-guides) use two static destinations in the workbook shell. The content layer supplies the explanations and examples for each language. The Math Engine owns the checks and the quantities used for the diagrams. The reference boundary protects recall words for the current edition before the guide renders. A guide visit can supply help on a pending term check. Exploring a diagram never submits an answer or starts a round.

[W28](information-architecture.md#factor-and-multiple) reuses the same comparison on three existing surfaces. The Math Engine derives complete rows, loose tiles and exact grouping. Content supplies the two readings of the relationship, the question and the description in the active language. The view renders that one result. Keep the controls local to the example. There is no new learner record, publication entry, assessment or route.

Use the existing C11 protection on Factor and the Multiplication panel. On Multiple, let the learner read the original entry without revealing the protected term. Mount the guarded comparison only after a neutral request. Changing language must recheck the selected edition before showing that word. Reading an eligible explanation can supply a word cue. Rearranging tiles never submits the card.

The [arithmetic terminology trainer](information-architecture.md#arithmetic-terminology) reuses the operations guide's vocabulary. The Math Engine supplies values and roles. Content supplies the local names, accepted forms and clues. The Learning Engine selects a question and checks the response. The interface renders the equation and the controls for one direction at a time. Apply the same protected-word checks to prompts and feedback as to reference entries. Simply opening the trainer or asking the learner to recall a hidden name cannot count as seeing that name. Keep the local practice draft separate from graded attempts.

[W39](implementation-roadmap.md#arithmetic-role-contrasts) keeps five tables of reviewed operands in [content](../src/content/terminology.ts). The [round generator](../src/learning/terminology.ts) pairs them with roles and directions. The [Math Engine](../src/math/terminology.ts) derives every displayed value. The same equation drives the marked number, choices, spoken prompt and feedback. On resume use the [stored questions](data-model.md#arithmetic-terminology-drafts). Only a new round draws from the current tables.

The [glossary](language-selection.md#glossary-and-term-practice) explains a word using a picture, a definition and an example in the active language. Search names and reviewed synonyms within that edition. During recall, keep the hidden word out of previews, titles, accessible names and links. Before disclosing it, offer a return to the draft. Showing the entry marks help on that case without submitting the answer or filling the field. Check responses only against reviewed forms in the selected locale. Keep translations, side-by-side language comparisons and separate answer-language settings outside the pilot.

[W33](quality-assurance.md#recall-across-activities) applies the same boundary across activities. Content identifies which term an individual question, hint, solution or accessible description supplies in its own edition. Before a disclosure check the unfinished case. A cancelled reveal leaves the draft and eligibility intact. A displayed word can protect future recall even when no card is open. The [Learning Engine](spaced-repetition.md#protecting-recall) owns the gap and the assessment. Inspecting an optional activity must never create a submission. If a simultaneous save wins in another tab, retry the individual presentation against the current profile with the original event ID and time. Only apply assistance to a matching unfinished draft. Keep a replacement case and newer confirmed work intact.

### Source illustrations and common material

A future import should preserve each source page reference, the ordered figures, and any shared tables, examples, or notes used by several problems. Keep source fragments available for editorial comparison, including continuations on later pages. Store an image's original language and its relationship to each variant. When a translation reuses a diagram from another language, record that origin explicitly.

## Practice and spaced review

The ungraded [divisibility workbook](problem-practice.md#divisibility-practice) keeps its own drafts in the browser profile. [Mixed divisibility tests](problem-practice.md#d6--mixed-practice), [Full groups](problem-practice.md#d7--full-groups), [All solutions](problem-practice.md#d8--all-solutions) and [Story problems](problem-practice.md#d9--story-problems) share the logic for moving between questions and swapping rounds. Keep separate saved data for each tab and preserve existing drafts. A seed and position reproduce each question.

Store the last tab in `divisibility-view-v6`. If absent, restore the first valid tab from versions 5 through 1 in descending order, defaulting to Practice. The `divisibility-stories-v1` draft keeps the selected sizes, the operation, the amount changed and the final total with the story. The Math Engine supplies the candidate totals and both layouts. The Learning Engine checks the complete response. Use the same values for drawings, equations and speech.

The mixed divisibility activity retains the divisor set, step and rule. On a deliberate check of a complete response, the Learning Engine can offer [one optional follow-up](problem-practice.md#d10--practice-after-a-mistake) for the first error. The Math Engine finds a different number meeting the relevant conditions and supplies the rule calculations. Restore the [saved follow-up](data-model.md#mixed-practice-draft) without running another check or changing the original response.

Full groups keeps three separate input values. The Math Engine derives both changes from the original total and supplies the quantities for the diagram and equations. The Learning Engine checks each activity's complete response.

All solutions keeps the list of numbers, the pending field and the explicit empty-set choice with each question. The Math Engine enumerates candidates and their test results. The Learning Engine validates the entries, rejects duplicates and compares the complete set regardless of order. Use the same calculations for the worked view. Across the workbook, checking, revealing and retrying leave the scheduled queue, attempts and awards unchanged.

[Stage 6 spaced repetition](spaced-repetition.md) defines a single queue for Today and Review. The Learning Engine filters the eligible history keys and orders due work. The session coordinator restores the active position and obtains a complete case. The storage adapter commits each outcome and the corresponding round changes together. See [the dated journey](spaced-repetition.md#worked-learner-journey) and [the recovery sequence](spaced-repetition.md#saving-and-recovery).

Track recognition, rule comprehension, application and recall separately. Term recognition and recall have their own history per language. A missed term returns only in that language. Mathematical understanding and application stay shared across equivalent variants.

The following intervals are configurable pilot defaults. Count each submitted check once. Opening an explanation or changing the display language alone has no effect on the schedule.

| Evidence | Next review |
| --- | --- |
| Incorrect or unable to recall | Offer a fresh case after two other distinct skills in the same round, or carry the retry to the next round. |
| Correct with a hint or after viewing the answer | Revisit the next day. |
| First independent success | Revisit in 3 days. |
| Second consecutive independent success | Revisit in 7 days. |
| Continued independent success | Revisit in 14 days, then 30 days for subsequent successes. |

After a miss or assisted attempt, restart the independent sequence. The [pilot settings](spaced-repetition.md#pilot-settings) allow up to six committed answers, including at most two new skills. The [review policy](spaced-repetition.md#review-decisions) covers early practice, local dates and missed reviews. Select a fresh equivalence group for independent evidence. If that pool runs out, keep the date and offer guided practice. Show overdue and due skills before new material, limit the session size, and carry unfinished reviews forward.

Use the [Stage 7 numeric rules](problem-practice.md#checking-a-number) for exact counts. Invalid input stays editable without a score. For drawings, proofs, and strategies, reveal a worked explanation and offer three localized choices, “I solved it myself”, “I used a hint”, and “I need more practice”. Preserve the distinction between [self-assessment](problem-practice.md#comparing-an-explanation) and automatic evaluation. Capture completed work before comparison. Only a confirmed choice submits the self-assessment.

The [three Garden club checks](data-model.md#problem-views) reuse the W11 Learning Engine and Dexie store. A problem submission updates one existing skill. It creates no extra card attempt. A practice visit can satisfy a due review without spending a guided round slot. P03 and C10 share exposure when the quantities and frame match. Keep the answer controls, problem draft and caller distinct from the card.

## Runtime and project layout

The pilot uses React, TypeScript, React Router in Framework Mode, and Vite. The production build runs as a single-page application on GitHub Pages. GitHub Actions verifies and publishes the static client under [ADR 0002](adr/0002-github-actions-and-pages.md). See the [technology stack](technology-stack.md) for library responsibilities and [ADR 0001](adr/0001-pilot-technology-stack.md) for trade-offs and limits.

### Component diagram

```mermaid
flowchart TD
    A[React UI] --> B[Learning Engine]
    A --> C[Interactive Models]
    A --> D[Localization]
    B --> E[Answer Evaluation]
    B --> F[Spaced Repetition]
    B --> G[Skill Mastery]
    C --> H[Math Engine]
    E --> H
    B -->|Progress updates| I[Storage]
    I --> J[IndexedDB]
    I -.-> K[Future Backend API]
    A --> L[Content Repository]
    L --> M[JSON + Media]
```

The arrows show how the components work together. Interactive models and answer checks share the same calculations. The progress arrow shows data flow. The session passes an immutable submission to the storage adapter. Inside a Dexie transaction the adapter deduplicates the event, reads the latest history, calls the pure Learning Engine and commits its result with the round state. The engine has no storage dependency. The dotted arrow marks a possible future synchronization path.

### How a learning session works

W11 keeps the confirmed language preference compatible with W10 and uses the [browser store](data-model.md#w11-browser-store) for durable learning records. Today and Review rebuild the queue from these records. The application opens the store in the browser after startup.

1. A route opens a stable activity ID. Resolve interface strings and the reviewed content variant for the same selected language. Load its ordered text, formula and media blocks.
2. The Math Engine takes quantities and constraints and returns mathematical results. React uses that result to draw the SVG diagram, render notation with KaTeX, and describe the same state in words. Motion illustrates transitions between states.
3. On a language switch, retain the current answer draft and help state under the previous locale. Reuse the step and model quantities, then load the selected language and its own saved state together. Keep the answer field empty if there is no matching draft.
4. Stage one immutable submission with its response position and draft. On commit, the storage adapter checks the event ID and position in a Dexie transaction. Return a committed result on redelivery. A stale tab must refresh its position before a new attempt.
5. Within the transaction, the Learning Engine evaluates the response against current history and the original submission time. Commit the attempt, eligibility, mastery, schedule, round counters and resume position together. Resolve the pending event in the same transaction. On failure retain the draft and retry with the same event ID.

### Module boundaries

Use the [implementation readiness review](implementation-readiness.md) to trace these boundaries through C04. Resolve answers by exact variant, preserve exposure across equivalent cases and apply the [recall safeguard](spaced-repetition.md#protecting-recall) before granting independent evidence.

Keep both engines in plain TypeScript. They accept data and return values independently of React, the browser, storage, and the translation library. The Learning Engine may call the Math Engine. Components render the resulting values and send learner actions back to the application.

| Planned location | Responsibility |
| --- | --- |
| `src/math/` | Math Engine for calculations, valid ranges, and mathematical invariants shared by models and answer checks. |
| `src/learning/` | Learning Engine for skill evidence, evaluation, session selection, and scheduling. |
| `src/content/` | Zod schemas, cross-record checks, study locale resolution, and media loading. |
| `src/storage/` | Dexie adapter, IndexedDB migrations, and transactional progress updates. |
| `src/routes/` | React Router routes for the six learner areas, session coordination, and return navigation. |
| `src/ui/` | Shared card layouts, Tailwind styles, Radix controls, and interface translations through i18next and react-i18next. |
| `src/models/` | Interactive React and SVG views, animations, and their static alternatives. |
| `content/` | Versioned JSON teaching materials and relative media. |
| `tests/` | Vitest checks, Playwright workflows, and newly authored fixtures. |

W03 implements the [Sharing content boundary](data-model.md#sharing-package). The build reads the candidate from disk, checks its records, media and review digests, and stops on an invalid reference. Node filesystem access stays in the build adapter. W04 shares a [publication adapter](../src/content/publication.ts) across Vite, the static packager and artifact verification. The [workbook session](../src/navigation.tsx) keeps return locations, scroll positions, focus targets and motion preferences in memory. W05 adds an in-memory [card session](../src/card-session.tsx) above the route outlet. The [C04 card](../src/card.tsx) loads the requested step, verifies its digest and decodes both required figures before submitting a decision to the [pure reducer](../src/learning/c04.ts). Leaving the card cancels pending work. The reducer checks identity, option membership, prior help and event IDs. Replay changes only the displayed step. W06 keeps this step in the same session through route changes. A return target belongs to a history entry, case and phase. A rule visit records help against the current case even when browser Forward reopens an earlier visit. There is no storage or scheduling in this walkthrough.

```mermaid
flowchart TD
    View[Card view] -->|Choose or ask for help| Session[Card session]
    View -->|Check or show why| Gate[Verify explanation and decode figures]
    Gate -->|Unavailable| Retry[Keep draft and retry loading]
    Gate -->|Ready| Session
    Session --> Reducer[C04 reducer]
    Reducer -->|Current case and attempts| View
    View -->|See the rule| R2[Study S]
    R2 -->|Restore choice and focus| View
```

Create implementation directories when their first files are needed. The [implementation plan](implementation-plan.md) tracks activation, versions and future synchronization.

### Library loading

W42 keeps the [Practice links](../src/library-entry.tsx), saved position checks and library header in the shared client. Practice may request the selected edition to verify an existing mixed set. It can do so without the catalogue controls, problem models or their styles. A single [position module](../src/library-position.ts) holds the handoff between the two pages. It adds no persistent state.

The [library page](../src/library-page.tsx) starts loading the [catalogue](../src/library-catalogue.tsx) on entry. The activity code and the selected edition can load in parallel. Show the activity only with the checked edition in the current language. Keep Back available if either request is slow or fails. The [shared retry](../src/use-retry-client-assets.ts) for failed scripts and styles preserves the original return target across a safe reload. A failed edition request keeps its existing content retry. See the [paired results](library-delivery.md) and [QA41](quality-assurance.md#library-delivery-checks).

### Divisibility workbook loading

D17 keeps the regular entry and the three [lesson paths](problem-practice.md#lesson-paths) on the existing route. A link needs the localized activity label and saved position. Reading that summary must never create an exercise, advance a generator, consume a draft or change review evidence. Keep the exercise controls, checks, worked examples and their styles behind the workbook request. The [delivery comparison](divisibility-delivery.md) checks both the savings elsewhere and the cost of a direct visit.

```mermaid
flowchart TD
    Lesson[Lesson or Practice] --> Choice[Open regular workbook or a lesson path]
    Choice --> Shell[Localized title and Back link]
    Direct[Direct workbook URL] --> Shell
    Shell --> Load[Request exercise module]
    Load -->|Ready| State[Read saved activity or selected path]
    State --> Task[Display the question and its draft]
    Load -->|Failed| Error[Explain the failure and offer retry]
    Error -->|Retry| Check{Profile settled and document reachable?}
    Check -->|Yes| Reload[Reload with the return point]
    Reload --> Shell
    Check -->|No| Error
    Shell -->|Back| Return[Restore the origin or open Practice]
    Error -->|Back| Return
```

The navigation session owns the return target. On explicit retry it temporarily stores a navigation bookmark in session storage. Only a matching origin and history key can restore the bookmark. A return from the workbook to a resumed lesson takes precedence over that lesson's earlier pause position. The learner store owns confirmed answers and conflict recovery. A module request cannot mark an answer, produce an attempt or dismiss optional follow-up work. When a pending request completes after navigation, the destination keeps focus. Support a direct visit and recovery within the project prefix without adding a route, service worker or storage schema.

### Workbook study boundaries

D21 comparisons and D22 retrieval run inside the on-demand workbook. The Math Engine derives checks and totals. The Learning Engine determines what can be shown at each step. Localized content supplies examples, prompts and figure descriptions. Keep the assigned exercise separate from temporary study state and [preserve the existing learner record](data-model.md#lesson-path-drafts).

The [workshop](problem-practice.md#divisibility-workshop) shares the workbook route and its lazy loading boundary. Navigation selects the workshop independently of lesson paths. The topic chooser and puzzle controls read [practice drafts](data-model.md#workshop-drafts) without replacing the open workbook. A topic registers a localized label and a view. Its content records identify the cases, the Math Engine enumerates candidates or derives quantities, and the Learning Engine checks the proposed answers. Views render the results and forward edits. [Workshop checks](quality-assurance.md#workshop-checks) cover both entry points and the return to practice.

### Math puzzles

[Free puzzles](problem-practice.md#math-puzzles) have their own route under Practice. The client can load them on a direct visit without opening the divisibility workbook. Keep the route in the published inventory so a refresh works under the Pages prefix. Resolve each diagram, prompt and accessible label from the same case in the selected edition.

The activity owns the controls and focus. The Math Engine derives legal arrangements and the Learning Engine checks the proposal and selects feedback. Localized content supplies the explanation. Save [puzzle drafts](data-model.md#math-puzzle-drafts) independently of both assessed work and the divisibility workshop. Keep [release checks](quality-assurance.md#math-puzzle-checks) separate from the pending learner observations.

### Independent Practice destinations

[W34](quality-assurance.md#practice-during-an-outage) keeps the Practice header and activity links outside the Garden catalogue request. Language selection needs the interface for this destination. Garden search, filters and results need its verified catalogue. Failure belongs to that section. A retry must preserve the other destinations. Direct Garden activities still require their own verified data and required illustrations.

### Optional problem package

The [D23 design](divisibility-import-design.md) separates private editorial references from learner content. W15 implements an optional [library](problem-practice.md#problem-library) of independently written adaptations. The public input is `content/library.json`. The client and build never read the private source collection, page images or editorial mapping.

A single record owns a stable ID, topic, level, answer, optional diagram and three editions. Each edition contains a question, a hint and a worked solution, followed by a text alternative when a figure exists. A diagram encodes spatial relationships in aligned lines or a rectangular grid. For selected geometric diagrams, the renderer uses the same labelled rows to draw scalable lines and shapes. Keep numbers, labels and connections consistent with the text alternative. Meaningful details must also be recoverable without seeing the drawing. A set of new views can occupy a single labelled panel. The private mapping preserves the order of the original views separately.

The build validates the complete set of 123 IDs and exactly 37 drawing owners under [ADR 0004](adr/0004-foundation-practice.md), then produces a separate integrity-checked resource per language. The library route requests the selected edition on demand. Practice can also request that edition to verify an active mixed set. An unavailable or corrupt edition must not silently switch languages. The Math Engine parses exact whole numbers. The Learning Engine checks the typed answer against the authored key and controls disclosure. The UI renders the result and stores [local drafts](data-model.md#problem-library-drafts). Review the keys and arguments independently of schema validation.

[W51](library-development-plan.md#w51) adds subject membership to catalogue discovery. The content layer assigns one or more subject keys to each published ID based on its current mathematics. All editions share these assignments and supply their own labels. The catalogue intersects one optional subject with its existing filters. Keep this index within the library feature. Primary topics still govern mixed sets. Filtering adds no route, attempt, review or scoring dependency.

[W16](interactive-models.md#problem-library-boards) binds the three working models to the existing semantic IDs. Read the geometry and clues from the owned figure in the active edition. Keep the mathematical parser and constraint checks independent of React. Use the same input for the original picture and working board. The learning layer decides which layouts to retain and how to revise a trial independently of the final response. The optional package still contributes no route or payload when absent.

[W17 strategy paths](problem-practice.md#strategy-paths) offer another way to open existing problems. The content layer owns each path ID, ordered problem references, translated goal and prompts. Resolve these references in the loaded edition independently of catalogue filters. Navigation follows the authored order, including moves to a lower problem number. Both entry points use the same case controls, board, answer check and [draft](data-model.md#problem-library-drafts). Reflection questions are optional and collect no learner response.

[W32](problem-practice.md#mixed-library-sets) builds a short sequence from the complete active library edition. Use the same topic order and stable problem IDs across editions. Keep selection and recovery rules outside React. The library view renders the existing problem component with its own figures, checks and draft. Navigation changes the [set position](data-model.md#mixed-library-position) separately from the catalogue, paths and [divisibility workbook](problem-practice.md#d6--mixed-practice). Use the existing library route and profile store. No new content package, grading event or review schedule is required.

[W41](information-architecture.md#returning-to-a-library-set) reads the confirmed [W32 record](data-model.md#mixed-library-position) on Practice. Check for an installed library and a possible active set before requesting any library resource. Validate the IDs and topics against the verified current edition before offering the return. A failed or delayed request must leave the primary choices and Garden usable. Do not mount a problem, display recall words or submit a response to construct a label.

Both links use the normal library route. The secondary link restores the current problem or overview. The primary action requests the catalogue. Wait for the verified edition before applying the existing W32 exit. Check the confirmed profile again so that a late response cannot overwrite a more recent position. A failed load leaves the set untouched. A normal in-app navigation carries only the request to browse or resume and the technical information needed to restore focus and check the revision. Keep any reference to an in-flight local set in memory. Clearing the navigation request must leave focus and scroll alone. Direct visits, reloads and language changes keep their existing restoration rules.

[W18 and W19](problem-practice.md#help-with-a-problem) use the same optional edition and case identity. Validate the localized clues and feedback alongside the problem at build time. Keep this teaching text in the selected library resource. The Learning Engine resolves the visible clue and selects a feedback message only for a checked incorrect response. It uses the same whole-number parser as the ordinary answer check. The view renders a single clue and announces the result without making another grading decision. Reuse the existing [case draft](data-model.md#problem-library-drafts) across the catalogue and strategy paths.

[W31](problem-practice.md#choosing-a-method) adds two first steps, reflection questions and an optional comparison to each edition of M045, M081 and M090. Validate the owner and order with the optional library. A choice determines which question the learner sees. Keep that selection [local to the view](data-model.md#problem-library-drafts). The existing numerical check receives only the ordinary response. Separate the comparison from hint levels, walkthrough disclosures and the full solution.

[W29](problem-practice.md#worked-reasoning) adds ordered questions and explanations to the three problems that already offer graduated hints. Validate the sequence and its owner in the optional library build. Ship each explanation with its language edition. The case view tracks how far the learner has read during the current visit. The existing check and reveal actions still control the solution and the [case draft](data-model.md#problem-library-drafts). No new assessment, route or storage key is required.

[W40](problem-practice.md#reviewing-a-method-after-solving) separates predictions on an unfinished problem from reading a method after solving. Use the same reviewed explanation text from the current language edition. Put the reading control inside the protected solution so that both the question and solution checks still apply on return. Keep the original figure and related examples mounted while the learner reads. The review needs no write to the Learning Engine or storage.

[W58](problem-practice.md#building-an-argument) reuses both views for M075, M022 and M118. The [publication checks](../src/content/library-publication.ts) bind six ordered walkthroughs to their cases and answer types in each edition. M075 uses a Yes/No choice. The other five use numbers. The [method review](../src/content/library-method-review.ts) reuses the first two explanations and supplies the conclusion only inside the visible solution. The [case view](../src/library-case.tsx) reports what the ordinary check evaluated and invites the learner to compare their own reasoning. Neither reading a step nor checking a drawing or pair list evaluates a proof.

[W30](problem-practice.md#related-examples) keeps two examples with each of the three original walkthrough owners in the optional library. Validate the givens, keys and diagram ownership before building the selected language resources. Keep the 123 catalogue entries and their 37 figures unchanged. Each additional multiplication diagram belongs to its example. Use the existing whole-number parser and practice check for the active example. The view isolates its [temporary drafts](data-model.md#problem-library-drafts) from the parent save action. The original problem controls access to the panel. No example can complete another example or a scheduled check.

[W59](library-development-plan.md#w59) adds a fourth owner, M068, without a walkthrough. The [publication checks](../src/content/library-publication.ts) bind two fixed sets of givens to their owner and positions. The [Math Engine](../src/math/library-variants.ts) derives the least guaranteed draw from the number of shapes and the size of the match. The [content layer](../src/content/library-variant-content.ts) supplies one language's prompt and three solution steps. The [example panel](../src/library-variants.tsx) uses the same practice check and visit rules for all four pairs.

[W20](problem-practice.md#checking-your-work) attaches a working area to three stable problem identities. The Math Engine checks ticket membership and completeness, evaluates the tray conditions and parses the permitted arithmetic notation. Treat expressions as data. The Learning Engine resolves the trial state independently of the ordinary response and supplies a result for localized feedback. The interface renders the controls and announces the result. A successful construction supplies no assessment event or automatic short answer. Keep the optional library boundary and original figure ownership unchanged.

[W52](problem-practice.md#trying-a-square-or-a-letter-puzzle) gives M003 and M038 optional work areas inside the same case view. The [Math Engine](../src/math/library-arrangement.ts) checks tile membership, the eight equal sums and the column addition constraints. The [Learning Engine](../src/learning/library-arrangement.ts) owns the editable trial, undo and restoration. Render the controls and messages in the current language. Use the existing [case draft](data-model.md#problem-library-drafts). Keep a successful trial separate from the ordinary answer and any evidence of an independent proof. The six catalogue activities, the public illustration inventory and the lazy loading boundary stay unchanged.

[W53](problem-practice.md#building-a-complete-list) reuses the case view for M064 and M072. The [Math Engine](../src/math/library-products.ts) computes the bag pairs and symbolic products, validates individual choices and tests complete membership regardless of order. The [Learning Engine](../src/learning/library-products.ts) handles editing, undo and [draft recovery](data-model.md#problem-library-drafts). Show the child's own work with labels and messages from the selected edition. Keep the existing tree for M064. M072 uses symbols for four unspecified primes so the display works for every instance of the question. A valid entry, a complete collection, a submitted answer and a proof are separate outcomes. Only the ordinary answer flow can record a problem result.

[W54](problem-practice.md#planning-balance-comparisons) adds a weighing planner to M028. The [Math Engine](../src/math/library-balance.ts) derives legal comparisons, possible readings and traces for four possible odd tiles in both weight directions. A plan succeeds when each reachable path identifies exactly one tile. The [Learning Engine](../src/learning/library-balance.ts) manages choices, undo and restoration. Render the selected pans and their accessible descriptions from the same comparison. The drawing represents a hypothetical reading. No random tile is chosen. Keep the planner in the optional library, independent of the numeric answer, protected help and assessment.

[W55](problem-practice.md#cutting-and-assembling-shapes) binds each [geometry activity](interactive-models.md#geometry-work-areas) to a case and its original figure. Keep the question drawing visible and unmodified. The [Math Engine](../src/math/library-geometry.ts) derives the piece footprints, complete cell coverage, scale conversion and sectors between adjacent corner cuts. The [Learning Engine](../src/learning/library-geometry.ts) handles choices, checks and [draft recovery](data-model.md#problem-library-drafts). Use the same geometry for the working drawing and its spoken description. A measurement check is separate from the ordinary answer. A valid partition supplies an example and leaves the minimum argument to the learner. Neither work area changes the catalogue activity count or assessed records.

[W56](problem-practice.md#testing-a-strategy-and-drawing-a-network) adds [game and network controls](interactive-models.md#game-moves-and-paths) to three existing library cases. The Math Engine derives [legal moves and strategy outcomes](../src/math/library-game.ts) and [incident path counts](../src/math/library-graph.ts). For M013 and M119, follow every legal opponent choice from the submitted opening. Stop a branch at a terminal move or an unavailable reply. Keep the result of a single play separate from this check. For M022, derive the drawing, accessible path list and counts from the same pairs. Leave the lower-bound argument to the learner.

The Learning Engine manages [play and plans](../src/learning/library-game.ts), [network edits](../src/learning/library-graph.ts) and [case recovery](data-model.md#problem-library-drafts). Keep both activities within the optional library. Preserve existing routes, original illustrations and catalogue filters. A trial never fills the ordinary answer, opens the solution or changes assessed progress.

[W57](problem-practice.md#comparing-draws-with-all-possible-pairs) attaches a [probability experiment](interactive-models.md#drawing-and-counting-tile-pairs) to M118. The [Math Engine](../src/math/library-probability.ts) samples two distinct tiles, checks both winning conditions, compares unordered pairs and derives the observed and exact ratios separately. Supply randomness at draw time so tests can reproduce the choices. Reopening or rendering a trial must never draw again.

The [Learning Engine](../src/learning/library-probability.ts) manages predictions, batches, list edits, checks and [draft recovery](data-model.md#problem-library-drafts). A checked complete list establishes the fraction. To show its percentage, also require a correct answer or a requested solution that is visible under the case's existing disclosure rules. Neither drawing nor counting submits an answer or changes assessed progress. Preserve the optional library boundary, original figure and catalogue membership.

[W21](interactive-models.md#snapshots-and-support) uses the same owned rows for the original picture and the working model. The catalogue badge, activity filter and problem view use the same test for an available board. The Math Engine derives consecutive lamp states and checks the footprint and support of each bar. The Learning Engine advances or reverses the trial and preserves a rejected placement's reason for localized feedback. Keep the ordinary numerical answer independent. These models add no route, assessed skill or review event.

[W47 visual aids](interactive-models.md#library-visual-aids) use the existing optional library. M065 and M067 reuse their localized figure descriptions as visible legends. M104 keeps a learner-entered tally alongside the current frame. The count is independent of the derived lamp pattern. For M107 the Math Engine defines jump lengths, limits, positions and the relation to the target. The Learning Engine manages the selection and undo. React renders the same state as a diagram and localized controls. Keep the transient drawing separate from the catalogue's original figure inventory. A problem with a complete text question can offer an interaction without an original picture. Persist only [case-level trial data](data-model.md#visual-aid-drafts) and keep activity code behind the library entry point.

[W22 strategy cards](problem-practice.md#strategy-cards) belong to the optional problem library. Resolve a card by its path ID. For a catalogue problem, reuse membership in the existing path so both entry points lead to the same example. The content layer supplies the selected language, diagram data and matching accessible description. The view renders an example and a separate disclosure for the learner's own comparison. Keep these questions outside the inventory of 123 problems and the 15 assessed skills. No check, scheduling rule or storage migration is needed.

[W23](problem-practice.md#related-problems) binds two pairs by stable ID. A comparison resolves a second problem in the active edition using the same view and answer check as a direct visit. Keep the catalogue selection as the [return point](data-model.md#related-problem-navigation). Only the displayed case owns a response, hint or solution. The pair supplies a localized change of rule and a question for discussion. It creates no assessment or additional route.

[W24](problem-practice.md#first-steps) reuses the same navigation for three links from a starter to a challenge. The content layer defines the pairs and the prompt for each direction. The First steps filter and result badges use the starter end of these links. Keep the two W23 comparisons symmetric. Render the new illustrations from the owning problem's rows with a localized alternative. Ordinary library checks evaluate the submitted number or Yes/No choice. The learner compares the reasoning with the explanation.

[W25](problem-practice.md#creative-mathematics) adds three investigations inside the optional library route. The math module determines legal outcomes on each board. The learning module manages attempts and undo. The content layer supplies the words for the selected language. The view renders controls, restores focus and opens a mathematical explanation on request. Store [creative drafts](data-model.md#creative-mathematics-drafts) independently of catalogue problems. Keep the 123 entries, 37 illustrations, five case boards, six strategy paths and assessed evidence unchanged.

[W26](problem-practice.md#a-problem-for-next-time) uses the W23 and W24 pair definitions as the only source of related problems. The learning layer validates the chosen ID and resolves the prompt in the direction of the target in the active edition. The catalogue renders that choice separately from search results and opens the ordinary case on request. The [local preference](data-model.md#saved-library-choice) has no connection to Today, graded skills, achievements or the review scheduler. No new route, service, content package or collection import is required.

## Delivery architecture

An open tab can outlive a publication. Keep the original client’s resource checks in force until the learner explicitly updates. The [W36 recovery path](deployment.md#an-open-tab-during-a-release) uses the published revision only to explain the next action. It cannot authorise different bytes for the current client.

GitHub Actions operates at build and release time. The browser loads the static client. From W11 it opens the learner store after startup. No learner history flows back into the build. Publishing requires the [activation checks](deployment.md#first-activation).

```mermaid
flowchart LR
    Repo[Main revision] --> Verify[GitHub Actions]
    Content[Reviewed content and media] --> Verify
    Verify --> Client[Verified client artifact]
    Client --> Pages[GitHub Pages]
    Pages -->|Static entries and assets| App[Browser SPA]
    App -->|Local progress only| DB[IndexedDB on this device]
    Pages --> Smoke[Hosted revision and route checks]
```

The [W37 hosted check](quality-assurance.md#checking-newer-activities) runs outside the client. A disposable browser opens the published routes and checks a saved position by reloading the same activity. The check uses synthetic work and never reads a real learner profile. A missing required activity fails the check. Only an isolated rehearsal may expect a deliberately omitted library.

Keep the project base out of semantic IDs. Map logical routes to [generated entries](deployment.md#paths-and-direct-visits) during packaging. A real missing resource returns 404. Treat an origin change as a storage migration decision because browser progress is origin-scoped. The project path alone does not isolate IndexedDB from other applications on the same origin. Use a project-specific database name and avoid sensitive learner data. See the [release path](deployment.md#release-path) for pull requests, failure handling and recovery.
