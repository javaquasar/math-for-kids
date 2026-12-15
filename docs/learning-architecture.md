# Stage 1 — Learning architecture

**Design scope** · Divisibility and remainders · Ages 8–12 · Ukrainian, Russian, and English

A learner can understand a remainder, explain its limits and use it correctly while still struggling to recall its name. The pilot tracks those outcomes separately. This specification defines the links, evidence and review decisions behind the [learner experience](architecture.md#learner-experience).

| Reader | Start here |
| --- | --- |
| Curriculum author | [Concept map](#concept-map), [pilot inventory](#pilot-inventory), and [card coverage](#card-coverage) |
| Designer | [Lesson journey](#lesson-journey) and [language and illustration rules](#language-and-illustration-rules) |
| Engineer | [Content relationships](#content-relationships), [engine boundaries](#engine-boundaries), and [revision policy](#revision-policy) |
| Reviewer | [Worked learner journey](#worked-learner-journey) and [acceptance checks](#acceptance-checks) |

## Concept map

The [topic map](architecture.md#topic-map) lists the broader curriculum. This diagram expands one topic. Arrows point from a prerequisite to the concept that uses it. The two entry points are prior knowledge that a learner can revisit. A solid arrow recommends a route within the pilot. The dotted arrow leads to a later topic.

```mermaid
flowchart TD
    G["Equal groups and multiplication"] --> D["Division with a remainder"]
    D --> X["Exact division"]
    X --> F["Factors and multiples"]
    P["Decimal place value"] --> S["Digit sums"]
    X --> T["Divisibility by three"]
    S --> T
    F -.-> N["Later topic: prime numbers"]
```

A prerequisite guides suggestions. A learner may open any lesson directly. If a prerequisite has no evidence, offer a brief check or let the learner continue. If a check reveals difficulty, offer the specific earlier explanation and keep the original activity open for return. A missed vocabulary item changes only vocabulary practice.

| Concept ID | Learner capability | Suggested support | Next use |
| --- | --- | --- | --- |
| `equal-groups` | Connect equal groups to a product. | Count one row, then all rows. | Division |
| `place-value` | Identify the digits in a decimal numeral. | Highlight one place at a time. | Digit sums |
| `division` | Identify what each group receives and what remains. | Distribute whole objects across equal groups. | Exact division |
| `exact-division` | Connect a zero remainder to divisibility. | Compare two adjacent totals with the same divisor. | Factors and divisibility tests |
| `factors` | Connect factor pairs, products, and multiples. | Rearrange a fixed set of tiles. | Prime numbers in a later topic |
| `digit-sum` | Add the digits of a numeral. | Highlight each digit as it enters the sum. | Divisibility by three |
| `multiple-of-three` | Use a digit sum to decide whether three divides a number. | Link a changed digit to its effect on the sum. | Independent reasoning |

## Pilot inventory

These are proposed authoring targets for [the pilot](implementation-plan.md#pilot-scope). A term represents a mathematical meaning shared by all three locales. The table allocates ten terms and five rules across three lessons. A lesson can reference terms introduced earlier.

| Lesson ID | New terms | Rules | Model |
| --- | --- | --- | --- |
| `sharing` | dividend, divisor, quotient, remainder | R1, R2 | DivisionModel |
| `arrays` | divisible, factor, factor pair, multiple | R3, R4 | FactorPairModel |
| `digits` | digit, digit sum | R5 | DivisibilityModel |

The [Stage 4 model studies](interactive-models.md) trace these rules through [learning modes](interactive-models.md#learning-modes) and [mathematical boundary cases](interactive-models.md#mathematical-cases).

Use whole-number dividends and positive integer divisors. Use positive integers for the factor-pair model and base ten for the digit model.

| Rule | Mathematical meaning | What the visual must explain |
| --- | --- | --- |
| R1 | Dividend = divisor × quotient + remainder. | Every object belongs to a complete group or to the remainder. |
| R2 | The remainder is at least zero and smaller than the divisor. | A full extra round of sharing reduces an oversized remainder. |
| R3 | A number is divisible by a positive divisor exactly when the remainder is zero. | An exact arrangement uses every object. |
| R4 | Two positive integers form a factor pair of a number exactly when their product equals that number. | Both side lengths describe one complete rectangle. |
| R5 | A whole number is divisible by three exactly when its digit sum is divisible by three. | Compare the numeral and its digit sum before and after a digit changes. |

## Content relationships

```mermaid
flowchart TD
    T[Topic] --> C[Concept]
    C --> L[Lesson]
    C --> S[Skill]
    C --> R[Terms and rules]
    L --> B[Ordered steps]
    B --> V[Visual model]
    B --> A[Card or problem]
    A --> Q[Scored check]
    Q -->|one target| S
    A --> W[Reviewed language variants]
    W --> M[Ordered text and media]
    R --> B
```

- A topic suggests an order for concepts. Each concept records its prerequisite IDs once. Authors can reuse the same concept in several topics.
- A lesson orders steps by stable step ID. Each step can reference a rule, term, model, or activity. Preserve the step ID across translations even when text and figure order differ.
- A card or problem can involve several skills. Each scored check names one target skill and its evaluation method. A multi-part problem needs distinct check IDs for independently scored parts.
- A skill can have many eligible checks. Reusing an activity in a different collection preserves its identity. A model interaction counts as exploration until the learner submits a defined check.
- Record the activity ID, check ID, content revision and selected locale on every attempt. Use that single locale for the prompt, supported answers and feedback.

## Skill evidence

The [Stage 8 map](progress-and-motivation.md#skill-map) groups these checks by lesson and scope. The [worked progress example](progress-and-motivation.md#worked-example) illustrates how different evidence for the same skill appears over time. An earned achievement describes a past action. The current review decision still comes from the schedule.

Use one stable skill ID per observable outcome. Key term recognition (C01 and C08) and term recall (C06, C11 and C15) by learner, skill and selected locale. Other checks track mathematical reasoning or application by learner and skill across equivalent variants. Keep the attempted locale on every record.

| Outcome | Example skill ID | Evidence for independent success | Evidence that belongs elsewhere |
| --- | --- | --- | --- |
| Recognize a term | `division.recognize-remainder` | Match a supplied term to the correct part of an unlabeled diagram. | Naming it from memory is a vocabulary check. |
| Explain a rule | `division.explain-bound` | Explain why another complete round would still be possible. | Computing a correct number alone establishes application. |
| Apply a method | `division.find-remainder` | Determine the remainder for a fresh arrangement without help. | Following a revealed worked step counts as assisted. |
| Recall a word | `vocabulary.remainder` in the active locale | Supply the term from a concept cue in the same language with the label hidden. | Reading an exposed label provides assisted evidence. |

The pilot uses four kinds of evidence across the topic. Recognition uses a supplied label. Recall requires the learner to produce the label. Rule comprehension requires a reason. Independent application requires a fresh case. Authors select the appropriate checks for each concept. A learner who struggles with a compound problem can take a separate diagnostic check. Only the diagnostic's target receives its result.

### Card coverage

The [Stage 3 check inventory](learning-cards.md#check-inventory) gives the response, success condition and first clue for each ID. Its [teaching notes](learning-cards.md#terms-and-rules) connect the ten meanings and five rules to the pictures.

Each row reserves one of the 15 review cards. Each card has one scored check in the pilot. The labels below describe what an author should be able to assess. Locale variants share the same card ID. Every term card is available independently in each supported language.

| ID | Lesson | Card type | Target skill ID | Evidence |
| --- | --- | --- | --- | --- |
| C01 | sharing | Term | `division.recognize-remainder` | Identify the objects left over. |
| C02 | sharing | Comparison | `division.distinguish-roles` | Distinguish the group count from the amount per group. |
| C03 | sharing | Formula | `division.reconstruct-total` | Account for the full dividend using R1. |
| C04 | sharing | Common mistake | `division.explain-bound` | Explain the error in an oversized remainder using R2. |
| C05 | sharing | Method | `division.find-remainder` | Complete a new grouping independently. |
| C06 | sharing | Term recall | `vocabulary.remainder` | Recall the word for the leftover amount. |
| C07 | arrays | Rule | `exact-division.explain-zero` | Explain how R3 applies to a complete array. |
| C08 | arrays | Term | `factors.recognize-pair` | Match two rectangle dimensions to a factor pair. |
| C09 | arrays | Comparison | `factors.distinguish-multiple` | Distinguish a factor from a multiple. |
| C10 | arrays | Method | `factors.verify-pair` | Verify an exact fill using R4, with no gaps or spare tiles. |
| C11 | arrays | Term recall | `vocabulary.factor` | Recall the name for a factor. |
| C12 | digits | Method | `digit-sum.compute` | Compute a digit sum including a zero digit. |
| C13 | digits | Rule | `multiple-of-three.explain-test` | Explain both outcomes of R5. |
| C14 | digits | Common mistake | `multiple-of-three.apply-test` | Correct a decision based only on the last digit. |
| C15 | digits | Term recall | `vocabulary.digit-sum` | Recall the name of the sum. |

## Lesson journey

```mermaid
flowchart TD
    Start[Open or resume lesson] --> Visual[Explore a visual model]
    Visual --> Rule[Connect the picture to a rule]
    Rule --> Worked[Reveal one worked step at a time]
    Worked --> Check[Try a fresh check]
    Check --> Result{Outcome}
    Result -->|Independent| Apply[Apply in a new setting]
    Result -->|Assisted| Guide[Revisit the relevant step]
    Result -->|Missed| Diagnose[Offer a focused diagnostic]
    Diagnose --> Guide
    Guide --> Check
    Apply --> Review[Schedule the assessed skill]
```

Every submitted check follows the [review policy](#review-decisions), including checks on the return path. The diagram shows what the learner sees next. An independent problem that exposes a gap follows the same support path as a short check. Learners can pause at any step. Resume with the same activity, model parameters, draft response, and assistance history.

| Step | Visible to the learner | Evidence policy |
| --- | --- | --- |
| Explore | Objects and controls for one changing quantity. | Exploration leaves the review schedule unchanged. |
| Explain | A rule beside the relevant diagram, with optional term labels. | Opening a lesson counts as navigation. |
| Work through | One reasoning step at a time, with replay and a static alternative. | Use a fresh prompt for an independent attempt. |
| Check | A cue and response control. Hide answer-bearing labels until reveal. | Record the assessed skill, response method, and help used. |
| Apply | A different arrangement or representation of the concept. | Score only the named target. Keep the learner's original draft when help opens. |

### Language and illustration rules

Use one selected locale throughout the activity. Resolve the question, definition, term, examples, glossary, accepted answers, image labels, speech output, controls and feedback in that locale. A child learns a word from its mathematical meaning. Translation is outside the pilot.

- On a switch, keep the same activity, step and quantities. Save text, help and reveal state under the outgoing locale. Resume only the selected locale’s own state, starting with an empty answer and hidden clue on first entry. Switching back restores unfinished work. A language change creates no attempt.
- Keep each variant's text, figures, captions, and tables in reading order. Bind a figure to a stable step and semantic role. Two variants can share one asset, use different assets, or divide one composite figure into several parts.
- Record each asset's origin, language dependency, and localized alternative text. Review labels embedded in the image as well as captions and screen-reader descriptions. Provide a prompt-safe version and a full explanation when a label would reveal the answer.
- Use a glossary written entirely in the selected language. A lookup that discloses the assessed answer counts as help. Accept only the reviewed terms and synonyms for the active locale. A response valid only in another language receives a local retry cue without a translation.

## Review decisions

[Stage 6](spaced-repetition.md#review-decisions) details the calendar and [retry rules](spaced-repetition.md#after-a-miss). Only a fresh independent answer at an eligible time can advance the sequence. A carried retry is eligible in the next round once independent recall is safe and a fresh case is available. The diagram summarizes scored checks with a valid case.

```mermaid
flowchart TD
    Action{Submitted check?} -->|No| Keep[Preserve the draft and schedule]
    Action -->|Yes| Scored{Outcome}
    Scored -->|Missed| Retry[Retry after other cards or next session]
    Scored -->|Correct with help| Tomorrow[Review tomorrow]
    Scored -->|Independent| Due{Fresh and eligible?}
    Due -->|Yes| Advance[Advance the interval]
    Due -->|Early practice| Same[Keep the due date]
    Retry --> Reset[Reset the independent streak]
    Tomorrow --> Reset
    Reset --> Save[Update only the assessed skill]
    Advance --> Save
    Same --> Save
```

Use the [pilot intervals](architecture.md#practice-and-spaced-review) for qualifying reviews. The proposed pilot policy counts the first independent success and subsequent due reviews toward the interval sequence. Extra successful practice before the due date leaves the next date in place. A miss or assisted result still brings review forward and restarts the independent sequence.

A correct response after a clue counts as assisted. A submitted incorrect answer remains a miss if the learner subsequently reads the explanation. Store a later retry as a new attempt. A correct response after an answer reveal on the same prompt is assisted. Use a fresh check for independent evidence. For an open response, record the learner's self-assessment separately from automatic scoring. Comparing an already completed response with the rubric is part of self-assessment.

Today selects unfinished work and due term reviews only in the chosen language. Include shared mathematical checks with a reviewed variant in that language. Offer due items oldest first, followed by new work within the session limit. Rotate examples for the same skill where possible. If a reviewed variant is missing, keep the check due and continue with other eligible work. Never substitute another language.

## Engine boundaries

| Owner | Inputs | Outputs and invariants |
| --- | --- | --- |
| Content loader | Content revision, activity, step, study locale | Reviewed blocks, model parameters, target skill, and answer definition. Flag broken references before publication. |
| Math Engine | Validated mathematical quantities and operation | Exact results and constraints shared by grading and models. For division, require a positive divisor and enforce R1 and R2. |
| Learning Engine | Check, submitted response or rubric result, assistance, current skill state, time, policy | Outcome, skill evidence, and review decision. Keep calculations deterministic and independent of storage and language presentation. |
| Session coordinator | Active step, selected locale, input and help history | Draft and submission event bound to that locale. Reuse an event ID on a delivery retry and create a new ID for a new attempt. |
| Storage adapter | Submission event and current local records | One committed attempt and corresponding mastery and schedule changes, or a recoverable failure. |

### Recording an attempt

```mermaid
sequenceDiagram
    participant UI as Session
    participant DB as Storage
    participant LE as Learning Engine
    participant ME as Math Engine
    UI->>DB: Submit check with event ID
    DB->>DB: Open transaction and check event ID
    alt Event already committed
        DB-->>UI: Return recorded outcome
    else New event
        DB->>LE: Evaluate against latest skill state
        opt Mathematical check
            LE->>ME: Evaluate quantities
            ME-->>LE: Return mathematical result
        end
        LE-->>DB: Return evidence and review decision
        DB->>DB: Commit attempt and derived state together
        alt Commit succeeds
            DB-->>UI: Confirm result and due date
        else Commit fails
            DB-->>UI: Preserve draft and retry same event
        end
    end
```

Keep media loading and translation outside the write transaction. Read the latest skill state inside it. Concurrent submissions of the same event must converge on one stored outcome. After a reload, recover a committed result by event ID before scheduling another check.

## Revision policy

| Change | Required action | Effect on history |
| --- | --- | --- |
| Wording, layout, or equivalent localized artwork | Keep semantic IDs, update the revision, and review affected variants. | Reuse the skill history and due date. |
| Reordered lesson or collection | Resolve the saved step by ID. If it was removed, offer the nearest valid lesson entry. | Keep prior attempts and the original revision on record. |
| Different mathematical objective or changed meaning of a term | Assign a new skill or term ID. Review whether the activity also needs a new ID. | Start new evidence for the changed objective. Retain the old record. |
| Retired activity | Find another reviewed check for the same skill. Flag skills without an eligible check for editorial review. | Retain history and avoid issuing a broken link. |

Validate each proposed content package before publication. Reject duplicate IDs, prerequisite cycles, unresolved required references, invalid model ranges, and checks without exactly one target. Report the owner ID, locale, step, and failing reference where applicable. Keep incomplete translations out of the available variant list. Require a mathematical and language review of equivalent prompts, correct answers, hints, and diagrams.

## Worked learner journey

This walkthrough follows `division` with Ukrainian selected throughout. The descriptions below are editorial notes in English. Dates use the configurable pilot intervals. The session ends before a missed term can return.

| When | Activity and observation | Evidence and next action |
| --- | --- | --- |
| Day 0 | The learner revisits equal groups, opens the `sharing` lesson, and explores R1 and R2 with DivisionModel. | Exploration only. Keep the current review dates. |
| Day 0 | C01 asks the learner to identify the leftover objects. They do so independently. | `division.recognize-remainder` in `uk` is due on day 3. |
| Day 0 | C04 asks why a remainder large enough for another round of sharing violates R2. The learner explains it after a clue. | `division.explain-bound` is due on day 1. |
| Day 0 | C05 uses a fresh arrangement. The learner finds the remainder unaided. | `division.find-remainder` is due on day 3. |
| Day 0 | In a new independent problem the learner applies the same method correctly. | The problem also targets `division.find-remainder`. Early practice keeps day 3. |
| Day 0 | After C04 and C05 without another supplied label, C06 asks the learner to name the leftover amount under the [recall safeguard](spaced-repetition.md#protecting-recall). They cannot recall the term. | Only `vocabulary.remainder` in `uk` enters the retry queue. |
| Day 1 | Today offers the carried-over word and the assisted rule. Both are recalled independently on fresh checks. | Both are due on day 4. The two day 3 reviews remain scheduled. |
| Day 3 | The learner solves a new application check independently. | The second qualifying success moves `division.find-remainder` to day 10. Recognition remains due until checked separately. |

## Acceptance checks

These are design scenarios for the [implementation milestones](implementation-plan.md). The worked journey provides the expected outcomes for the first stage.

| Scenario | Expected observation | Verify in stage |
| --- | --- | --- |
| Follow the division route | A reviewer can trace an entry concept, lesson, rule, model, four outcomes, independent practice, and next due dates. | 1 |
| Review the activity without color or motion | The current step, object groups, and feedback remain understandable. | 2 and 4 |
| Validate a candidate package | A duplicate check, circular prerequisite, or broken media path identifies the affected record. | 3 |
| Change language while answering | The step and quantities remain. The new locale shows only its own draft and clues. Returning restores the previous draft without scoring it. | 5 |
| Miss a term after correct arithmetic | Only the active locale’s term returns early. The arithmetic due date and the two other term histories stay unchanged. | 6 |
| Open Today in a different language | A term due in the previous language stays pending there. No foreign prompt, clue or answer appears in the new queue. | 5 and 6 |
| Retry a write after losing confirmation | One event contributes one recorded attempt and one schedule update. | 6 |
| Compare an open solution or request a hint | Self-assessed and assisted evidence remain distinguishable. | 7 |
| Reorder content and resume | Earlier history stays attached to the same skills and the learner returns to the saved step where available. | 8 and 9 |

The [Stage 2 design studies](design-system.md#one-idea-across-three-screens) apply this journey to a lesson, a recall card and a worked solution. The [review checklist](design-system.md#review-checklist) tracks visual and interaction checks across milestones. See the [Stage 6 pilot settings](spaced-repetition.md#pilot-settings) for proposed round limits, retry gap and local dates. Confirm them before W11. [Stage 7](problem-practice.md#checking-a-number) proposes exact whole-number checks and [self-assessment](problem-practice.md#comparing-an-explanation) for open work. Its three design examples reuse existing targets without adding card IDs.
