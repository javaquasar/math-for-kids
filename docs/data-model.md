# Data model

This is a logical contract for the pilot. It describes authored content, learner state and the rules connecting them. The [Sharing package](#sharing-package) implements the W03 slice. Database indexes and migrations remain planned. This document contains no imported content or executable fixtures.

## Sharing package

The [versioned JSON](../content/sharing.json) is an original English candidate for the [first lesson](implementation-readiness.md#first-lesson). The [strict schema](../src/content/sharing-schema.ts) and [resolver](../src/content/sharing.ts) cover one lesson step, one rule and one common-mistake card. The [answer catalog](../src/content/answers.ts) also supports separate term forms per locale and revision. It resolves definitions without grading submissions.

| Context | Arrangement | Figure uses | Evidence |
| --- | --- | --- | --- |
| S, study | 14 oranges, 3 plates of 4, 2 outside | [Study](../content/media/s.svg) | Teaching only |
| A, first check | 17 oranges, 4 plates of 3, 5 outside | [Proposal](../content/media/a.svg) then [correction](../content/media/a-final.svg) | `sharing-round-A` |
| B, fresh check | 12 oranges, 3 plates of 3, 3 outside | [Proposal](../content/media/b.svg) then [correction](../content/media/b-final.svg) | `sharing-round-B` |
| C, guided contrast | 13 oranges, 4 plates of 3, 1 outside | [Contrast](../content/media/c.svg) | Teaching only |

An edition binds its owner, revision, step and locale. Each section adds a case and a phase. Blocks carry the reading order. A figure block references a distinct use, which points back to the block and names the exact asset revision. Eight uses share six neutral SVGs. In each explanation the first use repeats the proposal and the second shows the completed distribution. [Sharing arithmetic](../src/math/sharing.ts) checks conservation and derives the final quantities, including zero outside in B.

The build adapter [loadSharing](../src/content/load-sharing.ts) validates the complete package before returning any view. Call `cardView` with the exact ID, revision, case, locale and phase. A prompt exposes its own blocks and illustrations. The clue and correction require separate requests. Lesson and card sections share a step, while guided C has no scored route.

The [review manifest](../content/review.json) pins the technical candidate and each inspected SVG by SHA-256 over UTF-8 text with LF line endings. A reviewed record has passed internal content inspection. The W05 [publication adapter](../src/content/publication.ts) selects one English development preview with S, the guide, R2 and C04 A and B. Initial data contains the prompts, choice IDs and labels, neutral illustrations and digests for deferred content. Each case has a clue and a separate explanation with its answer ID, reasoning and ordered frames. Both use the reviewed case revision. In release `sharing-en-v2` the English guide advances to revision 2. Its shared stopping sentence belongs only to the deferred explanations. Each comparison uses the final outside and plate counts. Card C04, its answer definitions, equivalence groups and SVGs are unchanged. Guided C and the source package stay outside the site. Other editions and pilot review remain pending. Any change to wording, identity, media or order requires checking the affected uses, revising the relevant records and reviewing the new digests. Never update a digest automatically during a build. See [QA03](quality-assurance.md#content-integrity).

## English practice package

The [W07 inventory](../content/inventory.json) is an original English development edition. Its [review record](../content/inventory-review.json) pins the complete UTF-8 source with LF line endings. The [validator](../src/content/inventory.ts) checks the three lesson steps, ten term names, five rules and 15 fixed mappings of lesson, skill, pattern, response method and references. C04 points to the existing Sharing release and cannot provide competing cases. The other 14 entries each own an A and a B with separate equivalence IDs.

Each new case owns its ordered static scenes. Their quantities feed [mathematical checks](../src/math/static.ts), the SVG drawing and its accessible equivalent. The client receives the prompt, clue and explanation as separate digest-checked resources. The explanation carries the accepted response, its check and skill, the evidence scope and the derived picture. Recheck the relevant English text, calculations and pictures before updating the review record. A digest detects changes. It cannot certify the wording of a distractor.

The session keeps the active case, draft, clue, disclosure and attempts in memory. An [attempt](../src/learning/practice.ts) identifies the event, case, equivalence group, skill, card revision, locale, response method, help and outcome. It excludes the raw response. C10 records one outcome for both controls. These records expire on reload. They provide no durable mastery or scheduling history.

## Division activity

The [English activity](../content/division.json) and its [review record](../content/division-review.json) bind the starting quantities and prompts to the Sharing step and C05. The build [validates the record and review digest](../src/content/division.ts). C05 retains its original case IDs, revision, accepted responses and equivalence groups. Its publication metadata adds only a key for each given total and plate count. The current manual arrangement never supplies the expected answer.

The [Arrays and Digits activity](../content/models.json) and [review record](../content/models-review.json) bind the two English starting states to C10 and C12. The [validator](../src/content/models.ts) checks both the schema and the digest with LF line endings. The lesson keeps the current and preceding views, pending sides and selected place in memory. The [exposure keys](../src/learning/model-exposure.ts) use the supplied tile count and unordered sides, or the original numeral. Both numerals must have been shown for a comparison case. A proposed change alone never records a solved example. Row and digit marks belong to the active card draft and never supply an expected answer.

The [lesson session](../src/division-session.tsx) keeps the mode, starting board, committed board, immediately preceding board, comparison visibility, pending choice and shown distributions in memory. A board contains one count per plate and a loose count. [Domain checks](../src/math/division.ts) reject non-integers, invalid ranges and a changed total. A valid partial board may still need a round. Only a completed distribution may use the term *remainder* for its loose count.

When the lab displays a solution, its total and plate count identify the equivalent C05 case. A cancelled transition alone does not disclose a solution. Compare can disclose the preceding result. Reset leaves prior disclosures intact. The [card session](../src/practice-session.tsx) keeps manual working by case beside the numeric draft. Returning from a clue restores both. Reload clears these in-memory records.

## Reading the field tables

Fields are required unless followed by `?`. An ID is a stable nonempty string, a revision is a positive integer and a locale is one of `uk`, `ru` or `en`. Lists retain authored order. Use an empty list only where the relationship can genuinely be absent. A reference must resolve to the expected record kind. Use UTC instants for events and an explicit policy for converting a local study day into a review date.

Treat identity, revision and language as distinct. A translated edition retains the semantic ID. A wording or asset change increments the relevant revision. A different learning goal gets a new skill ID. Never reuse a retired ID. Follow the [revision policy](learning-architecture.md#revision-policy) for retained history.

## Relationships

```mermaid
flowchart TD
    Lesson[Lesson step] --> Activity[Card or problem revision]
    Activity --> Check[Check]
    Check --> Skill[One skill]
    Activity --> Case[Case and quantities]
    Activity --> Variant[Reviewed locale variant]
    Variant --> Block[Ordered blocks]
    Block --> Figure[Figure use]
    Figure --> Asset[Asset revision]
    Check --> Attempt[Attempt]
    Case --> Attempt
    Attempt --> History[Mastery and schedule]
```

Read an arrow as a lookup or a contribution to a result. The tables specify cardinality. A learner record can outlive a retired teaching revision.

## Authored records

The [D23 example](divisibility-import-design.md#one-problem-in-two-places) applies these ownership and revision rules to a possible future package. The example changes no accepted schema or storage version.

| Record | Fields and types | Constraints |
| --- | --- | --- |
| Package | schemaVersion integer, releaseId ID, record references list | Reject unsupported versions and duplicate identities before publishing. |
| Topic | id ID, revision integer, conceptIds ID list, lessonIds ID list | Preserve the suggested order. A concept may appear in multiple topics. |
| Concept | id ID, revision integer, prerequisiteIds ID list, termIds ID list, ruleIds ID list | The prerequisite graph must be acyclic. A prerequisite guides navigation. |
| Term or rule | id ID, revision integer, kind enum, conceptIds ID list | One mathematical meaning per ID. Localized text belongs to a variant. A rule needs a statement and applicability conditions. |
| Lesson | id ID, revision integer, conceptIds ID list, steps ordered list | Each step has a stepId unique in the lesson, purpose, block references and optional activity or model references. Refer to a step by lesson and step ID. |
| Skill | id ID, conceptId ID, outcome enum, scope enum | Outcome is recognition, explanation, application or recall. Scope is shared mathematics or language-specific terminology. |
| Card | id ID, revision integer, type enum, conceptId ID, lessonId ID, stepId ID, checkId ID, caseIds ID list, termIds and ruleIds ID lists | One scored check and at least one case. Use the [seven patterns](design-system.md#card-patterns) and [Stage 1 targets](learning-architecture.md#card-coverage). |
| Problem | id ID, revision integer, conceptIds ID list, checkIds ID list, caseIds ID list, shared context references list, prerequisite references list, difficulty? enum, sourceRef? ID | Each independently assessed part has its own check. Resolve required context on direct visits. Challenge placement reuses this problem ID. |
| Collection | id ID, revision integer, entries ordered list | Each entry has entryId, problemId and optional source label and shared block references. The position never defines problem identity. |
| Shared context | id ID, revision integer, localized variant references list | Reusable conditions, tables and drawings. Insert a required context at its explicit block reference once. A placement must preserve the mathematical givens. |
| Check | id ID, activityId ID, skillId ID, responseKind enum, answerSetId ID | Exactly one target skill. A composite response may have several controls and still produce one outcome. |
| Case | id ID, activityId ID, activityRevision integer, equivalenceId ID, parameters typed values, modelRef? ID | Unique within the activity revision. Keep a stable correspondence between equivalent localized cases. A different color alone cannot create a fresh case. |
| Model | id ID, kind enum, startingValues named integers, allowedActions list, limits named ranges, stillViewRef ID | Validate the [model domain and visibility](interactive-models.md#card-visibility). Distinguish an intentional unfinished arrangement from the correct mathematical result. |
| Answer set | id ID, ownerKind enum, ownerId ID, ownerRevision integer, checkId ID | One set per check in the owning activity revision. Resolve the check reference within that revision. |
| Answer definition | id ID, answerSetId ID, caseId ID, locale, kind enum, expected evidence, reviewed alternatives? list | Unique per set, case and locale. Resolve exactly one in the reviewed variant. Use the same computed values as the model. Never embed a second answer key in a component. |

### Three reviewed editions

The [edition builder](../src/content/editions.ts) validates the [W10 review manifest](../content/editions-review.json) and checks the localized inventory against the English card and lesson identities. Case order, neutral scene data, option IDs, shared mathematical answers and equivalence IDs must agree. Each language supplies its own reviewed term forms. C04 retains its separate step and figure order. The same text-free SVGs have local descriptions in each edition.

The build emits one verified edition resource per language, a separate local reference index and deferred lesson and card steps. The client verifies the requested bytes against the build digest before committing a change. It keeps reference results and solutions out of the initial prompt. The chooser can report a failed fetch even when the target bundle is unavailable.

In W10 each session runs against one immutable publication. The active case follows the learner across languages. Response drafts are keyed by locale, card and case within that publication. W10 persisted only the selected language. W11 adds [durable learner records](#w11-browser-store).

## Answer resolution

Resolve the activity kind, ID and revision first. Select its check, case and reviewed variant for the exact requested locale. The check references its own answer set. Join that set to the case ID and locale. Reject a foreign owner, duplicate, missing match, stale revision, incompatible response kind or option ID absent from the prompt. Validate every playable check and case combination in each published variant. A broken combination blocks publication of that variant. A runtime mismatch preserves the draft and prevents grading. Never fall back to another revision or language.

Test two C06 cases in two revisions and three languages, reusing one case ID across revisions. Expect twelve definitions when all combinations are published. Removing one English definition must fail its own combination even with a valid earlier edition. Check an unapproved foreign form separately. For mathematics, derive expected values from the same model inputs in every edition. Keep zero distinct from a missing response.

### Problem views

For [Stage 7](problem-practice.md), join the problem revision, check, case, exact locale and ordered context references. Resolve the visible instructions, required figure uses, hint steps, reference IDs, response controls and comparison criteria for the current phase. Keep expected values and later disclosures outside the prompt. Derive the picture filter from meaningful prompt uses, including shared context. A decorative thumbnail cannot satisfy a required reference.

A number uses an explicit input rule and exact expected value. A combined decision has one answer definition covering all controls. A self-assessment needs a reviewed example and ordered reasoning criteria. Store the method and learner's declared choice separately from recorded assistance and the resulting schedule decision. See [the three response examples](problem-practice.md#one-set-and-several-entry-points).

W12 keeps the [W11 browser store](#w11-browser-store). Each Garden club problem has two cases and three language editions. A catalogue hit, collection entry, challenge and direct link all resolve the same problem revision. Save the caller and entry ID separately. Keep the query and response text local to their language.

| Problem | History key for the skill | What to keep across visits |
| --- | --- | --- |
| P01 | `division.find-remainder` | Numeric draft, ordered pack and pot uses, and any clue or targeted rule actually shown. |
| P02 | `division.explain-bound` | Original response or paper declaration, eligibility and help before comparison, comparison phase, any later edits and the explicitly saved rating. |
| P03 | `factors.verify-pair` | Capacity and fit choice in one draft. For 19 items in a 3 × 6 frame use `C10-A`. For 20 in a 4 × 5 frame use `C10-B`. |

P02 and P03 each resolve the shared context by its own identity and revision. Keep context, figure uses and descriptions in the active edition. Keep the problem ID and check distinct from the associated card. An equivalence ID links exposure across activities. It cannot identify a guided response position on its own.

### The card a renderer receives

A card view joins a card revision, case, check, one reviewed variant and the active session phase. Resolve the following fields before showing the prompt. Authored answer data stays in evaluation and disclosure logic.

| Field | Type and requirement | Source or rule |
| --- | --- | --- |
| `id`, `revision`, `type` | ID, integer, pattern enum | Card identity. |
| `conceptId`, `skillId` | IDs | Take the concept from the card and the single skill from its check. |
| `checkId`, `caseId`, `locale` | IDs and locale | Resolve all three together. A missing match makes the case unavailable. |
| `prompt` | Nonempty ordered block list | Include only allowed givens and controls. |
| `illustrations` | Ordered figure uses, possibly empty | Resolve from blocks for this phase. Keep a required figure with the step and case where it belongs. |
| `hints` | Ordered clue list | Every pilot card needs a first clue. Reveal one step on request. |
| `answer` | Answer definition reference | Compare choice IDs, whole numbers, local term forms or reviewed reasoning using the [response rules](learning-cards.md#response-rules). |
| `explanation` | Nonempty ordered block list | Include a reason and a route back. Keep answer-bearing content out of the initial view and speech output. |

## Localized blocks and illustrations

| Record | Fields and types | Integrity rule |
| --- | --- | --- |
| Variant | ownerKind enum, ownerId ID, ownerRevision integer, locale, status enum, blocks ordered list | Unique per owner revision and locale. Draft and retired variants stay outside the published selection. A reviewed variant must be internally complete. |
| Block | id ID, phase enum, kind enum, content or reference, stepId? ID, caseId? ID | Preserve reading order within the variant. Use distinct phases for study, prompt, clue and explanation. Tie case-specific content to its case. |
| Figure use | id ID, blockId ID, role enum, assetId ID, assetRevision integer, required boolean, description text, caption? text | Inherit owner, revision, locale, phase and position from the block. A meaningful figure needs a description appropriate to that phase. Decorative figures use an empty description. |
| Asset | id ID, revision integer, relativePath string, provenance record, languageDependency enum, locale? locale, width and height positive integers | Retain origin and source page when applicable. A text-bearing asset requires a compatible reviewed locale. Neutral drawings can be reused. |

A shared illustration has one asset identity and any number of explicit uses. A composite can become several ordered uses in another language. A changed asset needs a new revision and review of every affected reference. Never infer association from adjacent files, a page number alone or the position of a translated paragraph.

**P01 trace.** The [supply and pot figures](problem-practice.md#read-the-problem-with-its-figures) have different roles. Both must resolve before grading. Preserve the use order after a rule detour. The worked distribution belongs only to the explanation. If the second use fails, keep the first figure and draft intact.

**C04 trace.** The unfinished distribution belongs to the prompt. A clue can reference the same neutral drawing with its own description. The explanation orders the original view before the corrected distribution. Removing the second required figure fails validation for that owner, revision, case, locale and phase. A required failure at runtime preserves the draft and blocks grading. See [keeping pictures attached](learning-cards.md#keeping-pictures-attached).

## W11 browser store

W10 saved the confirmed language under `math-for-kids.language` in local storage. W11 retains that key for compatibility. Respect a valid choice on return. A browser suggestion, canceled switch or failed write must never replace it. W10 had no learner database to migrate.

Use Dexie to open `math-for-kids` in the current browser profile. Schema 2 is the first production schema. The following tables store the [logical records](#learner-records) for one local learner.

| Table | Responsibility |
| --- | --- |
| `state` | One profile holds the current learning state, including the motion preference, matching drafts, exposure, word cues, mastery, schedules and the guided round. |
| `pending` | Reserve a response position and retain the original submission while it awaits a confirmed result. |
| `attempts` | Identify committed outcomes by event ID. Preserve the context and order of each decision for progress reporting. |

Stage the pending event before applying it. Commit the attempt, updated profile and removal of the pending event together. On reopening, resolve a known event before offering another check. A failed stage can leave only an in-memory response. A failed commit leaves a durable submission to retry. A lost confirmation can be recovered from the committed result.

Exercise upgrades using **synthetic schema 1** records, including a pending submission and retry history. Verify rollback preserves the old data on failure. Keep this compatibility test separate from the W10 language preference check. Never clear learner data during an upgrade or deployment recovery.

## Workbook versions

Practice, Combine tests and Reasoning each read the earlier record only when the new key is absent. The first save writes a separate record and leaves the earlier one available to an older client. Once a new record exists, edits from a rolled-back client stay separate. There is no automatic merge.

| Activity | Earlier key | D14 key |
| --- | --- | --- |
| Practice | `divisibility-book-v2` | `divisibility-book-v3` |
| Combine tests | `divisibility-lab-v1/combine` | `divisibility-lab-v2/combine` |
| Reasoning | `divisibility-reasoning-v1` | `divisibility-reasoning-v2` |

Build a number and D6–D9 keep their existing keys. New rounds record the generator version in `generator`. Restore both the current and previous rounds with their original seeds, positions, drafts and versions. Resolve a missing version from the historical activity and seed. Never upgrade a saved prompt in place.

| Activity | Earlier work | New rounds |
| --- | --- | --- |
| Practice (D1) | Seed 0 always uses the fixed bank. An unversioned positive seed uses generator v2. | v3 |
| Combine tests (D3) | An unversioned round uses v1. | v2 |
| Build a number and D6–D9 | An unversioned round uses v1. | v1 |

An old D1 or D3 book can identify the current settings without storing a round for them. Preserve that implicit round with its historical generator even if the learner changes settings before answering. Previously unused settings and **New round** use the new generator. A swap exchanges the two saved rounds without rewinding `latest`. The seed search advances from `latest` and wraps from 2,147,483,647 to 1.

The [repeat check](problem-practice.md#returning-to-a-round) compares mathematical tasks. D1 uses the tests, activity and prompt or unordered options. D3 uses the tests and gaps. D4 uses the tests, goal and all tile values including repeats. D6 uses the number, target and set of candidates. D7 uses the total and group size. D8 uses both bounds, the last digit and the tests. D9 uses the starting total, direction and sizes regardless of the story theme.

Reasoning (D5) records the layout version once for the whole book. Existing unversioned books retain the old layout for every case, including unanswered ones. New books use version 2. Store choices and reasons by their original meaning. Use the same mapping for display, checking, worked answers and return in all languages.

## Lesson path drafts

The link carries `workbookPath` in the navigation state. Reloading that history entry restores the path. Opening `/practice/divisibility/` directly opens the regular workbook. Never infer a path from the previous page alone.

Use the stable lesson ID (`digits`, `arrays` or `sharing`) across languages. Store the current step in `divisibility-path-v1/<path>` and the response to the final situation in `divisibility-transfer-v1/<path>`. The D2 prediction lasts only while that explanation is open.

Store each exercise under `divisibility-path-v1/work/<activity>`. Use `practice` for the D1 all-digits question on 3 (level 1, seed 1, generator 3) and `mixed` for D6 and its optional D10. Arrays uses `combine` and `build`. Sharing uses `groups` and `stories`. Each holds one exercise except `stories`, which keeps both directions.

Read the regular activity and position from saved work, including [earlier versions](#workbook-versions). Neither opening a path nor leaving it changes the regular workbook view, settings, current or previous round, or [mixed divisibility follow-up](#mixed-practice-draft). Apply the same dismissal rules to the path's own follow-up. Neither copy can dismiss the other. Keep these records outside attempts, review, awards and word histories.

## Workshop drafts

The [workshop](problem-practice.md#divisibility-workshop) uses the existing saved practice store. Under `divisibility-workshop-v1`, `topic` identifies the selected activity. Each activity saves its current case ID at `<topic>/position` and its work at `<topic>/<case-id>`. Keep these IDs stable across editions and reorderings. Use a new case ID if a change would alter the mathematical meaning of an answer.

Store numeric work, selections and the interaction phase. Keep a blank field distinct from zero and an intentional empty answer. Rebuild feedback and hints in the selected language. Only equivalent mathematics can share work across editions. Any language-specific response belongs to its own edition. These keys supply no evidence for assessments or scheduling.

## Problem library drafts

[W51](library-development-plan.md#w51) extends `library-v1/filters` with an optional `subject` key. Save a single language-independent value alongside the primary topic. An absent, empty or unknown key means all subjects. Preserve the remaining filters and language-specific searches. Changing the selection resets the catalogue page. Clamp restored page numbers to the available results. Clearing removes the subject together with the existing filters and the active query. Keep other languages' queries, problem drafts, saved positions and mixed sets intact.

[W62](problem-practice.md#finding-a-work-area) retains the `interactive` value of `activity` in `library-v1/filters` for **Boards and visual models**. Derive the advice without saving it. Choosing **Any activity** sets `activity` to `""` and `library-v1/page` to 0. Keep every query, including the active one, and all other filters. **First steps** keeps its `foundation` value.

W15 uses the existing local practice store. Under `library-v1`, `place` holds the active semantic ID and `filters` holds topic, level, picture choice and a separate query per locale. `case/M093`, for example, stores a digit string, a Boolean or an empty value together with the hint, invalid input and editing, checked or revealed state. Zero and No are answers. Neither means blank. Only the equivalent mathematical draft is shared between editions. Resolve feedback and explanations in the selected language. A retry clears just this case.

[W61](problem-practice.md#correcting-an-answer-or-starting-over) keeps revision 1. In the library draft rules below, a whole-problem retry means the learner has confirmed the restart when separate work exists. Derive the warning from the current draft and the two temporary example responses. Keep the dialog and its decision out of storage. Focusing the answer, requesting confirmation and cancelling write nothing. A restart cannot resolve a rejected numeric edit or consent to word disclosure.

Revision 1 binds each ID to the same question, givens and answer across three editions. Reordering the library preserves work. A material change to the givens or the requested decision requires a new identity or an explicit revision and migration decision. Never reuse an ID for an unrelated exercise. No library action creates an assessment attempt or scheduled review.

**W45 wording compatibility.** The [seven clarifications](library-quality-plan.md#w45) retain revision 1. The published givens, requested mathematical result, accepted values and draft fields are unchanged. M020 already rejected leading zeroes, including in older saved lists. M114 has always used the ruler coordinate at alignment, in metres from zero. The original drawing and worked calculation determine that coordinate. The revised wording removes a possible reading about total travel. A future question asking for path length would need additional givens and a separate identity decision. Reopen earlier work as saved, including incomplete and incorrect answers. Resolve messages again in the selected edition. The editorial map has no storage fields.

**W35 and competing tabs.** Keep the confirmed numeric answer in its existing library draft. In the affected tab only, retain enough information to distinguish an unsaved replacement from the original field, including the case, edition and revision. A later write by another tab takes precedence. Compare the editable field before offering to apply a rejected change. Read it again on confirmation, including the answer, validity and phase. Include keystrokes entered while reading the winning record. Only a confirmed replacement or explicit dismissal resolves a conflict within this tab. Closing or reloading the tab drops its memory-only proposals. If the original no longer matches, the learner can discard the rejected value or deliberately enter a new answer. Never silently replace the accepted field. Keep this recovery state out of durable records, attempts and grades. See [QA34](quality-assurance.md#competing-drafts).

For [W16 boards](interactive-models.md#problem-library-boards), keep the working cells, undo history, current choice, layout feedback and saved arrangements in the same case draft as the answer. A W15 draft without board data opens at the starting position with its existing answer intact. Store mathematical states and feedback codes. Recompute the wording when the learner changes language. Two arrangements are the same if they occupy the same positions, even when exclusion marks or the order of entry differ. Resetting the working board keeps saved arrangements and the answer. Retrying the whole problem clears both for this case only.

[W17](problem-practice.md#strategy-paths) keeps path navigation separate from the catalogue. Under `library-v1`, `trail` holds the selected path and step by semantic ID. A missing or null trail keeps the catalogue behaviour of earlier versions. Validate the selected step against its path and the active edition before use. The catalogue keeps its own filters and page. Clamp the page to the available results. Store no translated prompts, duplicate case drafts, completion history or credit for visiting a step.

[W18](problem-practice.md#help-with-a-problem) stores the selected hint level in the same case draft. Only one level can be open at a time. On M045, M081 and M090, a saved `hint: true` without a level restores **Next step**, the counterpart of the previous hint. A closed hint stays closed. Other cases still use the original single hint. Always resolve the text in the active edition.

[W31](problem-practice.md#choosing-a-method) keeps a choice in memory for the current visit to an unfinished problem. Closing the panel hides the comparison. Reopening it during the same visit restores the selection and its reflection question. Changing the problem or language, reloading, retrying or finishing the problem clears the selection. The learner explains the choice aloud or on paper. Keep this interaction outside the saved case, attempt records, review queue and achievements.

[W29](problem-practice.md#worked-reasoning) keeps the current question and the number of explanations read in memory for this visit to the problem. A prediction stays on paper or in the learner’s head. Closing the walkthrough hides its contents. Reopening it within the same visit resumes the current step. Starting the walkthrough over, changing the problem or language, retrying or reloading clears this position. The full solution uses the existing case state. Reopening a saved solution does not replay the intermediate steps or imply the learner completed them.

[W40](problem-practice.md#reviewing-a-method-after-solving) derives access to the method review from the visible solution. A saved correct answer and a saved reveal both qualify, even when the learner read no earlier steps. Start closed on entry. Keep reading state local to the current visit. A reload, language change, change of problem or retry clears that state. Leave the saved response and outcome, the mixed set position and any in-memory related examples untouched when opening or closing the review. No reading event, new attempt, award or due date is stored.

[W58](problem-practice.md#building-an-argument) uses the same visit rules on M075, M022 and M118. Keep revision 1. M075 retains its Boolean response. M022 and M118 retain their numeric entries. Reading, closing or restarting a walkthrough leaves the draft and hint alone, including any M022 paths and language-specific notes or M118 draws and pair list. Restoring a saved solution offers a closed review without recording a new result. The learner's comparison creates no proof record or self-assessment event.

[W30](problem-practice.md#related-examples) holds two temporary responses in the open problem. A switch between examples keeps each response, check result and solution visibility separate. Closing the panel keeps this work for the current visit. Retrying one example clears only its own response and feedback. Cancelling a [whole-problem restart](problem-practice.md#correcting-an-answer-or-starting-over) keeps both responses. Completing it, leaving the problem, changing language or reloading discards both. The [W64 notice](library-development-plan.md#w64) needs no saved state. Restoring a saved solution lets the learner start the examples again. No example is written to `library-v1`, the practice history or the review queue.

[W59](library-admission.md#w59-tile-draws) applies these rules to `M068-v1` and `M068-v2`. The suffix identifies the example's position under M068. The saved problem remains M068 revision 1. Its question, answer key, hint and disclosure rules still have the same meaning. A previously saved solution opens with the examples closed and both responses empty. No migration is needed.

[W19](problem-practice.md#help-with-a-problem) derives the next question from the problem ID, checked number and current edition. Save no translated feedback or inferred reason for a mistake. Editing the answer removes the message. Opening a clue keeps the checked number and feedback intact. Retry clears the response and any open help on this problem only.

[W20](problem-practice.md#checking-your-work) adds optional `constructionOpen` and `construction` fields to the existing case draft. A draft without them starts with the area closed and no trial. Save the mathematical input and whether it was checked. Retain the entered order and leading zeros so that a restored trial receives the same check. Keep unsupported text out of the shared mathematical draft. Limit the list to 500 characters and each other trial to 120. Reject an overlong entry before checking its mathematical value. Resolve feedback in the selected edition. Editing the input clears its checked flag. Closing the area preserves its contents. Clearing the trial preserves the ordinary response and any open hint. A whole-case retry resets both. The catalogue and the M067 strategy step share this one draft. No trial writes an attempt, an award or a scheduled review.

[W52](problem-practice.md#trying-a-square-or-a-letter-puzzle) adds an optional `arrangement` inside the revision 1 case draft. M003 stores nine positions in row order, M038 three positions in A, B, C order. A blank is `null`. Zero remains a digit. Use the same positions across languages. Store the kind, open and checked flags, current choices and up to 20 prior arrangements for undo. Derive line conflicts, digit assignments and localized messages when displaying the trial. A missing, malformed or mismatched trial starts closed and empty without discarding the answer or hint.

Editing or undoing removes the old check result. Clearing a nonempty trial is itself undoable. Closing the panel preserves work. A whole-case retry clears the trial and its history with the ordinary response. Keep other problems and the learner's assessed records intact.

[W53](problem-practice.md#building-a-complete-list) stores an optional `products` field in the same revision 1 case draft. M064 retains the current numerical input and the list of accepted bag sizes. Replace unsupported characters with an invalid marker before saving. Never turn a pasted phrase or an overlong input into a valid size by dropping characters. M072 retains the current choices and each saved set of four copy counts in A, B, C, D order. Keep the open and checked flags, the edit state and at most 20 undo snapshots. Rebuild the pairs, products and localized feedback from this state. Edits invalidate stale feedback. Validate the kind, current entries and history before restoring a trial. If this field is missing or corrupt, start the panel closed and empty and retain the rest of the case. Switching languages preserves the mathematical choices.

[W54](problem-practice.md#planning-balance-comparisons) adds an optional `balance` field to the existing M028 revision 1 draft. Store the open and checked flags, the plan and up to 20 previous plans for undo. A plan has a nullable opening comparison and follow-ups keyed by the possible first readings. Derive the reachable branches, candidates and translated feedback on display. Do not store a secret tile or a precomputed verdict. Changing the opening clears all follow-ups. Undo restores the previous tree. Editing clears the old check. Validate the current plan and each history entry. Missing or corrupt data restores a closed empty planner and preserves the ordinary response and hint. Clearing the plan is undoable. Retrying the whole case clears the plan and history.

[W55](problem-practice.md#cutting-and-assembling-shapes) stores an optional `geometry` field in the revision 1 case draft. Separate the two kinds of work. M100 keeps the cut state, selected piece, both placements and the learner's measurement inputs. M109 keeps the selected corner segments. Retain the open and check state and up to 20 prior constructions for undo. Store mathematical choices independently of language. Derive cells, sector shading and feedback from the current state.

After a piece moves or turns, require a new shape check before showing the measurement inputs again. A retained input cannot carry a previous success into a new construction. Resetting the work area is undoable. Validate the case, placements or segments and history before restoring a trial. If this field is missing or invalid, start with a closed blank work area and keep the ordinary response and hint. Retrying the whole case clears only that case.

[W56](problem-practice.md#testing-a-strategy-and-drawing-a-network) uses two optional fields in the revision 1 case draft. Restore mathematical choices across language changes. Resolve messages in the current edition. Keep the open and checked flags and at most 20 undo snapshots. Validate the current state and history. A missing or malformed trial starts closed and empty. Keep the ordinary answer and any open hint.

| Field | Saved choices | Effect of a change |
| --- | --- | --- |
| `game` · M013 or M119 | Moves in order, opening and four responses keyed by the other player's take. Each case owns a separate plan and play. | Editing the plan invalidates its check. Playing another move or starting a new game leaves the plan intact. Reset clears both. |
| `graph` · M022 | Selected endpoint, paths and a separate explanation of up to 400 characters for each language. | Recompute counts from paths. Changing the drawing invalidates its check. Reset clears the drawing and preserves explanations. A language change shows only the explanation written in that language. |

Restore the work when reopening the panel or returning to the case. For [W63](problem-practice.md#testing-a-strategy-and-drawing-a-network), derive the feedback from the checked plan and current edition. Keep the focus request local to the explicit check. Retrying the whole case clears its trial, explanations and history. Neither field creates an attempt or a scheduled review.

[W57](problem-practice.md#comparing-draws-with-all-possible-pairs) adds an optional `probability` field to the existing M118 revision 1 case draft. Retain the panel state, prediction input and saved prediction, trial and win counts, latest pair in draw order, selected tiles, learner's list, check state, input errors and up to 20 undo snapshots. The same pair can recur in separate trials. Count each unordered pair only once in the list. Derive percentages, list results and localized descriptions on display. The experiment cannot grant access to the ordinary solution.

Validate the current state and history, including distinct tiles in each draw, coherent counts up to 1,000 trials and unique valid list entries. A missing or malformed experiment starts closed and empty. Preserve the ordinary answer and hint. Reopening, reloading and changing language restore the same mathematical work without sampling again. Reset clears the experiment alone. Retrying M118 clears the case and its history.

[W21](interactive-models.md#snapshots-and-support) stores an optional trial on the existing M104 or M113 case. An older draft opens at the first snapshot or the empty tray with its fixed cells. Preserve the learner's number and help state. Recreate both snapshots from the current step and the original figure. For the tray, keep accepted placements in order. A rejected move changes feedback without consuming a bar or an undo step. Restore explanations in the selected language. Undo reverses one step, a board reset keeps the answer, and retry clears the whole case. Keep other cases and assessed history intact.

[W22](problem-practice.md#strategy-cards) keeps the open card and its explanation in the current view only. Both begin closed. Changing the path, problem or language, or reloading, closes them. A card toggle leaves the library's stored navigation, filters and case draft intact. In particular, M067 keeps its Yes/No choice and bead trial. A comparison on paper produces no saved attempt, mastery evidence or award.

### Visual aid drafts

[W47](interactive-models.md#library-visual-aids) extends the existing revision 1 case drafts in `library-v1`. No new store, question ID, answer or assessed skill is introduced.

| Case | Saved trial | Earlier draft and recovery |
| --- | --- | --- |
| M104 | The snapshot number and an optional tally with seven entries in picture order. Each entry is empty or an integer from 0 through 6. | A saved snapshot without a tally keeps its frame and starts with seven blanks. Stepping forward and back retains notes. Reset returns to frame one and clears the tally. |
| M107 | An optional jump selection with the panel state, counts for lengths 4, 2 and 1, and up to 20 previous selections for undo. | A draft without the model keeps its answer and help. The panel starts closed with zero jumps. Restore a saved trial in the selected language and derive the drawing from the counts. |

A reset affects only the board. Retrying the whole case clears the trial along with the ordinary answer and help. An edit or a return through a mixed set must preserve the correct case and any independent work in the other one. Keep the derived diagram, localized wording, assessment history and review queue out of these trial fields. The new visible legends rely on the same M065 and M067 figure descriptions and require no change to stored data.

### Mixed library position

[W32](problem-practice.md#mixed-library-sets) uses one optional entry at `library-v1/mixed`. Older profiles need no migration. A missing entry leaves the ordinary catalogue available.

| Field | Meaning and checks |
| --- | --- |
| `topics` | Two or three different topic keys in library order. |
| `ids` | Four or six distinct problem IDs. Each of the two passes follows the selected topic order. Resolve every ID and check its topic in the active edition. |
| `index` | A zero-based integer within the sequence. It identifies the current problem even while the overview or catalogue is open. |
| `view` | `catalogue`, `overview` or `problem`. An explicit exit to the catalogue preserves the position and keeps the catalogue open after reload. |

If an older client left a catalogue problem, path or creative activity open alongside an active set, show that earlier screen first. On an explicit return to the catalogue, set the view to `catalogue` and retain the valid set’s IDs and position. Reload must respect that exit. Resume the set only on request.

Store a complete replacement in one action. A draft choice of topics lasts only while choosing. Cancel leaves the previous set intact. Invalid data cannot select a problem or block the catalogue. Recover through an explicit new selection. Reading, changing language and retrying a failed save must never rotate a set.

Opening an item reads the existing `library-v1/case/<id>` draft. Only ordinary problem actions edit that draft. Keep translated text, answers, diagrams, marks and completion counters out of the set record. Navigation never clears another library activity or changes the review queue.

**Return from Practice.** [W41](information-architecture.md#returning-to-a-library-set) reads the confirmed W32 position. Use `index + 1` and `ids.length` for the displayed numbers. The destination uses `ids[index]` or the marked overview according to the saved view. An explicit `catalogue` view retains the set but suppresses this shortcut. Existing case, path and creative screens keep their precedence.

If the local set differs from the confirmed one, wait for the pending change before displaying a position. A learner can still choose the catalogue during this wait. Apply the catalogue exit to the same set after the local save succeeds. If another tab has replaced the record, preserve its new position. A fresh action can use the newly confirmed record.

Do not infer completion from the last position, a previous solution or the number of drafts. The same problem can appear in another set or have a solution from a catalogue visit. W32 stores no completion flag. The link needs no visit log, completion counter, grade or extra profile key. Never copy a response, clue, search term or solution into the link.

### Related problem navigation

[W23](adr/0003-related-library-cases.md) keeps the catalogue entry ID in `library-v1/place`. The optional `library-v1/comparison` stores the ID from which the learner opened a related problem. A missing value means ordinary catalogue navigation. Use a comparison only when the stored ID matches the selected entry, both problems resolve in the current edition and no strategy path is active. Derive the partner from the pair definition.

On reload or a change of language, restore the active member and render its current edition. Return to the entry problem without changing its number, hint or disclosure state. Leaving the pair clears the comparison. Going back to the list restores the entry problem's page and focus when it still matches the filters. Otherwise focus the list heading. Preserve searches separately by language.

The new cases use `library-v1/case/M119` and `library-v1/case/M120`. They start empty on an older profile. Keep the drafts for M013 and M050 in place. Retry clears only the displayed problem.

[W24](adr/0004-foundation-practice.md) adds `foundation` to the optional activity field on the saved library filters. Older filters continue to work. Match only the three starter IDs, intersected with the selected topic, level, illustration filter and current language's search. A linked challenge may be outside the results. Reuse the comparison origin for both directions and restore the original selection on return.

M121, M122 and M123 have independent case drafts. Existing drafts for M046, M094 and M024 keep their values and disclosure state. A saved No in M123 is a response. Retry clears only that problem. Following a link does not mark a problem complete or write to the assessed queue.

### Saved library choice

[W26](problem-practice.md#a-problem-for-next-time) stores one optional string at `library-v1/later` in the existing local profile. It is the target problem ID. An absent key or `null` means no choice. A profile from W25 needs no migration. Reading a case or viewing an offer never creates a preference.

**Evidence and privacy.** The library audit identified opportunities to compare two problems. It provides no basis for predicting a child's difficulty or deciding when they should return. Explain before saving that this browser keeps one chosen problem number. Anyone using the same browser profile can see that choice. Store no additional answers, ability estimates, dates, visit logs, language, translated copy or personal identifiers for this feature. Send no choice to a server.

- Resolve both members in the active edition. Require distinct IDs and a link back to the chosen target. If M046 is saved, the prompt must lead from M121 to M046. Ignore malformed values, missing cases and unrelated IDs.
- Save on request, replace only through an action that identifies both choices and clear on explicit removal. Use the existing local save and retry flow. Opening a problem, changing language or retrying an answer leaves the choice alone.
- Use the ordinary catalogue position and case draft on open. Do not copy the source answer or overwrite the target draft. Keep filters and language-specific searches intact. Leave path, comparison and creative states under their existing owners.

See [QA25](quality-assurance.md#saved-library-choice-checks) for the return and recovery checks.

### Creative mathematics drafts

[W25](problem-practice.md#creative-mathematics) uses `library-v1/creative` for the open state and selected activity. Returning to the catalogue closes the panel and keeps the activity available for the next visit. An older profile starts in the existing library flow. Keep the catalogue filters, page, case responses and strategy paths independent.

| Key under `library-v1/creative/` | Stored trial | What to derive or reset |
| --- | --- | --- |
| `cuts` | Marked squares, earlier layouts, whether the layout was checked and the shortest valid length tried so far. | Recompute connectivity and shared sides. Edits and undo clear the check. Clearing the board keeps the learner's best length. |
| `game` | Ordered turns with player, number taken and pile remaining. | Derive the winner and legal choices. Undo removes the learner's latest turn and any reply to it. Replay empties the history. |
| `tiles` | Design or move phase, target, board, earlier layouts, selected cell and any target error code. | Derive move count from completed moves. Retry keeps the locked target. Editing returns to design with that pattern and clears the moves. |

Keep these drafts independent of language. Render the current edition's labels and feedback from the saved state. Explanations open on request and close on a changed trial. Keep their visibility out of storage. No attempt updates a grade, review date or achievement. See [QA24](quality-assurance.md#creative-mathematics-checks).

## Arithmetic terminology drafts

The [terminology trainer](information-architecture.md#arithmetic-terminology) keeps one current round per language in the browser store under `terminology-v1/<locale>`. Save the operation choice, the round sequence and questions, the current position and the response. A typed answer belongs to that language. A number choice identifies a position in the expression. Remember whether the clue or answer was shown and whether the round ended. Build the labels and explanations from the active edition.

Opening the operation selector allows a return to the unfinished round. Starting another round replaces the previous one in that language. The learner can switch languages and come back to the original draft. A trainer response creates no assessed attempt. A protected word actually shown can still supply help to a matching recall card.

### Continuing a round after W39

A question ID describes a particular prompt in a round. A storage key describes the current round in one language. W39 changes the former and retains the latter. An existing `addition-0` still asks about `4 + 13 = 17`. A fresh `terminology-v2/addition-0` asks about `13 + 4 = 17`. The two first addends differ.

| Action | Result |
| --- | --- |
| Reload or return from another language | Restore the saved question IDs and equation tokens, including the later questions in that round. Keep the current index, entry and help state. |
| Open the operation picker and resume | Return to the intact round. Opening the picker cannot replace any question. |
| Explicitly start another round | Generate new IDs of the form `terminology-v2/<scope>-<position>`. Continue the sequence for the same scope or start at zero for a different scope. Begin with a fresh entry. |

No database migration or translation of a stored response is required. The [upgrade check](quality-assurance.md#varying-number-size-in-terminology) uses the W38 application to create the original drafts.

## Math puzzle drafts

[Free puzzles](problem-practice.md#math-puzzles) use the saved practice store under `puzzles-v1`. Remember the current topic and each topic’s position by stable IDs. Store the editable work and disclosure state for each topic and case separately. An item in a pair retains its identity when its label changes language. Rebuild text and diagrams in the selected edition. Only share equivalent, language-independent choices across editions.

[W68](problem-practice.md#math-puzzles) keeps correction and the restart dialog outside the saved state. Continuing, cancelling or pressing Escape preserves the draft, including hints and checked or revealed work. A confirmed restart returns only the named scope to its initial state, including feedback and help.

- D30 clears the active mode’s pair list and both choices. Keep the opposite mode and current mode selection.
- D31 clears the current grid’s marks and returns its hints to the start.
- D32 clears the current marks, cut, piece selection, turns, placements and preview. Undoing just the cut keeps the marks and hint.

A move to another puzzle, a language switch or an ordinary return must not reset an unfinished case. A change to the meaning of the solution requires a new case ID. These drafts have no attempt, due date, award or term evidence.

## Workbook explanations

D13 keeps the existing round and exercise identities. When revealing **Find all digits**, save the learner’s selection in the optional `originalChoices` field of that draft. Keep the correct set in `choices` so earlier clients can still display the solution. A recorded empty list means no digits were selected. On an older revealed draft without `originalChoices`, the learner’s selection is unknown. Show the valid digits without attributing them to the learner. A correct check can use the submitted `choices` directly. Retry clears the comparison.

D2 holds the first prediction only in the open explanation. D21 comparison choices and D22 practice responses live only in their open study views. Changing subject or edition in D22 clears the temporary response. Retain the reminder about a previously seen solution or hint for each subject until the view closes. Do not write study results, dictated speech or a self-assessment to learner storage. D4 derives the proof from the tiles and tests. D10 reads the [existing follow-up](#mixed-practice-draft) answers by divisor. Preserve an explicit `false` as No and a missing value as unanswered. These views create no attempt or durable mistake history.

## Full groups recovery

The browser can show feedback before the write commits. Announce saving in the selected language. After a failed write, keep the current input available for retry. An interrupted page can reopen at the last confirmed state.

If another tab has already saved a change in [Full groups](problem-practice.md#d7--full-groups), show the accepted draft. Keep a rejected numeric edit only in the affected tab’s memory. For successive keystrokes in one field, retain its original confirmed value and the latest proposed value. Identify the field and the rejected input so the learner can reapply or discard it.

On reapply, read the current record again. Require the same editable question, edition and unchanged original field value. Preserve edits to other fields. If the task has been solved or revealed, the field changed or the task or edition differs, allow dismissal only. A second conflict must go through the same checks. Reloading or closing the tab drops the rejected input. Never write it into a term draft, attempt or pending submission.

## Mixed practice draft

Keep at most one optional `followUp` in the existing `divisibility-mixed-v1` workbook. Bind it to the current checked question and draft. Store only the source ID, reason and extra exercise state (offered or active, selected divisors or yes/no answers, checked and worked flags). Derive the new example from the source and reason. Keep the original answer in its ordinary draft. Store no additional copy, timestamp, error log or counter.

Restore an existing offer or active exercise across reloads, language changes and workbook tab changes. Ignore a follow-up that no longer matches the source. Never infer an offer from a saved verdict, including one from before D10. Clear the follow-up on skip, return, editing or revealing the original, resetting it, moving to another mixed divisibility question, starting a round or swapping rounds. Keep the ordinary drafts under their existing rules. The [exercise](problem-practice.md#d10--practice-after-a-mistake) creates no pending submission or committed attempt.

## Practice edition upgrade

The practice releases `practice-en-v2`, `practice-uk-v2` and `practice-ru-v2` keep the default activity revision at 1. By M2, C01, C07, C09 and C11 had reached revision 2. See [M3 compatibility](#m3-compatibility) for the current revisions. For C07 the claims and F clue changed. The same picture, skill, check, equivalence group and Yes/No decision remain valid. The [reviewed edition pins](../content/editions-review.json) and [English pin](../content/inventory-review.json) cover the updated sources.

Keep canonical indices A–F in the stored draft keys. [Delivery order](../src/review-catalog.ts) is independent of those indices. A W14 run already at C or D finishes that part in the old order. A retry or language switch retains its place. Only the matching locale restores the selected option.

[Restore C07 revision 1](../src/practice-session.tsx) only for the matching check and case with an empty, `yes` or `no` selection. Retain prior help and exposure. Drop the cached F clue and load the corrected hint on request. The [review engine](../src/learning/review.ts) accepts the same reserved decision at revision 2. Retain original revisions on prior attempts and pending submissions. A display change alone produces no evidence and changes no due date.

### Stage 4 compatibility

C11 advances from revision 1 to 2 in all three editions. The English A, C and E clues now use multiplication. Restore a revision 1 term draft only for the same learner, locale, C11 check, case and equivalence group. Preserve the typed word, assistance, exposure and reserved round position. Discard the cached old clue and load the current wording on request. The upgrade creates no attempt. Preserve the original revision, locale and event ID on past attempts and pending writes.

### M2 delivery and saved answers

The [delivery version](../src/review-catalog.ts) is independent of the content revision. Version 3 starts new runs in the [early contrast order](learning-cards.md#early-contrasts). Keep canonical indices in saved keys. Retain the previous version through retry, language changes and continuation. A version 2 C10 run goes from B to D. A version 2 C13 run goes from A to B. Preserve the existing unversioned C → D → E continuation. A reservation still selects its original case. A new review choice uses the current presentation rank and the unchanged eligibility policy.

C01 changes region placement and C09 changes the wording of alternatives. For matching revision 1 drafts, accept an empty choice or the same semantic option IDs (`loose` and `plates`, or `p` and `q`). Keep prior help, disclosures, event revisions and due dates. The old C09 B and D calculations still protect C10 B and F.

[W67](learning-cards.md#early-contrasts) keeps C09 revision 2 and its case and option IDs. A choice saved as `q` for A under W65 reopens on the same statement in its new second position. Restore the selected ID, clue state and prior evidence without making a new attempt. The presentation change requires no migration.

Store optional comparison work by active edition. Keep the lesson, C04 and P02 sharing views separate. A previous single prediction cannot supply two decisions, so start a new sharing view without interpreting the old choice. Retain the child's C14 reason and P03 tray draft across a return. Keep model exposure separate from scored evidence. No database or scheduling version change is required.

Append C10 G–I and C13 G–J after the existing canonical cases. Each addition has its own equivalence group shared across reviewed translations. Keep all earlier case indices and decisions, including the C07 compatibility rule above. P03 A and B still reuse `C10-A` and `C10-B` respectively. A new picture, a changed clue or a different delivery route cannot make an exposed case fresh.

### M3 compatibility

C05, C10, C13 and C15 move from revision 1 to 2. C11 moves from revision 1 or 2 to 3. C06 stays at 1. Its format reminder and optional final full stop are part of the shared [term check](learning-cards.md#response-rules). Accepted word lists, semantic IDs, delivery order, database schema and intervals stay the same. Apply the new rules to future inputs only.

Use the [reviewed revision paths](../src/learning/practice-revisions.ts) to resume the same case and check. Preserve the active seat, delivery version, working, language-specific drafts, assistance, exposure and due dates. Keep original event IDs and revisions on submitted and pending decisions. Continue to honor an earlier confirmed outcome and any [worked result](spaced-repetition.md#worked-results-and-lab-entry) from a compatible revision. Never award fresh credit for an already disclosed result.

The [practice session](../src/practice-session.tsx) discards superseded cached clues and explanations. Request a revised clue on demand. Reload an affected C05 B or C10 explanation when restoring feedback without grading again. Use the current prompt for C13 and the current label for C11. A changed label cannot merge term histories across languages.

### M4 comparison state

Use the existing profile slices. Keep a Sharing replay position with its example and edition. A prior Arrays single prediction keeps its own report until reset. Store the two new decisions separately and withhold the filled frame until both exist. Keep the Digits demonstration separate from the pair's choice and its reveal state. A language change cannot carry an answer or a partial prediction into another edition.

P02's optional reflection marks belong to the comparison in that problem draft. Treat absent fields as unmarked. Keep the original marks with the frozen work and start a revised comparison with blank marks. Preserve the existing help and exposure rules on edits. Keep the attempt payload, queue, case revisions and database version unchanged.

## Learner records

| Record | Key | Values and invariants |
| --- | --- | --- |
| Preferences | Local learner ID | Last confirmed locale, if saved, and motion preference. A browser suggestion or pending switch never overwrites the saved choice. The pilot needs no account identity. |
| Session | Learner and session ID | Origin, lesson and step, activity and revision, check and case, model quantities, list position and pending event ID if any. |
| Practice origin | Learner, session and locale | Origin route, query, filter IDs, scroll and focus anchor, collection ID and revision when present, entry ID and nested return destination. Keep placement out of the evidence key. |
| Review round | Learner and session ID | Open, paused or closed status, policy version, active response position, committed answer count, newly assessed keys, automatic returns used and last confirmed result. Preserve the budget across language changes. |
| Pending submission | Event ID, unique active response position within a session | Frozen input, target and revision, help, attempted locale, original UTC instant, time zone, study date and policy version. Keep until the result is committed. |
| Draft | Learner, activity kind, ID and revision, check, case and locale | Response fields, hint IDs, answer exposure and last edit instant. For open work retain the comparison phase, original response or paper indicator, prior help and pending choice. Keep linguistic drafts separate. Restore only a matching revision and locale. |
| Attempt | Immutable event ID | Learner, activity kind and ID, revision, check, case, skill, attempted locale, response method, help used, outcome, event instant, time zone, study date, policy version and resulting review decision. Retain the session and response position for guided work. Keep the declared choice on a self-assessed result. Never label it as automatically verified. |
| Case exposure | Learner, skill, equivalenceId and locale for word skills only | Persist studied, disclosed, assisted and assessed status even without an attempt. Keep the source revision and the check ID when one exists. A lesson without a check records the referenced skill and equivalence group. Store no translated answer in this record. |
| Recent word cue | Learner, term ID and locale | Latest supplied word event, study date and distinct intervening skill keys for the [recall safeguard](spaced-repetition.md#protecting-recall). Preserve across reload, round changes and language switches. |
| Evidence context | Committed event ID | Application order within the skill history, fresh case status, eligibility, due status, prior schedule reference when present and achievement rule version. Capture the decision context in the attempt transaction. |
| Mastery | Learner, skill and applicable locale | Independent sequence count, latest outcome and last applied event ID. Preserve historical attempts. |
| Review schedule | Same key as mastery | Either a local due date or a pending retry. Keep policy version and interval position consistent with mastery. For a retry retain the miss date, originating round if any, latest miss event and distinct intervening keys. |

The five terminology checks C01, C06, C08, C11 and C15 use a locale in the history key. All ten remaining pilot checks share mathematical evidence across reviewed equivalents. Always retain the attempted locale. A collection, topic placement or display route cannot create a second history.

A [language switch](language-selection.md#switch-and-return) restores that locale's response and help. Keep request identity and pending choice in the open session. Discard outdated results. A failed preference write leaves the active view usable and the last saved choice unchanged. Retry only the latest confirmed choice.

Keep committed model values separate from a proposed answer. Group presentations of the same assessed reasoning, givens and required decision under a stable `equivalenceId`, including exploration, lessons and activities. Keep that ID across cosmetic edits and equivalent editions. A compound problem resolves exposure per target skill. Authors must review equivalence explicitly. Equal numbers alone do not prove equivalence. Retain the strictest exposure for the matching learner and skill across equivalent views, even when a draft is discarded or an activity changes revision. This prevents a switch from granting independent credit after a reveal. Do not copy the revealed text across languages. Use a fresh case for new independent evidence.

### Progress and achievements

Build [skill details](progress-and-motivation.md#evidence-and-labels) from the current learner, skill and applicable locale. Reuse the Stage 6 eligibility decision. Group by the skill's home lesson. A problem placement, collection or term mention never creates an extra skill row. Keep the public route key independent of answer-bearing names. Preserve the caller, scope, focused row and scroll anchor through a review.

The W13 map uses public keys `s01` through `s15` for the skills targeted by C01 through C15, respectively. Resolve a key through the [skill inventory](learning-architecture.md#card-coverage). The key is stable across translations and display order changes. It never replaces a skill ID in the history. Load the active language's records for C01, C06, C08, C11 and C15. Aggregate the other ten skills across equivalent editions.

Order confirmed decisions by application order. Display the original local study date in the selected language. A delayed or repeated delivery cannot change that date. Read the stored outcome, help and assessment method separately. In particular, P02 and C04 share a history, and only P02 records a self-assessment. A pending event can explain an interruption while the last confirmed result remains in place.

An [achievement](progress-and-motivation.md#achievements) derives from the first qualifying event in application order. Its identity combines learner, achievement kind, skill and applicable locale. Keep the source event ID, original study date and rule version. A cached view can be discarded and rebuilt without replaying submissions. Do not infer missing historical context from the current date or promote a self-assessment to automatic evidence. For a return achievement, check the later event's original due status and an earlier qualifying automatic success on a previous study date. A corrected answer on an already assessed case cannot establish freshness.

## Writes and revisions

1. Resolve the selected language and content revision before evaluation. Reject incomplete input without creating a miss. Distinguish a learner resubmission from a delivery retry.
2. Assign one event ID to a deliberate submission. Reuse it until the write is acknowledged. Check for an existing event inside the transaction before reading and updating the latest history.
3. Save the attempt, mastery, schedule, resolved pending event and any affected round counters and position together. On failure retain the draft and event ID. After an uncertain acknowledgment recover the committed result before attempting another write.
4. On content change, resolve the saved step by identity. If the meaning changed, use a new target. If a case no longer matches, retain history, explain the change and offer a valid entry without silently applying the old draft.
5. Before changing the storage schema, document the migration, recovery path and tests against an earlier version. Preserve IDs and history across upgrades.

Use the [attempt diagram](learning-architecture.md#recording-an-attempt) for event order and the [quality checks](quality-assurance.md#verification-matrix) for required failure cases. Use the [calendar rules](spaced-repetition.md#calendar-and-return-dates) and [recovery sequence](spaced-repetition.md#saving-and-recovery) for W11. Reconstruct the queue from these records. A cached list of card IDs cannot override current eligibility.
