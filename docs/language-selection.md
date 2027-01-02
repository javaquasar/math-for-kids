# Language selection

**Stage 5 · Working development preview** · [Implementation plan](implementation-plan.md) · [Screen contracts](information-architecture.md#screen-contracts) · [Learner records](data-model.md#learner-records) · [Acceptance checks](#acceptance-checks)

A child chooses one language and can learn a word, recognize it in a picture, recall it later and ask for help without ever translating it. The same choice governs the whole interface. A language change keeps the mathematics in place and gives the learner back their own work in the chosen language.

The seven static studies below use newly written examples. Captions describe the design in English. Each frame represents one moment on one device. The studies do not certify reviewed translations, working controls or a completed pilot.

## Working language selection

W10 connects all three editions to the same [lesson map](https://javaquasar.github.io/math-for-kids/learn/). The images in this section show the packaged client. The design studies below remain references for later evaluation.

![The language chooser suggests Ukrainian and waits for confirmation.](assets/w10/choose.png)

On the first visit, open [C06](https://javaquasar.github.io/math-for-kids/review/C06/), confirm a language and start typing. Ask for a hint. Use the globe to change the language. The other language opens with its own response and hint state. Switch back to restore the partial word. On a model, repeat the change with a different number or frame. The model keeps its quantities.

![A Ukrainian recall prompt with a learner draft and an open clue.](assets/w10/uk.png)

Open [Terms and rules](https://javaquasar.github.io/math-for-kids/reference/) from Learn. Filter by lesson or type and search local names or reviewed alternatives. Open an entry to see its illustration, definition and example. From a recall prompt, the word lookup offers a choice before it shows the answer. Cancel leaves the attempt untouched. Reading the word records help without filling the field.

![Ukrainian reference library with search and topic and type filters.](assets/w10/terms.png)

W10 saved only the confirmed language under `math-for-kids.language`. W11 retains that preference and adds [durable drafts and review history](data-model.md#w11-browser-store). A failed preference write offers a retry in the active language. The [QA09 audit](quality-assurance.md#language-audit) separates automated evidence from human review.

## First visit and return

![First launch with English suggested. A separate dialog shows an English learner considering Ukrainian, with a choice to cancel or apply.](assets/language-selection/language-picker.png)

Offer Ukrainian (`uk`), Russian (`ru`) and English (`en`) in a consistent order. Write each option in its own language and mark it with its own language tag. These three names are the only multilingual list the learner needs. Use a globe and words. Flags identify countries and can mislead a child choosing a language.

**First-visit policy.** Look for a valid choice saved for this local learner. Otherwise use the first supported browser preference to suggest a language. For this suggestion only, match the primary language of a regional tag such as `uk-UA` or `en-GB`. If none matches, show the three self-names with no selection. Selecting a name gives the chooser its instructions and Continue button in that language. Wait for confirmation before opening any learning material. Never infer a language from the answer, location or keyboard.

```mermaid
flowchart TD
    Start[Open app or follow a link] --> Saved{Saved choice valid?}
    Saved -->|Yes| Resolve[Open destination in that language]
    Saved -->|No| Pick[Suggest a supported language or show three names]
    Pick --> Confirm[Child selects and confirms]
    Confirm --> Resolve
    Resolve --> Ready{Complete view available?}
    Ready -->|Yes| Show[Show requested activity or home]
    Ready -->|No| Notice[Explain in the chosen language]
    Notice --> Other[Choose an available activity]
    Notice --> PickAgain[Reopen the language chooser]
```

Keep the original destination while the chooser is open. A direct link to `/review/C06` still identifies C06. With no destination, open Today. A changed browser preference never overrides a confirmed choice. A retired or unreadable preference restarts the chooser and leaves progress intact.

### One control in every context

The header and Settings open the same choice. In a lesson, keep it near Pause. A compact header can show the short code beside the globe. Give it a complete accessible name such as “Change language, English”. Use the [design system](design-system.md#languages-and-illustrations) for focus, color and target sizes.

| Interaction | What the learner experiences |
| --- | --- |
| Open during work | Pause motion at the last committed model state. Focus the selected option in a named radio group. Keep the dialog in the current language. |
| Move through choices | Tap the whole row or use arrow keys. Show a mark and a visible focus ring. A pending choice changes neither the lesson nor the saved preference. |
| Cancel, close, Escape or Back | Dismiss the dialog, invalidate pending work and return focus to the opener. Keep the previous answer and view. First launch has no previous lesson to return to. |
| Apply | Selecting the active language simply closes the dialog. For a change, announce loading once in the current language. Keep Cancel available and prevent repeat submissions. |
| Finish | Change the document language, title, labels, accessible names and live messages together. Clear obsolete announcements. Announce success in the new language and restore the equivalent control or heading. |

Keep the choices and actions reachable on a narrow phone and at enlarged text sizes. Wrap longer labels and allow vertical scrolling. Never hide an option behind the keyboard. Leave the activity paused until the child resumes it.

## One lesson in three separate sessions

The child sees 14 oranges and three plates. Each plate gets four. Two remain outside because there are too few for one more complete round. The picture, spoken explanation and equality all express the same relationship. These are **teaching views**. The word and completed equation would disclose too much for some checks.

### Ukrainian session

![Ukrainian explanation of the two remaining oranges, with a localized diagram, question, replay control and next action.](assets/language-selection/lesson-uk.png)

### Russian session

![Russian lesson with four oranges on each of three plates and two outside. The labels and guiding question are in Russian.](assets/language-selection/lesson-ru.png)

### English session

![English explanation of the remainder. The picture shows three groups of four and two left over, matching fourteen equals three times four plus two.](assets/language-selection/lesson-en.png)

Reuse the same quantities and neutral artwork. Give each explanation room to use natural sentence order. Keep the outside group visually distinct with a dashed outline and position. The label describes the objects even without color. A learner using speech should hear the allocation in a useful order, without hearing the equation twice.

## Preparing a complete view

Resolve an exact language for one owner, revision, step, check, case and phase. A content review checks all required phases, including later help and feedback. At runtime expose only what the current phase allows. Downloading an explanation never makes it safe to include in a hidden label or announce to the learner.

```mermaid
flowchart TD
    Request[Requested language and destination] --> UI[Interface messages]
    Request --> Content[Reviewed content and answer definition]
    Request --> Model[Case values and ordered figure uses]
    UI --> Gate{Complete and compatible?}
    Content --> Gate
    Model --> Gate
    Gate -->|No| Hold[Preserve work and offer recovery]
    Gate -->|Yes| Phase[Apply card visibility and local help state]
    Phase --> View[Present text, figures, controls and speech together]
```

| Owner | Required decision before display |
| --- | --- |
| Interface localization | Use i18next and react-i18next for navigation, actions, errors and announcements. Disable cross-language fallback. Check missing keys and empty messages. Keep a small reviewed recovery message for each language available even if a bundle fails. |
| Content repository | Resolve [ordered blocks](data-model.md#localized-blocks-and-illustrations) from reviewed, versioned JSON. Include the prompt, choices, clue, explanation, glossary links and accepted forms for this check. Reject a draft, mismatched revision or borrowed string. |
| Math Engine and models | Supply the same committed values to the drawing, notation and spoken description. Review equivalent mathematical tasks for the same givens, requested decision and difficulty. Matching IDs alone cannot prove equivalence. |
| Session coordinator | Prepare the whole target view before replacing the current one. Apply the [card visibility rules](interactive-models.md#card-visibility) to every output, including page titles, previews and focus announcements. |
| Learning Engine | Evaluate using the attempted locale and reviewed answer definition. Decide which evidence and help apply. A component cannot translate or score an answer. |

**Numbers and wording.** Review complete sentences for counts including 0, 1, 2, 5, 11, 21 and 22 in each language. Check the noun, verb and reading order together. Avoid assembling phrases from translated fragments. Keep the pilot's whole-number input rules separate from word matching. A localized display string never changes a model value.

**Figures.** A neutral plate drawing can serve all three sessions. A plate with words baked into the image needs a reviewed local replacement or an overlay that fully removes the old wording. Attach each use to its block, phase, role and position. Review captions and descriptions again for that use. In C06, describing “two oranges outside the plates” is useful. Naming the assessed word would give it away. Check enlarged images, thumbnails, accessible SVG titles and speech as carefully as body copy.

## Switch and return

![Three moments in C06. A Ukrainian draft and first-letter clue stay behind when English opens with a blank answer. Switching back restores the original draft and clue.](assets/language-selection/switch-and-return.png)

The **active language** describes the visible lesson. The **requested language** is a temporary choice. The **saved preference** is the last confirmed language successfully written for this learner. During loading, only the request changes. A failed save can leave the active language newer than the saved one.

```mermaid
sequenceDiagram
    actor Child
    participant Session
    participant Content
    participant Storage
    Child->>Session: Apply a different language
    Session->>Session: Keep current view and outgoing draft
    Session->>Content: Request same step and case in target language
    Content-->>Session: Return readiness and matching revision
    alt Canceled or superseded
        Session->>Session: Discard stale result
    else Required item unavailable
        Session-->>Child: Offer recovery in active language
    else Complete and still requested
        Session->>Storage: Read matching target draft
        Storage-->>Session: Matching state or first entry
        Session->>Session: Recheck request and replace entire view
        Session-->>Child: Restore focus and announce change
        Session->>Storage: Remember confirmed choice
    end
```

| Keep for the same equivalent case | Restore only from the incoming language | Recompute in the incoming language |
| --- | --- | --- |
| Learner, origin, activity revision, step, check, case, committed quantities and neutral model controls | Typed answers, selected responses, partially filled fields, open clue, revealed text and glossary search | Interface, localized blocks, visible labels, allowed feedback, speech and available review list |

A model slider that sets the number of plates is part of the mathematical scene. A field asking for the number left over is an answer draft. Keep the slider value and restore the target language's field. A first visit starts blank with help closed. A saved choice resolves by option ID, never by its position on screen.

In the unscored [divisibility workbook](problem-practice.md#divisibility-practice), switching languages preserves the tab, position and mathematical work, including saved rounds, selected digit sets and the order of tile copies. In **Reasoning**, restore the same case, numeric input and corresponding choices. In **Mixed divisibility tests**, keep the number, options, selected divisors, current step and chosen rule. In **Full groups**, restore each entry to its own field, preserving the distinction between an empty field and zero.

Switching languages during [practice after a mistake](problem-practice.md#d10--practice-after-a-mistake) keeps the offer or active example, number, selections, yes/no answers and feedback stage. Localize the reason, actions, rules and spoken descriptions together. Returning restores the same original choices in the selected language.

In **All solutions**, keep the listed numbers, pending input and **No solutions** choice. A language switch must leave a pending entry in the field. In **Story problems**, preserve the selected sizes, operation and both numeric fields, including a change of zero. Update visible and spoken text together, including units, feedback and diagram descriptions. A switch never checks the answer or reveals a later step.

1. Capture the outgoing state before leaving. Include the revision, check and case in the [draft key](data-model.md#learner-records). Keep access to unsaved work in memory. An unreadable draft needs recovery before an empty draft can overwrite it.
2. Apply only the latest request for this destination. Canceling, navigating away or choosing a third language invalidates earlier responses, even if a slow figure arrives last.
3. When a reference is open, verify both the entry and the return destination. Keep the caller's position. If the target term would be disclosed on an unfinished check, ask again before showing it in the new language.
4. A switch creates no attempt. An already submitted event keeps its original ID, revision, help and attempted language through delayed writes and retries. Refresh the target queue independently. Switching to a card does not make it due.
5. If saving the preference fails, keep the working session usable. Explain that this choice may last only until the tab closes. Offer retry for the latest choice. A late save must never restore an older preference over a newer one.

### When a lesson is unavailable

![A Ukrainian learner can stay on the original lesson. Only a deliberate change opens a list of other lessons available in English.](assets/language-selection/unavailable.png)

| Situation | Safe route for the child |
| --- | --- |
| Requested edition lacks a required block, reviewed figure, answer or equivalent case | Keep the previous view and preference. In its language, offer Stay or an explicit switch to an available lesson list in the requested language. Check the list before offering it. |
| Direct link or first visit with no previous view | Explain the gap in the confirmed language. Offer a valid parent or available lesson and the chooser. With an empty list, keep the chooser reachable. |
| Connection or required asset fails | Preserve the draft. Offer Retry and Back. If the active case is incomplete, block grading until the same reviewed view is ready. A transient failure does not invalidate the edition permanently. |
| Optional decoration is missing | Omit it only if the task, meaning, reading order and accessible equivalent stay intact. A missing required illustration cannot become decoration. |
| Revision changed while away | Keep earlier history. Do not attach stale choices or help to a replacement case. Explain the update and offer a fresh start in the selected language. |

## Glossary and term practice

![English recall with a partial answer, a warning that the glossary will disclose the word, then a definition with an illustrated example and a return button.](assets/language-selection/glossary.png)

Start with the meaning. Point to the loose oranges, give the word, use it in a sentence and let the learner recognize the part of the picture in C01. Later, C06 asks the child to supply the word. Other cards can use the word without awarding extra vocabulary credit.

**Browse.** Open Terms and rules from Learn or follow a reference from a step. Search names and reviewed synonyms within the active language. Show a short definition, a labeled visual, an example and a link back. For a rule, include the condition under which it works. Empty results offer a way to clear the filter. Never suggest a translation.

**A single entry.** Keep previews, autocomplete, page titles and accessible names free of the hidden answer. If a lookup would disclose it, offer **Keep trying** and **Show the word** before exposing the entry. Cancel returns to the same draft without adding help. Showing the entry marks that case as helped. Return to the response field without inserting the word. A lookup alone earns no score. Apply this rule to a direct reference link as well as a button.

**The full list (W66).** If any unfinished word card in this language still needs protection, warn before showing the list, its filters or any result. Explain that several answers may appear and that changing or clearing filters can show more. Use the same warning for a match and an empty search. **Keep trying** returns to the caller, or to an unfinished local card on direct entry. **Show terms and rules** approves the list for the current visit and the cases offered in that language. Focus the warning heading and then the list heading on approval.

Check for changed drafts before opening. If another tab introduces a new protected case, ask again before revealing its answer. Showing some of the approved words leaves permission for the others intact. A new visit or language requires a fresh check. Show results only for the last confirmed filters so a stale edit cannot briefly expose a hidden title.

Record help only when the protected word appears. For example, with partial C06, C11 and C15 answers, the English search `remainder` shows two titles and helps only C06. Clearing the search can help C11 and C15. Repeating the filter in that visit adds no duplicate cue. Keep all typed answers. [QA65](quality-assurance.md#checks-after-w65) covers the list, including cancellation and load failure.

**Resolve the caller.** Before warning, check for a real unfinished recall case in the selected language with a matching revision, check and case. A draft in another language cannot redirect a learner browsing from Learn. Protect an unfinished local check even after a clue or a visit through Learn. Preserve the actual referring screen and restore the response field for an in-card lookup. Recheck consent when the language or case changes.

Record a [recent word cue](spaced-repetition.md#protecting-recall) in the active language whenever a visible title, diagram or accessible description supplies the word, even without a draft. A canceled or failed lookup supplies no cue for an unseen entry. Apply [exact answer resolution](data-model.md#answer-resolution) to each local case. A switch keeps committed scene controls and restores only the selected language’s answers.

**Check a word.** Follow the [response rules](learning-cards.md#response-rules). Trim edges, collapse repeated spaces and compare case-insensitively with reviewed local forms. Keep spelling distinctions, including letters and apostrophes. Accept a variant only when listed by the reviewer. Never transliterate, search a second language or infer a new preference from typing. For an English C06 response of “quotient”, point to the loose oranges and ask “Which word names what is left over?” A word valid only elsewhere gets a local retry cue. Accept one sentence-ending `.` after a reviewed form. A blank or a numeral requests a word or phrase without a score. A format reminder never clears prior assistance. If the glossary supplies the term, retain that help on return.

### Reference examples

On a reference page, pair the selected definition or rule with its lesson picture. Use a line or shape as well as color. Derive spoken quantities and visible marks from the same scene in the active language.

| Example | What to connect |
| --- | --- |
| Sharing | Three plates hold four oranges each. Point to the two loose oranges in 3 × 4 + 2 = 14. |
| Arrays | Mark four rows vertically and three places across each row. The rectangle contains 4 × 3 = 12 tiles. |
| Digits | Connect the middle digit to its addend. Changing 105 to 115 changes 1 + 0 + 5 = 6 to 1 + 1 + 5 = 7. |

Offer a guided step on the same reference page after disclosure. It creates no attempt, award, review date or round reservation. Keep the original question, draft and help on return. A displayed answer still counts as a cue. For example, the Ukrainian and Russian definitions of divisibility name the remainder. Check C06 before displaying that detail. The Arrays lesson also shows R3 in every edition. The Ukrainian and Russian Digits models name the remainder when grouping by three. Count those displays as C06 cues in the active language, including for a saved response. Reserve independent recall for an eligible fresh case and keep the term and study markings out of the recall prompt, including image descriptions.

## Evidence after a change

```mermaid
flowchart TD
    Action[Learner action] --> Submit{Scorable submission?}
    Submit -->|No| Keep[Keep draft and any help used]
    Submit -->|Yes| Event[Record attempted language and help once]
    Event --> Type{Target skill}
    Type -->|Recognition or recall| Term[Learner, skill and language]
    Type -->|Equivalent mathematics| Math[Learner and skill]
    Term --> Local[Update this language only]
    Math --> Shared[Respect prior help on this case]
```

| Trace | Expected consequence |
| --- | --- |
| C01 recognition succeeds in Ukrainian. C06 recall is missed in Ukrainian. | Recognition and recall have separate skill IDs. Only Ukrainian recall needs this retry. Russian and English recall stay untouched. |
| The learner opens English C06 and returns without checking. | No attempt or schedule change. The Ukrainian draft and clue return. A due Ukrainian word waits for a Ukrainian session. |
| The learner sees the corrected C04 distribution, switches language and answers the same case correctly. | The target view uses its own text. The shared case retains assistance. Independent success needs a fresh case. |
| A prior C04 submission finishes saving after the switch. | Apply its event ID once to the shared skill. Retain the original attempted language. The new view gains no extra attempt. |

C01 and C08 assess recognition. C06, C11 and C15 assess recall. Key these five histories by learner, skill and language. The other ten checks share mathematical outcomes only across reviewed equivalents. Keep the fact that help affected a shared case separately from the wording shown. Rebuild Today, Review and My progress from eligible records in the active language. See the [worked learner journey](learning-architecture.md#worked-learner-journey) for scheduling.

## Editorial review

1. **Author** — Attach a local name, definition, usage, accepted forms and plausible confusions to each meaning. Prepare complete lesson and card variants with phase-specific descriptions. Keep the same semantic IDs.
2. **Language reviewer** — Read one edition as a child would. Check natural wording, mathematical vocabulary, inflection, clues, response variants and spoken output. Flag any term leaked before recall.
3. **Mathematics reviewer** — Check diagrams against quantities, rule conditions, answer definitions and the reasoning needed for each equivalent case. Reject a translation that changes the challenge.
4. **Release reviewer** — Record owner ID, revision, locale, reviewer, result and unresolved issues. Recheck affected uses after a wording or media change. Withhold an incomplete variant and block pilot sign-off until coverage is complete.

The pilot target is 10 meanings, 5 rules, 3 lessons, 3 models and 15 cards. Check all three editions of each, including **45 card variants** across the same 15 IDs. This minimum count does not replace checking each case, required phase and ordered figure. The examples on this page are design references pending editorial review.

## Acceptance checks

Use these scenarios to expand [QA09](quality-assurance.md#verification-matrix). Run all three lessons in each language. Exercise all six directed changes by starting in each language and selecting each of the other two. Return to the start after each trial.

| Check | Evidence to collect during implementation |
| --- | --- |
| First visit and return | Try a regional browser preference, an unsupported language, a saved choice and a deep link. Record the initial focus and the destination after confirmation. |
| Switch during C06 | Type part of a word and open a clue. Verify an empty first visit, a different draft on repeat visits, exact restoration and zero attempts from switching. |
| Cancel and race | Cancel while loading, delay one response and start another change. Inspect visible text, document language, announcements, focus and final preference. |
| Teaching and recall | Compare all three teaching views with the same quantities. Inspect C06 before disclosure, including the accessibility tree, title, diagram and glossary preview. |
| Word evaluation | Exercise approved forms, whitespace, an unsupported spelling, another language's answer and empty input. Check feedback and the exact skill affected. |
| Glossary and shared help | Cancel and accept a reveal separately. Repeat with C04 in another language. Inspect help, independent credit and restored focus. |
| Missing content | Remove a required figure, a local message and a reviewed variant in separate trials. Simulate a transient failure. Verify recovery with and without a previous view. |
| Layout and access | Inspect 320, 360, 768 and 944 CSS px, tablet rotation, 200% text, keyboard, touch and screen reader. Check 44 × 44 CSS px targets and complete labels. |
| Durable return | Reload after confirmation, simulate a failed save and retry an earlier event after switching. Inspect saved preference, matching drafts, queue membership and deduplication. |

**Delivery boundary.** [W10](implementation-roadmap.md) covers reviewed editions, the selector, glossary, availability and switching within the open session. Exercise saved-choice behavior against the preference boundary. W11 connects durable local preferences, drafts, schedules and retry handling. Repeat the [return and recovery checks](quality-assurance.md#review-and-recovery) against real storage. Record browser evidence and editorial decisions separately. Child observation remains part of the pilot.
