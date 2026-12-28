# Design system

Stage 2 defines the visual language and interaction patterns for children aged 8–12. The screens below are original static studies for the [pilot learning journey](learning-architecture.md#worked-learner-journey). They use invented quantities and artwork. The controls illustrate intended behavior. See the [working preview](#working-preview) for the controls available today. Classroom observations and assistive technology checks are pending.

**Design goal** — A child can point to the part of the picture that explains a rule, try a change, and later recall the idea with fewer cues. Keep one question, one relevant picture and one primary action in view. Let the child control the pace.

[Lesson](#lesson) · [Recall](#recall) · [Worked solution](#worked-solution) · [Visual foundations](#visual-foundations) · [Card patterns](#card-patterns) · [Help and feedback](#help-and-feedback) · [Review checklist](#review-checklist)

## Working preview

On the [live cover](https://javaquasar.github.io/math-for-kids/), select **Try the workbook**. Choose a shape and give the drawing a title. This original English preview demonstrates layout and controls. It has no answer key, assessment or progress record. Going back to the cover keeps the draft in memory. Reloading clears both the draft and the manual motion preference.

The [shared UI](../src/ui/index.ts) supplies buttons, labeled fields, feedback, the activity layout and a settings dialog. [Workbook styles](../src/ui/workbook.css) use Tailwind CSS 4.3.5 with the Vite plugin and semantic CSS variables. Radix Dialog 1.3.4 manages modal focus and dismissal. The [pattern preview](../src/pattern-preview.tsx) uses native radios and an inline SVG. Both the drawing and its accessible description use the selected shape. A brief CSS transition on the stamps is suppressed by **Still steps** or the device’s reduced-motion preference. Teaching models and their replay controls are separate work.

The following captures show the running interface with keyboard focus on **Star**. At 360 CSS px the controls follow the illustration. At 944 CSS px the illustration occupies 492 px, followed by a 36 px gap and 336 px for the response. See [QA02 coverage](quality-assurance.md#workbook-preview) for device limits.

![Narrow workbook preview with the first shape focused below the drawing](assets/w02/preview-360.png)

![Wide workbook preview with the same shape focused beside the drawing](assets/w02/preview-944.png)

## One idea across three screens

Follow the same three plates across the screens. During teaching, name the leftover amount. During recall, hide the name. During explanation, show exactly where that quantity appears in the equation. The repeated drawing makes the design easy to compare. Use a fresh arrangement for an independent assessment.

### Lesson

![Tablet and phone lesson with three plates of four oranges, two more inside a dashed loop, a quantity control and a prompt to add one.](assets/design-system/lesson.png)

**What the child sees.** Each plate holds four oranges. The dashed loop contains the two that cannot complete another round. Pip, the illustrated bird, asks what would happen with one more orange. The guide asks one concrete question and leaves the drawing unobstructed.

**What changes.** The plus button adds one to the total while the three plates stay fixed. Update the total in the prompt, the stepper, the picture and the explanation together. Reset restores the opening quantities. *See the steps* opens the explanation for the current quantities.

### Recall

![C06 on tablet and phone. A question mark points at the dashed loop. The answer field has focus and the learner has typed three letters.](assets/design-system/recall.png)

**What disappears.** C06 asks the child to name the amount left over. Hide the term in the title, picture labels, alternative description, answer suggestions and guide text. The field starts empty. In this English lesson the child has typed “rem”. Each language uses its own prompt, draft and accepted terms.

**What stays.** Keep the dashed loop, the question, a visible field label and *Get a hint*. The guide can suggest saying the word quietly. A deliberate clue such as “The word starts with r” counts as help. Keep the draft and show the clue next to the field.

### Worked solution

![Final step on tablet and phone. The three groups match the product three times four. The two outside the plates match the final addend. Replay and Try one are available.](assets/design-system/worked.png)

| Step | Highlight in the picture | Explanation and action |
| --- | --- | --- |
| 1 · Make equal groups | Keep all three plates visible. Show the same number on each. | “Each plate has 4. How many are on the plates?” Let the child predict before choosing *Next step*. |
| 2 · Count what is left | Keep the twelve grouped oranges in place. Outline the other two. | “We need 3 for another round. We have 2.” Connect the picture to R2, $0 \leq 2 < 3$. |
| 3 · Check the total | Match the plate counts to $3 \times 4$ and the loop to $+\,2$. | “There are 12 on the plates. Add the 2 left over to get 14.” *Replay* returns to step 1. *Try one* opens a fresh check. |

Show “Step 1 of 3” in words and numbers. Advance only on request. For exact division, step 2 shows the empty loop and explains zero. When there are fewer objects than plates, keep every plate visible with a count of zero.

## Visual foundations

![Workbook palette, rounded type, focused text field, button hierarchy and examples of a clue, a retry and a successful explanation.](assets/design-system/foundations.png)

Use a light workbook page, rounded print and generous space around the math. Reserve the strongest filled control for the next action. Use decoration only where it helps the child find or interpret the relevant object. The examples on the sheet above are separate component states.

### Color and emphasis

These proposed color pairs use opaque surfaces. Ratios are calculated from the specified foreground and background values. Recheck actual text, icons, boundaries and focus indicators in the rendered product.

| Role | Foreground | Surface | Contrast | Other cue |
| --- | --- | --- | --- | --- |
| Main text | `#192E48` | `#FFFEFB` | 13.65∶1 | Heading weight and reading order |
| Supporting text | `#486078` | `#FFFEFB` | 6.47∶1 | Short caption next to the object |
| Primary action | `#FFFFFF` | `#3E45AE` | 7.87∶1 | Filled shape and specific verb |
| Secondary action or clue | `#3E45AE` | `#EEEDFF` | 6.82∶1 | Outline, lamp or replay icon and label |
| Equal groups | `#126950` | `#DCF5E9` | 5.78∶1 | Solid plates and repeated count labels |
| Leftover amount | `#8A460F` | `#FFF1CA` | 6.31∶1 | Dashed loop outside the plates |
| Keyboard focus | `#207180` | `#FFFEFB` | 5.57∶1 | Continuous outer ring and clear gap |

Keep diagram roles separate from answer status. A remainder of two can be correct. An amber loop always means “outside the groups” in this model. A retry uses a return arrow and explanatory text **outside** the diagram. A success uses a check mark and names the reasoning. In grayscale a child should still be able to locate the same quantities.

Use at least 4.5∶1 for instructional text and 3∶1 for essential graphics, control boundaries and focus against adjacent surfaces. Pale dividers carry no information. Use a contrasting edge for a field, selectable tile or other object whose boundary matters. Give focus a 3 px ring with a 2 px gap. On dark fills use a light inner edge.

For [C07](quality-assurance.md#stage-3-entry-and-layout-checks), use a neutral outline around the whole tappable choice row, with at least 3∶1 contrast against the adjacent surfaces. Keep the native radio visible. Show selection with the checked mark and a changed row treatment. Keyboard focus adds a separate ring around the row. Compare all three states in grayscale.

### Type and space

The mockups use Nunito with Latin and Cyrillic glyphs. Use a system sans serif fallback. Inspect the Ukrainian letters with dots, the apostrophe, Cyrillic descenders, and the difference between zero and capital O after a font change. Keep math notation in a dedicated math face.

| Role | Narrow screen, size / line height | Wide screen, size / line height | Weight |
| --- | --- | --- | --- |
| Activity title | 29 / 36 | 40 / 48 | 900 |
| Question | 18 / 24 | 21 / 30 | 600 |
| Explanation | 17 / 24 | 20 / 28 | 600 |
| Field label, action or guide | 16 / 22 | 16–18 / 24 | 800–900 |
| Standalone equation | 24 / 34 | 29–33 / 42 | Math face |
| Section or step marker | 12 / 18 | 14 / 20 | 900 |

Sizes are CSS pixel references at default text settings. Use scalable type. Reserve uppercase for short orientation labels. Avoid paragraphs in all caps. Keep prompts to one question and explanations to one reasoning step. Allow translated text to take another line.

- Use a 4 px grid. Keep 8 px between related controls, 12–16 px between a label and its group, 24 px between activity regions and 32–40 px around a wide page.
- Use 14–16 px corner radii for controls, 18–22 px for inset panels and up to 28 px for the outer page. A light shadow may suggest a pressable surface. Never use shadow alone to identify an action.
- Make every interactive target at least 44 × 44 CSS px, including back, pause, help, close and quantity controls. Use approximately 50 px for the primary button height. Grow it for wrapped text.

## Layout and focus

The same reading order works in both layouts. The diagram shows the order of regions. Only interactive elements belong in the tab sequence.

```mermaid
flowchart TD
    Nav[Back, language and pause] --> Q[Step, title and question]
    Q --> Fig[Illustration and description]
    Fig --> Input[Model controls or answer field]
    Input --> Note[Guide, clue or feedback]
    Note --> Row[Secondary then primary action]
    Row -->|Help| Note
    Row -->|Continue| Next[Next step heading]
```

| Available width | Layout decision | Failure to prevent |
| --- | --- | --- |
| 320–359 px | One column, 16 px gutters. Stack action buttons in reading order. Collapse the section name before shrinking the language or pause control. | A long button label pushing the primary action off screen. |
| 360–767 px | Use 20 px gutters where space allows. Put the picture above the response. Place actions side by side only when both labels fit. | A fixed footer covering the field when the keyboard opens. |
| 768–899 px | Give the figure more room while keeping the portrait reading order. Limit text width and center the activity. | Separating the active step from the part it describes. |
| 900 px and wider | Use two columns when the figure has at least 440 px and the response at least 320 px. At 944 px use 40 px gutters, a 492 px figure, a 36 px gap and 336 px for the response. Cap the page at 1120 px. | Stretching the diagram or creating a second tab order. |

The primary studies show 360 × 744 and 944 × 720 CSS px, with the surrounding board excluded. Heights can grow. Use available space after zoom, orientation changes and text enlargement. Reflow into a single column when either column becomes too narrow. Allow vertical scrolling and keep the focused control visible.

**Focus behavior** — On entry, announce the new step heading. Keep focus on an activated stepper and announce the new total and grouping once. Associate an inline clue or validation message with the response. Return focus to the field on *Try again*. A language picker or pause dialog must have a name, a close action and a return path to its trigger. Escape closes it. Back and pause preserve unfinished work.

### Practice on a small screen

The [Practice choices](information-architecture.md#practice-choices) are visible on entry. Pair each icon with a short label. Keep the text in reading order and leave room for focus rings. When the icon and direction arrow would squeeze a word into a narrow column, give the label the full row. Keep the hit area at least 44 × 44 CSS px. The [layout check](quality-assurance.md#choosing-an-activity-on-practice) measures the far edge of the first control with normal and doubled text.

The cover uses a complete workbook label in the selected edition. Present only the variant that fits. The hidden phrase must also be absent from the accessibility tree. Keep the main title, illustration and Today intact.

| Edition | Full label | Short label |
| --- | --- | --- |
| English | The Math Workbook | Workbook |
| Ukrainian | Зошит з математики | Зошит |
| Russian | Тетрадь по математике | Тетрадь |

## Card patterns

See the [seven paired card studies](learning-cards.md#seven-visual-examples) for examples of what to show and hide. Compare [recognizing a term](learning-cards.md#recognize-a-term) with [recalling its name](learning-cards.md#recall-a-term). The [C04 walkthrough](learning-cards.md#help-and-return) traces a draft through a clue and a return to the lesson.

Use one [LearningCard structure](architecture.md#reusable-cards-and-models). The assessed skill determines what the child can see. A picture that works for naming a term might give away the answer to an arithmetic question.

| Pattern and pilot IDs | Before a response | After reveal |
| --- | --- | --- |
| Term · C01, C08 | Supply the term. Offer unlabeled regions with equivalent named choices such as “on the plates” and “outside the plates”. | Outline the chosen region and connect the definition to it. |
| Comparison · C02, C09 | Keep the unit, object scale and viewpoint consistent. Ask about one difference. | Label both roles and explain which quantity changed. Stack panels in the same order on a phone. |
| Formula · C03 | Link the picture to an expression with the requested total hidden everywhere. | Restore the missing value. Match every term to a labeled part of the picture. |
| Common mistake · C04, C14 | Present a plausible worked attempt. Let the child select a step and explain the first error. | Keep the original visible alongside the correction. Identify the broken condition in words. |
| Method · C05, C10, C12 | Show a new case and ask for the next operation or result. | Show one step at a time with *Replay* and a new independent case. |
| Term recall · C06, C11, C15 | Supply a picture or definition in the selected language. Hide the term. | Show the term, a short definition and a sentence using it, all in the same language. |
| Rule · C07, C13 | Ask for a prediction and a reason. Hide the computed test result. | State when the rule applies, point to the evidence and offer a variation that changes the outcome. |

### Three visual models

The [Stage 4 specification](interactive-models.md) shows controls and still sequences for [sharing](interactive-models.md#discover-the-next-round), [turning a rectangle](interactive-models.md#turn-the-same-rectangle) and [changing a digit](interactive-models.md#zeros-and-place-value). Compare these exploration states with the [independent phone prompts](interactive-models.md#card-visibility).

![A three by four tile array explains a factor pair. A second card changes 123 to 124 and compares the digit sums six and seven.](assets/design-system/rules.png)

The two examples show the explanation state. The array checks R4 and can also explain R3 by showing that every tile fits. The digit comparison checks R5. The child can see why looking at the last digit alone would miss the rule.

| Model | What stays fixed | Tap and keyboard equivalent | What to show at a boundary |
| --- | --- | --- | --- |
| DivisionModel | One group count while exploring a total | Use labeled decrease and increase buttons. For a grouping task, select an object and then its destination. | Keep an empty loop labeled zero for exact sharing. Never offer zero plates. |
| FactorPairModel | Total number of tiles | Select a row count, then choose *Arrange*. *Turn array* swaps the dimensions. | A single row is valid. Incomplete rows remain visible so the child can explain why a proposed pair fails. |
| DivisibilityModel | All digits except the selected place | Choose a place by name, then a digit from 0 to 9. Use the same buttons with Enter or Space. | Include internal zeros in the sum. Explicitly show a change of place value if a leading zero would shorten the numeral. |

Give each control a visible or accessible name that includes the quantity. At a limit, explain the allowed range. Keep *Reset* available during exploration. A selected object gets a solid outline and a text label. Offer *Cancel selection* before a move. Dragging is optional. Every action must work with a tap and with the keyboard.

### Notation and motion

![Before and after adding one orange. Four on each of three plates with two left becomes five on each plate with none left. Both equations are visible.](assets/design-system/states.png)

**The change to explain** — Adding one orange to the two already outside the plates makes three. Each plate can now take one more. $14 = 3 \times 4 + 2$ becomes $15 = 3 \times 5 + 0$. The zero remains visible so the child can connect R2 to exact division.

- In standard motion, let the learner initiate the change. Use one short transition of about 300 ms to distribute the three oranges. Keep the plates stationary. Show the final labels together and allow replay. A second input should settle the previous change before showing the latest result.
- With reduced motion, replace movement with the labeled end state immediately. Offer *Before* and *After* as still views with the same quantities and explanation. Show them in sequence on a phone. No step depends on timing, sound or a moving pointer.
- In both modes, derive the illustration, accessible description and equation from the same quantities. Use × for multiplication and a mathematical minus sign for subtraction. Keep operators with their operands. Break a long equation at a relation or a complete term. Provide a spoken equivalent once, for example “Fourteen equals three groups of four plus two left over.”

## Help and feedback

The [problem practice studies](problem-practice.md#hints-and-visual-rules) show the same work before and after a visual rule. Separate [format feedback](problem-practice.md#checking-a-number) from mathematical feedback. A [missing picture](problem-practice.md#figure-ownership-and-recovery) retains its place and offers a retry without grading.

The [daily review studies](spaced-repetition.md#today) distinguish a first visit, a saved place and a calm stopping point. [Learning feedback](spaced-repetition.md#after-a-miss) offers another attempt. [Save recovery](spaced-repetition.md#saving-and-recovery) preserves the original one. Give the two actions distinct labels.

```mermaid
flowchart TD
    Draft[Prompt and draft] -->|Get a hint| Help[Show one clue and retain draft]
    Help -->|Edit| Draft
    Help -->|Show answer| Explain[Explain the answer]
    Draft -->|Check| Valid{Usable response?}
    Valid -->|No| Fix[Describe what is missing]
    Fix --> Draft
    Valid -->|Yes| Result{Recorded outcome}
    Result -->|Miss| Retry[Name one detail to revisit]
    Retry -->|Try again| Draft
    Retry -->|Show why| Explain
    Result -->|Correct with help| Explain
    Result -->|Independent| Confirm[Name what worked]
    Confirm --> Next[Continue]
    Explain --> Next
```

| Situation | Child-facing response | Behavior |
| --- | --- | --- |
| Empty word field | “Type a word or ask for a hint.” | Focus the field. Keep the schedule unchanged. |
| Requested clue | “The word starts with r.” | Retain the answer and help history. Offer another try or a labeled answer reveal. |
| Recognized confusion | “That tells us how many are on each plate. Look outside the plates.” | Use this only for the specific confusion with quotient. For other responses give a neutral cue. |
| Correct with help | “You found it. The remainder is what’s left over.” | Show the link to the picture and let the learner continue. |
| Independent success | “You named the amount left over.” | Confirm the reason with a check mark and text. Wait for *Continue*. |
| Save interrupted | “Your answer is still here. Try saving again.” | Keep the draft and retry the same submission. Confirm progress only after the save succeeds. |

*Try again* reopens editing. A new submission creates a separate attempt. Keep the prior miss and any help used on this prompt. A revealed answer or a clue makes a subsequent correct response on that prompt assisted. Offer a fresh check for independent evidence. Learners can pause at any point. Keep the [review rules](learning-architecture.md#review-decisions) in the Learning Engine. For C06, only the selected language’s recall history for this term changes.

Avoid countdowns, shaking fields, automatic next steps and lost-streak warnings. Keep feedback beside the current work. Let Pip point out one useful observation and keep the guide silent when the picture and caption already explain the change.

## Languages and illustrations

See the [Stage 5 chooser](language-selection.md#first-visit-and-return) for control states and focus, [the three teaching views](language-selection.md#one-lesson-in-three-separate-sessions) for longer labels and [the C06 return sequence](language-selection.md#switch-and-return) for a draft with a clue.

![Three separate phone sessions show the same confusion between quotient and remainder. Each prompt, draft, clue and action is in the language selected for that session.](assets/design-system/languages.png)

These 360 px layouts are separate sessions placed side by side for design review. The child sees one card in one language. The header has one language selector. It changes the entire experience together. Use a simple field label such as “Your answer”. Never ask for a translation or show a second language alongside a term.

```mermaid
flowchart TD
    Locale[Selected language] --> Variant{Reviewed activity and figures?}
    Variant -->|Missing| Keep[Offer another activity in this language]
    Variant -->|Available| Blocks[Ordered text and illustration references]
    Blocks --> Mode{Does the label reveal the answer?}
    Mode -->|Yes, before reveal| Safe[Neutral picture and description]
    Mode -->|No or already revealed| Full[Explanatory picture and description]
    Safe --> View[Render the current step]
    Full --> View
    Locale --> State[Draft and help for this language]
    State --> View
    Locale --> Controls[Navigation and actions]
    Controls --> View
```

- Keep the activity, step, revision, figure role, object order and quantities stable. Save the outgoing text and help history separately. Show only the incoming locale’s own draft, hint and reveal state. Set the speech language to match the activity.
- Bind every figure to the activity revision and step that use it. Store its source, position, locale dependency and both descriptions with the reviewed variant. Keep labels separate from the artwork where possible. If text is embedded, require a reviewed localized asset or a reviewed equivalent. A missing required figure blocks that variant.
- For C06 before reveal, describe “Three plates hold four oranges each. A dashed loop surrounds two more oranges outside the plates.” After reveal, add “The two outside the plates are the remainder.” For C05, where the count is assessed, supply countable objects or a traversable list without announcing the computed answer.
- Check the glossary, accepted answers, image labels, captions, audio descriptions, accessible names and retry messages in the same language. A glossary entry exposing the answer counts as help. Skip incomplete variants. Never fill gaps using another language.

The PNGs on this page are documentation illustrations. They contain example text and controls for visual comparison. Future lesson figures need separate localized text, semantic controls and reviewed descriptions.

## Progress screens

Use the [Stage 8 overview and map](progress-and-motivation.md#skill-map) to separate recent evidence from the next opportunity. Pair each icon with a text label. Avoid an aggregate score, a row of locked awards or a countdown. Keep achievement art decorative and attach the action and skill link in readable text. Check the [review return](progress-and-motivation.md#review-and-return) for focus restoration and the [localized study](progress-and-motivation.md#language-and-privacy) for long labels and recall safety.

## Implementation handoff

| Responsibility | Planned tool or owner | Design invariant |
| --- | --- | --- |
| Shared layouts and visual roles | Tailwind CSS and React | Define reusable roles for surface, text, action, focus, group and leftover. Use one reading order across breakpoints. |
| Input, selection and dialogs | Native controls and Radix UI Primitives | Preserve visible focus, labels, keyboard behavior and focus return. Use a dialog for pause and a named selector for language. |
| Quantities and notation | Math Engine, SVG and KaTeX | All representations describe the same state. Keep labels readable and avoid duplicate speech output. |
| Motion | Motion for React | Support replay, immediate reduced-motion updates and a complete still explanation. |
| Copy and media | i18next, react-i18next and reviewed content variants | Resolve navigation, lesson text, illustrations and accepted terms in the same locale. Prevent cross-language fallback. |
| Evidence and progress | Learning Engine and session coordinator | Retain the draft, distinguish help from independent work and expose a recoverable save state. |

Follow the [technology decision](adr/0001-pilot-technology-stack.md). This specification adds no runtime dependency. Nunito, Pip, the color pairs and the suggested timing are pilot design choices that can change after review.

## Review checklist

| Check | How to review | Passing observation | Milestone |
| --- | --- | --- | --- |
| First impression | Show the lesson without instructions. Ask “What can you change?” and “What would you tap next?” | The child can point to the quantity control and main action and explain the difference. | 2, then 8 with learners |
| Reading the picture | Hide color and compare the two still states. Ask “Where did the extra three come from?” | The child finds the two outside the plates and the one added, and explains the empty loop. | 2, 4, 8 |
| Recall and help | Start C06 empty. Type part of a word, open a clue, pause and return. | No answer leaks before help. The draft survives. The learner can retry and describe what to do next. | 3, 5, 6 |
| Responsive layout | Test 320, 360, 768 and 944 px widths, both tablet orientations, 200% text and a visible software keyboard. | No clipped math, overlapping controls or horizontal page scroll. The active field and next action remain reachable. | 3, 4 |
| Input and access | Walk through every control using Tab, Shift+Tab, Enter, Space, Escape and touch. Repeat with a screen reader and reduced motion. | All targets meet the minimum size. Focus stays visible. Each result is announced once. All three models work without dragging. | 3, 4, 5 |
| Language and progress | Repeat C06 separately in each language. Switch after entering a draft and requesting a clue. Test a missing variant. | Each session shows only its own text, accepted terms, help and due reviews. The previous draft returns only when its language is selected again. Arithmetic retains its due date. | 5, 6 |
| Transfer | Ask the learner to explain a different array or digit change after using the worked solution. | The learner can name the relevant rule and show the evidence without relying on the original picture. | 7, 8 |

**Review record** — For each walkthrough record the screen, selected language, device, input method, first action, hesitation or misread, help requested and proposed revision. Check the revised screen against the same scenario. Static illustrations document the design intent. Record observed outcomes separately when the pilot can be used.
