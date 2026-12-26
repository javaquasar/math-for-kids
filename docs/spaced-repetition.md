# Spaced repetition

**Stage 6 design specification** · [Implementation plan](implementation-plan.md) · [Learning architecture](learning-architecture.md#review-decisions) · [Language selection](language-selection.md#evidence-after-a-change) · [Acceptance checks](#acceptance-checks)

A child can understand why two oranges remain and still forget what to call that amount. Bring the word back in the language in which it was missed. Leave the calculation on its own schedule. Each visit should answer three questions for the child. What can I do now? Why is this coming back? Where can I stop?

The seven illustrations are original design studies. The screens show English sessions. The retry strip and calendar explain decisions to the project team. All dates and outcomes are examples. See the [W11 verification scenarios](quality-assurance.md#review-and-recovery) for the development preview. Observation with children remains pending.

## Today

![Today on a wide screen. Start review leads to a word, an equal grouping rule and a digit sum. Each has a short reason for returning.](assets/spaced-repetition/today.png)

After language confirmation, use Today at `/` as the normal entry. Respect direct links. Review at `/review` uses the same eligible work. Opening either screen never starts a second round. The preview above lists three initial cards. A retry can become available later. Avoid fixed completion percentages or promises about how long a round will last.

![Three separate phone views. A first visit offers the pilot topic, a paused session offers Resume card, and an empty queue offers a choice to finish or explore.](assets/spaced-repetition/today-states.png)

| State in priority order | Leading action | What to explain |
| --- | --- | --- |
| A submitted answer needs recovery | Resolve the save | Keep the response visible only in its original language. A pending result cannot be counted twice. |
| A matching unfinished activity exists | Resume | Give its topic and place. Restore the exact step and a safe cue, with the appropriate draft. |
| A review is available | Start review | Show one short reason such as “After a hint” or “Time to review”. Hide the word being recalled everywhere, including the preview. |
| No history yet | Choose a topic | Offer the pilot topic and its first teaching step. Introduce the idea before testing recall. |
| Nothing is due | Finish for today | Give the nearest known return date in this language if one exists. Leave exploration optional. |
| Some work cannot open | Review available cards or return to Learn | Say that a card is unavailable. Omit foreign content, preserve the date and avoid an “all caught up” claim when blocked work remains. |

Apply the availability rule before claiming a count or an empty queue. Keep one primary action. Give narrow layouts a labeled menu and preserve direct access to help, pause and language during a card. See [screen contracts](information-architecture.md#screen-contracts).

### Working Today screens

The W11 client uses one queue for Today and Review. These captures use the packaged English edition and an isolated browser profile. The [verification record](quality-assurance.md#w11-local-evidence) distinguishes the tested paths from the design studies.

![First visit showing three equal groups and a link to the Sharing lesson.](assets/w11/first.png)

A missed word returns before two scheduled calculations. The preview keeps the word hidden. The child can start, pause or stop without a timer.

![Three due cards on Today with short reasons and no answers.](assets/w11/today.png)

| Narrow screen | Paused round | Early finish |
| --- | --- | --- |
| [360 px queue](assets/w11/phone.png) | [Resume the same card](assets/w11/resume.png) | [One saved answer and work left for later](assets/w11/finish.png) |

[Review cases](../src/content/review-cases.ts) extend A and B with four parameter variations in each language. [Sharing](../src/content/sharing-review.ts) keeps C for the original guided example and uses D through G for its new assessed cases. Its eight new neutral SVGs use the same starting and completed quantities as the explanations. The first six groups are finite. Additional early practice or disclosure can use up this supply before a later due date.

## Pilot settings

W11 adopts these [intervals](architecture.md#practice-and-spaced-review), round limits, retry gap and day boundary as versioned pilot defaults. Check their suitability with children before expanding the pilot.

| Setting | Initial value | Operational meaning |
| --- | --- | --- |
| Round size | Up to 6 committed answers | Include new checks, deliberate resubmissions and scheduled retries. Stop earlier whenever the child chooses. No timer or minimum. |
| New material | Up to 2 new skills per round | Count the first scored check for a previously unassessed history key. Use the chosen topic and teaching order. Never fill space by forcing new material. |
| Same-round retry | 2 other completed cards | Require two different intervening skill keys, neither the missed one. Offer at most one automatic return per missed key in a round. |
| Assisted success | 1 calendar day | Restart the independent sequence at zero. |
| Independent success | 3, 7, 14, then 30 days | Advance one step per qualifying success. Repeat 30 days thereafter. |
| Study day | Local midnight | Count calendar dates using the learner's device time zone at submission. |

A round is one explicitly started set of guided work. It has a stable session ID. Navigation, refresh, a language switch and Pause preserve its budget. Ending a round or reaching its limit closes it. A later explicit Start creates a new one. These limits govern the guided round. A child can always browse a lesson or practise separately. Scored practice still uses the same history and scheduling rules.

### Lesson rounds

When a learner starts **Review ready skills** for a lesson, keep that lesson with the open or paused round, including between cards. Today, Review and My progress count all eligible due and retry skills once in the active language before applying the round limit. Only the chosen lesson can supply a guided start, resume or continuation in that round. Apply the same restriction to lesson panels, individual skill actions and early practice offered through the round.

If Sharing is finished and Digits is ready, keep the Digits count visible and offer **End this round**. After closure the learner can start a general round. A language change or a visit to a different skill keeps the original lesson, budget and retry gap. Browsing and separate manual practice remain available outside the guided round.

## Building the queue

```mermaid
flowchart TD
    Open[Today or Review] --> Recover{Pending submission?}
    Recover -->|Yes| Resolve[Resolve the same event]
    Resolve --> Open
    Recover -->|No| Scope[Filter by language and availability]
    Scope --> Resume{Matching unfinished card?}
    Resume -->|Yes| Return[Restore step and draft]
    Resume -->|No| Due[Order eligible reviews by date]
    Due --> Pick{Room and a due skill?}
    Pick -->|Yes| Next[Offer one fresh check]
    Pick -->|No| Choice[Offer a stop or optional new work within limits]
```

1. **Resolve state.** Reconcile pending work before offering a duplicate. Resume only a compatible activity revision, check and case. A learner may end the round without grading an unfinished card.
2. **Choose the history.** For C01, C06, C08, C11 and C15 use learner, skill and active language. For the other ten cards use learner and skill across reviewed equivalents. Keep recognition and recall separate. Filter before counting, sorting or announcing work. A switch restores the matching draft and rebuilds the remaining list under [Stage 5](language-selection.md#switch-and-return).
3. **Find a usable case.** Require the complete local variant and its ordered figures. Require a fresh [equivalence group](data-model.md#learner-records) for new independent evidence. Exclude groups already worked through, assessed, helped or disclosed for this learner and skill in the applicable language scope. A matching unfinished response can resume with its original help. A correction or guided replay retains its status. Choose in authored order, then by stable case ID. A changed color or translated label does not make a case fresh. If no suitable case exists, offer guided review and leave the skill due. Skip blocked entries without spending a slot.
4. **Select candidates.** Include scheduled dates on or before today, carried misses and same-round retries whose gap is complete. A miss replaces its old due entry. Use its original miss date for ordering until the retry is resolved. A new miss restarts the gap without restoring a used automatic return. Collapse duplicate routes and card references to one candidate per history key.
5. **Order deterministically.** Oldest eligible date wins. On equal dates, take a pending retry first, then use stable skill ID and card ID in ascending order. For example, C12 (`digit-sum.compute`) precedes C04 (`division.explain-bound`) when both are regular reviews due on the same day. Keep a card already being answered in place. Rebuild the remaining choices after every committed answer, resume, date change or language change.
6. **Offer new work last.** When no eligible review remains and there is room, let the learner finish or choose new material. Respect prerequisites as guidance. Return to due work when it becomes eligible. Keep the option to stop even if many items remain.

**Case supply.** For W11, validate each eligible path against the planned visits. Reserve distinct groups for teaching, first check, fresh retry and each independent review in the pilot horizon. For a first check, a fresh retry and four later reviews, budget six assessable groups beyond teaching. Use reviewed parameter variations or authored cases. Never reset exposure on a timer. If the pool runs out, keep the due state, explain the guided option and flag the gap for authoring. Adding a reviewed case restores availability without changing the original due date.

**Queue example.** Suppose C06 in Ukrainian was missed on 1 May. Shared C04 is due on 1 May and C12 on 2 May. English C01 was due on 30 April. On 2 May a new Ukrainian round offers C06, C04, C12. A new English round from the same starting state offers C01, C04, C12. If the C04 diagram is missing only in English, that round offers C01 and C12. C04 remains due. A resumed C12 draft takes precedence over either list and cannot appear twice.

## Worked results and lab entry

A displayed solution can supply the answer to a later calculation. Mark that calculation exposed when the worked result appears, including the accessible explanation. Loading a file, opening an unanswered question or seeing only a hint does not disclose that result. Help on the current question still counts. A later correct calculation with a supplied answer is assisted. Keep the original skill, attempt and schedule separate. Do not award credit in either direction for the display itself.

| Worked source | Later calculation protected |
| --- | --- |
| P02 A, B | C05 C and P01 A respectively. The original frozen comparison keeps its own self-rating. |
| C01 C, C03 F, C06 D | P01 A (17 shared among 5) |
| C02 A, D | C05 B and P01 B respectively, including the second picture |
| C03 A, B, E and C04 D | C05 D, C, A and D respectively |
| C07 B, C, F | The full rows and leftovers also give C05 C, P01 B and C05 D respectively. |
| C07 C, C08 A, C11 C | C10 H (3 × 5 with 15 tiles) |
| C07 F | C10 E (3 × 4 with 13 tiles) |
| C08 B, E | C10 F and B respectively, including P03 B through its shared identity |
| C08 F, C11 E | C10 D (5 × 5 with 25 tiles) |
| C09 B, D | C10 B and F respectively. These facts give both factors and the matching total. |
| C04 D, C05 D, C07 F | C03 A, reconstructing 13 from the complete groups and leftover |
| C05 C, P02 A, C07 B | C03 B, reconstructing 14 |
| C02 E, C05 A | C03 D and E respectively |
| C01 C, C06 D, P01 A, P02 B | C03 F, reconstructing 17 |
| Sharing model | The same distribution on C05 or P01. For C03 compare plates, amount on each and leftovers without putting the answer in the prompt data. |
| P03 A, B and C10 A, B | The two pairs already share mathematical case identities. Preserve the existing two-way protection. |

Apply each row only on an actual worked view. A flag written for a later calculation does not propagate to another row. This inventory covers the reviewed pilot editions. For rectangles, match both side lengths up to rotation and the actual tile supply. A matching remainder, product or digit sum alone is insufficient. The fixed lesson comparisons and reference examples add no further exact calculation matches for these lab destinations. The Digits cards use distinct numerals across activities. Preserve existing model disclosures, including digits. A word card can show mathematics while its vocabulary evidence and cues remain local to the selected language. Recheck this inventory whenever a worked example, identity or revision changes.

The [visual reference pages](information-architecture.md#visual-arithmetic-guides) can also supply help. In the divisibility explorer, a displayed sum for 203 reveals the calculation for C12. Testing 203 for 7 alone leaves that calculation unseen. When a displayed division gives the full result for a Sharing case, match the actual total and group size used in that calculation. For example, the check of 11 for 4 supplies the remainder for C05-A. Merely typing 11 supplies no result. On the operations page, displaying the remainder bound helps a pending C04. Canceling before a protected example appears leaves the case untouched.

For Sharing, Arrays and Digits, retain the current run or a reserved case first. Otherwise take the first eligible case in presentation order. Check the same case history and model views as the review queue. Recompute on arrival and check assistance again before grading. With no fresh case, label the invitation and destination as supported practice. Allow stopping. Feedback in that mode creates no scored attempt, date change, round position or award.

On an older profile, use saved P02 comparison or reveal evidence. For static card explanations require the matching saved worked state, solution and prior exposure. Retain attempt IDs and dates. Do not infer a view from a download or a success receipt alone. See [limits on historical evidence](stage-5-evidence.md#interpreting-earlier-attempts-after-m1). The storage version and interval policy are unchanged.

## Protecting recall

**W11 pilot setting.** When a recognition prompt, glossary, worked example or spoken explanation supplies the target word, record that presentation for the learner, term and current language. Include explicit text alternatives. Do not retain the word in the queue. Opening a menu or canceling before reveal has no effect. A repeated display of the same view during rendering is one presentation.

Before offering independent recall of that term, require two different completed skill keys in the same language that do not supply the word, or the next local study day. A new presentation restarts the count. Apply this guard to the selection of a new recall case. A learner already answering a case can still finish it under the [assistance rules](#review-decisions). One committed response position counts once. Preserve the guard across Back, refresh, a new round and a switch away and back. Other languages neither inherit nor clear it. A correct answer on the disclosed case remains assisted even after the gap.

Filter before sorting. Skip a waiting word and continue with other eligible work. If the learner directly opens it, offer unscored guided practice or return. A guided visit cannot change the date, consume a round slot or earn an achievement. A pending miss also needs its [retry conditions](#after-a-miss) to be met. Use the same intervening events for both rules where eligible. A new round can satisfy the miss rule while a recent word still waits.

**Example.** C01 supplies the word. C06 immediately afterwards cannot award independent recall. Complete C04 and C05 with cues that do not name the word, then offer a fresh C06. If either explanation supplies the word again, restart the guard. Use the same rule for C11 and C15 when their own terms appear.

## After a miss

![An English recall card contains the response quotient. Feedback points to the loose oranges. Only the requested explanation names the remainder.](assets/spaced-repetition/recall-feedback.png)

On C06, “quotient” is an understandable confusion. Point to the oranges outside the plates. Give the child a choice to correct the answer, see why or move on. Keep the mistake on record. Opening the explanation adds no attempt. If the feedback supplies a useful clue, retain that assistance for the case. The completed picture and word belong to the explanation.

![Four consecutive checks. A missed C06 is followed by C04 with help and C12 independently. C06 then returns with four pairs of oranges and one left over.](assets/spaced-repetition/retry-path.png)

The initial picture shows 14 oranges shared among three plates. The new cue shows nine shared among four. The word is still hidden. C04 and C12 have different targets and neither supplies the word in this example, so both count toward the gap. C04 returns tomorrow. Independent recall on the fresh C06 case starts a three-day interval. This example starts with three eligible checks and finishes after four submissions.

```mermaid
flowchart TD
    Miss[Pending retry] --> Room{Round open with room?}
    Room -->|No| Carry[Keep for the next round]
    Room -->|Yes| Ready{Fresh case and unused return?}
    Ready -->|No| Carry
    Ready -->|Yes| Gap{Two other skills completed?}
    Gap -->|No| Other[Offer other work or finish]
    Gap -->|Yes| Fresh[Offer fresh case in due order]
    Fresh --> Result{Outcome}
    Result -->|Miss again| Later[Carry to next round]
    Result -->|Correct| Date[Set date according to help]
```

- **Try again** reopens the current case. It keeps help and disclosure. A deliberate submission gets a new event ID and uses a slot. Correcting a just-seen case alone cannot advance the independent sequence. A correct answer with help schedules tomorrow. An unassisted correction before the gap leaves the fresh retry pending.
- **Next card** leaves the retry waiting. Count distinct other skills with committed answers in this round after the miss, including assisted or missed attempts. Opening help, revisiting the same skill, failed saves and duplicate deliveries add nothing. For a term, only activity in its original language counts toward its gap. Keep shared mathematics gaps across equivalent views.
- **Return later** if there is no fresh case, no room or a second miss on the automatic return. Never pad a short round with compulsory work. The next explicitly started round can offer the pending retry immediately, even on the same day, subject to the separate [word cue check](#protecting-recall). Pausing and reloading preserve the gap and the return count.
- **Try saving again** repeats a delivery. Keep the same event, answer, time, language and outcome if already committed. It consumes no additional slot.

## Review decisions

![A reviewer calendar follows C05 from 1 May to 4 May, 11 May, 25 May and 24 June. An extra correct answer on 2 May leaves 4 May unchanged.](assets/spaced-repetition/review-calendar.png)

The Learning Engine takes a validated submission, case history, assistance, policy and study date. It returns one outcome, the updated independent count and either a date or a pending retry. The UI presents the reason in the current language. It never advances an interval itself.

```mermaid
flowchart TD
    Input[Deliberate response] --> Valid{Complete and scorable?}
    Valid -->|No| Draft[Keep work without a score]
    Valid -->|Yes| Correct{Correct?}
    Correct -->|No| Miss[Reset count and hold retry]
    Correct -->|Yes| Help{Help on this case?}
    Help -->|Yes| One[Reset count and return tomorrow]
    Help -->|No| Qualify{Fresh and eligible?}
    Qualify -->|No| Hold[Keep count and schedule]
    Qualify -->|Yes| Step[Advance one interval from answer date]
```

| Evidence | Change to this skill only |
| --- | --- |
| Empty or invalid input, exploration, an opened hint, a reveal without submission, pause or skip | No attempt and no date change. Preserve relevant help for a later answer. A deliberate “I don’t know” is a miss. |
| Incorrect answer, with or without help | Record a miss. Set independent count to zero, clear the old date and hold a retry. |
| Correct after a clue, worked answer or disclosing glossary entry | Set count to zero. Replace any previous date or pending retry with the next calendar day. A language switch cannot erase help on a shared mathematics case. |
| First independent answer to a new skill, or fresh independent answer when due or retry-eligible | Increment the count once. Counts 1, 2, 3 and 4 or more map to 3, 7, 14 and 30 days respectively. Clear the retry. |
| Early independent practice, immediate unaided correction or replay | Record the submission without advancing the count, moving the date or clearing a waiting retry. An early miss or assisted result follows the corresponding row above. |

A check reached from a lesson or another route can satisfy the same due skill. Use the same evidence key everywhere. A late success advances once from the actual answer day. There is no penalty for missed calendar days and no batch of catch-up attempts. A later self-assessment must retain its method and declared help. The [Stage 7 comparison flow](problem-practice.md#comparing-an-explanation) distinguishes work completed before the example from edits after disclosure. Only a confirmed self-assessment contributes evidence.

### Calendar and return dates

Use the latest confirmed schedule for the skill wherever a next review is shown, including an older problem result. Keep its saved attempt for the outcome, assessment method, original study date and earned award. While a save is pending, retain the previous confirmed schedule. If a miss replaces a date with a retry, omit the old date. See the [P01 and C05 check](quality-assurance.md#stage-2-return-checks).

Record the submission instant in UTC, the device time zone, the local study date and the policy version. Store the due date as a calendar date. Compare it with the current local date, including equality. Add days by calendar arithmetic. A day with a clock change may have 23 or 25 hours.

- A confirmed assisted response at 23:59 on 1 May is due on 2 May. A submission at 00:01 on 2 May is due on 3 May. A delayed save uses the original submission date.
- Recheck dates on opening Today, regaining focus and before selecting the next card. If midnight passes during a draft, keep the card and answer. Use the date of the eventual submission.
- After travel, compare the stored date with the new local calendar. Never rewrite historical dates, decrement success counts or generate an attempt for a clock change. A repeated date alone cannot advance the sequence.
- From the calendar above, an on-time independent answer on 24 June schedules 24 July. If the 4 May review instead happens on 6 May, the next date is 13 May. An assisted answer on 6 May would give 7 May and restart the count.
- A policy revision preserves already promised dates and original evidence. Apply the new rules on the next qualifying change. Document any necessary conversion before migration.

### Worked learner journey

This is the [Stage 1 walkthrough](learning-architecture.md#worked-learner-journey) with 1 May as day 0 and Ukrainian selected. The child has been taught these concepts. The lesson path and extra practice are separate from the guided round's new-skill limit.

| Date | What happens | Expected state afterwards |
| --- | --- | --- |
| 1 May · day 0 | Explore equal sharing. Recognize the remainder independently in C01. | Exploration produces no event. Ukrainian C01 is due 4 May. |
| 1 May | Answer C04 with a clue and C05 independently, without seeing or hearing the target word on either check. Apply C05's method correctly again in early practice. | C04 is due 2 May. C05 stays at count 1, due 4 May. |
| 1 May | Miss C06 and finish before a return. | Carry Ukrainian C06. No change to C01, C04, C05 or any other language. |
| 2 May · day 1 | Resume review with fresh C06, then C04. Answer both independently. | Both are due 5 May at count 1. C01 and C05 remain due 4 May. |
| 4 May · day 3 | Open C05 directly and answer a new case independently. | Count 2 schedules 11 May. C01 remains due. Returning to Today offers C01. |
| 5 May · day 4 | Open Today without completing C01. | The overdue C01 precedes C04 and Ukrainian C06. English and Russian queues exclude the Ukrainian term records. |

## Pause and finish

[My progress](progress-and-motivation.md#skill-map) uses the same eligible history keys before the round limit. Returning from a skill review refreshes the map only after a confirmed save. Preserve any remaining round budget and the gap for a waiting retry.

![A saved pause offers Resume. One completion screen leaves two cards waiting. Another names the next date when no more reviews are due.](assets/spaced-repetition/pause-and-finish.png)

- **Pause** saves the origin, step, committed quantities, exact draft, help, focus target and round state. Show “Your place is saved” only after confirmation. A matching resume restores the same remaining budget. A changed revision follows the [revision policy](learning-architecture.md#revision-policy).
- **End this round** preserves unanswered work as a draft. Leave its due status untouched. On the next start, restore a compatible draft when that card is selected. Keep a closed round closed. An unfinished draft cannot reopen a finished budget.
- **Finish** gives one observation about the work and one next step. If cards remain, say that they will be there next time. If none are due, show the earliest future date when available. Describe actual cards separately from submissions when the child corrects the same card twice.
- **Stay in control.** No timer, automatic advance, lost-streak warning or penalty for stopping. Keep actions reachable at 200% text, with 44 × 44 CSS px targets. Announce feedback and save changes once. Return focus to the response on resumption or to the new heading after navigation. Never announce a hidden word.

## Saving and recovery

![A child submits five for the digit sum of 203. An interrupted save keeps the answer, and a successful retry confirms the result and the three-day interval.](assets/spaced-repetition/save-recovery.png)

Use Dexie over IndexedDB in the current browser profile. The session coordinator captures one immutable event for each deliberate submission. The storage adapter coordinates the transaction. The Learning Engine decides the outcome against the latest committed history. Translation, media loading and navigation stay outside the transaction.

```mermaid
sequenceDiagram
    actor Child
    participant UI as Session
    participant DB as Local storage
    participant Engine as Learning Engine
    Child->>UI: Check answer
    UI->>DB: Save draft and pending event
    UI->>DB: Apply event by ID
    DB->>DB: Begin transaction and look up ID
    alt Already committed
        DB-->>UI: Return saved result
    else New event
        DB->>Engine: Evaluate with latest history and original day
        Engine-->>DB: Outcome and next review
        DB->>DB: Commit evidence and round state together
        DB-->>UI: Confirm result or report failure
    end
    UI-->>Child: Show saved feedback or offer retry
```

1. **Capture.** Validate first. Freeze event ID, learner, activity revision, check, case, skill, response, method, assistance, language, study date, session and policy. Prevent a double tap from issuing a second event. Persist the pending submission with its draft before trying to apply it.
2. **Commit.** Check the event ID inside the write transaction. For a new event, read current mastery, schedule and round state. Write the attempt and result, mastery, date or retry, round counters and resume position together. Resolve the pending record and retain the result reference for recovery. Any failure rolls the entire application of the event back.
3. **Recover.** If the acknowledgement is lost, look up the event before resubmitting. A committed result wins. A durable pending event can be retried after reload. If the first draft write itself failed, keep the answer in memory, explain that closing the tab can lose it and offer retry. Never promise recovery of data that was never stored.
4. **Coordinate tabs.** Reuse the pending ID for the same submission. Recheck the active round and card position inside the transaction. When another tab has already advanced that position, refresh the stale view instead of grading it again. Reserve the position for one pending event at a time. A new Try again action opens a new response position. A later legitimate submission has its own ID.
5. **Upgrade safely.** Preserve event IDs, original locales, dates, retry progress and pending work. Validate the migrated records before resuming. A failed upgrade leaves the prior store intact and offers recovery without silently clearing it. See [learner records](data-model.md#learner-records).

When Today, Review or My progress regains focus or becomes visible, refresh the confirmed profile and the local study day before offering work. Ignore a late read if the learner has since edited the draft or started a write. Recheck after a write finishes. Preserve any pending event and its recovery action.

## Acceptance checks

These are expected results for [W11](implementation-roadmap.md#scheduled-review-and-recovery) and [QA10 and QA11](quality-assurance.md#review-and-recovery). Use a controllable clock for decisions and a real browser profile for persistence. Record the initial state, policy version, action, expected and actual state, and any discrepancies.

| Scenario | Expected observation | Verification |
| --- | --- | --- |
| Follow the dated journey | Match every date and independent count above. Verify the 30-day plateau, early practice, a late answer and an early miss. | Vitest |
| Rank eight due skills and two new ones | Offer the six oldest eligible reviews with stable ties. Leave two due. Offer no new check in that round. | Vitest |
| Start with no due work | Guide at most two new skills in the chosen topic. Allow finishing after one. Browsing alone creates no attempt. | Vitest and Playwright |
| Miss, pause after one other card, reload and complete a second different skill | Preserve the gap. Offer one fresh retry when eligible. A second miss carries forward. A duplicate save never fills the gap. | Vitest and Playwright |
| Miss on answer six or with no fresh case | End calmly. Preserve one pending retry. Keep an unavailable case out of the playable list and retain its history. | Vitest |
| Change language while a term is waiting | Only that language sees its retry. Shared mathematics keeps its assistance. The switch leaves the budget intact. | QA09 and Playwright |
| Cross midnight, a daylight-saving transition and a time-zone change | Preserve the draft, compare calendar dates, and use the original submission day after a delayed write. | Vitest with explicit zones |
| Fail before staging, during commit and after commit | Distinguish memory-only work, a durable pending event and a committed result. Repeated delivery yields one attempt, one schedule change and one consumed slot. | IndexedDB integration and Playwright |
| Race two tabs and upgrade a prior store | Deduplicate the same event, reject a stale position, preserve a pending retry and verify rollback on failure. | IndexedDB integration and Playwright |
| Review the seven visual studies on the implemented screens | Check focus, speech, hidden answers, keyboard and touch at 320, 360, 768 and 944 CSS px. Verify a child can resume, explain a return and stop unaided. | QA02 and pilot observation |

Before expanding the pilot, observe whether the round feels manageable, whether the gap gives enough separation and whether return dates make sense. Record difficulties without collecting private answers. Revisit the pilot settings against these observations.
