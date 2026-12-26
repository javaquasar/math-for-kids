# D23 · A future problem import

**D23 design history.** See the [W15 scope](implementation-roadmap.md#separate-collection-import) and [implementation](architecture.md#optional-problem-package) for the later adapted library. A learner should be able to start a problem in one set, return through another and find the same work. An editor should be able to trace every diagram back to its source and reject a faulty update without losing that work.

The *Kite day* example, its page references and its records are invented. [D23](divisibility-development-plan.md#d23-future-import-architecture) covers the design. Accessing sources, transferring content, building an importer and reconciling records under QA14 remain outside this stage. [W15](implementation-roadmap.md#separate-collection-import) requires a separate owner request naming the sources and scope.

## What the pilot already supports

The [problem schema](../src/content/problem-schema.ts) fixes the Garden club set, three problem IDs, cases A and B, revision 1 and original pilot artwork. The [publication code](../src/content/problem-publication.ts) checks figure ownership and order for those cases. The [problem session](../src/problem-session.ts) keeps placement out of the draft key. These mechanisms illustrate the separation of content and learner state. The current schema cannot accept the records below.

Keep the pilot self-contained. With no optional material selected, build and run the existing three editions, Garden club, the workbook and the 15 assessed skills from the original pilot inputs. The build must succeed with the future package's index, media and source directory absent. An absent package contributes zero routes, catalogue hits and asset requests. A broken package selected for a release must fail validation.

## One problem in two places

Imagine a booklet called *Kite day*. Its task reads, “Share all the flags you can equally among the crews in the picture. How many flags are left over?” The supply picture shows 23 flags. The crew diagram shows six teams. Both pictures are required.

| Record | Example and purpose |
| --- | --- |
| Source reference | `kite-print`, edition 1, English, label 8b. In reading order, page 6 holds the instruction and supply, page 7 the continuation and crew diagram. Identify each fragment within its page. Keep source numbering, original language, attribution, rights status, transformation notes and the link to any translated or redrawn version in the editorial record. |
| Problem | `kite-flags`, revision 1, case `A`, check `left-over`. The reviewed release pins that revision and its dependencies. The source reference maps the original task and any verified aliases to the same semantic ID. |
| First placement | Set `field-day`, revision 1, entry `relay`, position 2. |
| Second placement | Set `equal-shares`, revision 3, entry `flags`, position 5. |
| Shared context | `kite-crews`, revision 1, supplies the six-team diagram at an explicit prompt block. It has its own localized variants and may be referenced by other problems. |
| Assessment | One exact whole-number response for `division.find-remainder`. One answer set for the problem revision and check, with one definition per published case and locale. The Math Engine derives **23 = 6 × 3 + 5** and **5 < 6**. The Learning Engine checks the count 5. Keep the calculation out of the prompt. |

```mermaid
flowchart TD
    First[Field day · relay] --> Problem[Kite flags · revision 1]
    Second[Equal shares · flags] --> Problem
    Direct[Direct problem link] --> Problem
    Problem --> Case[Case A · one check]
    Case --> View[Reviewed edition and phase]
    View --> Context[Shared crew diagram]
    View --> Supply[Problem supply picture]
    Case --> Draft[One draft per learner and language]
    Case --> History[One mathematics skill history]
```

In the catalogue, return one hit for `kite-flags`. Preserve both entries in their sets. Follow the [same problem route](problem-practice.md#routes-and-return) from either entry. Keep the set ID, revision, entry ID, filters, scroll and focus in the return context. Back goes to the originating entry. A direct visit resolves the context once and returns to Practice. If entries move, find them by ID. If an entry disappears, explain the change and return to the set.

Keep a reviewed mapping from each source item to its semantic ID. Compare the givens, requested decision and source lineage before accepting an alias. Similar titles, equal numbers or identical image bytes alone cannot establish identity. Hold an ambiguous match for editorial review. A placement that changes the number of crews needs a different case or problem.

## Ordered pictures and missing editions

Resolve the [owner, variant and blocks](data-model.md#localized-blocks-and-illustrations) for the requested case and phase. The table shows the English edition. Positions are zero-based within each phase. Each figure use inherits its block's owner kind, ID, revision, locale, step, case, phase and position. Pin the role, required flag, asset ID and revision, description and any caption on that use.

| Phase and step | Order | Owner and block | What the learner receives |
| --- | --- | --- | --- |
| Prompt · read | 0 | Problem `kite-flags` v1, instruction | Read the sharing condition. |
| Prompt · read | 1 | Same problem, use `supply-en` | Required asset `flags-23` v1. The description gives the quantity available. |
| Prompt · read | 2 | Problem reference to context `kite-crews` v1, use `teams-en` at context position 0 | Required neutral asset `six-teams` v1. The English description identifies six teams. Both placements use this same context once. |
| Prompt · read | 3 | Problem, question | Ask for the count and offer a blank field. |
| Explanation · explain | 0 | Problem, use `teams-again-en` | Refer to `six-teams` v1 again through a separate use. Show the starting groups first. |
| Explanation · explain | 1 | Problem, use `shared-en` | Required asset `flag-allocation` v1. Show three per crew and five outside, then the equation. |

Review language, order, captions, speech and enlarged views for every use. A neutral asset may serve multiple editions with local descriptions. Text embedded in artwork requires a matching reviewed rendering. Keep the original language and provenance of each asset, including any reuse across languages. A changed image requires a new asset revision and review of every dependent use.

Suppose English and Ukrainian are complete and the Russian context description is missing. Exclude the incomplete edition from playable results. A switch from Ukrainian keeps the existing view, draft and preference. Offer to stay or explicitly choose an available destination in Russian. A direct Russian visit explains the gap in Russian and offers Practice or the language chooser. Never borrow another edition's picture description or answer. If the release promises all three editions, reject the incomplete candidate. See [language recovery](language-selection.md#when-a-lesson-is-unavailable).

If a required image fails during play, preserve its slot, the other picture and the draft. Block checking, comparison and self-assessment for the affected case. Retry the [same required use](problem-practice.md#figure-ownership-and-recovery) or return. A later failure leaves a confirmed result intact.

## Repeated records and failed updates

Treat a candidate as one immutable set of [record references](data-model.md#authored-records). Check the schema version and compare the release ID and pinned contents with accepted releases. For each record resolve the kind, stable ID and positive revision, then the exact locale for a variant. Never reassign a retired ID. Check pinned file digests against the reviewed bytes. An editor must approve changed content before updating those pins. Keep the last verified release available throughout validation.

```mermaid
flowchart TD
    Candidate[Proposed package] --> Match{Known release ID?}
    Match -->|Same contents| Done[Return prior acceptance once]
    Match -->|Conflicting contents| Reject[Reject and identify the conflict]
    Match -->|New release| Graph[Resolve identities and revisions]
    Graph --> Check{All selected views complete and reviewed?}
    Check -->|No| Reject
    Check -->|Yes| Build[Verify complete candidate in isolation]
    Build -->|Failure| Reject
    Build -->|Success| Ready[Eligible for separately authorized delivery]
    Reject --> Keep[Keep last verified release and history]
```

| Proposed change | Expected decision |
| --- | --- |
| Submit the same accepted release twice | Return the prior result. Still one problem, two placements and one context. A new release may reference unchanged records. Duplicate record keys within one candidate are invalid. |
| Replace the six teams by seven while retaining context revision 1 | Reject conflicting contents for the same identity and revision. Seven teams would leave two flags. Review the changed givens as a new case with its own answer, pictures and equivalence decision. |
| Refer to an unknown entry target, a stale asset, a cyclic prerequisite, a solution in the prompt or two answer definitions | Reject the candidate. Report the failing reference and its owner, revision, locale, case, check, phase, step and block where applicable. For example, identify `kite-flags / 1 / uk / A / read / prompt / 2` and the missing `kite-crews` dependency. |
| Revise the wording without changing the mathematics | Advance the relevant revision, pin the dependencies and review the affected variants. Keep the semantic ID and reviewed equivalence group. Apply the [revision policy](learning-architecture.md#revision-policy) before making a new edition available. |
| Interrupt verification or delivery | Discard the incomplete candidate. If a faulty release is already live, follow [delivery recovery](deployment.md) with a compatible verified build. Recheck direct visits, media, saved work and the served revision. Never clear browser storage. |

## What survives a return

Start case A in Field day, enter a draft in English and open a clue. Reopen through Equal shares. Restore that draft by learner, problem ID and revision, check, case, equivalence and locale. In Ukrainian, restore only the matching Ukrainian draft. The same mathematical case retains assistance across equivalent editions and placements. Retain the strictest exposure for the learner, skill and reviewed equivalence group, including an equivalent card or model. Keep word histories separate by language.

One deliberate submission has one event ID. Preserve the attempted language, method, assistance, revision, study date and outcome. If confirmation is lost, resolve the existing event before retrying. [Commit the result once](data-model.md#writes-and-revisions) with any applicable review changes. Repeating a content update creates no learner events. Preserve committed attempts, due dates and awards across equivalent revisions. If a saved draft no longer matches, explain the update and offer a valid entry without applying the stale answer. Retain the original history.

## Questions at the end of D23

- Which sources, editions, rights and permitted destinations would the owner authorize? Keep source fragments and editorial comparison material outside the public pilot. Its current publication scope excludes collection material and learner data.
- Who would resolve aliases, changed objectives, case equivalence and translation or artwork review? Which editions must ship together?
- How would a separately authorized package identify fragments, pin revisions, describe supported schema versions and retain earlier compatible releases?
- Which source counts, exception records, visual comparisons and repeat runs would establish [QA14](quality-assurance.md#verification-matrix)? The scenarios above describe expected behavior. Use the separate [W15 checks](quality-assurance.md#problem-library-checks) for the actual adaptations.
