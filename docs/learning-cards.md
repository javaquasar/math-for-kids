# Learning cards

**Stage 3 · Design specification**

A child should be able to study a picture, try a fresh question, ask for a clue and return to the exact lesson step. This document defines what each card asks, what it keeps hidden and what counts as evidence. The [learning architecture](learning-architecture.md#card-coverage) owns the skill IDs. The [design system](design-system.md#card-patterns) owns the visual and interaction rules.

**Scope** — The seven illustrated pairs below are original design studies. Each pair shows successive states of one card. The child sees only one state at a time. The English copy represents an English session. All three languages follow the same design, each in its own session. The pilot has 15 card IDs across three lessons. These notes and images are for review. The [working C04 card](#working-c04-card) uses its own original cases. The [English preview](#working-inventory) now covers all seven patterns with original examples. The source collection stays outside the project.

[Seven visual examples](#seven-visual-examples) · [All 15 checks](#check-inventory) · [Terms and rules](#terms-and-rules) · [Help and return](#help-and-return) · [Content and media](#content-and-media) · [Acceptance checks](#acceptance-checks)

## Working inventory

Open [Review](https://javaquasar.github.io/math-for-kids/review/) to choose any card. The three [lessons](information-architecture.md#published-walkthrough) teach the vocabulary and rules before practice. In **Sharing**, select the loose oranges with a tap or the matching radio button. In **Arrays**, try the two side lengths in either order. In **Digits**, compare a question about a sum with a question about its name.

![The C10 frame and available tiles before a check](assets/w07/c10.png)

**Check** evaluates a complete draft. **Get a hint** keeps the draft visible. **See the lesson** returns to the matching notes, with **Back to card** restoring the draft. C04 uses the R2 detour below. **Show why** opens a worked answer. **Replay** lets the learner compare the question with its explanation. **Try again** keeps the same case and assistance history. **Try another** starts the second case with blank controls. After case B, the learner can revisit the explanation or return to the list or lesson.

The [W07 audit](quality-assurance.md#english-inventory-audit) covers the English static figures. W08 adds [manual work on C05](interactive-models.md#working-sharing-lab). The learner can move oranges or enter the answer directly. An explicit check evaluates the typed value against the fixed case. Earlier demonstrations of the exact total and plate count prevent independent credit in this session. W09 adds [Arrays and Digits](interactive-models.md#working-arrays-and-digits-labs). Marking a row on C10 or a digit on C12 leaves the givens unchanged. The product and fit decision form one check. The C12 sum stays blank while C15 shows the sum and asks for its name. A disclosed case can be practised with help. [W10](language-selection.md#working-language-selection) supplies all three local editions. Recall accepts only the current case’s reviewed local forms. Recognition and recall have independent language histories. Equivalent mathematical checks retain assistance across language changes. W11 adds persistent progress.

## Working C04 card

The [W06 audit](quality-assurance.md#first-lesson-audit) compares the working sequence with the [paired study](#repair-a-common-mistake). The study demonstrates the pattern. The questions use different quantities so the teaching picture cannot give away the answer.

From [Sharing](https://javaquasar.github.io/math-for-kids/learn/sharing/another-round/) choose **Try one**. Study S has 14 oranges. The first question uses 17 so a child has to reason about a different arrangement. Each choice combines a decision with a reason. Only **Check** submits it.

| Action | What the child sees | Evidence in this tab |
| --- | --- | --- |
| Choose, pause or change a choice | The original drawing and one editable selection | Draft only |
| Get a hint or revisit the rule during a question | A clue about one round, with a link to R2 using study S | Help stays with the case even after closing the clue |
| Check a wrong choice | The submitted choice, another try and optional help | Retain the miss |
| Check a correct choice | The original and corrected drawings, totals and reasoning | A first unaided success is independent. A later unaided success on that case is a correction. Help or disclosure makes a subsequent success assisted. |
| Show why or Replay | See both drawings or step through them again | No new attempt |
| Try another | A new question about 12 oranges, with a different choice order | B begins without a draft or help. Both cases keep their own attempts. |

![A selected choice and a hint on a 360 pixel screen](assets/w05/hint.png)

The total stays at 17 as four loose oranges move, one to each plate. The highlighted number counts oranges outside at each step. Only the second drawing shows a finished distribution. W06 explains why sharing stops. One orange cannot fill four plates again ($1 < 4$). In B no orange remains ($0 < 3$). **Show why** uses a teaching cue. A success tick requires a checked correct choice. Leaving during **Replay** preserves the first frame until **Show next step**.

![Assisted result with the 17 oranges before and after the round](assets/w05/assisted.png)

In B, three loose oranges exactly fill a round. The empty loop and the final zero both matter. After B, use **Try again** for the same case or return to the caller. No third assessed case is available. Reload starts a new session. See [the browser and reducer checks](quality-assurance.md#interactive-card).

![Fresh case B ends with zero oranges outside](assets/w05/zero.png)

## Seven visual examples

### Recognize a term

![C01. On the left, three plates contain four oranges each and two sit below. On the right, a dashed loop identifies the two outside the plates.](assets/learning-cards/c01-recognition.png)

**C01 · TermCard.** The child hears or reads “remainder” and points to a region. A correct selection demonstrates recognition. C06 separately asks the child to produce the word from memory.

- **Before answering** — Give the two regions equal emphasis. No highlight, animated pointer or label picks the region for the child. Offer the same choices as labeled buttons.
- **Clue** — “Imagine one more round. Can each plate get one?” Keep the choice editable.
- **Explanation** — Outline the two remaining oranges. Three are needed for another round. Follow up with a different number of plates and a different arrangement.

### Compare two pictures

![C02. Picture A shows three plates of four. Picture B shows four plates of three. The explanation outlines B and compares the two roles.](assets/learning-cards/c02-comparison.png)

**C02 · ComparisonCard.** Keep the total and the size of the objects fixed. Ask about the number of groups. A child who chooses A may be counting the oranges on one plate. Confirm this with a follow-up before drawing a conclusion.

- **Clue** — “Touch each plate once as you count.” The keyboard alternative moves through the plate groups in picture order.
- **Explanation** — Name both roles. Count the plates first and then the oranges on each plate. On another check, ask which plate holds more. Vary the order of the pictures so a position cannot become the answer.

### Reconstruct a formula

![C03. Three plates of four and one loose orange accompany a missing total. The explanation shows 13 equals 3 times 4 plus 1.](assets/learning-cards/c03-formula.png)

**C03 · FormulaCard.** The missing quantity is the total. Show the factors and the extra object. Give the empty field a spoken label such as “starting total”. Before submission, keep the computed total out of the picture description and the spoken equation.

- **Clue** — “Which oranges did you count when you multiplied?” A response of 12 is a useful time to ask this.
- **Explanation** — Match each group to the product. Include the loose orange once. On replay, reveal the grouped count before restoring the final addend. A future case with zero outside tests whether the child still accounts for every object.

### Repair a common mistake

![C04. The first picture stops with five oranges outside three equal groups. A further round leaves four on each plate and two outside.](assets/learning-cards/c04-mistake.png)

**C04 · CommonMistakeCard.** The proposed distribution accounts for every orange and gives each plate the same number. The mistake is stopping too early. Ask for the decision **and its reason** as one choice.

- **Clue** — “How many oranges would one more round need?”
- **Explanation** — Start with $14 = 3 \times 3 + 5$. Distribute three of the five. The result is $14 = 3 \times 4 + 2$. The total stayed fixed. Only the second arrangement satisfies the remainder bound. Keep the first state available through *Replay*.
- **Boundary** — Also test a proposed remainder exactly equal to the divisor. A full round is still possible. An intentionally unfinished distribution belongs to a mistake illustration and must never be treated as the canonical division result.

### Complete a method

![C10. Two rows of six tiles are filled and the third row is outlined. The child supplies the product and judges the fit. The explanation completes the rectangle.](assets/learning-cards/c10-method.png)

**C10 · WorkedExampleCard.** Stop before the last step. Ask the child to calculate the product and decide whether every cell is filled with exactly one tile and none remain outside. The two controls express one verification of a factor pair.

- **Clue** — “Count one row. How many equal rows will there be?” Keep the unfinished row visible.
- **Explanation** — Complete the third row and compare the product with the available total. In a contrasting case, propose the same rectangle with a different tile supply. Show the spare tiles or empty places explicitly.
- **Evidence** — A correct product with an inconsistent fit decision needs another look. Record one outcome for verifying the pair. Do not award a second multiplication success.

### Explain a rule

![C13. The numbers 132 and 142 have the same last digit. The explanation compares the digit sums 6 and 7 and their division by three.](assets/learning-cards/c13-rule.png)

**C13 · RuleCard.** Ask which claim works and why. Both numbers end in 2. This makes the last digit a poor way to choose between them. The sums stay incomplete in the prompt. Each option represents a learner claim, with no correct option marked.

- **Clue** — “Add the digits in each number. Which total can be grouped into threes?”
- **Explanation** — Six makes two groups of three. Seven leaves one over. State the two directions of R5 in child-friendly language. A number divides evenly by three exactly when its digit sum does.
- **Follow-up** — Vary which place changes, include a zero, and rotate the correct choice. A decision alone cannot demonstrate that the learner knows the reason.

### Recall a term

![C15. The digits of 203 point to the addition 2 plus 0 plus 3 equals 5. The answer field is empty. The explanation names the digit sum.](assets/learning-cards/c15-recall.png)

**C15 · VocabularyCard.** The arithmetic is visible because this card asks for the name of the result. In C12 the same illustration must hide the result because the child computes it. This difference is the reason to review artwork in the context of a particular check.

- **Clue** — “Look at the plus signs. What is being added to get the result?” Point to the operation. Leave the length and order of the phrase open in every language.
- **Explanation** — Give the term, a short definition and a sentence using the pictured number. If the child enters “5”, ask for a word or phrase before loading the explanation. Keep the arithmetic history unchanged.
- **Later review** — Use another numeral and the same language. Hide answer-bearing text in the title, field suggestions, image, caption, speech output and glossary preview.

## Check inventory

For each card, consult the [Stage 4 visibility table](interactive-models.md#card-visibility) before enabling model controls or exposing computed answers. The [learning modes](interactive-models.md#learning-modes) distinguish unscored exploration from a submitted check.

Use the [Stage 1 card IDs and skill targets](learning-architecture.md#card-coverage) as the source of truth. Every row below specifies one scored decision. A new picture or quantity set is another case of the same card. The pilot does not need a new card ID for every case.

| Card | Prompt and response | Evidence required | First clue or recovery |
| --- | --- | --- | --- |
| C01 | Select the region called the remainder. | Select only the unshared objects. | Consider another complete round. |
| C02 | Compare two equal totals arranged differently. | Identify the requested role, group count or group size. | Count one kind of object at a time. |
| C03 | Fill the missing total in R1. | Supply the exact product plus the remainder. | Point to what the product covers. |
| C04 | Judge an unfinished distribution. | Choose the reason another round is possible. | Compare the outside count with the plate count. |
| C05 | Find the remainder for a fresh sharing case. | Supply the number left after all full rounds. | Set aside one object per plate and repeat. |
| C06 | Name the amount outside the complete groups. | Produce a reviewed local form of the term. | Describe the role of the loose objects. |
| C07 | Decide whether an array shows exact division. | Link the decision to zero or nonzero leftovers. | Check for unused tiles after full rows. |
| C08 | Select the pair of factors on a rectangle. | Match both dimensions. Accept either order. | Trace one row and one column. |
| C09 | Choose a true factor and multiple statement. | Get the direction of both relationships right. | Identify the product in a multiplication fact. |
| C10 | Enter the product and judge a proposed rectangle. | The product and fit decision agree with the available total. | Count one row, then the equal rows. |
| C11 | Name the role of each number in a multiplication. | Produce a reviewed local name for a factor. | Relate the row count and row length to the two numbers being multiplied. |
| C12 | Enter the sum of all digits, including zero. | Supply the exact sum. | Trace the digits from left to right. |
| C13 | Choose a divisibility claim with a reason. | Use the digit sums to justify both outcomes. | Compare the two sums with groups of three. |
| C14 | Repair a decision based on the last digit alone. | Reject the faulty test and choose the correct sum-based reason. | Hold the last digit fixed and vary another. |
| C15 | Name the value obtained by adding the digits. | Supply the term in the active language. | Cue the meaning of the word without translating it. |

**Coverage** — Six cards belong to `sharing`, five to `arrays` and four to `digits`. C01, C06, C08, C11 and C15 use language-specific histories. The remaining ten checks measure mathematics across equivalent reviewed variants. The attempted language is recorded for every check.

### Contrast cases

The [Stage 4 candidate](improvement-plan.md#4-test-understanding-with-contrast-cases) kept six assessed cases on each of 13 cards, nine on C10 and ten on C13. [Six later cases per card](#later-variants) bring the supply to 12 on each of 13 cards, 15 on C10 and 16 on C13. This gives 187 card cases per edition. Count Garden club separately. Lesson predictions earn no credit, use no round slot and change no due date. A displayed term still protects [later recall](spaced-repetition.md#protecting-recall).

| Cases | What the check measures | Validation boundary |
| --- | --- | --- |
| C10 G–I | Can the learner distinguish a gap from a spare while checking capacity? | Derive the product and compare supply with capacity. Report missing places or spare tiles as nonnegative counts. A negative difference means empty places. Both response fields are required for one decision. |
| C13 G–J | Can the learner use both digit sums to decide which ticket supplies make complete packs of three? | Check each number separately. Accept only the reviewed choice with the correct conclusion and sum-based reason. Phrase the prompt, choices, clue and solution without naming a recall target. Retain the single divisible number requirement for the other C13 cases and all C14 cases. |

For C05, validate the numeric response and check correctness first. If a wrong number equals the quotient, ask whether the learner counted the oranges on one plate or the oranges outside. Withhold the answer. Preserve the miss and record the feedback as help for that case. Use ordinary retry feedback for other wrong numbers. Never infer a misconception from a single response.

### Later variants

Cases K–P add six pictures or numbers to every card in each language. They follow the published cases, so saved positions and drafts keep their meaning. Skills, checks and review intervals are unchanged. The [case builder](../src/content/review-cases.ts) and [fixed tasks](../src/math/case-tasks.ts) hold the givens.

| Cases | What they add |
| --- | --- |
| C01 K–P | L, N and P ask which oranges are **not** part of the remainder. The other three keep the original question. |
| C02 K–P | The pictures no longer swap two counts. K and O ask which picture needs more oranges for one more round. |
| C04 K–P | K, M and P are finished arrangements, so stopping is correct. L, N and O allow one more round. A finished arrangement shows one picture in its explanation. |
| C05 K–P | K and M ask for the smallest number of oranges to take away. L, N and P ask for the smallest number to add. O leaves none outside. |
| C07 K–P | Two exact arrangements and four with spare tiles. |
| C10 K–P | K, N and P leave one empty place. M leaves one spare tile. L and O fit exactly. |
| C14 K–P | L, M and P use the claim about a final 1. K, N and O keep the claim about a final 3. |
| Other cards | New quantities for the same question. |

On C05 L, N and P, a wrong answer equal to the leftover amount gets its own feedback. Record it as help, like the feedback for a quotient.

### Early contrasts

M2 changes what a learner encounters early. The canonical case IDs, targets and review intervals stay the same. Read these rows left to right on a clean profile. Skip previously exposed, helped or assessed examples on a fresh route. Keep a saved attempt or reserved case in place. See [how older runs continue](data-model.md#m2-delivery-and-saved-answers).

| Card | New delivery order | What changes across the first examples |
| --- | --- | --- |
| C10 · Check a frame | A → B → G → D → C → E → F → H → I, then K–P | One tile outside, an exact fit, then one empty place. Submit capacity and fit together. |
| C13 · Explain the test for three | A → G → H → B → C → D → E → F → I → J, then K–P | First only, both, neither, then second only. The learner chooses a conclusion with a reason. |
| C14 · Test a claim | A → B → D → C → E → F, then K–P | The qualifying number is on the left, right, right, left, left and right. |

On C01 the loose group appears above the plates in B, D, F, L, M and P and below in the other cases. Pointing to the drawing and selecting a named option must produce the same selection. Keep the spoken quantities independent of screen position. On C09 both claims start with the same number. A, C, E, K, N and O start with a factor. B, D, F, L, M and P start with the product. The learner has to distinguish the two relationships.

**After C14.** The optional question asks whether 153 and 183 divide evenly by three because both end in three. Commit to a reason before choosing a counterexample. Both conclusions are true, since the sums are 9 and 12. The proposed rule fails for 163, whose sum is 10. Show these calculations only after the learner chooses. Preserve the scored decision and keep the comparison in the selected language. Avoid naming the answers to C06 and C15.

**After C04.** The [Sharing comparison](../src/lesson-contrast.tsx) also appears in the lesson and after a P02 result. For four plates with four oranges each, ask whether to stop. Then ask how many more full rounds are possible. Withhold reasons and the final board until both predictions are present. Compare both responses to the same distribution. Always continuing fails on the first row.

| Loose at first | Stop now? | More rounds | Final amount on each plate | Still outside |
| ---: | --- | ---: | ---: | ---: |
| 3 | Yes | 0 | 4 | 3 |
| 4 | No | 1 | 5 | 0 |
| 5 | No | 1 | 5 | 1 |
| 8 | No | 2 | 6 | 0 |

In the lessons, [M4](interactive-models.md#explaining-a-prediction) adds round selection after both Sharing predictions, splits the frame decision into two predictions and asks for a reason before showing choices for a pair of numerals. Post-card practice keeps its previous controls. A correct C12 total supplies evidence for computation alone.

## Terms and rules

These are proposed English teaching notes for the [ten meanings and five rules](learning-architecture.md#pilot-inventory). Use them in Learn or a deliberate explanation. Keep answer-bearing definitions out of independent prompts. Authors should write natural equivalents separately in Ukrainian and Russian.

| Term | Short explanation for a child | What to point to |
| --- | --- | --- |
| Dividend | The number we start with when we divide. | All the objects before sharing. |
| Divisor | The number we divide by. In this picture it tells us how many plates to use. | Count the plates, including empty ones. |
| Quotient | In whole-number sharing, this tells us how many objects go on each plate. | Count one plate after every possible full round. |
| Remainder | What is left when we cannot share another whole round. | The objects outside the plates, or an empty loop for zero. |
| Divisible | A number is divisible by another if the division leaves nothing over. | Full equal rows and no spare tiles. |
| Factor | A whole number we multiply by another to make a product. | One side length of a tile rectangle. |
| Factor pair | Two numbers that multiply to make the number we want. | Both side lengths and the total tile count. |
| Multiple | A number we get by multiplying a given number by a whole number. | The total in several equal rows. |
| Digit | One of the ten symbols from 0 to 9 that we use to write numbers. | A single position in a numeral, including a zero. |
| Digit sum | The result of adding all the digits of a number. | A path from every digit to the addition and its result. |

| Rule | Visual explanation | Contrast that tests the condition | Cards |
| --- | --- | --- | --- |
| R1 | Count all complete groups, then add everything left over. | Omitting the loose objects counts only the grouped part. | C03, C05 |
| R2 | A remainder runs from zero up to one less than the positive divisor. | If as many objects remain as there are groups, one more round fits. | C04, C05 |
| R3 | Division by a positive whole number is exact precisely when the remainder is zero. | Compare a complete array with the same array plus a spare tile. | C07 |
| R4 | Two positive side lengths form a factor pair when their product equals the total. | A rotated rectangle still works. A rectangle with a missing tile fails. | C08, C09, C10 |
| R5 | A whole number is divisible by three exactly when its digit sum is divisible by three. | Keep the last digit fixed and change a different digit to reverse the decision. | C13, C14 |

The ten meanings appear in teaching material. Only five cards explicitly assess recognition or word recall. Seeing a term in another card creates no extra vocabulary result.

## Entry and navigation

The English preview implements the card and lesson routes below. Use stable IDs in links so localized copy and a reordered lesson can change without breaking the learner's place.

```mermaid
flowchart TD
    Learn[Learn at a lesson step] --> Study[Study picture and rule]
    Study -->|Try one| Case[Choose a fresh case]
    Review[Review a card directly] --> Case
    Case --> Ready{Complete in this language?}
    Ready -->|Yes| Prompt[Show the question]
    Ready -->|No| Skip[Offer another available activity]
    Prompt -->|Open explanation| Save[Keep origin, draft and help]
    Save --> Support[Read the relevant lesson step]
    Support -->|Return| Prompt
    Prompt -->|Finish| Origin[Return to lesson or review list]
```

| Entry | First view | Return behavior |
| --- | --- | --- |
| `/learn/:lessonId/:stepId` | A reviewed teaching step with a picture, nearby rule and *Try one*. | Return to the same step and its initiating control after the check. |
| `/review/:cardId` | A question with no answer exposed. At Stage 3 select a card from the pilot list. | Return to the originating list position. A direct visit with no origin returns to Review. |
| A clue or support link | Inline clue first. Open the linked step only on request. | Preserve card, case, response, help history, locale and origin. Restore focus to the response on return. |
| Missing or retired ID | Explain the unavailable activity in the current language. Offer a valid lesson or the review list. | Avoid redirect loops, empty cards and invented attempts. |

A **fresh case** changes the relevant quantities, arrangement or evidence while keeping the assessed skill. Recoloring a revealed picture or reordering the buttons alone is insufficient. Reuse an existing card ID with a distinguishable case ID. Apply the [equivalence rule](data-model.md#learner-records) across activities and revisions. Use the [C04 case sequence](implementation-readiness.md#first-lesson) for W05. When no unseen case is ready, offer guided review or a return to the lesson. Do not claim independent mastery from replay.

### Direct links and refresh

For a direct visit, substitute a published step ID in `/learn/sharing/:stepId`. Open that address and `/review/C04` directly in a fresh tab. Use the [Pages project prefix and static entries](deployment.md#paths-and-direct-visits) for these logical paths. Check the real file for an asset. A missing image must surface as missing media. Returning the application page in place of that image fails the check.

A Stage 3 refresh must resolve the correct lesson or card without revealing an answer or submitting a response. While the app remains open, preserve the current case through help, back and pause. Durable resume and recovery of committed attempts belong to Stage 6. Never put typed input, the correct answer or a “show solution” flag in a shareable URL.

## Help and return

```mermaid
flowchart TD
    Draft[Answer in progress] -->|Get a hint| Clue[Keep draft and mark help]
    Clue -->|Edit| Draft
    Clue -->|Show answer| Explain[Explain the same case]
    Draft -->|Check| Valid{Complete input?}
    Valid -->|No| Fix[Ask for the missing part]
    Fix --> Draft
    Valid -->|Yes| Result{Outcome}
    Result -->|Miss| Retry[Keep the miss and offer a clue]
    Retry -->|Try again| Draft
    Retry -->|Show why| Explain
    Result -->|Correct with help| Explain
    Result -->|Independent| Confirm[Confirm the reasoning]
    Confirm --> Next[Continue or try a fresh case]
    Explain --> Next
```

| Action | What changes | What remains intact |
| --- | --- | --- |
| Edit, pause or leave | Update the draft or navigation context. | No submitted check and no change to progress. |
| Request help | Show one authored clue. Mark help on the current case. | Keep the chosen option, typed value and learning step. Closing help cannot make the same response independent. |
| Check incomplete input | Name the missing control and focus it. For C10 both product and fit must be supplied. | Keep valid fields. Record no miss. Zero is a value. |
| Submit a valid answer | Evaluate one check and return one outcome. Ignore duplicate activation while pending. | Keep the original result visible until the child chooses a next action. |
| Reveal or replay | Show the reasoning and the linked figure. A reveal alone creates no attempt. | A submitted miss stays a miss. Correct work after disclosure on the same case is assisted. |
| Try again | Reopen the current case. A later submission is a new attempt. | Retain help and answer exposure. A delivery retry of the original submission reuses its event ID. |
| Try another | Select a new case and clear the previous response and visual markings. | Preserve the skill, language and origin. The [review policy](learning-architecture.md#review-decisions) determines any change to the due date. |

**Walkthrough for C04.** The child leaves the sharing lesson to inspect the proposed distribution. They select “Yes” and ask for help before submitting. The choice remains visible. They revisit the relevant rule, return, select the explanation about one more round and submit. The result is assisted for `division.explain-bound`. No term, multiplication or division-application skill changes. A later independent opportunity needs a different case. Had the first choice already been submitted, that miss would remain in the history.

### Response rules

- **Choice or region** — Store the selected option by stable ID. A tap on an illustrated region and its named keyboard alternative select the same option. Reordering choices or translating a label cannot change the correct ID.
- **Whole number** — For these pilot cards, accept an unsigned decimal whole number after trimming surrounding spaces. Compare the numeric value, including zero. Ask for correction when the input is empty, fractional or unreadable. See [problem practice](problem-practice.md#checking-a-number) for the exact-count examples and combined decisions.
- **Term** — On C06, C11 and C15, keep a blank or a numeral in the field and request a word or phrase. Keep focus there. Do not fetch a solution, record a miss, add help or change the due date. Recognize decimal digits with optional spacing, a leading sign and up to one decimal point or comma. For words, trim, collapse whitespace and fold case in the selected language. Ignore one final `.` and any space before it. Match only a reviewed form for this case and language. Preserve spelling, apostrophes, internal and repeated punctuation. An unsupported word receives local feedback and counts as a miss.
- **Reasoning** — Use a reviewed choice combining conclusion and reason, or a single compound check such as C10. Show partial feedback for a correct substep without granting a second skill. Use [the Stage 7 rubric](problem-practice.md#comparing-an-explanation) for open explanations and drawings.

### Spelling slips

On C06, C11 and C15 one letter can be missing, extra or wrong, or two neighbouring letters can be swapped. Ask the child to check the spelling and return focus to the field. Do not show the word, the reviewed form or the position of the slip. Record no attempt, miss, help or date change. The child still has to write a reviewed form, so a corrected answer can count as independent. The [Learning Engine](../src/learning/practice.ts) compares the entry with every reviewed form in the active language. Grade two or more wrong letters, another word and another language's term as usual.

### One language throughout

See [switch and return](language-selection.md#switch-and-return) for C06 with a partial response and [glossary and term practice](language-selection.md#glossary-and-term-practice) for the disclosure warning.

At the start of the activity, resolve one reviewed locale for the interface, term, prompt, examples, illustration text, hint, answer, feedback and accessible description. A missing required element makes that variant unavailable. Never substitute text from another locale.

On a language switch, save the outgoing case, draft, clue and reveal state under that locale. Keep equivalent quantities and the lesson position. Restore only the incoming locale’s own state. First entry starts with an empty draft and no disclosed word. Returning restores the previous draft. A switch creates no evidence. For a shared mathematics check, changing language cannot turn a previously revealed case into a fresh independent one.

## Content and media

The [English practice package](data-model.md#english-practice-package) implements the development edition. The records below extend the [content model](architecture.md#content-and-learning-records) for the full pilot.

```mermaid
flowchart TD
    Lesson[Lesson and step] --> Card[Card ID and revision]
    Card --> Check[One check and target skill]
    Card --> Case[Case ID and quantities]
    Card --> Locale[Reviewed locale]
    Locale --> Prompt[Prompt blocks]
    Locale --> Hint[Clue blocks]
    Locale --> Reveal[Explanation blocks]
    Prompt --> Ref[Ordered figure references]
    Hint --> Ref
    Reveal --> Ref
    Ref --> Asset[Asset, role and description]
    Check --> Answer[Answer definition]
    Case --> Answer
    Locale --> Answer
```

| Record | Required information | Review question |
| --- | --- | --- |
| Card | Stable card ID, revision, type, concept, lesson step, supporting terms and rules, prerequisite references. | Does the card have a clear route back to the idea it teaches? |
| Check | Stable check ID, one target skill, response method, expected evidence and feedback for likely errors. | Can a reviewer tell exactly what a correct answer demonstrates? |
| Case | Stable case identifier within the revision, model or static arrangement, quantities, constraints and expected result. | Does every counted object agree with the notation and answer? |
| Locale variant | Locale, review status, ordered prompt, clue and explanation blocks, supported answers and labels. | Is one complete experience available in the selected language? |
| Figure reference | Owner revision, step, case, locale, phase, position, semantic role, asset ID and appropriate description. | Would the right illustration survive reordering, translation and reuse? |
| Asset | Relative media path, origin, language dependency, dimensions and any reviewed localized alternatives. | Can the asset be loaded, read at phone width and used without exposing the answer? |
| Session context | Entry route, originating step, case, draft, selected locale, used clues and answer exposure. | Can the child return without losing work or gaining an unintended independent result? |

### Keeping pictures attached

Bind each illustration through an explicit reference in an ordered content block. File names, nearby files and matching list indices cannot establish ownership. Two phases may share a neutral drawing but need different labels and descriptions. A locale may split a figure into several panels. Preserve its own reading order and the semantic role of each part.

| C04 phase | Illustration and wording | What remains hidden |
| --- | --- | --- |
| Prompt | Three groups of three and five outside. Describe those counts neutrally. | The correction, final remainder and any arrow that performs the next round. |
| Clue | Use the same distribution. Draw attention to the number of plates. | The completed redistribution. |
| Explanation | Keep the original accessible. Add the corrected arrangement with four per plate and two outside. | Nothing needed to explain the completed case. |

A shared asset can have several references, each with a reviewed description for its role. A changed image requires checking every affected reference. If a required figure fails at runtime, keep the draft, offer retry or a return to the lesson, and prevent grading an incomplete prompt. Decorative artwork such as Pip can be omitted without blocking the check.

### Publication checks

```mermaid
flowchart TD
    Pack[Versioned teaching package] --> Shape[Validate record shapes]
    Shape --> Links[Check IDs, references and prerequisites]
    Links --> Math[Verify each case and answer]
    Math --> Media[Resolve ordered media per phase]
    Media --> Audit[Review language and answer visibility]
    Audit --> Eligible{Complete and approved?}
    Eligible -->|Yes| Index[Include in the selected language]
    Eligible -->|No| Report[Report owner, location and reason]
    Report --> Fix[Correct the affected record]
    Fix --> Shape
```

Reject invalid packages before release. An intentionally unpublished locale may remain absent from the available list. A variant marked ready must be complete. Separate checks that can be automated from judgments that require an editor.

| Check | Example of a failure | Expected report or recovery |
| --- | --- | --- |
| Shape and version | A card uses an unknown type or an unsupported revision format. | Identify the file, record, field and expected format. Stop before rendering. |
| Identity and references | A card ID is duplicated or its check points to two skills. | Identify both definitions or list the conflicting skill references. |
| Prerequisites | A concept depends on itself through other concepts. | Print the complete cycle in traversal order. Do not silently drop an edge. |
| Mathematics | The C04 unfinished picture is used as the correct result. | Identify the case, expected bound and failing quantities. Validate the corrected answer separately. |
| Media | The C04 explanation has a missing second figure. | Report card, revision, case, locale, step, phase, position, asset ID and unresolved relative path. Preserve the other figure’s position. |
| Language and accessibility | A C15 clue contains a word from another language or the prompt description names the answer. | Withhold the affected variant. Review the rendered picture, text, focus order and spoken version together. |
| Freshness | A supposedly independent check repeats the revealed case with different colors. | Return it to guided practice until another case is available. |

**Example diagnostic** — “C04, revision 2, sharing, case B, English, explanation, figure 2. The corrected distribution is missing. Check the asset reference for this step.” The future validator should also print the actual record location and path. This example illustrates the message format.

## Implementation handoff

| When | Responsibility |
| --- | --- |
| Stage 3 · Learning cards | Build Learn and Review in React and TypeScript with React Router and Vite. Add the shared card shell, seven patterns, reviewed static illustrations, in-session return, versioned JSON and Zod checks. Use the existing [design system](design-system.md#implementation-handoff). |
| Stage 4 · Interactive models | Connect quantities, SVG, KaTeX and accessible still states to shared math results. Preserve every card’s visibility rules. |
| Stage 5 · Language selection | Complete and review the three language editions. Test switching and missing variants against the single-language contract already used by the cards. |
| [Stage 6 · Spaced repetition](spaced-repetition.md) | Connect Today, the queue, durable drafts and atomic attempts. Distinguish [a correction, a fresh retry and a repeated save](spaced-repetition.md#after-a-miss). Keep scheduling outside card components. |
| Stages 7 and 8 · Practice and pilot | Reuse the return path in longer problems. Observe whether children recognize the objects, explain the rule and transfer it to a new case. |

## Acceptance checks

Use the [W07 audit](quality-assurance.md#english-inventory-audit) for the implemented checks. Saved progress, language changes and learner observation remain open.

| Scenario | Expected observation | Verification |
| --- | --- | --- |
| Review the pilot inventory | Every C01–C15 ID maps to one Stage 1 target. All seven patterns, ten meanings and five rules have teaching notes. | Content validation and review of the English edition |
| Follow C04 from Learn | A fresh question comes first. A clue preserves the draft. The lesson link returns to the same case. A correct answer after help is assisted. | Playwright, Stage 3 |
| Open and refresh each nested route | The correct step or card opens from a production build. A missing route offers recovery. A broken image cannot return an application page as valid media. | Playwright, Stage 3 and the first hosted build |
| Check zero and incomplete input | Zero can be correct. Missing input and incomplete C10 fields request completion without recording a miss. | Vitest and Playwright, Stage 3 |
| Inspect C12 and C15 | The computed result is hidden only when computation is assessed. The name is hidden when recall is assessed. | Editorial and assistive technology review, Stage 3 |
| Break a required reference or add a cycle | Validation identifies the exact figure or prerequisite chain and blocks publication. | Vitest, Stage 3 |
| Use each card on a narrow phone | At 320 px, alternatives and action labels wrap. Keyboard and touch reach the same choices. Nothing depends on dragging, color or animation. | Playwright and manual review, Stages 3 and 4 |
| Switch language with a draft | No term, clue or answer crosses languages. Returning recovers the first draft. A missing variant never triggers mixed copy. | Playwright, Stage 5 |
| Miss a term and retry a save | Only the matching term history changes. Repeated delivery of one submission creates one attempt. | Vitest and Playwright, Stage 6 |

For a child walkthrough, ask “What do you think the card wants you to do?”, “Where could you get a clue?” and “Can you show me why that works on a different picture?” Record the first action and any hesitation before offering help. Use the [design review checklist](design-system.md#review-checklist) to compare revisions.
