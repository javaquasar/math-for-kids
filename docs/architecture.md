# Learning architecture

Math for Kids will help children roughly 8–12 years old recall a term, understand a rule, and use it in a new situation. A learner can ask for a visual reminder while solving a problem and return to the same step. The first pilot covers **Divisibility and remainders**.

The [Stage 1 specification](learning-architecture.md) expands this overview with a [prerequisite map](learning-architecture.md#concept-map), [skill definitions](learning-architecture.md#skill-evidence), and a [worked review schedule](learning-architecture.md#worked-learner-journey).

## Learner experience

| Area | What the learner can do |
| --- | --- |
| Today | Resume a short session, review due skills, and try a small amount of new material. |
| Learn | Browse a topic map, revisit prerequisites, and explore illustrated lessons and models. |
| Review | Recall terms, rules, formulas, and methods through short cards with immediate feedback. |
| Practice | Solve problems by topic or collection, request help, and compare a solution with a worked example. |
| Challenges | Try a mixed topic check or a competition set and revisit the skills that need work. |
| My progress | See which skills are developing, what is due next, and which achievements have been earned. |

### Starting a session

Open Today by default. Let the learner resume unfinished work or choose a topic for new activities. Show due reviews first, including earlier mistakes and hint-assisted attempts. Then offer a few new activities in the selected topic, progressing from introductory examples to independent tasks.

Practice also offers a searchable collection view. Filter by topic, worksheet or competition round, study language, and presence of illustrations. A learner can open an entire set in its original order or a single problem. Keep the active filters when the learner returns.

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

During review, ask the learner to apply the idea in a different setting. If a gap appears, return to the relevant visual explanation and preserve the learner's place. After the explanation, offer a fresh check before moving on.

Collections retain the original worksheet or round order and numbering. The same problem can appear in a collection, a topic, and a review session with one shared history.

### Topic map

Start with numbers and numeral systems, arithmetic, parity, divisibility and remainders, prime numbers, combinatorics, logic, geometry, graphs, mathematical games and strategies, the pigeonhole principle, cryptarithms, and probability.

Use concept prerequisites to guide the route through these topics. For example, understanding a divisor prepares a learner to recognize a prime number. Topic order is a suggested route. Learners can open an earlier explanation directly.

## Visual learning materials

Design each card around one idea. Put a short question next to the relevant picture. Give the learner time to predict, then reveal a short explanation and offer a fresh check. In review mode, hide the answer and any labels that disclose it until the learner responds or requests help.

| Card type | Suggested component | Learning interaction |
| --- | --- | --- |
| Term | TermCard | Connect a word to a diagram, then recall the word from the diagram. |
| Rule | RuleCard | Predict whether a rule applies, then highlight the evidence and its conditions. |
| Formula | FormulaCard | Match each symbol to a quantity in a picture and observe what changes. |
| Method | WorkedExampleCard | Reveal one reasoning step at a time and ask the learner to supply the next step. |
| Comparison | ComparisonCard | Change one feature of two illustrations and identify the mathematical difference. |
| Common mistake | CommonMistakeCard | Find the first incorrect step, repair it, and explain why the correction works. |
| Mathematical English | VocabularyCard | Recall the English word from a visual cue and reveal a translation or an example of its use on demand. |

### Reusable cards and models

A LearningCard provides a common layout for the prompt, illustration, optional clue, response, and feedback. The seven card types above select the teaching interaction. A WorkedExampleCard presents a method one step at a time. A VocabularyCard can focus on English or another target language.

An InteractiveModel takes parameters from the activity. Reuse a model across lessons, review cards, and independent problems. Changing the numbers should update the drawing, explanation, and expected answer together.

| Model | Learner action | Scope |
| --- | --- | --- |
| DivisionModel | Distribute objects among equal groups. Change the total or group count and watch the remainder change. | Pilot |
| FactorPairModel | Rearrange a fixed number of tiles into complete rectangular arrays and compare the side lengths. | Pilot |
| DivisibilityModel | Change a digit and compare the digit sum with the divisibility test for 3. | Pilot |
| NumberLine | Move a point and compare positions or distances. | Later candidate |
| FractionModel | Change the partition of a whole and compare shaded parts. | Later candidate |
| GeometryGrid | Resize a rectangle and compare its area with the count of unit squares. | Later candidate |
| GraphModel | Connect towns and inspect the number of roads meeting at each town. | Later candidate |
| CombinationsModel | Rearrange selected objects and decide when order changes the outcome. | Later candidate |
| BalanceScale | Move objects between pans and predict which side will move down. | Later candidate |

### Visual and interaction guidelines

The [Stage 2 design system](design-system.md) specifies the [card patterns](design-system.md#card-patterns), [visual models](design-system.md#three-visual-models) and [help states](design-system.md#help-and-feedback). Its [phone and tablet studies](design-system.md#one-idea-across-three-screens) follow the same quantity from picture to equation. Use the [language and illustration rules](design-system.md#languages-and-illustrations) to choose which labels and descriptions a learner can access before reveal.

- Use an illustrated workbook style with a light background, a few soft accent colors, large rounded type, and distinct mathematical symbols. Keep the same quantity identifiable through labels, shape, and color.
- Place the diagram, labels, and active step together. Let a learner change one quantity and see the objects and notation update together. Provide a reset action and a readable static equivalent.
- Use short, replayable motion to show a mathematical change. Respect reduced motion. Give each diagram a localized text alternative that preserves the challenge before the reveal.
- Support tablets, narrow screens, keyboard input, and touch targets of at least 44 by 44 CSS pixels. Provide a tap or keyboard alternative to dragging.
- In tablet layouts, keep the current illustration and large controls within reach in portrait and landscape. Use story illustrations and a friendly guide to connect objects to the concept. After a mistake, offer one specific clue and let the learner retry or pause.
- Let learners revisit earned achievements from My progress. Tie each achievement to a learning action, such as explaining a rule or applying it independently. Link it to the relevant topic on the map.

## Content and learning records

Separate versioned teaching material from each learner's activity. Give reusable content stable IDs that survive translation and reordering.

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
| Skill | Defines an observable outcome, such as explaining a rule or recalling a term in English. |
| Localized variant | Provides the language, review status, ordered content blocks, hints, worked solution where applicable, and source references. |
| Media asset | Records a relative path, provenance, source page when applicable, localized alternative text, and language dependencies. |
| Answer definition | Defines accepted values and normalization rules or a rubric for self-assessment. |
| Attempt | Records a unique event ID, activity ID, assessed skill, attempted language, time, outcome, and help used. |
| Mastery | Summarizes evidence of a learner's independent and assisted performance for a skill. |
| ReviewSchedule | Stores the next review date and interval for a learner and skill. The queue selects an eligible card or problem for that skill. |

A problem can involve several skills. Each check identifies the skill it actually assesses. An open-ended failure alone cannot identify which prerequisite needs practice. Offer a short diagnostic check before changing prerequisite mastery.

### Languages and illustrations

- Keep interface and study language preferences independent. Support Ukrainian (`uk`), Russian (`ru`), and English (`en`) across lessons, cards, models, and problems.
- Keep the current activity ID, step, and input when switching languages. Share mathematical progress across equivalent variants. Key vocabulary recall by term and target language. Looking up a translation during a vocabulary check counts as help on that check.
- Offer an optional glossary from any lesson or problem. If a translation is missing, show the available languages explicitly. Publish reviewed variants and verify mathematical equivalence before sharing progress between editions.
- Preserve the reading order of text, notation, tables, and media in each variant. Keep illustrations next to the steps they explain. Share language-neutral diagrams and provide localized assets or adjacent translations for embedded words.
- Validate IDs, prerequisite cycles, skill links, locale codes, ordered media references, and file availability. Report incomplete translations and distinguish authored content from future imports.

### Mathematics in English

Offer Mathematics in English as a study option within Learn and Practice. A learner can keep the menus in their preferred language and open an English condition. Each activity can link to a short glossary of the terms it uses. For division, label the divisor, quotient, and remainder on the same diagram and let the learner reveal a familiar-language definition for each.

A glossary lookup during mathematics practice helps with reading. A translation that reveals the target word in a vocabulary check counts as assisted recall. A later word review can hide the labels, ask for the English term, and reveal the same diagram with the correct label. Keep the original mathematical attempt and its schedule intact.

### Source illustrations and common material

A future import should preserve each source page reference, the ordered figures, and any shared tables, examples, or notes used by several problems. Keep source fragments available for editorial comparison, including continuations on later pages. Store an image's original language and its relationship to each variant. When a translation reuses a diagram from another language, record that origin explicitly.

## Practice and spaced review

Track four outcomes independently for each relevant concept. A learner may recognize a term, explain the rule, apply it independently, and recall its English name at different times. A missed English word schedules a vocabulary review while the mathematical skill keeps its current interval.

The following intervals are configurable pilot defaults. Count each submitted check once. Opening an explanation or changing the display language alone has no effect on the schedule.

| Evidence | Next review |
| --- | --- |
| Incorrect or unable to recall | Retry after a few other cards, or carry the item to the next session if the session ends. |
| Correct with a hint or after viewing the answer | Revisit the next day. |
| First independent success | Revisit in 3 days. |
| Second consecutive independent success | Revisit in 7 days. |
| Continued independent success | Revisit in 14 days, then 30 days for subsequent successes. |

After a miss or assisted attempt, restart the independent sequence. The [pilot review policy](learning-architecture.md#review-decisions) explains how early practice and delivery retries affect the schedule. Rotate examples as they become available. Show overdue and due skills before new material, limit the session size, and carry unfinished reviews forward.

Check supported numeric answers using explicit normalization rules. For drawings, proofs, and strategies, reveal a worked explanation and offer three localized choices, “I solved it myself”, “I used a hint”, and “I need more practice”. Preserve the distinction between self-assessment and automatic evaluation.

## Runtime and project layout

The pilot uses React, TypeScript, React Router in Framework Mode, and Vite. The production build runs as a single-page application on a static host. See the [technology stack](technology-stack.md) for library responsibilities and [ADR 0001](adr/0001-pilot-technology-stack.md) for trade-offs and limits.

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

The arrows show how the components work together. Interactive models and answer checks share the same calculations. The application passes the Learning Engine's results to the storage adapter, which writes them to IndexedDB through Dexie. The dotted arrow marks a possible future synchronization path.

### How a learning session works

1. A route opens a stable activity ID. The content loader selects a reviewed study variant and resolves its ordered text, formula, and media blocks. Interface strings use the learner's independent interface language.
2. The Math Engine takes quantities and constraints and returns mathematical results. React uses that result to draw the SVG diagram, render notation with KaTeX, and describe the same state in words. Motion illustrates transitions between states.
3. The activity keeps its step, input, and model values when the learner changes language. The view replaces localized strings and media using the same activity and step IDs.
4. On submission, the storage adapter opens a Dexie transaction and checks the event ID. A retry of a committed event returns its recorded outcome. For a new event, the adapter reads the latest skill state.
5. Within that transaction, the Learning Engine evaluates the assessed skill using the Math Engine, the current skill state, and an explicit timestamp. The adapter saves the attempt, mastery, and next review date together. If the write fails, preserve the input and reuse the event ID when retrying.

### Module boundaries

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

Create implementation directories when their first files are needed. The [implementation plan](implementation-plan.md) tracks remaining choices about hosting, versions, and future synchronization.
