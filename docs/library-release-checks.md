# Library release checks

The [W50 plan](library-quality-plan.md#w50) and [QA49](quality-assurance.md#checking-library-releases) cover the approved library. Start from the [W49 release](deployment.md#w49-publication-record) at `3ea55118f47f573456551669d49c9ef17f4a1051`. The current inventory is 123 catalogue problems in each of three languages. Of the 369 presentations, 111 have original figures belonging to 37 cases. The six [W30 examples](library-admission.md#temporary-example-decisions) and two [W59 examples](library-admission.md#w59-tile-draws) give eight temporary examples per language, or 24 presentations outside the catalogue.

## Run order

Use the [project versions and setup](deployment.md#local-commands) in a clean checkout. During an edit, start at the first affected row. Repeat the entire verification before publication.

| Command | Question it answers |
| --- | --- |
| `npm run check:content` | Can the source be read and compiled into valid editions? |
| `npm test -- tests/unit/library` | Do the keys, relationships, mathematical checks, protected wording and illustration assignments agree with the reviewed cases? Do the isolated faults fail for the intended reason? |
| `npm run build` | Can the packager produce the client under the project prefix with the expected assets and edition resources? |
| `npm run test:e2e -- tests/e2e/library` | Can a learner reach and read the cases, answer, ask for help and resume a draft on this build? This filter selects library specs. Other journeys that enter through Practice are covered in the full run. |
| `npm run verify` | Do documentation, lint, types, unit checks, a fresh build, the complete library check, the entire browser suite and the final digest comparison all pass together? |

Record the revision, environment, worker counts, duration and outcome of each command. A focused check helps diagnose a failure quickly. It cannot replace the final browser run. Keep screenshots, logs and faulty fixtures outside the public directory.

## Checks and fault isolation

Use disposable copies or in-memory values for negative cases. Start from passing input, introduce one change, confirm the expected diagnostic and return to the original input. An unrelated error or timeout is inconclusive.

| Area | Existing protection at W49 | What to exercise in W50 |
| --- | --- | --- |
| Identity and relationships | [Publication](../src/content/library-publication.ts) checks the fixed ID set. [Map tests](../tests/unit/library-skill-map.test.ts) reconcile topics, levels, support, paths and typed edges. | Duplicate a case or break a link. Check both endpoints. A cycle among simpler entries is invalid. The two directions of a changed-rule comparison are intentional. |
| Answers and reasoning | [W45](../tests/unit/library-clarifications.test.ts) checks seven clarified domains. [W49](library-admission.md) records independent derivations for two pairs and six temporary examples. | Check every key against the [review register](library-audit-register.md) in the [map suite](../tests/unit/library-skill-map.test.ts). Remove the M020 leading-zero rule, try 066, or repeat one M107 selection while dropping another. Check an obsolete example explanation even if all three editions agree with each other. |
| Language and disclosure | Schema and script checks, [hint and feedback cases](../tests/unit/library-assistance.test.ts) and [recall rules](../tests/unit/library-recall-words.test.ts) cover structure and known cues. | Remove a required hint, substitute another language or put a protected cue in an earlier phase. Locate the edition, case and affected field. Compare all three actual editions with a fluent reader. |
| Visual ownership | The source requires drawings for the approved owners. The [compact sweep](../tests/e2e/library-figure-access.spec.ts) compares all 111 originals with their displayed labels and checks selected geometry. | Remove a grid, swap descriptions in one language, or change an original while leaving the model unchanged. The [ownership checks](../tests/unit/library-figure-ownership.test.ts) compare each drawing and alternative against case-specific markers. A rendering can faithfully reproduce the wrong source. |
| Release | The [artifact inspector](../scripts/artifact.mjs) already rejects unplanned files and changed bytes. The [hosted check](../tests/e2e/hosted-smoke.spec.ts) requires the library in Actions. | The [release tests](../tests/unit/library-release.test.ts) exercise the complete library requirement before Playwright. Drop a case from the built client, omit the library or insert a dummy file outside the approved inventory. The ordinary package must still pass. |

### How to interpret failures

- Source validation rejects a missing required hint or an entire Russian edition copied into the Ukrainian fields of a problem. Similar phrasing is possible in individual fields. Matching a language's script cannot prove the whole text is fluent or even in that language.
- The [variant checks](../tests/unit/library-variants.test.ts) match the final worked calculation in every example with the reviewed witness. An old M045-v1 explanation copied into M045-v2 can have matching numbers across languages while showing the wrong multiplier. A correct closing calculation still leaves the earlier reasoning for human review.
- A swapped M065 and M067 description could pass the W49 content and unit checks. After an intentional illustration change, compare both owners and all editions with the approved mathematics before updating the relevant markers. Do not copy a failing output into the expected results.
- The [release verifier](../scripts/verify-client.mjs) requires `/math-for-kids/practice/library/` and all three edition resources before and after the browser suite. The inspector compares the bytes with the validated publication plan. If a compiled case is missing, use the locale and ID to trace it back to the source. For a changed field, inspect that field and the package step. Avoid logging unexpected payloads.

## What an answer check establishes

A key comparison detects a change to an approved answer. It does not derive a result from a question. Treat the [W44 register](library-audit-register.md) as independent editorial evidence. If a changed question legitimately changes an answer, follow [admission and identity review](library-admission.md#intake-worksheet) before changing any expectation. Never regenerate expected answers from the data being checked.

| Executable calculation | Published cases or examples | Evidence |
| --- | --- | --- |
| [Changed rules](../tests/unit/library-related.test.ts) | M013, M119, M050, M120 | Compute both terminal rules and enumerate distinct numbers with a nonzero first digit. |
| [Clarified domains](../tests/unit/library-clarifications.test.ts) | M020, M043, M060, M095, M104, M107, M114 | Enumerate tickets, count splits, search allowed digits, enumerate addends, total lamp states, count bounded triples and infer a ruler position. |
| [Worked reasoning](../tests/unit/library-worked-reasoning.test.ts) | M045, M075, M081, M090 | Check possible digit assignments, all six groups for a seventh stop, threshold crossings and repeated divisions independently of the prose. |
| [Path counts](../tests/unit/library-graph.test.ts) and [tile pairs](../tests/unit/library-probability.test.ts) | M022, M118 | Check both minimum constructions and the endpoint counts. Enumerate 30 ordered draws and recover 15 distinct pairs. |
| [Board enumeration](../tests/unit/library-model.test.ts) | M071, M079 | Enumerate row masks and light patterns against the given clues. |
| [First steps](../tests/unit/library-foundations.test.ts) | M121, M122, M123 | Enumerate orders, badge combinations and opposing moves. |
| [W30 examples](../tests/unit/library-variants.test.ts) | M045-v1, M045-v2, M081-v1, M081-v2, M090-v1, M090-v2 | Independently solve the six sets of changed givens. Check the multiplier, strict lower bound or highest contributing power as appropriate. |
| [W59 tile draws](../tests/unit/library-variants.test.ts) | M068, M068-v1, M068-v2 | Enumerate counts for stocks of three and five tiles per shape. Check the general bound separately under [QA58](quality-assurance.md#checking-tile-guarantees). Compare each prompt and all three steps with the [admission decisions](library-admission.md#w59-tile-draws). |

For every other catalogue ID, use the register's proof for the complete answer decision. Some have additional, narrower checks. [Construction checks](../tests/unit/library-construction.test.ts) exercise a witness for M054 and a counterexample for M067. [Tile moves](../tests/e2e/library-tile-access.spec.ts) and [tray placement](../tests/unit/library-exploration.test.ts) check M102 and M113 interactions. Inspect the optimality argument separately. A successful interaction does not establish a minimum.

For the [W58 walkthroughs](quality-assurance.md#checking-stepwise-arguments), check the general argument separately from any example. In M075 a correct selection cannot show why every ticket works. For M022 verify both the lower bound and a drawing that attains it. For M118 reconcile the count of unordered pairs with the five possible second choices after any first tile. Check all six walkthroughs and method reviews against the [support inventory](library-skill-map.md).

## Review and publication

The content editor checks natural wording, mathematical equivalence and grammar in each language. The independent math reviewer solves the task from its givens, checks that the proof answers the exact question, and compares each drawing and description with the correct case, phase and position. Review the first cue before revealing any solution. Keep the [physical checks](library-access.md#hands-on-sessions) open until observed.

Use the [QA36 local procedure](deployment.md#w37-browser-checks) for a disposable build without the optional library. The normal verification command must reject that build. The separate local build, artifact inspection and explicitly opted-in loopback smoke remain available. No partial enabled edition is allowed.

For an authorized release, follow the [delivery path](deployment.md#release-path). Record the PR revision and result, main revision, verified client digest and Pages job separately. Confirm the served marker and open the project-prefixed route. W49 is evidence for the preceding delivery. The [W50 publication record](deployment.md#w50-publication-record) reports the new verification and the served revision.
