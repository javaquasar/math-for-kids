# Progress and motivation

**Stage 8 design specification** · [Implementation plan](implementation-plan.md) · [Skill inventory](learning-architecture.md#card-coverage) · [Review policy](spaced-repetition.md#review-decisions) · [Pilot observation](#pilot-observation) · [Acceptance checks](#acceptance-checks)

A child should be able to say “I can find how many are left. I still want to practise the word.” My progress should help them choose that practice, return to the same place and explain what changed. A correct calculation and a forgotten word can both be true.

W13 covers the [QA13 A checks](quality-assurance.md#phased-evidence) for the progress map, skill details, review return and achievements. The seven static studies use original examples and illustrative dates. Keep browser evidence and learner observation separate.

## My progress

![My progress on 2 May. A word is ready to revisit. Sharing has two reviews, Arrays and Digits offer lessons, and an achievement links back to a mathematical skill.](assets/progress-and-motivation/my-progress.png)

Open `/progress/` to find one useful next action. Expand Sharing, Arrays or Digits and select a skill. Its detail shows the latest confirmed result, the way it was checked and the next opportunity to practise. Opening the page or following an achievement link makes no change to the review schedule.

The design study above represents 2 May before review. The learner needs another try at a word and used a hint on a rule. Those are the two ready skills. The earlier success in finding a quantity still stands.

| Area | Child's question | Behavior |
| --- | --- | --- |
| Next action | What can I do now? | Use the same pending save, resume and review decisions as [Today](spaced-repetition.md#today). Show the reason before the action. |
| Topic and lessons | Where was I working? | Offer Sharing, Arrays and Digits. Each opens its skill list. A child may visit any lesson, including one they have yet to try. |
| Skill details | What happened last time? | Give the recent outcome, help used, assessment method, next opportunity and a link to the relevant explanation. |
| Achievements | What did I do? | Show a dated learning action with a link to its skill. Keep the full set of earned examples available from the overview. |
| How it works | Where is my work saved? | Explain that progress belongs to this browser profile. A different browser or device may have a different history. Do not promise recovery after local data is cleared. |

Use plain language. “Ready now” explains availability. “Used a hint” explains a past attempt. Neither is a grade. Avoid overall percentages, class comparisons and countdowns. A skill can have a useful review date even when the learner has already succeeded.

### First visit and interruptions

![Three independent phone states. A new learner can start sharing, an interrupted save offers retry, and someone with no work due can stop or practise early.](assets/progress-and-motivation/entry-states.png)

| Situation | What to show and preserve |
| --- | --- |
| Loading or unable to read the store | Announce loading or offer Retry. Never treat a failed read as an empty history. Keep any known saved work visible with a clear status. |
| No evidence in the current view | Offer a first lesson and an example of what will appear. Omit empty awards and scores. Exploration alone can provide a resume link. |
| Draft or paused round | Resume the exact activity, case and matching language draft. Keep the original round budget, help and gap. |
| Save interrupted | Give recovery priority. Keep the previous confirmed result and date. Show the pending state separately. Use the original event ID. |
| Work due | Offer the next eligible skill. An older missed word can come before today's rule. Explain why in one sentence. |
| Future date only | Show the nearest return date, **Finish for today** and optional early practice. Never count the passage of time as evidence. |
| Due but unavailable | Keep the history and due status. Explain that the picture or activity is unavailable. Offer a reviewed equivalent, another eligible skill or a related lesson. Avoid a false completion message. |

## Skill map

![The Sharing detail separates four mathematics skills from two word skills. The learner can find the quantity independently and still need help recalling the word.](assets/progress-and-motivation/skill-map.png)

The overview groups the 15 skills into three expandable lessons. Within each lesson, distinguish mathematics from words in the selected language. Preserve the [concept relationships](learning-architecture.md#concept-map). A learner can revisit a prerequisite without losing a current draft.

```mermaid
flowchart TD
    Topic[Equal groups and patterns] --> Sharing[Sharing]
    Topic --> Arrays[Arrays]
    Topic --> Digits[Digits]
    Sharing --> SM[Four maths skills]
    Sharing --> SW[Two word skills]
    Arrays --> AM[Three maths skills]
    Arrays --> AW[Two word skills]
    Digits --> DM[Three maths skills]
    Digits --> DW[One word skill]
```

This diagram shows grouping. The arrows do not impose an order on the lessons. Use the existing topic **Divisibility and remainders**. “Equal groups and patterns” is a neutral display title that avoids giving away a recall answer. Keep the original topic ID.

| Lesson | Shared mathematics | Words in the selected language |
| --- | --- | --- |
| Sharing | C02 distinguish roles, C03 reconstruct a total, C04 explain when to stop, C05 find how many are left | C01 recognize the relevant part, C06 recall its name |
| Arrays | C07 explain an exact fit, C09 distinguish related quantities, C10 verify a rectangle | C08 recognize a pair, C11 recall the name of a side's role |
| Digits | C12 add the digits, C13 explain the test, C14 correct a decision | C15 recall the name of the result |

Every entry resolves to the [existing target skill](learning-architecture.md#card-coverage). These editorial descriptions help authors verify coverage. Do not expose card codes to children. The ten taught meanings include vocabulary without a dedicated check. Reading a glossary entry cannot create an assessed skill. The three [Garden club problems](problem-practice.md#one-set-and-several-entry-points) contribute to C05, C04 and C10 respectively without adding rows.

**Count ready skills once.** Use the set of eligible history keys for the current language, before the round limit. Group by the skill's home lesson. A card, a problem and two collection placements targeting the same key still contribute one. Exclude suggested new work, unavailable or exhausted cases, recent word cues and retries waiting for the gap. If a submission needs recovery, keep the previous confirmed history visible. If eight skills are eligible and a round can offer six answers, the map may say “8 ready”. Starting review follows the six-answer limit. Never imply that the child must finish all eight.

### Evidence and labels

```mermaid
flowchart TD
    Records[Committed attempts and schedules] --> Scope[Resolve learner, skill and language]
    Scope --> Visible[One history per visible skill]
    Visible --> Recent[Latest outcome and method]
    Visible --> Earned[First qualifying achievement events]
    Queue[Stage 6 eligibility and availability] --> Next[Ready, waiting or future]
    Recent --> Screen[Progress and skill detail]
    Earned --> Screen
    Next --> Screen
    Pending[Draft or unresolved save] --> Recovery[Resume or recover separately]
    Recovery --> Screen
```

Build the view from confirmed [learner records](data-model.md#learner-records). Keep three different facts visible when relevant.

| Fact | Source and example wording |
| --- | --- |
| Latest evidence | No committed event gives “Not tried yet”. A miss gives “Try again”. Correct with help gives “With help” or “Used a hint” when a hint was actually shown. Eligible independent success gives “On your own”. Show early practice or a correction as such without advancing the interval. |
| Assessment method | Use “Checked” for an automatically evaluated result and “Self-check” for a learner's comparison. Pair a self-report with “You said…” and reflect any known help. |
| Next opportunity | The Learning Engine supplies Ready now, Later in this round, Next round, a local calendar date or an availability reason. Present the reason and the relevant action together. |

Use the last applied event for the current result. Show the two most recent confirmed attempts in application order, newest first, with their original study dates. Provide earlier attempts on request. Store a per-history application order or equivalent predecessor relationship so equal timestamps and delivery retries cannot reorder the story. Reconcile a stale summary against committed events. A page refresh must never replay an attempt to calculate a label.

A pending retry and a missed check are related but different. If the learner corrects the same prompt without help before the gap, the latest activity can read “Corrected this picture” while a fresh retry is still waiting. A skill's history can also contain a successful visit before a later miss. Keep that visit visible.

## Review and return

![On 2 May the child selects a word to retry, sees a new picture with four pairs of oranges and one outside, and returns to a saved success with the next review on 5 May.](assets/progress-and-motivation/review-return.png)

Use `/progress/skills/s01/` through `/progress/skills/s15/` for the 15 detail pages. The public keys follow C01 through C15 in order and map to the [existing skill IDs](learning-architecture.md#card-coverage). For example, `/progress/skills/s06/` opens the Sharing recall history in the selected language. A change of language keeps the same address. Keep the answer, internal skill name, learner response and help state out of the URL and page title.

```mermaid
sequenceDiagram
    actor Child
    participant Map as My progress
    participant Review as Review session
    participant Store as Local storage
    Child->>Map: Choose a ready skill
    Map->>Review: Pass target and return position
    Review->>Review: Resolve eligible case and draft
    Child->>Review: Submit one response
    Review->>Store: Apply the event once
    alt Saved
        Store-->>Review: Confirm outcome and date
        Review-->>Map: Return on request and refresh
        Map-->>Child: Explain the change and restore focus
    else Save interrupted
        Review-->>Child: Keep work and retry the same save
    end
```

1. **Open.** Save the lesson, scope, focused row and scroll anchor. A deep link without an origin returns to My progress. If a target is retired, offer the current lesson and preserve its earlier history.
2. **Choose.** A ready skill opens a reviewed fresh case for that target. **Review ready skills** starts the usual queue within the selected lesson. A child can select a particular eligible row directly. Respect a pending save, existing round, remaining slots and retry gap. Offer a lesson for an unseen skill and label optional early practice clearly.
3. **Work.** Use the existing card or problem view. A targeted hint or disclosure travels with the case. Viewing the map, opening a skill and going Back create no evidence. If a required figure fails, follow [figure recovery](problem-practice.md#figure-ownership-and-recovery).
4. **Return.** After confirmation, explain the action and next date. Offer a return to the same skill or continuation in the round. On return, reread confirmed records and restore focus to the row even if it is no longer ready. If its filter now excludes it, focus the lesson heading and announce the change. Never auto-advance.
5. **Leave early.** Back before checking preserves an editable draft and its prior help. An unfinished comparison retains its original response. The previous confirmed evidence remains visible.

## History and self-assessment

![Two skill histories. A checked application returns on 11 May. A learner-reported explanation returns on 5 May and keeps its self-check label.](assets/progress-and-motivation/skill-history.png)

The left example follows C05. A fresh independent result on 1 May gives 4 May. A second eligible success on 4 May gives 11 May. The right example follows C04. A hint on 1 May gives 2 May. On 2 May the learner completes P02 before seeing the comparison, reports independent work and has no earlier help on that fresh case. The first independent interval gives 5 May.

The learner's own assessment can affect the schedule under [Stage 7](problem-practice.md#comparing-an-explanation). It cannot establish that the app verified a proof. Keep the method, reported choice and effective help separate. If the learner reports independent work after a hint, show a self-check with help. Do not infer a difficulty with multiplication or a vocabulary gap from that response.

### Worked example

The English screens follow this illustrative timeline. It uses the [Stage 6 intervals](spaced-repetition.md#pilot-settings) with a different example of evidence for C04. It omits the extra early practice in the original walkthrough. Each row describes the visible result after the specified actions. The nine-orange picture in the study illustrates a fresh cue. In the packaged client, use the next eligible reviewed case. For example, after C06 A, an unseen C06 B has four plates with four oranges each and three outside. Keep the dates and evidence requirements below unchanged.

| Date | Actions | What the learner sees |
| --- | --- | --- |
| 1 May | In the lesson, complete C01 independently, C04 with a clue and C05 independently. Neither intervening check names the word. Miss C06 in review. End the round. | C01 and C05 return 4 May. C04 returns 2 May. English C06 waits for the next round. The calculation achievement remains visible. |
| 2 May before review | Start a new visit. | Sharing has two ready skills, C06 and C04. The older word retry leads. C02 and C03 have no evidence. |
| 2 May after C06 | Name the loose amount independently from a fresh picture. | English recall moves to 5 May. C04 is still ready. C01 recognition and C05 application stay on 4 May. |
| 2 May after P02 | Complete a fresh explanation and save the self-check described above. | C04 shows the self-check and 5 May. No other Sharing review is ready. The nearest date is 4 May. |
| 4 May | Choose C05 directly and solve an eligible fresh case independently. | C05 moves to 11 May. C01 remains ready. The return achievement links to C05. |
| 5 May | Leave C01 unanswered. | C01 remains the oldest ready skill. C04 and English C06 are also ready. Waiting has caused no new miss. |

## Language and privacy

![Three moments in a different history. Ukrainian word practice is ready. The Russian view offers a first word lesson. Switching back restores the Ukrainian retry and keeps the shared mathematics date.](assets/progress-and-motivation/language-return.png)

The three frames represent successive visits. The child sees one language at a time. This example starts with an independent C05 result and a missed Ukrainian C06. There is no Russian C06 evidence. The Russian view still shows the shared calculation and 4 May. Returning to Ukrainian restores the pending word. A switch creates no award, submission or review date.

- Select the learner and active language before computing counts, labels, suggestions, history and achievements. Preserve attempted language internally. Show only localized summaries for reviewed shared mathematics. Keep term recognition, recall, drafts, scheduled retries and achievements within their language.
- Use [answer visibility](interactive-models.md#card-visibility) on the way into a check. A progress title, past answer, image label, achievement, URL, tooltip or spoken update can give away a word. Use reviewed neutral descriptions such as “Recall the word” and “Find how many are left”. Avoid displaying the actual word in adjacent mathematics rows. Do not read out an internal skill ID.
- Apply the [Stage 6 recall safeguard](spaced-repetition.md#protecting-recall) before sorting or awarding recall. A waiting word offers guided practice with a reason. Hide the supplied label before presenting the new cue. Opening a glossary entry that gives away an active answer follows the [disclosure warning](language-selection.md#glossary-and-term-practice). Keep the original assessment history. Never use a hidden answer as an accessible name.
- If an edition or illustration is missing, keep the old evidence and offer a valid local action. Do not insert text from another edition. If switching fails, retain the earlier view and focus.
- Keep the data in the current browser profile. Omit raw answers and personal details from progress cards, shared links and observation notes. The pilot has no public profile or leaderboard.

## Achievements

![Three earned cards with dates, short descriptions and links back to a skill. They recognize independent application, recalling a word and solving a fresh case on a later review.](assets/progress-and-motivation/achievements.png)

W13 derives three kinds of achievement. Each records something that happened on one occasion. The current review need remains visible even after an achievement is earned. A stamp is optional decoration. The sentence, date and skill link carry the meaning.

| Display name | First qualifying evidence for the skill | Example and exclusion |
| --- | --- | --- |
| On your own | A committed, automatically checked independent success on a fresh, eligible mathematical application or explanation. | C05 on 1 May qualifies. A supported correction or a self-reported solution does not. Use wording specific to the assessed action. |
| A word remembered | A committed, automatically checked independent recall on a fresh eligible case in the selected language. | C06 on 2 May qualifies. C01 recognition alone cannot award recall. C11 and C15 follow the same rule. |
| Back to the idea | A later, automatically checked independent success on a fresh mathematical case when a scheduled review is due. Require an earlier qualifying independent success on a previous study date for this skill. | C05 on 4 May qualifies. An early extra success, same-day retry or duplicate delivery does not. |

```mermaid
flowchart TD
    Start[Read committed evidence in order] --> Scope{Visible in this language?}
    Scope -->|No| Skip[Keep out of this view]
    Scope -->|Yes| Rule{Achievement criteria met?}
    Rule -->|No| History[Keep the actual history]
    Rule -->|Yes| Seen{Already earned for this skill?}
    Seen -->|Yes| Keep[Keep the original date and link]
    Seen -->|No| First[Use the first qualifying event]
    First --> Link[Open the matching skill on request]
    Keep --> Link
```

**Derivation.** Use the learner, achievement kind, stable skill and applicable locale as the unique identity. Derive the first qualifying event from confirmed records. Keep its event ID, original study date and the rule version used. Record whether the attempt was fresh, eligible and due at the time. Today's date cannot establish past eligibility. A disposable local cache must rebuild to the same results. The Learning Engine owns these rules. The interface renders the outcome without evaluating an answer or altering the schedule. Classify the original submission before awarding anything. C01 and C08 assess recognition. Only C06, C11 and C15 assess recall. A self-check, early practice, a replay or a correction cannot earn any of these achievements.

**Persistence.** A second placement, repeated save, second tab or reload produces the same result. A later miss changes the next practice recommendation while preserving earlier achievements. A revised illustration for the same skill keeps the history. A changed learning objective uses a new skill. Preserve an earlier achievement as history with an available topic link when the original check retires.

**Presentation.** Show an earned example inline after confirmation without interrupting the next action. Use short descriptive feedback for help, correction and self-assessment too. “You compared both steps. Try a new picture when you’re ready.” Keep help available even if it changes the evidence. Avoid points, unearned silhouettes, lost streaks, locked topics, competitive ranks and compulsory animation. No award should make a child reluctant to ask for a hint.

## Accessible interaction

- Use the [workbook styles](design-system.md#visual-foundations). On a wide screen group mathematics and words side by side. On a phone preserve headings and stack the groups. Keep longer translated labels readable at 200% text and 320 CSS px. Wrap or expand the row before truncating a label or date.
- Use real headings and lists with descriptive controls. Give each interactive row one focus target of at least 44 × 44 CSS px. A screen reader should hear the skill, result, relevant date and action in order. Include the year when a date could be ambiguous.
- Pair every color and icon with text. Keep a visible focus ring. A still view must communicate the same event with reduced motion, in grayscale and without sound. Do not animate an earned item back into view on reload.
- Announce one concise update after a save. Focus the next meaningful action only after explicit navigation. A child who chooses to stop can leave without dismissing a reward.

## Pilot observation

W13 builds the experience. W14 checks it on the release candidate with children aged 8–12. The following is a proposed observation guide. Use the child's chosen language for every instruction. Keep the notes anonymous and separate what the child did from the observer's interpretation.

| Moment | Give one prompt at a time | Look for |
| --- | --- | --- |
| First visit | “Where would you start?” | Finds the first lesson without treating an empty history as a failure. |
| Sharing and help | “Can you show why another round fits?” Then, if needed, “Where could you get help?” | Connects the picture to the reason, finds a hint and returns to the same work. |
| New problem | “Try this one in your own way.” | Uses a fresh arrangement or drawing. Identify any missing figure, unwanted clue or copied answer. |
| Compare work | “How did you decide which choice fits?” | Distinguishes their own comparison from a result checked by the app. |
| Return visit | “What would you practise next?” | Finds the due skill. Tells finding a quantity apart from remembering a word. |
| After a short review | “What changed here?” Then “Where could you stop?” | Identifies the updated skill and next opportunity. Finds a comfortable stopping point. |
| Achievement | “What did you do to get this?” | Describes the action and can return to it. Notice pressure to keep playing or avoid help. |

Wait for the first action. Offer a neutral prompt if needed, then a targeted clue only when useful. Record the support actually given. Allow the child to stop. Use an equivalent fresh case for a retest. A simulated due date can verify navigation. Only a genuine delayed return provides observation of recall across time.

**Observation record.** Capture build, anonymous session label, scenario, case, locale, viewport, input method, motion setting, actual or simulated interval, first action, hesitation, support and a short paraphrase of the explanation. Mark each task as independent, after a neutral prompt, with targeted help, unfinished or unobserved. Keep technical failures distinct from learner difficulty. Never convert these notes into learner evidence.

**Decision record.** Record the expected behavior, observation, impact, proposed change, owner, related QA ID, retest and remaining uncertainty. Fix release blockers under the [quality plan](quality-assurance.md#what-counts-as-complete). Investigate repeated confusion even if answers are correct. If children miss the relevant group, review the diagram and wording. If a delayed check is difficult, separate language, help, case difficulty and actual gap before proposing an interval change.

Before adding a topic, document a decision to proceed, revise and retest, or gather missing evidence. Cover comprehension, recall, transfer, navigation and willingness to seek help. Identify which visual patterns and intervals to keep or change. Record untested devices, languages and return intervals explicitly. No pilot decision authorizes collection import.

## Acceptance checks

Use these scenarios for [QA13 A](quality-assurance.md#phased-evidence). Exercise Ukrainian, Russian and English separately. Record deterministic histories and browser traces independently of the [pilot observation guide](#pilot-observation).

| Scenario | Expected observation | Evidence to collect |
| --- | --- | --- |
| Fresh profile, exploration and failed read | Offer a lesson, preserve a resume link and distinguish an unreadable store from a new learner. No invented results. | Browser states |
| Reproduce the worked example | Check two ready skills on 2 May, the move to 5 May, the later 11 May date and three ready skills on 5 May. | Vitest with controlled study dates |
| Count eight eligible keys | Show eight ready before the six-answer cap. With no due work and optional new activities, show zero ready. A blocked or waiting skill keeps its reason. | Queue and map comparison |
| Open a word from progress | Hide the answer across labels, nearby rows, URLs and speech. On return update only recall and restore focus. | Playwright and accessibility inspection |
| Switch language with a pending retry | Shared mathematics keeps its date. The new language has its own word history and awards. Switching back restores the original state. | QA09 regression |
| Reuse a problem and change its placement | Preserve one skill row and date. Distinguish the P02 self-check from C04 automatic evidence. | QA12 regression |
| Save interrupted, repeated or confirmed by another tab | Preserve earlier evidence until confirmation. Apply one result. Refreshing or rebuilding gives one achievement with the same date. | QA11 and storage integration |
| Try a hint, early practice, a replay and a later miss | Respect each help and date rule. No false independent award. Keep earlier achievements after a miss. | Vitest event histories |
| Remove a required picture or retire a check | Preserve the due state and earlier history. Offer a safe alternative. No broken links, score or empty-history claim. | Media and browser checks |
| Inspect the layout and return focus | Check 320, 360, 768 and 944 CSS px, tablet rotation, keyboard, touch, 200% text and reduced motion. Check the reading order and accessible names. Record any untested modes separately. | QA02 and browser traces |
