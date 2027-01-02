# Quality assurance

W01 includes [automated verification](deployment.md#local-commands) for the documentation, cover, keyboard and touch disclosure, static assets, revision and 404 handling. The remaining pilot scenarios apply as the features arrive. Use the [roadmap](implementation-roadmap.md) to identify when each scenario becomes executable.

## Verification matrix

| ID | Exercise | Expected observation | Evidence |
| --- | --- | --- | --- |
| QA01 | Review a documentation change from a clean checkout. | Relative links and anchors resolve, diagrams render, image references exist, and the same card IDs and language policy appear across specifications. | Link and inventory checks, diagram render and scoped diff. |
| QA02 | Open an activity at 320, 360, 768 and 944 CSS px. Rotate a tablet, enlarge text to 200% and open the software keyboard. | No clipped math or covered controls. Touch targets are at least 44 × 44 CSS px. Focus is visible and follows reading order. | Narrow and wide screenshots, keyboard walkthrough and touch inspection. |
| QA03 | Validate a complete package, then isolate a duplicate ID, a cycle, an ambiguous check, an invalid range and a missing second figure. | The valid package loads. Each invalid case identifies its owner and failure location. The cycle prints its path. No broken variant is published as ready. | Content validation tests and reviewed diagnostics. |
| QA04 | Open a lesson step and C04 by direct link. Refresh both, visit an invalid ID and request a missing image. | The static build restores the correct view without submitting work or exposing answers. A missing asset cannot be served as a successful application page. | Playwright on the final static directory and on GitHub Pages after activation. |
| QA05 | Try C04 unaided. Repeat with a clue before submitting. Submit a miss, read the explanation and try again. | One result per deliberate check. Correct with help is assisted. The original miss remains. Replay never creates independent credit. | Deterministic evaluation tests and a browser trace. |
| QA06 | Open a supporting rule with a draft, close it, pause and return. Test blank input, zero and an incomplete C10 pair. | Restore step, response, focus, figure order and help. Accept zero as a value. Incomplete input requests correction without scoring. | Playwright plus inspection of the prompt and explanation. |
| QA07 | Exercise [model boundaries](interactive-models.md#mathematical-cases), replay, rapid changes and reset. | Counts, equations and speech agree. Two increments from 14 settle at 16. Exploration contributes no attempt. | Vitest over the specified domains and browser interaction checks. |
| QA08 | Compare all 15 prompts to their explanations using keyboard, touch, reduced motion, grayscale and a screen reader. | Every model works without dragging. Prompts hide only the assessed information. C12 hides the sum and C15 hides its name. Each settled change is announced once. | [Visibility review](interactive-models.md#card-visibility), accessibility notes and screen captures. |
| QA09 | Run the [language checks](language-selection.md#acceptance-checks) in each lesson and language. Include all six switch directions, glossary help, unsupported answers and a missing edition. | One language throughout. Drafts and term reviews stay local. No automatic language fallback. Switching cannot turn a disclosed mathematics case into independent work. | Browser traces of focus, cancellation and recovery. [Editorial review](language-selection.md#editorial-review) of text, images, speech and accepted forms. |
| QA10 | Reproduce the [dated journey](spaced-repetition.md#worked-learner-journey) and [queue checks](spaced-repetition.md#acceptance-checks) with a controllable clock. Include round limits, early and late practice, misses, help and midnight. | Day 0 C04 returns on day 1. Independent C05 is due on day 3. Early success leaves it there. Success at the due review moves it to day 10. C06 changes only the active language's term history. | Vitest timelines with explicit time zone, policy version and local date boundary. |
| QA11 | Exercise [save recovery](spaced-repetition.md#saving-and-recovery) before staging, during commit and after lost confirmation. Race two tabs, reload and migrate an earlier store. | No partial progress. The same event contributes one attempt and consumes at most one round slot. A new deliberate submission has a new ID. Recover the saved language, matching draft or committed result. A delayed write keeps its attempted locale. | Storage integration tests and Playwright reload traces. |
| QA12 | Follow the [Stage 7 scenarios](problem-practice.md#acceptance-checks) from filtered results through a set, a visual rule and Challenges. Break a required picture. Compare written and paper solutions. | Preserve work, figure order, filters and list position. Block incomplete cases. Distinguish format errors, misses and self-assessment. A combined check contributes one outcome. | Vitest input table, media validation and browser traces with newly authored examples. |
| QA13 | Run the [progress checks](progress-and-motivation.md#acceptance-checks) with empty, interrupted and returning histories. Review a word and return. Replay an event and change language. | Distinct skill histories, accurate dates, safe labels, visible self-check method and one achievement per qualifying action and skill. A child can explain what changed and where to stop. | Deterministic histories, browser traces and separate [pilot observations](progress-and-motivation.md#pilot-observation). |
| QA14 | Only after separate import authorization, reconcile a scoped source set, including shared figures, continuations and a repeat import. | Counts reconcile, IDs stay stable, progress survives and each image appears in the right version, language and order. | Source-to-record reconciliation and visual comparison. |
| QA15 | [Work with the library boards](#interactive-library-checks) and return to a saved case in another edition. | Feedback describes the learner's own trial. The final answer stays independent. | Enumeration, draft and browser tests plus visual inspection. |
| QA16 | [Follow a library path](#library-path-checks) and reopen the same case through the catalogue. | Order follows the chosen strategy. A case retains its own draft and the catalogue keeps its filters. | Content, navigation, recovery and accessibility checks. |
| QA17 | [Choose a level of help](#library-help-checks) on M045, M081 and M090. | Show only the requested clue and keep the worked solution separate. | Edition validation, draft transitions, keyboard and touch checks. |
| QA18 | [Check a particular wrong value](#library-help-checks) on seven problems. | The response invites one concrete check and keeps the answer editable. | Numeric comparisons, corrections, language changes and saved work. |
| QA19 | [Check a construction](#library-construction-checks) on M020, M067 and M054. | Diagnose the submitted work while preserving the original short answer and solution controls. | Independent enumeration, parser tests, keyboard and touch, saved drafts and language changes. |
| QA20 | [Compare snapshots and place bars](#snapshot-and-tray-checks) on M104 and M113. | Each legal action changes the trial once. The learner supplies the final number. | Enumerated transitions, keyboard and touch, localized feedback and draft recovery. |
| QA21 | [Open a strategy card](#strategy-card-checks) on a path or inside a problem. | The picture, example and separately requested explanation share one language. The original task stays intact. | Independent mathematics, visual and accessible output, keyboard, touch and draft checks. |
| QA22 | [Compare related problems](#related-problem-checks) from either member of a pair. | A change of rule opens a different problem and preserves the first draft. | Enumeration, package validation, older drafts, return focus and localized drawings. |
| QA23 | [Find a first step and try the linked challenge](#foundation-practice-checks) in each topic. | The learner can try either problem independently and return without losing work. | Independent reasoning, exact inventory, filter intersections, recovery, accessible pictures, keyboard and touch. |
| QA24 | [Compare a cut, play a game and design a target](#creative-mathematics-checks). | The learner can retry, undo and ask for an explanation independently of the trial result. | Enumerate the boards, solve the game independently and check recovery, language and access. |
| QA25 | [Choose a related problem for a later visit](#saved-library-choice-checks). | The learner controls one local choice and can ignore, replace or remove it. | Check all ten directions, privacy, existing drafts, filter independence, recovery and access. |
| QA26 | [Rehearse two library visits](#library-observation-checks) and inspect the blank adult sheets. | Each route preserves its own conditions for observing a first step and later help. | Offline printing, case exposure, voluntary return and independent review of anonymous evidence. |
| QA27 | [Explore factors and multiples](#factor-and-multiple-checks) in equal rows. | The picture, equation and two readings agree as the row size changes. | Check all six states, three entry points, word protection, localization and access. |
| QA28 | [Predict the next step](#worked-reasoning-checks) in the original three library problems. | The learner controls each reveal and can still try the original problem. | Verify each argument, the disclosure order, saved work and the full solution. |
| QA29 | [Try another example](#related-example-checks) after a library solution. | Each example has its own givens, response and explanation. | Check the six W30 answers, both diagrams, localization, disclosure and draft isolation. |
| QA30 | [Choose a way to start](#method-choice-checks) on three library problems. | Both suggestions and an original idea are welcome. | Check each argument, reflection, disclosure, focus and separation from the numerical answer. |
| QA31 | [Mix library topics](#mixed-library-set-checks) and revisit a problem. | Both passes cover every chosen topic, and a returning learner can find the same work. | Check rotation, recovery, navigation, figures, language and separation from review. |
| QA32 | [Follow a protected term across activities](#recall-across-activities) in each edition. | A real disclosure counts once. Hidden material never consumes a chance to recall. | W33 paired cases, accessible text, cue history and next dates. |
| QA33 | [Interrupt the Garden catalogue](#practice-during-an-outage). | Practice keeps its independent destinations. A successful retry restores the affected section. | W34 request isolation, locale switch, navigation and filters. |
| QA34 | [Edit a library answer in two tabs](#competing-drafts). | A rejected edit remains distinct from the confirmed answer. Reapplication needs a fresh check and explicit consent. | W35 field comparisons, pending writes, retries and final stored profile. |
| QA35 | [Return to an older tab](#return-across-releases) after a deployment. | Only a verified version change can offer an update. Recovery preserves saved work and content integrity. | W36 two builds, revision marker, cache, failure and recovery traces. |
| QA36 | [Check newer activities](#checking-newer-activities) in a disposable profile. | The expected revision serves the activities and restores an illustrated mixed-set position. | W37 timed browser run, isolated failures and a separate library-free package. |
| QA37 | [Choose an activity on Practice](#choosing-an-activity-on-practice) with standard or enlarged text. | One activation reaches each destination. Returning restores context. Each search identifies its collection. | W38 offsets, keyboard and touch paths, enlarged text, failed Garden and optional library. |
| QA38 | [Vary number size in terminology](#varying-number-size-in-terminology) for both question directions. | Each variable role occupies different ranks. An unfinished exercise keeps its original equation. | W39 complete delivery cycles, independent arithmetic and a two-build return. |
| QA39 | [Read the method after solving](#method-review-checks) on M045, M081 and M090. | A saved or newly visible solution offers the same optional explanations. Reading preserves the original work. | W40 direct and guided routes, language, figures, keyboard return, mixed set and storage checks. |
| QA40 | [Return to a library set](#return-to-a-library-set) from Practice or browse the catalogue. | The link identifies the activity and position. The chosen problem, drawing, help and draft stay together. | W41 four and six positions, language, explicit exit, separate saved problem, due card and missing library. |
| QA41 | [Compare library delivery](#library-delivery-checks) and confirm a draft with three sizes of history. | A learner can open an illustrated task, save and reopen the same work. Unrelated pages avoid any deferred library code. | W42 paired cold visits, save and reopen distributions, failure, retry and focus evidence. |
| QA42 | [Prepare two visits](#two-visit-comparison-checks) for one question in the chosen language. | Each offline pair is private and printable. Real returns, help and unfamiliar reasoning remain separate. | W43 local checks and a separate human decision record for each protocol. |
| QA43 | [Review each library problem](#library-audit-checks) in all three languages. | A reader can reproduce the intended answer and identify unclear rules, unhelpful clues or visual discrepancies by ID and edition. | W44 register, independent reasoning, rendering checks and prioritized follow-up. |
| QA44 | [Revisit the seven W45 conditions and check the skill map](#library-clarification-and-map-checks). | The learner can identify the allowed responses before help. Existing drafts and illustrated cases retain their meaning. | Counterexamples in three languages, saved-work checks and complete map reconciliation. |
| QA45 | [Compare a checked response with a requested clue](#checking-library-prompts) on M020, M054, M066 and M104. | The prompt fits the task and leaves a decision to the learner. Checked work, experiments, hints and solutions remain distinct. | Three-language boundary checks, optional constructions, saved-state and editorial review. |
| QA46 | [Read the symbols and try a visual model](#checking-library-visuals) in four library problems. | A learner can interpret the original, record counts and compare a landing point with the target without revealing the final answer. | Three-language checks, all 36 selections, seven frames, return with older drafts and compact layouts. |
| QA47 | [Check access to library problems](#checking-library-access) with enlarged text, touch, keyboard and speech. | The original remains readable, help stays optional, controls are reachable and a return recovers the right work. | Record the compact sweep separately from real devices, spoken output, open combinations and retests. |
| QA48 | [Rehearse admission](#checking-library-admission) against two pairs and six temporary examples. | A second reader reproduces the answers, ownership and draft decisions and identifies all five faults. | Completed English review, independent calculations, rejection reasons and corrections. |
| QA49 | [Check a library release](#checking-library-releases) from edited source through the packaged site. | The approved editions pass. Isolated faults fail at a named check before publication. | Fault diagnostics, timings, inventory, browser results and separate evidence for the optional package. |
| QA50 | [Find a problem by subject](#checking-library-topic-filters) | All 123 remain reachable across 14 overlapping subjects and eight primary topics. | Membership, intersections, keyboard, touch and saved navigation. |
| QA51 | [Fill a grid and a letter puzzle](#checking-squares-and-letter-puzzles) | Equivalent solutions work. A conflicting line or inconsistent letter assignment is identifiable. | Valid alternatives, contradictions, undo and restoration. |
| QA52 | [List the divisors of a product](#checking-complete-lists) | A valid partial set stays incomplete. | Independent enumeration, boundary values and duplicate entries. |
| QA53 | [Plan balance comparisons](#checking-weighing-plans) | An unresolved branch prevents a guarantee. | Exhaustive hidden cases and a deliberately ambiguous branch. |
| QA54 | [Assemble a shape](#checking-geometric-constructions) | Coverage and legal transformations are checked separately from optimality. | Alternate tilings, gaps, overlaps and keyboard moves. |
| QA55 | [Explore moves and connections](#checking-games-and-graphs) | The result of one play or one drawing stays distinct from a general result. | Countermoves and independent graph checks. |
| QA56 | [Compare chance and frequency](#checking-chance-and-frequency) | A simulated frequency can differ from an exact probability. | Enumerated outcomes and reproducible trials. |
| QA57 | [Explain a conclusion](#checking-stepwise-arguments) in M075, M022 and M118. | The check applies to the submitted choice or number. The learner judges the reasoning. | Valid alternative arguments, missing steps and disclosure order. |
| QA58 | [Change one condition in M068](#checking-tile-guarantees) | Each temporary example explains why its guarantee is the smallest possible. | Independent solutions, edition checks, stale explanations and draft isolation. |
| QA59 | [Audit problem practice](#checking-library-extensions) | Observed behaviour and outstanding questions remain distinguishable. | [W60 evidence](library-teaching-usability-audit.md), revision, inventory, prioritized findings and reproducible checks. |
| QA60 | [Correct an answer or start over](#checking-a-problem-restart) | Editing and cancellation keep separate work. Deliberate restart clears just this problem. | Both restart locations, all work types, focus, recovery and stored drafts. |
| QA61 | [Find a work area](#checking-work-area-discovery) | The six existing Activity results remain stable. | Exact queries, real misses, saved filters and return focus. |
| QA62 | [Correct a strategy](#checking-focus-after-a-strategy-error) | Focus reaches the field identified on check. | Both games, incomplete and complete plans, feedback and keyboard routes. |
| QA63 | [Explain temporary answers](#checking-the-example-notice) | The notice agrees with when both answers disappear. | Eight examples, two restart scopes and each visit boundary. |
| QA64 | [Review two possible clues](#checking-the-weighing-hint-and-subject-label) | The weighing hint and subject label allow the learner to reason. | Independent reasoning, subject membership and editorial decisions by language. |

## Checks after W65

QA65–QA67 apply to the local W66–W68 candidate. QA68–QA75 cover proposals. Use the [site audit](site-audit-w65.md#findings) for the released baseline and the [plan](site-development-plan-w65.md#sequence-and-dependencies) for dependencies. The scenarios below specify acceptance criteria.

| ID | Exercise | Expected observation | Evidence |
| --- | --- | --- | --- |
| QA65 | [Explain the scope of glossary help](site-development-plan-w65.md#w66) | The warning covers every answer the learner might see. Only actual disclosure counts as help. | [Glossary consent](../tests/e2e/glossary-consent.spec.ts) with three partial answers, a failed load, saved filters, a new tab and assisted submission. |
| QA66 | [Check C09 without a wording cue](site-development-plan-w65.md#w67) | Question wording and starting with a factor or the product no longer predict the correct position. | [Claims](../tests/unit/m2-claims.test.ts), [order](../tests/e2e/m2-order.spec.ts), [earlier selections and C11](../tests/e2e/c09-neutral-choice.spec.ts). |
| QA67 | [Continue a Math puzzle](site-development-plan-w65.md#w68) | Correction keeps existing work. An intentional restart clears just the stated scope. | [Correction targets](../tests/unit/puzzles-w68.test.ts), [restart and recovery](../tests/e2e/puzzles-w68.spec.ts) and [workbook regressions](#workshop-checks). |
| QA68 | [Choose an Arithmetic words round](site-development-plan-w65.md#w69) | The child can resume or explicitly replace an unfinished round in this language. | Mixed and Division, saved entry, changed scope, cancellation and replay. |
| QA69 | [Move between divisibility rules and practice](site-development-plan-w65.md#w70) | Each supported topic opens the intended activity without overwriting earlier work. | All 17 guide singles and eight groups, independent arithmetic, return and exposure checks. |
| QA70 | [Finish with an accurate summary](site-development-plan-w65.md#w71) | Today describes the relevant round and the actual reason for a return. | Fresh, closed and empty visits, assisted and independent answers, dates and progress. |
| QA71 | [Explain Still steps](site-development-plan-w65.md#w72) | Settings agrees with the saved choice and the effect of reduced motion. | Reload, language change, save failure, both preferences and lab replay. |
| QA72 | [Reach Learn and Today on a narrow screen](site-development-plan-w65.md#w73) | The first useful action is easier to reach and the other destinations remain accessible. | Paired measurements, menu focus and return, distinct Challenges links, keyboard and touch. |
| QA73 | [Wait for or retry a delayed load](site-development-plan-w65.md#w74) | A learner can recover safely. An older response cannot replace newer work. | Held and failed requests, late delivery, return focus and pending writes. |
| QA74 | [Measure library delivery](site-development-plan-w65.md#w75) | A controlled comparison supports a decision to retain or revise delivery. | Paired builds, same-build variation, requests, useful controls, saves and reloads. |
| QA75 | [Separate device and learner evidence](site-development-plan-w65.md#w76) | Physical access and delayed reasoning each have their own decision or an explicit gap. | Existing device records and eligible two-visit comparisons with help recorded separately. |

### Regression checks after W65

- **QA65.** Open [Terms and rules](language-selection.md#glossary-and-term-practice) with C06, C11 and C15 drafts. Compare the warning and accessibility tree for a saved match and a miss. Approval alone creates no cue. Count help by displayed word, preserve input and verify one assisted C06 answer due the next day. With an approved empty result in one tab and a new protected draft in another, try clearing the search before the first tab regains focus. No title may flash before renewed consent. Recheck a direct entry, a guide and a different language.
- **QA66.** For [C09](learning-cards.md#early-contrasts), recalculate both statements in all 18 presentations. Check names and order by keyboard, touch and accessibility tree. Test the old question-only shortcut and a fixed or alternating position. Each fails on at least one case. Restore an earlier `q` on A with and without a clue. Check the miss, reload and correct it. Expect assistance with the clue and a correction without it. Preserve the C11 recall guard.
- **QA67.** Repeat the [puzzle checks](#math-puzzle-checks) with two pairs, then three, then 19 of 20. Compare continuing, cancelling and confirming after a reload. Protect the other mode, other grids and a pending placement. Follow each focus change. At 320 × 680 with doubled text check all three languages. At 320 × 480 with doubled Russian text, reach the geometry warning by Shift+Tab, read at least two lines, scroll to the end and press Escape to return to the restart button.

## Recall across activities

Reproduce [the two disclosure paths and their controls](site-audit.md#a1--a-disclosed-word-can-earn-independent-credit) in separate clean profiles. Identify the **first** visible or spoken disclosure for the chosen edition. The M036 question and hint can supply different words. Compare the library with the glossary on C06 and C11. Include C15, a term in the question itself, a list preview, a closed panel, a reopened hint and a language switch with a draft. Inspect both text and the accessibility tree.

| Starting point | Action | Required result |
| --- | --- | --- |
| Unfinished fresh term case | Leave a partial response. Request a disclosure, then cancel. | Preserve the draft, focus and independent eligibility. No word in the warning or preview. |
| Same start in another profile | Deliberately show the protected word. Return, reload and check the correct answer once. | One assisted result. No independent increment. Next review on the following local day. |
| No unfinished case | See a protected word and directly open its recall card. | Offer guided work or return. No attempt, changed date or round slot from the guided visit. |
| Active cue | Complete two eligible distinct skills in this language or cross the local day boundary. | A fresh case can become eligible. The disclosed case stays assisted. Work in a different language does not consume the gap. |
| Negative control | Load bytes, fail to load, hide a later phase or rerender the same view. | No new disclosure. An unrelated term and other languages preserve their history. |

Race a library reveal against a save in another tab. Preserve the winning edit and replay only an unconfirmed word presentation with its original event ID, case and edition. A visible clue still makes the unfinished response assisted. No duplicate cue or submission may result. Repeat with a narrow viewport and keyboard. A warning must never supply its own answer. A release must retain the [guide and arithmetic checks](#arithmetic-terminology-checks) and QA27–QA31.

## Choosing an activity on Practice

Repeat [A2](site-audit.md#a2--finding-an-activity-takes-substantial-scrolling) on the published baseline and local candidate. Confirm the language in a clean profile, load the direct route with empty filters, then wait for the fonts and content to settle. Measure visible controls from the document origin in CSS pixels. Record both edges of the first action. At 320 × 680 its bottom must be at or above 680 with normal text and 1,360 with doubled text. Compare the top of the divisibility link, the actual Garden input and the shortcut separately.

| Path | Check |
| --- | --- |
| Layout | Inspect English, Ukrainian and Russian at 320, 360, 768 and 944 px and compare with desktop. Check 44 × 44 targets, text wrapping, mathematical notation, visible focus and horizontal overflow. Check one complete workbook name at a time on the cover and keep Today and the illustration. |
| Entry and return | Use keyboard and touch to enter each activity in one step. Check heading focus. Return using the app and browser. Verify the origin and scroll position. Open and dismiss the compact site menu with Escape. Follow its Learn link and go back. Focus must return to the visible menu button if the menu is collapsed. |
| Search | Reach Garden search in one step. Confirm the Garden and Library fields have distinct visible and accessible names. Keep different queries, return from a problem, produce an empty list and clear it. Check the selected language and the unaffected collection. The clear button must never become part of the name of the search field. |
| Partial package | Repeat [QA33](#practice-during-an-outage). When Garden fails, keep the other activities usable and provide a way to retry. Jump during a delayed request. On failure focus Retry if the learner stayed in the section. Moving to a different control must cancel the focus transfer. Repeat without the optional library and check the remaining destinations. |

### Practice layout measurements

The [A2 audit](site-audit.md#a2--finding-an-activity-takes-substantial-scrolling) prompted a repeat comparison between Pages `3257a1e` and the local W38 preview. Each entry shows **before → after** in CSS pixels, rounded from the measured positions. The first column of measurements shows the top and bottom of the first activity. The other columns give top edges. The Garden shortcut is new and focuses the actual input further down. Desktop is 1440 × 1000 and narrow is 320 × 680. Text size is relative to the default.

| Edition and view | First activity | Divisibility | Garden shortcut | Garden input | First library result | M001 input |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| English desktop | 276–387 → 281–331 | 653 → 339 | 398 | 1130 → 862 | 729 → 729 | 585 → 585 |
| Ukrainian desktop | 323–434 → 328–378 | 700 → 387 | 445 | 1177 → 935 | 777 → 777 | 632 → 632 |
| Russian desktop | 323–434 → 328–378 | 700 → 387 | 445 | 1177 → 909 | 777 → 777 | 632 → 632 |
| English narrow | 386–524 → 220–270 | 910 → 397 | 453 | 1712 → 1191 | 932 → 954 | 627 → 627 |
| Ukrainian narrow | 490–628 → 324–374 | 1048 → 494 | 557 | 1904 → 1349 | 1002 → 1024 | 697 → 697 |
| Russian narrow | 490–628 → 324–374 | 1074 → 494 | 557 | 1930 → 1324 | 1022 → 1044 | 721 → 721 |
| English narrow 200% | 1085–1651 → 758–908 | 2966 → 1218 | 1382 | 5475 → 3655 | 2557 → 2600 | 2321 → 2321 |
| Ukrainian narrow 200% | 1429–2046 → 975–1126 | 3594 → 1436 | 1600 | 6655 → 4310 | 2728 → 2806 | 2457 → 2457 |
| Russian narrow 200% | 1385–2002 → 931–1082 | 3446 → 1392 | 1556 | 6654 → 4356 | 2684 → 2785 | 2555 → 2555 |

The first action fits within one narrow viewport in all three editions and within two at doubled text. Across 30 Practice layouts, all 150 measured choices were at least 50 px tall. No page overflowed horizontally. On the separate Library page the longer search label retains the number and word hints. The first result moved down 22 px at normal narrow size and 43–101 px at doubled text. The M001 answer stayed in place. These Chromium measurements establish reach and layout only. Testing with children, physical devices and assistive technology remains open.

## Practice during an outage

Fail only the active Garden catalogue on a local package. Try first confirmation into Practice, return from Home and a switch to each edition. Keep the four independent activities available where installed. Tab to their links and use a touch entry and Back. Confirm the failure message identifies Garden. Retry while the failure persists, restore the resource, retry again and verify the saved filter and focus. Recheck Challenges, collection entries and a missing required figure. No incomplete case may submit. Repeat on a separate package without the library.

## Competing drafts

Open M045 in two tabs in the same disposable profile. From the same initial draft, save 17 in A and type 28 in stale B. Distinguish both values and explain which is saved. Discard must keep 17. A new deliberate edit can replace it. Confirm the value after reload in both tabs. Check that the library adds no activity to assessed history.

In another run change an unrelated field in A. When B offers recovery, change the target again before accepting. A fresh comparison must protect the latest value and preserve other fields. Exercise zero, blank, more than one keystroke, changed edition, completed case, pending submission, failed save and retry. A rejected edit stays in the affected tab’s memory. Retest [Full groups](data-model.md#full-groups-recovery).

## Return across releases

On loopback, serve two packages under the project prefix with distinct build markers and a changed lesson or library resource. Open A and confirm work. Switch the server to B without closing the tab. Compare an already verified step with a first request for changed bytes. Verify that only an explicit update from a safe state can reopen the site. Check the original destination, edition, confirmed draft, help and evidence after the update. Never create a live failure.

Repeat with an unchanged marker, missing or malformed marker, an ordinary 503, a stale response after navigation, an interrupted save and a rejected edit. Mismatched content stays hidden. A failed probe must leave retry usable. No automatic reload, cleared profile, duplicate delivery or switch to another language is permitted.

## Workbook preview

The [W02 browser scenarios](../tests/e2e/workbook.spec.ts) run against the built site under the Pages prefix. See the [narrow and wide focus captures](design-system.md#working-preview). To repeat the walkthrough, activate **Try the workbook** with Enter. Check the heading, then Tab to the selected shape. Change shape with the arrow keys, request a hint, submit a blank title and correct it. Edit the finished design. Return to the cover, reopen the preview and reload to check the lifetime of the draft.

- Inspect the figure above the controls at 320, 360 and 768 CSS px and alongside them at 944 and 1024 px. Check wrapping at 200% text size and the 44 px minimum targets with touch emulation.
- Open **Settings**, toggle **Still steps** with Space and use Escape to return. Check that the device preference takes priority and that changing a shape still updates the drawing.
- Chromium viewport changes simulate rotation and reduced vertical space. Physical software keyboards, screen-reader announcements and observation with children remain open. Exercise mathematical notation and all three editions when their reviewed content is available.

## Content integrity

Use `npm run check:content` for the [Sharing package](data-model.md#sharing-package) and `npm test` for isolated QA03 failures. The same content gate runs before the client build on pull requests and main pushes.

- [Graph checks](../tests/unit/graph.test.ts) report repeats, unresolved prerequisites and the complete cycle path.
- [Answer checks](../tests/unit/answers.test.ts) cover choice membership and twelve C06 definitions across two revisions, two cases and three locales. A missing current definition fails even when an older one exists.
- [Sharing checks](../tests/unit/sharing.test.ts) cover order, ownership, range, equivalence, disclosure, review and correction. A subprocess runs the real gate with a temporary copy missing the second drawing. Its error identifies `C04@1/another-round/en/A/explanation/figure 2` and `media/a-final.svg`.
- [Browser checks](../tests/e2e/content.spec.ts) verify the exact bytes of all five public SVGs over HTTP, confirm that guided C and the source packages return 404, and decode C from local test bytes. Check dimensions for all six.

## Navigation and recovery

The [QA04 navigation suite](../tests/e2e/navigation.spec.ts) checks direct entry and reload for all six [published paths](information-architecture.md#published-walkthrough), slash normalization, wrong-case names and missing routes. On C04 inspect rendered text, accessibility output, HTML and loaded scripts for disclosures. Force the first image request to return 404 and retry it. Only the original proposal should appear.

The [return checks](../tests/e2e/return.spec.ts) exercise an expanded rule on a short phone screen, focus, scroll, the cover draft, motion preferences and stale in-app history. Repeat keyboard navigation after text enlargement and rotation. [Artifact tests](../tests/unit/static-routes.test.ts) exercise isolated packaging failures. [Hosted smoke checks](../scripts/smoke.mjs) repeat the Sharing, R2 and C04 visits, reloads and image decoding after the served SHA matches.

## Interactive card

Use a fresh tab for each [W05 walkthrough](learning-cards.md#working-c04-card). The local tests run against the packaged site with the project prefix.

- **QA05** runs the [reducer cases](../tests/unit/c04.test.ts) and [C04 browser scenarios](../tests/e2e/c04.spec.ts). Compare an independent A and a fresh B, a miss followed by unaided correction, a miss followed by disclosure and a reveal before submission. Replay hides the second frame until the next step. Verify the original and corrected image paths in order. Withhold the correction, send Enter twice and fail the image request. Also return a mismatched explanation. Restoring a resource preserves the choice and requires a separate check.
- **QA06 A** uses the [keyboard walkthrough](../tests/e2e/c04-help.spec.ts). Check a blank choice, select Yes, pause and resume, open the hint, consult R2 and return with the link and browser Back. Verify the selected radio, focus and accessible clue. Change to No and check the assisted outcome. Reload clears the draft. Run `npx playwright show-trace <path-to-trace.zip>` with the trace produced under `test-results/` after the test. Keep traces outside Git.
- Recheck at 320, 360, 768, 944 and 1080 CSS px with normal and doubled text. Include the hint, R2, miss, both prompts and both explanations. The [working card captures](learning-cards.md#working-c04-card) show the 360 and 1080 px layouts.

## First lesson audit

W06 reviewed the English Sharing lesson against the [paired mistake study](learning-cards.md#repair-a-common-mistake) and the [case sequence](implementation-readiness.md#first-lesson). The baseline was [W05 at 0721f54](https://github.com/javaquasar/math-for-kids/commit/0721f5442add895036ceccfb72e7162bcaa77119). The screenshots below show the repaired production build in Chromium. Run `npm run verify` for the packaged client. Use the [delivery run for the tested commit](https://github.com/javaquasar/math-for-kids/actions/workflows/delivery.yml) for the published revision and hosted smoke result.

| Check | Finding and retest |
| --- | --- |
| QA02 | At 320 px with doubled text, the focused prompt could be entirely offscreen. With a short viewport a new clue could open below the fold. The [full keyboard and touch walkthrough](../tests/e2e/first-lesson.spec.ts) checks both prompts, blank input, pause, help, retry, replay and return at 360 px and at 320 px with 200% text. It checks focus outlines, label visibility, 44 px targets and horizontal overflow. |
| QA03 | The [package tests](../tests/unit/sharing.test.ts) exercise a missing second picture and invalid ownership, ranges, order and review. Graph and answer checks cover cycles and ambiguous definitions. The [publication tests](../tests/unit/publication.test.ts) check that the new guide sentence stays with the deferred explanations. |
| QA04 | A saved choice could vanish or a different case could reuse a control ID. The [history tests](../tests/e2e/return.spec.ts) verify a visible restored choice after resizing on R2, heading fallback for a stale destination and the original lesson scroll when still valid. The [route suite](../tests/e2e/navigation.spec.ts) covers direct visits, refresh, absent content and missing media. |
| QA05 | A reveal could show a success tick, and returning during Replay could advance a frame. The [card tests](../tests/e2e/c04.spec.ts) check neutral reveal, retained misses, assistance, independent success, ordered figures, replay after a detour and a neutral tab title on the next prompt. |
| QA06 A | Forward could open an old R2 entry while B was active and leave the attempt unaided. The new history scenario checks assisted credit on B. The [traced keyboard path](../tests/e2e/c04-help.spec.ts) checks the selected choice, clue, focus and both ways back from R2. |

![A phone view after returning from the rule with the draft and keyboard focus intact](assets/w06/return.png)

![A 944 pixel view of a requested explanation after a miss, showing why one orange cannot fill four plates](assets/w06/explain.png)

![A checked independent answer on the 360 pixel view, showing the empty loop and zero compared with three](assets/w06/zero.png)

The layout review also exercised 768, 944 and 1080 CSS px, reduced viewport height and both text sizes. C04 uses a choice, so it has no text keyboard to open. Physical devices, real screen readers and observation with children remain open. QA06 B belongs to W07 and QA06 C to W09. W11 covers durable resume and scheduling. No collection material is part of these checks.

## English inventory audit

W07 covers the [three English lessons and fifteen cards](implementation-roadmap.md#english-card-inventory). Use `npm run verify` for the packaged client. The screenshots below show the local Chromium build. Use the [workflow run for the delivered commit](https://github.com/javaquasar/math-for-kids/actions/workflows/delivery.yml) to identify the published revision and its hosted checks.

| Check | Reproduction and evidence |
| --- | --- |
| QA03 | The [inventory tests](../tests/unit/inventory.test.ts) check seven patterns, ten meanings, five rules, lesson figures and the two cases for each new check. Removing 115 from the Digits comparison fails validation. So does a C05 result requiring six oranges per plate. C04 retains its own reviewed package and ordered figures. |
| QA05 | [First cases](../tests/e2e/inventory.spec.ts) exercise direct links, refresh and independent answers. [Second cases](../tests/e2e/fresh-cases.spec.ts) reveal A, replay it, then answer B without assistance. On C12 a displayed lesson counts as help. A failed notes request leaves an independent draft independent. C01 accepts a touch selection and a keyboard change before a miss and an unaided correction. |
| QA06 A | Repeat the [first lesson audit](#first-lesson-audit) on C04, including the rule detour, pause, choice restoration, replay and fresh B. |
| QA06 B | Leave C05 blank, reject a fractional input and enter zero on B. On C10 omit each field in turn. Keep the other field, focus the missing control and withhold grading. [Grading tests](../tests/unit/practice.test.ts) cover one combined result and partial feedback. For a 3 × 6 frame, 17, 18 and 19 tiles give differences of −1, 0 and +1. |
| Disclosure and recovery | C12 hides the sum. C15 shows the calculation while hiding the term. C06 accepts only reviewed English forms. Interrupt C03’s explanation request, recover the resource and press Check again with the original draft. |

The layout pass checked all 14 new prompts, Review and the two new lessons for horizontal overflow at 320, 360 and 944 CSS px with 100% and 200% text. The [wide Review list](assets/w07/review.png) shows all three groups. Compare the [C10 combined response](assets/w07/c10.png) with the narrow C05 view below.

![C05 at 360 CSS pixels with four empty plates and eleven loose oranges](assets/w07/c05.png)

![Digits at 944 CSS pixels with both sums, teaching notes and practice links](assets/w07/digits.png)

These results cover static diagrams in the English development preview. Physical keyboards on mobile devices, assistive technology sessions and observations with children remain open. Interactive models and QA06 C follow in W08 and W09.

## Visual guide checks

Use the [visual guide contract](information-architecture.md#visual-arithmetic-guides) with the packaged client under the Pages prefix. Open both addresses directly, reload them and follow the links from Learn and Terms and rules. Check the return destination and keyboard focus. Repeat in English, Ukrainian and Russian. Keep prompts, diagrams, labels and accessible descriptions in one language.

| Check | Expected observation |
| --- | --- |
| Rule coverage | Find one worked card for 1 and for each of the 16 workbook divisors. Compare every positive and negative example with independent integer arithmetic. The card for 1 has no negative example. Check all eight combinations. |
| Place value | Check 1008 against 8, 101 against 100 and a single digit against a three-digit ending rule. Distinguish the printed digits from the value of the ending. |
| Tricky tests | Compare 203 and 204 against 7, and 121 and 209 against 11. For 11, zero and a nonzero multiple of 11 both pass. Check 312 and 314 against 12, and 40 and 50 against 20. The combined test shows which part failed. |
| Input | Try zero, an empty field, pasted punctuation and an out-of-range value. An invalid edit must never produce a new valid verdict for a different number. Correct the input and repeat. |
| Arithmetic | Check both addends and factors, then the order of the minuend and subtrahend. Match the names to the objects and numerical values. Compare exact and inexact division. Verify the total and the remainder bound in each case. |
| Recall safety | Start a local term draft, visit a guide supplying that term and cancel. Check the draft, cue and help flag. Repeat with consent. Only visible terms in the current edition can supply help. Confirm that a guide cannot submit an answer. |
| Accessibility | At 320 CSS px and 200% text, inspect long terms, leading zeros and the reconstruction equation. Check keyboard focus, touch targets, text equivalents for visual marks and horizontal overflow. |

Check the return link after a jump to rule 7. A single activation from a Learn visit should restore the original Learn link. Verify that a worked sum for 203 under the test for 3 counts as seen for C12. Testing 203 for 7 alone does not display that sum. Repeat with 11 tested for 4 versus 7. Only the displayed division by 4 should supply the answer to C05-A. Start C04 before opening the division example and check that the displayed remainder rule counts as help. Opening addition alone must leave C04 untouched.

## Return to a library set

Run [W41](information-architecture.md#returning-to-a-library-set) with the [W32 set checks](#mixed-library-set-checks), [W26 choice checks](#saved-library-choice-checks) and [Practice navigation checks](#choosing-an-activity-on-practice). Keep the selected language across labels, focus targets and illustrations.

| Starting state | What to verify |
| --- | --- |
| New profile or absent library | No return link. Keep the standard activities available. A build without the optional library has neither a library entry nor an edition request. |
| Four problems | Use an illustrated problem. Enter a distinctive draft and open a hint. Return through Practice after reload. Match the ID, drawing and accessible description, response and help to the original case. Check the last position as well as an earlier one. |
| Six problems | Leave the overview open at an interior position. Return in another language. The overview keeps the order and marked position. Open that problem and check its active edition. |
| Explicit exit | Leave the set for the catalogue, reload and revisit Practice. The shortcut is absent. Resume deliberately from the catalogue. Keep the set order, filters and position. |
| Competing choices | Save a related problem for later and make a review card due in the same profile. Check the ordinary library and the shortcut separately. The saved choice remains available and Today still prioritizes the due review. |
| Privacy and recovery | Inspect visible text, accessible names and the address for saved text, clues or solutions. Reject an invalid position. Check that viewing Practice cannot submit an answer, create a grade or change the schedule. |
| Keyboard and touch | Follow both links and go back. Check the visible focus target, a delayed Garden response and enlarged text at 320 px. Preserve all five primary choices and targets of at least 44 × 44 CSS px. |
| Slow response | Delay the active library edition on Practice, then choose the catalogue before validation finishes. Fail the request once. Confirm that the set stays intact. Retry and check the catalogue. When saving the catalogue view takes time, move focus to search. A late acknowledgement must preserve focus and scroll position. |
| Pending position | Delay the first save of a new set and then a move from position 1 to 3. Check both choices. While saving, never offer position 1 and open 3. Once confirmed, show position 3. A request to browse during the save must retain the new position. A conflicting change from another tab must survive. |
| Return focus | Reload Practice and follow the return link by keyboard. An open problem must bring its heading into focus. On Back, return to the link. If the learner has left the set, return to the main library action instead. |

Observe whether a child finds this choice independently in W43. Automated navigation checks only establish that the choice works.

## Mixed library set checks

Run [W32](problem-practice.md#mixed-library-sets) under the project prefix. Use the [saved position contract](data-model.md#mixed-library-position) and the existing [library checks](#problem-library-checks).

| Area | Expected result |
| --- | --- |
| Coverage | Enumerate all 28 pairs and 56 triples of the eight topics. Verify two passes in library order, four or six distinct IDs and exactly two per topic. Check the starting order by level and ID. Exercise wraparound with the five pattern problems. The next set of the same topics shares no IDs with its predecessor. |
| Choice | Reject fewer than two or more than three topics. Include a pool too small to start or replace a set. Change topics and cancel. Check that the existing set survives. A search with no results must still allow a set. |
| Navigation | Revisit any position, move both ways and check the endpoints. Reload mid-problem and from the overview. Return to the catalogue, reload and resume at the marked position. Preserve catalogue filters, page, paths, creative work and the problem saved for later. |
| Continuity | Enter a draft and open a hint. Revisit the same case through the catalogue and the set. Keep a drawing with its owner and a revealed solution visible until an explicit retry. Check that changing sets leaves previous drafts intact. |
| Recovery | Try a missing or malformed record, repeated or unknown IDs, a topic mismatch and an invalid index. Keep the catalogue accessible. Restore a profile that also has a catalogue case, path or creative activity open. Return from that screen to the catalogue, check focus, reload and resume the same set explicitly. Verify that retrying a failed save keeps the same set. |
| Access | Switch among English, Ukrainian and Russian. Keep IDs and order stable. Check current-language controls, problem text and diagram descriptions. Inspect focus, keyboard and touch navigation, 44 × 44 CSS px targets and readability at 320 CSS px with 200% text. |
| Isolation | Check the original 123 problems, 37 figures and six W30 examples. No extra response, achievement, due date or assessed attempt follows from navigation. The optional build without the library must still work. |

## Method choice checks

Run [W31](problem-practice.md#choosing-a-method) in English, Ukrainian and Russian. Use the calculations below as independent checks. Keep the results out of the method panel.

| Problem | Check the two starts |
| --- | --- |
| M045 | Compare bounding the product by 594 with enumerating units digits from 1 to 9 and carrying into the tens. Before applying the bound, allow carries up to 5. Check every digit condition. Both searches should leave only 21 × 6 = 126. |
| M081 | Compare multiples of 84 plus two with the sequence beginning at 107 and increasing by seven. The total 100 fails the strict lower bound. Check for two outside groups of three and of four as well. Both approaches first admit 170. |
| M090 | Compare repeated division of each number from 1 through 32 with counting multiples of successive powers of five. Six numbers contribute once, 25 contributes a second time and none contributes a third time. |

- Open an unfinished problem. Check that the panel begins closed, with no choice implied. Open it and inspect both suggestions, the option to use another approach and each reflection question. Switch choices freely. Request the comparison separately. Inspect visible text and the accessibility tree for premature answers, later walkthrough steps and protected recall words.
- Start with a partial response and repeat with a checked mistake. Return to the numerical field, reopen the panel and verify the choice. Keep the response, hint, feedback, diagram and walkthrough position intact. Check a correct answer without choosing anything and request a solution after choosing. In both cases remove the method panel and preserve access to [related examples](#related-example-checks).
- Retry after an error and after a solution. Change problems, change languages and reload. Check [reset boundaries](data-model.md#problem-library-drafts). Compare stored data before and after the conversation about methods. Verify that no choice, explanation, grade, review date or achievement is recorded by the panel.
- Navigate with the keyboard and touch. Check focus, selected state, question announcements, 44 × 44 CSS px targets and readable lines at 320 CSS px with 200% text. Check the original fields of all 123 problems and 37 figures in each language, including the six W30 examples. Verify the build without the optional library.

## Related example checks

Test [W30](problem-practice.md#related-examples) in English, Ukrainian and Russian. Derive answers independently of the displayed text and the packaged answer keys.

| Problem | Independent calculation |
| --- | --- |
| M045 | Enumerate two-digit inputs with nonzero, different digits A and B. Require BAC with C different from both. The only matches are 51 × 3 = 153 and 87 × 9 = 783. Check A = 5 and A = 8, including the carry of six in the second example. Match each question, aligned drawing and accessible description to its own multiplier. Keep the original × 6 drawing intact. |
| M081 | Enumerate totals strictly above each threshold. The first totals meeting all three remainder conditions are 91 and 242. Verify that subtracting the common remainder gives 90 and 240. Rule out smaller eligible totals. |
| M090 | Divide each term by the selected prime until it no longer divides evenly. For 1 through 29 the count is 5 + 1 = 6. For 1 through 28 the count is 9 + 3 + 1 = 13. Check the third division of 27. |

- Open the panel after a correct check and after requesting the solution. Check both direct entry and the walkthrough. Before either outcome, verify that no example is offered.
- Try either example first. Inspect the visible text and accessibility tree for premature answers or a hidden example’s content. Check empty, malformed, incorrect and corrected responses, an explicit reveal and a retry. Distinguish seeing the solution from answering correctly.
- Switch and close the panel with different drafts. Resume both in the same visit. Verify [reset boundaries](data-model.md#problem-library-drafts), an unchanged parent solution, no new assessed attempts and no new persistent entries.
- Open the panel by keyboard and reach the example choices with Tab. Switch examples with an arrow key and verify the input description. Check touch targets of at least 44 × 44 CSS px and 200% text at 320 CSS px. Inspect the usable width of the question and explanation lines. Avoid a narrow column of fragmented words even when the page has no horizontal scroll. Confirm that the controls and accessible descriptions use only the selected language.
- Check all three resources against the previous 123 problems and 37 catalogue figures. Check the three W30 owners here and the fourth owner, M068, under [QA58](#checking-tile-guarantees). Reject invalid or misplaced examples. Build without the optional library and verify that the catalogue and its data remain absent.

## Worked reasoning checks

Exercise [W29](problem-practice.md#worked-reasoning) in all three language editions. Use a fresh draft and a checked wrong answer. Verify each claim independently of the displayed explanation.

| Area | Expected result |
| --- | --- |
| M045 | Enumerate two-digit inputs with distinct nonzero A and B. Require a three-digit product with hundreds B, tens A and a distinct units digit C. Only 21 × 6 = 126 works. Check that the carry and the unchanged drawing agree. After both steps, verify the same conclusion about the carry through both solution buttons and a correct answer. Use distinct button names. |
| M081 | Enumerate totals above 100. Verify all three remainders for 170 and rule out every smaller eligible total. Explain why 86 fails the bound. |
| M090 | Count divisions by 5 within each number from 1 to 32. Six numbers contribute at least once. Only 25 contributes twice. None contributes three times. The final count is seven. |
| Disclosure | Inspect the visible text and accessibility tree before opening, at every step and after closing. Only the current prediction and the work already revealed should be available inside the walkthrough. Keep protected recall words out of the steps. Preserve the original question and diagram. Test a direct solution, an ordinary correct check and the final reveal from the walkthrough. |
| Return | Return to the question, check the draft and revisit the same step. Close and reopen to resume. Restart the walkthrough without clearing the answer. Verify a fresh walkthrough after retrying a mistake or a solution, changing language, changing problems and reloading an unfinished case. Check the [case draft](data-model.md#problem-library-drafts), independent hint controls and absence of new assessed evidence. |
| Access and delivery | Check keyboard focus, touch targets of at least 44 × 44 CSS px, reading order and wrapping at 320 CSS px with 200% text. Use [QA57](#checking-stepwise-arguments) for the three additional walkthroughs. Check that the other 117 problems have none. Check the build without the optional library. |

## Method review checks

Test [W40](problem-practice.md#reviewing-a-method-after-solving) with M045 first, then M081 and M090. Repeat in English, Ukrainian and Russian. Use the [independent calculations](#worked-reasoning-checks) to check each explanation. Read the steps in order without relying on an earlier prediction to supply missing context.

| Journey | Required evidence |
| --- | --- |
| Before solving | Try a fresh question, an incorrect answer and a hint. Preserve the method choices and predictions. The review control and later explanations must be absent from the screen and accessibility tree. |
| Reach the solution | Check a correct first response and request a direct solution separately. Repeat after reading one step and after reading both. The result retains its original meaning and the review starts closed. Verify the carry argument on M045 on every route. |
| Read and leave | Open the review, follow the reasoning, then close it with Escape and with the visible control. Check focus on entry, step changes and return to the opener. Keep prediction prompts out of this reading. Check touch, 44 × 44 CSS px targets and wrapping at 320 CSS px with doubled text. |
| Keep work intact | Keep one original figure on M045. Open and fill a [related example](#related-example-checks), use the review, and verify both examples and their own figures still work. Compare the parent response, outcome and stored profile before and after reading. |
| Return | Check a saved solution after reload, language switch and a [mixed set](#mixed-library-set-checks) return. Preserve the case and position. Hide the review during a protected word warning and after cancellation. Retry returns to the unfinished problem. |

With a pending C11 draft, cancel a direct request for the M081 solution. Focus must return to the request button on M081. Then check the warning on a correct answer separately. In both paths the review must remain unavailable until the solution is visible. Compare the saved state immediately after consenting to the solution with the state after reading all three steps. Only the existing disclosure may supply help.

[QA57](#checking-stepwise-arguments) adds the same review control to M075, M022 and M118. Keep it off the other 117 cases. Check the build without the optional library. Reading the explanation gives no evidence that the learner can apply the method to an unfamiliar case.

## Factor and multiple checks

Run [W28](information-architecture.md#factor-and-multiple) in English, Ukrainian and Russian. Use the independent [six-state table](interactive-models.md#equal-rows-and-multiples) as the expected result.

| Area | Expected result |
| --- | --- |
| Mathematics | On wide and narrow screens, count distinct horizontal rows and match the count to the label. Count the tiles in full rows and outside. Check that the product plus any loose tiles reconstructs the total. Both statements about the factor and multiple hold precisely when the rows use every tile. Compare 27 in pairs and in threes. Check that the diagram includes all thirteen pairs and the loose tile, or nine complete rows of three. Verify that only pairs are used to explain parity. |
| Entry | Find Factor and Multiple through the index. Open each address directly. Check the same comparison under Multiplication without losing the original role highlights or division controls. Search and return still work. |
| Recall | Begin an unfinished C11. Before consent, check the visible and accessible text for leaks on each path. The original Multiple entry is safe and the optional comparison starts closed. Declining preserves the draft. Revealing the word counts as help only for the applicable language and card. Recheck a language switch with a pending recall. |
| Separation | Check that C06 and C15 receive no unrelated cues. Verify unchanged assessed attempts, mastery and review dates. Check the model quantities against the active assessment inventory. The comparison remains available without the optional library. |
| Access | Change both choices using a keyboard and touch. Check focus, selected state, localized descriptions, the loose tile and feedback after a change. Inspect 320 CSS px with 200% text and 44 × 44 CSS px targets. Check the picture without relying on colour. |

## Arithmetic terminology checks

Use the [trainer](information-architecture.md#arithmetic-terminology) in English, Ukrainian and Russian. Run the following checks on the packaged site under its project prefix.

| Check | Expected observation |
| --- | --- |
| Route and return | Enter from Practice, from the operations guide and by direct address. Reload a question. Check that the return link restores focus to the caller when present. |
| Coverage | Exercise each of the 16 positions in both directions. Check the arithmetic independently. Confirm that the selectable numbers are distinct. For division, verify `dividend = divisor × whole-number quotient + remainder` and `0 ≤ remainder < divisor`. |
| Name a number | Identify the target without relying on color. Inspect the accessible prompt for answer leaks. Try blank input, an incorrect position, a correct shared term, a full name in mixed case with extra spaces, and a term from another edition. Check Ukrainian apostrophe variants. |
| Find a number | Distinguish the first and second factors. Confuse the divisor with the dividend, then correct the choice. Use the keyboard to select the whole-number quotient and the remainder in separate questions. |
| Help and completion | A clue keeps the answer hidden. Reveal the answer separately and continue. Finish a round, start another and confirm that the previous response is gone. Check for no new scored attempts, achievements or scheduled reviews. |
| Draft and disclosure | Switch languages mid-answer, then return. Confirm that another edition never shows that draft. With C06 or C11 unfinished, compare a hidden name, a cancelled lookup and a visible protected word. Only the disclosure can mark the matching case helped. |
| Small screens | Check the longest labels and division examples at 320 CSS px and 200% text. Inspect reading order, visible focus, feedback and keyboard navigation through the next question. |

### Varying number size in terminology

Run the [terminology checks](#arithmetic-terminology-checks) against the questions actually delivered. Group them by practice scope, operation family, target role and question direction. A varied source table alone cannot establish that the learner sees both orders.

| Family | Vary this comparison | Preserve this property |
| --- | --- | --- |
| Addition | First and second addends | Their sum is correct. |
| Subtraction | Subtrahend and difference | The minuend equals the sum of those two values. |
| Multiplication | First and second factors | Their product is correct. |
| Exact division | Divisor and quotient | The dividend equals their product. |
| Division with a remainder | Compare the whole-number quotient with both the divisor and the remainder. | For divisor `d`, quotient `q` and remainder `r`, the dividend is `d × q + r` and `0 < r < d`. |

The W39 tables contain 11 rows per family. Walk consecutive rounds of one scope without resetting the sequence. Each target and direction must reach all 11 equations of its family. Use the first themed round to check a [role exchange](information-architecture.md#same-numbers-different-roles) for each family and the first three mixed rounds to check both orders of each comparison.

In the first addition round, look at the two questions that ask the learner to select an addend. One answer must be the smaller addend and the other the larger. Repeat this check for factors in the first multiplication round. A pair of reversed equations can still ask for the larger number twice.

| Scope | Role and direction period | Question period including the operand row | Whole rounds to return to the same starting pattern |
| --- | ---: | ---: | ---: |
| Addition, subtraction or multiplication | 6 | 66 | 11 |
| Division | 14 | 154 | 22 |
| Mixed | 32 | 352 | 176 |

In Mixed, the question pattern repeats before its starting point aligns with the next six-question round. Verify 1,056 questions to include all round boundaries. Compare mathematical content and directions independently of the increasing question IDs.

For each reversible comparison require at least two distinct equations in each order. For each variable role, verify that always choosing the same size rank fails on at least one question. Include all three valid orders for nonzero remainders, `q > d > r`, `d > q > r` and `d > r > q`. Keep every choice distinct and verify the accepted answers and wrong positions separately in each language.

Check examples against the published assessment inventory, including rotated rectangles and equivalent division facts. The illustrative 21 ÷ 7 pair in [A3](site-audit.md#a3--number-size-gives-away-the-role) overlaps the 3 × 7 rectangle in C09-A. Keep it out of new rounds.

Serve W38 and W39 in turn on one loopback origin. Leave an answer unfinished in W38. After changing builds verify the stored round, current question, response and help across reload, language switch and return. Explicitly start a new round and check the new questions. Check that the trainer produces no scored attempt, achievement or review date. Retain the protected-word checks for C06 and C11.

## Language audit

W10 exercises QA09 on the [three-language preview](language-selection.md#working-language-selection). Run `npm run verify` for the packaged client. Earlier browser suites start with an explicitly confirmed English preference. The new tests also exercise a genuinely empty preference store.

| Check | Evidence |
| --- | --- |
| Edition integrity | [Edition tests](../tests/unit/editions.test.ts) verify 45 card variants and both cases per variant. Check local forms, binding to revision and locale, ordered pictures, neutral quantities and missing records. The [review manifest](../content/editions-review.json) pins the development records. |
| First use and return | [Language browser scenarios](../tests/e2e/language.spec.ts) cover a regional preference, no match, a deep link, reload, six switch directions, local drafts and clues, cancellation, delayed responses and failed loads. |
| Help and credit | Cancel the C06 lookup, then repeat and show the entry. Only the displayed word affects credit. Reveal C04 in English and answer it in Ukrainian. Check that the selected response is local and help remains shared. |
| Models and reference | [Supplementary checks](../tests/e2e/language-models.spec.ts) exercise model quantities, response isolation, reference filters, saving a preference and local term recognition. Inspect the [reference view](assets/w10/terms.png) and [narrow Russian prompt](assets/w10/phone.png). |

The project agents reviewed the wording and mathematics for development. Browser accessibility trees and touch emulation do not establish actual speech output or classroom understanding. Native-speaker pilot sign-off, real assistive technology, physical devices and observation with children remain open. Cross-reload learning history and failed attempt writes belong to W11.

## Independent evidence

M1 covers QA03 and QA10–QA13 A. Follow the [worked result rules](spaced-repetition.md#worked-results-and-lab-entry). Check the visible response and the saved decision on the same profile.

| Route | Expected evidence |
| --- | --- |
| Compare P02 A with the learner's frozen work, then answer C05 C. Reveal P02 B, reload and answer P01 A in another tab. | The original comparison can still receive its own self-rating. Both supplied calculations are assisted. The unrelated remainder of two remains eligible before its own disclosure. |
| Open P03 A without revealing. Repeat with a reveal, then both reveals and a change of edition. Enter from Arrays, including a link left open in another tab. | On otherwise clean profiles the first choices in delivery version 3 are C10 A, B and G respectively. Version 2 used D after A and B. A saved draft or an active reservation keeps its case and slot. Revisiting a lesson can itself count as help. |
| Show every Sharing case, reset the model and follow the supported link. Answer twice using **Try another**. | The practice-only note stays visible. Check feedback and confirm that no attempt, date, round position or award was added. |
| Reopen an earlier confirmed worked view, an interrupted comparison and an unrelated draft. Retry the same event. | Preserve source decisions, other languages' cues and existing dates. Only matching calculations lose fresh eligibility. A cached file or bare success is insufficient. Verify one receipt per event. |

Use [the browser routes](../tests/e2e/m1-independent.spec.ts), [older profiles](../tests/e2e/worked-history.spec.ts), [guided Sharing](../tests/e2e/division.spec.ts), [selection checks](../tests/unit/lab-entry.test.ts) and [worked evidence checks](../tests/unit/m1-evidence.test.ts). Keep [learner evidence](stage-5-evidence.md#interpreting-earlier-attempts-after-m1) separate.

## Early contrast checks

For M2 use clean and returning profiles in English, Ukrainian and Russian. These are technical acceptance checks. Keep learner observations separate.

| Coverage | Exercise | Expected result |
| --- | --- | --- |
| QA04–QA10 | Compare [direct delivery](../tests/e2e/m2-order.spec.ts), [the queue](../tests/unit/review-cases.test.ts) and [older runs](../tests/unit/m2-order.test.ts). | The [new orders](learning-cards.md#early-contrasts) expose all cases once on a clean path. Skip disclosed work, keep reservations and resume older drafts in their original order. |
| QA05, QA08, QA09 | Tap the upper and lower C01 groups, then select by keyboard. Inspect [both C09 alternatives](../tests/unit/m2-claims.test.ts) in each case. | Named answers and diagrams agree. A fixed region or choosing the statement that starts with the smaller value cannot solve the full set. |
| QA04, QA05, QA12 | Try the [Sharing predictions](../tests/e2e/lesson-contrast.spec.ts) in the lesson, after C04 and after completing P02. | Neither the choice of whether to stop nor the number of rounds alone earns positive feedback. Check each amount, loose count and announcement. |
| QA05, QA09, QA12 | Check the [C14 and P03 follow-ups](../tests/e2e/m2-predictions.spec.ts) and [prediction logic](../tests/unit/m2-predictions.test.ts). | Require a reason and a counterexample for C14, and a count and reason for P03. Verify fresh tray selection, gap versus surplus, selected-language feedback, reload and unchanged receipts and review records. |

## Term recall and instructions

**M3 · QA03, QA05, QA09.** Inspect one complete edition at a time. Check C05 B against a full round on four plates. A correct C10 decision must account for both empty places and spare tiles. Try C13 ticket cases with each class alone, both and neither qualifying. Confirm that the question permits all four answers.

- Check all [reviewed forms](../tests/unit/m3-terms.test.ts) on C06, C11 and C15 in each language. Include capitalization, repeated spaces and one final full stop. Reject extra punctuation, unrelated words and forms unique to another edition. Preserve prior help and earlier misses.
- In the [packaged client](../tests/e2e/m3-terms.spec.ts), inspect the entry link, accessible prompt, field, picture, clue and feedback. Keep the requested term hidden until help or feedback supplies it. With an empty field or a numeral, check the local reminder, focus, unchanged draft, absence of a solution request and unchanged review history. Test a glossary return and a fresh independent answer separately.
- Restore an earlier draft, reserved case and confirmed outcome. Verify the current wording, original attempt revision, assistance, exposure, language and due date. Include a pre-update worked result that still rules out independent credit.
- Record finding a quantity, naming it and explaining a decision on [separate occasions](pilot-observation.md#record-separately-for-each-visit). Leave unavailable learner observations open.

## Explaining a decision

**M4 · QA07–QA09, QA12–QA13.** Check [the teaching quantities](interactive-models.md#explaining-a-prediction) in English, Ukrainian and Russian separately. Use keyboard, touch and reduced motion. At 320 CSS pixels with double text, inspect focus, wrapping and access to every action.

| Area | Evidence to collect |
| --- | --- |
| [Sharing and Arrays](../tests/e2e/lesson-contrast.spec.ts) | Check all four loose groups and three supplies. Inspect the hidden state after the first decision. Replay 8 → 4 → 0 and back. Compare each board, equation and description. Distinguish a gap from a spare without color. Check [both conditions](../tests/unit/m4-reasoning.test.ts) even for two negative predictions. |
| [Digits](../tests/e2e/m4-digit-proof.spec.ts) | Verify both predictions precede unpacking, complete groups leave the correct units, the zero place remains visible and the two final counts agree with the notation. Ask for a reason before the pair options. |
| [P02](../tests/e2e/m4-reflection.spec.ts) | Compare a bare answer, partial work, a complete reason and paper. Check both marks separately, pause, edit and return. Confirm [independent draft state](../tests/unit/m4-self-check.test.ts), the visible method and one outcome only on explicit save. |
| History | Reopen an older comparison. Inspect current profile, language, attempts and dates. Preserve observed help and equivalent solved cases. Check unchanged round position and awards after optional actions. |

Record [independent transfer](pilot-observation.md#transfer-after-an-explanation) separately from technical checks. Real learner, device and assistive technology coverage remains open.

## Review and recovery

W11 covers QA10 and QA11. Use [the Stage 6 scenarios](spaced-repetition.md#acceptance-checks) as expected results. Capture the policy version, starting records, clock and time zone with each decision. Keep synthetic fixtures, local browser results and hosted checks distinct.

| Check | Evidence to collect |
| --- | --- |
| Shared queue | Compare Today and Review in the same profile. Resolve a pending save before resume, then offer due reviews in date order. Check ties, a blocked edition, no history and nothing due. Retain the full catalogue. Opening either view must never spend a slot. |
| Calendar | Reproduce the [dated journey](spaced-repetition.md#worked-learner-journey). Check early and late work, an assisted answer, a miss, the 30-day plateau, midnight, a daylight-saving boundary and travel. Recover a delayed write using its original study date. |
| Round and retry | Rank eight due skills ahead of new work. Stop at six committed answers or earlier by choice. With no reviews, offer at most two new skills. Pause and reload after one intervening skill. A second distinct skill permits one automatic fresh retry. A repeat save adds nothing. Test another miss on the last answer. |
| Language and recall | Supply a word, switch languages and return. A new round cannot clear the [word cue](spaced-repetition.md#protecting-recall). Check two distinct qualifying skills in that language and the next-day alternative. Keep a shared mathematics case assisted across equivalent editions. |
| Fresh cases | Inspect the actual published pool per skill and language. Allow for a first check, one fresh retry and four later reviews beyond teaching. Use a fresh case for early practice and verify that it cannot be reused independently when due. Exhaust the pool, preserve the date and restore availability with a new reviewed group. |
| Save boundaries | Fail before staging, during commit and after commit. Verify the in-memory warning, recoverable pending event and known result respectively. Race two tabs at one position. Inspect one attempt, one schedule change and at most one consumed slot. A deliberate resubmission uses a new ID. |
| Compatibility | Retain a confirmed W10 language. Separately upgrade a [synthetic schema 1 profile](data-model.md#w11-browser-store) with pending work. Check a failed upgrade without clearing history. Verify that a stale tab cannot replace newer progress. |

Use the packaged client for reload, keyboard, touch and narrow-layout checks. Report actual results, unsupported modes and case shortages explicitly. Browser emulation cannot establish whether children understand the return dates or find the pace manageable.

### W11 local evidence

The [calendar tests](../tests/unit/review.test.ts) exercise policy 1 with a controlled clock. The W11 [case inventory](../tests/unit/review-cases.test.ts) covered six distinct groups per skill, 90 cases per edition and eight new C04 images. See the [Stage 4 checks](#stage-4-contrast-checks) for the expanded supply. No collection sources are used.

The packaged Chromium checks cover the following paths.

- [Progress and recovery](../tests/e2e/progress.spec.ts) aborts native writes before staging and during commit, reloads at commit, races two tabs, retries one event, and checks migration rollback. It also checks the assisted C04 date and the early C05 answer followed by an independent due answer.
- [Review rounds](../tests/e2e/review-round.spec.ts) preserves a C12 miss and a C05 draft across a synthetic schema upgrade. Pausing and reloading before C06 keeps the original round. The fresh C12 retry appears after the second distinct intervening skill. The suite also checks a retired C04 revision and a Ukrainian prompt that supplies the C15 term.
- The [working Today screens](spaced-repetition.md#working-today-screens) were captured with synthetic data. At 320, 360, 768 and 944 CSS px the review queue fit the viewport at normal and double text size. A separate local run exercised the Pages smoke script against the packaged preview with the local revision marker.

No device sync, classroom observation, physical-device testing or screen-reader listening session is implied. Assess pilot pacing with children before extending the review horizon.

## Practice and Challenges

W12 covers QA12 with the original [Garden club set](problem-practice.md#garden-club-walkthrough). Run the [Stage 7 scenarios](problem-practice.md#acceptance-checks) in Ukrainian, Russian and English. Record the revision, locale, entry route, case and starting history for each trial.

| Check | Expected result |
| --- | --- |
| Catalogue and set | English **seeds** finds P01 and P02 only. A solution-only word finds nothing. Opening the full set restores all three entries. Check the local query, filters, order, scroll and return focus. |
| Deferred material | Verify both cases of each problem in each edition. Open P02 and P03 directly and inspect the shared context once per view. Reject stale, missing or foreign uses. A failed required figure blocks assessment and keeps the response until retry. |
| P01 | Check figure order and zoom focus. Enter 3 without submitting, read R2, return, enter 2 and submit. Expect one assisted result on the remainder skill. Check blank, malformed, long and padded counts separately from a valid zero. |
| P02 | Resume a set draft through Challenges. Compare typed and paper work. Test cancel, all three ratings, prior help and edits after comparison. Only explicit confirmation records one self-assessment. Inspect the declared choice, recorded help and effective outcome separately. |
| P03 | Test the capacity and fit controls together. A 3 × 6 frame holds 18. For supplies of 17, 18 and 19 the fit decisions are No, Yes and No. Missing input creates no attempt. A wrong pair contributes one miss. |
| Shared history | Reveal C10 A before P03 A and repeat with B. Preserve assistance across languages and reloads. Practice must leave an open guided round's budget unchanged. Retry a delayed save under its original event ID and attempted language. |

Check the six static entries under the project prefix, including refresh. Record keyboard and touch outcomes, figure reading order, 200% text and 320, 360, 768 and 944 CSS px layouts. Keep real-device, screen reader and learner observations separate from browser emulation.

### W12 local evidence

The [publication checks](../tests/unit/problem-publication.test.ts) verify the six authored cases per edition, including the shared context, figure order, labels, dependencies and asset hashes. The [problem checks](../tests/unit/problems.test.ts) cover exact counts, self-assessment, combined decisions, search and challenge selection. The [Chromium scenarios](../tests/e2e/garden-practice.spec.ts) exercise the packaged routes, keyboard return, picture recovery and zoom, language changes, shared C10 assistance and recovery after an interrupted submission.

These screenshots show the packaged English client with synthetic input. The first example keeps both seed packs before the pots. The second keeps the learner's response visible during comparison.

| Practice | A problem in the set |
| --- | --- |
| [Browse the three tasks](assets/w12/catalogue.png) | [Read the two figures in order](assets/w12/five-pots.png) |
| [Compare a written explanation](assets/w12/compare.png) | [Read a hint at 360 CSS px](assets/w12/phone.png) |

Browser checks use local test profiles. They do not measure learning outcomes or replace observation with children and assistive technology.

## My progress

W13 covers QA13 A. Use [the worked example](progress-and-motivation.md#worked-example) to distinguish the simulated calendar from actual learner observations. The [complete scenarios](progress-and-motivation.md#acceptance-checks) include practice-only word exposure, a return from review and a failed save.

| Evidence | What to check |
| --- | --- |
| [Learning Engine tests](../tests/unit/skill-progress.test.ts) | Confirm application order, the first qualifying event per achievement, local word histories, the complete 1–5 May example and the number of eligible skills before the round limit. Rebuild stale summaries without resubmitting an answer. |
| [Skill journeys](../tests/e2e/skill-progress.spec.ts) | Follow an independent answer through an early attempt and a due review. Compare a P02 self-check with automatic evidence, interrupt a write and test recall before and after a word cue. Inspect keyboard return and the two most recent attempts. |
| [Map and session checks](../tests/e2e/progress-map.spec.ts) | Keep lesson review within the selected lesson across reload. Try a blocked picture, browser Back, a second tab and an outdated review date. The overview, Today and the next committed interval must agree. |
| [Served client checks](../scripts/smoke.mjs) | Visit and refresh the overview and all 15 opaque skill routes under the project prefix. Check for neutral labels, the absence of fabricated history and a link to the lesson. Run hosted checks only against the deployed SHA. |

For the two-tab check, start with an empty map. Confirm the independent C05 answer in the other tab and wait for its receipt before closing that tab. On returning, check that exactly one achievement for C05 appears with its date. Repeat the check after reload. A focus event alone only requests a refresh.

### W13 local evidence

These Chromium captures use newly created local test profiles and a simulated calendar.

| View | What the learner can see |
| --- | --- |
| [First visit](assets/w13/start.png) | A first lesson and three open topics, without invented achievements. |
| [Sharing map](assets/w13/map.png) | A self-check with help is ready to revisit. The independent calculation keeps its own date. |
| [Self-assessment](assets/w13/self.png) | A declared choice and self-check label without the original response. |
| [Skill history](assets/w13/history.png) and [phone layout](assets/w13/phone.png) | Two confirmed dates, the 11 May return and two different achievements for one skill. |

Browser emulation covers keyboard, touch, reduced motion and narrow layouts. W14 still requires actual device, assistive technology and learner observations. No simulated date establishes retention.

## Experience regressions

Run `npm run verify` on the candidate. The [original audit](experience-audit.md) remains evidence for W14. Use fresh browser profiles for the following checks.

| Coverage | Packaged or unit check | Expected result |
| --- | --- | --- |
| QA03, QA05, QA08, QA09 | [C07 in three editions](../tests/e2e/c07-order.spec.ts) and [queue order](../tests/unit/review-cases.test.ts) | Check the same two claims, tile counts, spoken groups and equation across A, B, D, C, E, F. The loose counts are 0, 2, 3, 0, 0, 1. Retry D and reload E after the draft save completes. Check F's singular wording. Verify C01, C09 and C10 also break the alternating pattern. |
| QA09, QA10 | [W14 drafts](../tests/e2e/c07-upgrade.spec.ts) and [active reservations](../tests/unit/review.test.ts) | Preserve the decision by ID, original receipts, prior assistance and the old C to D to E continuation, even on a language switch. Never copy a selected response into a new language. Reject mismatched checks and cases. |
| QA02, QA06, QA12 | [Dialog focus](../tests/e2e/dialog-focus.spec.ts) | At 320 × 480 with 100% and 200% root text, keep the full focus outline inside the viewport and dialog on entry, after Pause finishes saving, and through Tab and Shift+Tab. Escape restores the opener. Cancellation keeps drafts and independent eligibility. |

Repeat with a physical phone and a screen reader. Check that the diagram describes one spare tile on F, content stays in the selected language and the dialog announces its purpose and focused action. Record device, software, edition and result separately.

### Stage 2 return checks

The [date and receipt checks](../tests/e2e/progress.spec.ts), [tab and round checks](../tests/e2e/return-queue.spec.ts) and [language transitions](../tests/e2e/language.spec.ts) cover the [Stage 2 release](pilot-readiness.md#stage-2-publication). Repeat the [recorded sequences](experience-audit.md#reproduced-behavior) with separate synthetic profiles. For the two-tab check, both tabs share one profile. Record the revision, language, study dates and confirmed attempts for each run.

| Coverage | Exercise | Expected result |
| --- | --- | --- |
| A1 · QA10–QA13 A | On 1 May solve P01 A independently with 2. On 2 May use a clue and submit 3 on C05 A. Reopen P01, reload and switch languages. Repeat with a pending save and a later miss on a fresh case. | Once confirmed, P01, C05, Today and skill s05 agree on 3 May. Keep the original 1 May outcome, method and award. While saving, keep the last confirmed schedule. A miss replaces the date with a retry. |
| A2 · QA10–QA11 | Keep Today or Review open in A. Confirm C05 A with 3 in B on 1 May. Close B and return to A on 4 May. Exercise focus and visibility changes separately, then repeat during a local write and with a pending event. | A shows C05 due without a reload. The single committed attempt changes the schedule once. A late read cannot overwrite an edit or dismiss a pending save. |
| A3 · QA10, QA13 A | On 1 May solve C05 A and C12 A with 3 and 5 respectively. On 4 May start Sharing from My progress and submit 0 on C05 B. Visit Today, Review, the map and skill s12. Repeat with pause, reload and a waiting retry. | Digits still counts as ready. No guided action starts C12 until the Sharing round ends. Ending it makes C12 selectable in a new round. Preserve the budget and retry gap across navigation. Separate practice uses no round slot. |
| A4 · QA09–QA11 | Start a partial C06 answer, go to Learn, change language and open Terms and rules. Test all six directions and switch back. Also test a local unfinished check after a clue, a direct link, cancellation, a failed load and a successful reveal. | A foreign draft causes no warning or diversion. The original draft returns intact. A real disclosure warns first. Cancel restores the caller and adds no help. A failed load supplies no word. Displayed words protect local recall even when no draft exists. |

### Stage 3 entry and layout checks

The [local Chromium comparison](stage-3-comparison.md) records the measured changes. Repeat the [A6 and A7 comparisons](experience-audit.md#visual-hierarchy-and-navigation) in each language at 320 × 640, 360 × 744, 768 × 944 and 944 × 720 CSS px, with 100% and 200% root text. Wait for fonts and layout to settle. Capture the initial viewport and the focused response separately. Compare the positions of the heading, diagram, labelled field and Check. Inspect horizontal overflow, keyboard order, visible focus and 44 × 44 CSS px targets.

| Coverage | Exercise | Expected result |
| --- | --- | --- |
| QA02, QA04 | From a fresh profile, open Sharing from Today and empty Review separately. Repeat from Learn, the topic and a direct URL. Use in-page Back and browser Back. | Each first lesson link takes one action and starts no round. Return restores the known caller, scroll and invoking link. A direct entry has a useful parent. Pending saves, resumes and due work retain priority. |
| QA04, QA06 | At 360 × 744 and normal text, open Learn. Try all four Sharing section jumps, both featured actions and the practice list. Return from help with a draft. | Terms and rules is in the first Learn viewport. Focus follows each jump. The model and draft survive. C04 asks when to stop, C05 asks how many are left and all six cards are reachable. |
| QA02, QA06, QA08 | Focus the C05 field with tools closed. Open them, move an orange by keyboard and touch, cancel a selection, collapse, reopen and reset. Try a blank and a valid zero separately. | At 360 × 744 and normal text the whole board, label and field fit together at one scroll position. At 320 px with double text the field stays reachable and the same board is a short jump away. Preserve the typed answer and help. A move never grades or fills the field. |
| QA06, QA08, QA09 | Open each [reference example](language-selection.md#reference-examples), show its guided step and switch languages. Repeat with unfinished C06, C11 and C15. Inspect prompt text, descriptions and the accessibility tree. | The step changes no attempt, date, award or round position. Protect disclosed words in their own language. Recall prompts omit the answer and study markings. Check cancellation, failed loads and return focus. |
| QA02, QA08 | Compare C07 in grayscale before selection, after selection and with keyboard focus. | The idle boundary reaches 3∶1 on adjacent surfaces. Native radio, selected state and focus remain distinct. Retain the Stage 1 choice and ordering checks. |

Physical phone checks with the software keyboard open, listening with a screen reader and observing where a learner would tap remain outstanding. Record these separately from browser geometry.

### Stage 4 contrast checks

The [Stage 4 design](improvement-plan.md#4-test-understanding-with-contrast-cases) has a [local comparison report](stage-4-comparison.md) and a [publication record](pilot-readiness.md#stage-4-publication). Repeat the checks in Ukrainian, Russian and English using synthetic profiles. Record the revision, locale, case, help and confirmed outcome. Inspect text, pictures, keyboard operation and accessible descriptions before and after each reveal.

| Coverage | Exercise | Expected result |
| --- | --- | --- |
| QA03, QA05, QA09 · C11 | Check A–F. Request the English clue on A, C and E. Try the reviewed local term, a foreign term and an unrelated word. | The clue points to the row count and row length without revealing the word. Accept the active edition’s term only. Reject “divisor” in English. |
| QA05, QA10 · C05 | Share 11 among four. Submit 2, retry after the feedback and compare with a separate run entering 4. Check blank input and zero. Use 10 among four as a separate grading fixture. | Entering 2 records a miss and prompts a comparison without revealing 3. A correct retry with help stays assisted across reload and language change. Entering 4 gives a generic retry. A blank earns no attempt. For 12 among four accept 0. For 10 among four accept 2 even though it also equals the quotient. |
| QA07, QA08, QA12 · Sharing | With four plates of four, predict and explain the stop decision for 3, 4, 5 and 8 loose oranges. | Respectively 0, 1, 1 and 2 additional rounds leave 3, 0, 1 and 0 outside. Four loose oranges allow exactly one round. The last arrangement has six per plate. Keep C04’s original checks and P02’s self-assessment. |
| QA07, QA08 · Arrays lesson | Compare 7, 8 and 9 tiles with the same 2 × 4 frame. | Capacity stays 8. Show one gap, an exact fit and one spare respectively. Keep the 3 × 5 checks separate. |
| QA05, QA07, QA08 · C10 | Present G, H and I with 14, 15 and 16 tiles. Submit one field, then both. Compare the [frame and explanation](interactive-models.md#card-visibility). | Each product is 15. Expect No, Yes, No with one gap, exact fill and one spare. An incomplete pair keeps the entered field and creates no miss. A complete response yields one outcome. |
| QA07, QA08 · Digits lesson | Predict the sum for 356. Compare 234 and 264, 244 and 254, then 324 and 334. | The sum is 14. The pairs give 9 and 12 (both), 10 and 11 (neither), then 9 and 10 (first only). |
| QA03, QA05, QA08, QA09 · C13 | Check the ticket cases G–J using the [planned quantities](improvement-plan.md#4-test-understanding-with-contrast-cases). Reject a conclusion based only on the last digit. Inspect prompts, choices, clues and solutions for recall terms. | Expect both (9, 12), neither (10, 11), first only (9, 10) and second only (11, 12). Keep the sums hidden until explanation. No new recall cue comes from the ticket text. C12 still includes zero, C14 retains its last-digit claim and C15 shows the sum while hiding its name. |
| QA10–QA13 A · Continuity | Restore a [revision 1 C11 draft](data-model.md#stage-4-compatibility) with help and an active review position. Exercise model exposure, a hint, a miss, a fresh retry and delayed review. Reveal C10 A or B and open the matching P03 case, then reverse the order. | Keep the local draft, help and position. Never present the stale clue. Reject mismatched identities. Preserve shared exposure across equivalent cases. Reaching the end of the supply holds the due skill. A fresh addition restores eligibility without resetting the date. |

In all three lessons, expand the optional comparison and answer. Check that the explanation follows immediately. Confirm that no attempt, award, review date or round position changes. Verify 97 card cases per edition and 15 stable skill targets. Check that the added cases follow the original groups in practice and scheduled review when eligible. Keep the intervals of 3, 7, 14 and 30 days. Review each changed edition and its content pins. Internal review and browser checks cannot establish transfer or delayed recall. Use [QA13 B](#pilot-review) for those observations.

## Arrays and Digits audit

Run `npm run verify` for the packaged English preview. The [W09 walkthrough](interactive-models.md#working-arrays-and-digits-labs) links to the live routes and shows the production build.

| Area | Evidence and expected behavior |
| --- | --- |
| QA06 C | [Practice and return](../tests/e2e/model-practice.spec.ts) covers pause, help, working marks, an unanswered fit decision, a typed zero and restoration of the original model. [Inventory](../tests/e2e/inventory.spec.ts) and [Sharing](../tests/e2e/division.spec.ts) cover blank versus zero, C10 partial responses and manual C05. |
| QA07 arithmetic | [Arrays](../tests/unit/arrays.test.ts) covers 666 legal arrangements, turns, pairs, empty positions and invalid inputs. [Digits](../tests/unit/digits.test.ts) covers all 1,000 numerals and checks the remainder against direct division. [Content checks](../tests/unit/models-content.test.ts) bind both starts to the reviewed English record. |
| QA07 interaction | [Model checks](../tests/e2e/models.spec.ts) exercise a pending row count, two turns, the 17/18/19 boundary in a 3 × 6 frame, 132 → 142 → 162, clearing a leading digit, zero, rapid changes, Replay, Compare and Reset. An explored case cannot earn independent credit after Reset or transposition. |
| QA08 disclosure | [Visibility checks](../tests/e2e/visibility.spec.ts) compare each of the 15 English A prompts with its clue and explanation. Check visible text and the browser accessibility tree with grayscale, touch emulation, keyboard and reduced motion. C12 withholds the sum. C15 shows the sum and withholds its name. |

Inspect the [spares](assets/w09/arrays.png), [empty place](assets/w09/frame.png) and [digit comparison](assets/w09/digits.png). Check the narrow view at 320 CSS px and double text size. Browser automation checks the semantics sent to assistive technology. A real screen reader session, physical device tests and observation with children remain open.

## Division audit

W08 implements the division portion of QA07 in the [Sharing lab](interactive-models.md#working-sharing-lab) and the independent C05 view. Run `npm run verify` for the packaged client. The [browser checks](../tests/e2e/division.spec.ts) exercise the existing project-prefixed lesson and review entries.

| Area | Evidence and expected behavior |
| --- | --- |
| Domain and ownership | [Math tests](../tests/unit/division.test.ts) enumerate all 150 total and plate combinations and reject invalid or inconsistent arrangements. [Publication tests](../tests/unit/division-content.test.ts) check the review record, C05 givens, deferred solutions and agreement with the Math Engine. |
| Guided and free exploration | Move through 12–16 with three plates. Check both directions across 14 and 15. Two rapid additions from 14 settle at 16. Check 0, fewer oranges than plates, 23 and 24 on six plates and [24 on one plate](assets/w08/dense.png). |
| Interruption | Pause the browser clock during 14 to 15. Final badges, accessible plate counts, equation and result must wait for the full round. Reset immediately and advance the clock. Only the original 14 may remain. Reduced motion presents a still comparison. |
| Manual work | Give and remove a single orange, test unequal plates, then give full rounds. In a separate frame inspection, placing fruit on plate 2 and then plate 1 kept the fruit already on plate 2 stationary. |
| C05 | Use taps or the keyboard. Escape cancels a pending choice. Preserve the field, working picture and hint through a lesson visit. Reset the picture without erasing help. Only Check grades the field. |
| Freshness | After 11 on four plates, the same response from Review is assisted. The lab offers 12 on four plates as a fresh case. After both distributions have been shown, Reset still offers guided practice. |

The local Chromium layout check covered 320, 360, 768 and 944 CSS px at normal and double text size for the lesson and C05. The captures show the [starting view](assets/w08/start.png), [complete round](assets/w08/round.png), [hand-built arrangement](assets/w08/manual.png) and [independent card](assets/w08/check.png). These checks do not establish comprehension or real screen reader behavior. Physical device and child walkthroughs remain open. W09 covers the other model families and QA06 C.

![Sharing lab at 360 CSS pixels](assets/w08/phone.png)

## Delivery checks

Use the [deployment contract](deployment.md) across work items. Record the tested SHA, run and evidence for each applicable check. Keep these delivery results separate from the QA01–QA14 learning and import scenarios.

| First required | Exercise | Pass condition |
| --- | --- | --- |
| W01 CI | Run a passing PR, then introduce a controlled failing check on a test branch. Exercise a failed main gate in an isolated rehearsal and verify a normal main push separately. | PR reports checks without deployment. A failed gate prevents upload and publication. Main verifies its own SHA. |
| W01 CD after activation | Publish a passing main revision. Exercise a superseded run and a stale revision marker in a controlled rehearsal. | Only the current approved branch can deploy its tested artifact. The recorded URL serves the expected SHA. An older rerun cannot replace it. A stale response fails the smoke check after bounded retries. |
| W03–W04 | Omit a required picture in a test package. Directly open and refresh Sharing and C04 under the project prefix. Request an invalid card and nonexistent image. | Bad package fails validation. Published paths end in 200 with correct content, invalid direct paths and missing media return 404. A valid asset decodes. Repeat on Pages. |
| W10–W11 | Check editions, an unavailable local variant, a retained draft and a database upgrade using synthetic history. | No fallback or double submission. A previous client incompatible with the new store requires a forward fix. |
| W14 | Rehearse a bad release and recovery in a controlled copy. Verify the actual release candidate on Pages. | Record the last good revision, chosen recovery, new tested SHA and hosted checks. No forced reset or clearing of learner data. |
| W37 | Exercise the [newer activities](#checking-newer-activities) with the deployed revision. | The sample passes on the verified client. Rehearsals reject a missing activity, incorrect picture and mismatched revision. |

A test run against a local directory cannot satisfy a hosted check. Keep the missing evidence open if Pages is unavailable. Use isolated rehearsals for intentional failures. Never break the public site to demonstrate a failure.

### Checking newer activities

Use a new English browser profile and a known revision. Keep the existing coverage. Check the [two guides](information-architecture.md#visual-arithmetic-guides), compare 27 tiles in groups of two and three and observe 13 pairs with one left and nine complete triples. Open a terminology exercise. Act on a puzzle and verify the resulting change.

For [mixed sets](#mixed-library-set-checks), combine `patterns` and `geometry` and advance two sets. Open M101 in position four of four. Type `09` without submitting. Wait for save confirmation, reload and verify the same problem, position and draft. Inspect its actual drawing and accessible description against the expected problem. The existence of an image alone cannot establish ownership.

Rehearse faults only on loopback. A wrong served revision, an absent required activity and a missing or substituted illustration must each fail for the intended reason. The normal check requires the library. Test intentional omission using a separate local build, check that the other activities work and keep that package out of publication. Repeat the positive test in Actions mode on the same local build. Its missing library link must fail the check before deployment. Record duration against the 15-minute publication job. A local run against a published revision does not constitute a new deployment.

## Phased evidence

A partial pass covers only the named part. Keep the parent QA row open until all parts are evidenced. Use the [screen coverage table](information-architecture.md#navigation-studies) for route owners.

| Part | First evidence | Required observation |
| --- | --- | --- |
| QA06 A | W05, repeat W06 | On C04 an absent choice requests input. Select, pause, open R2, return and check the same choice, clue, focus and ordered figures. A correct answer after help is assisted. |
| QA06 B | W07 | On static C05, blank requires input and zero can be correct. On C10 omit either control in turn. Keep the supplied field and record no attempt. |
| QA06 C | W09 | Repeat with interactive controls and keyboard. Independently verify the 17, 18 and 19 exact-fill cases for an 18-cell frame. |
| QA13 A | W13 | Verify computed labels, dates, methods and awards with deterministic histories and browser traces. A copied word earns no award. |
| QA13 B | W14 | Observe whether a child can explain what changed and where to stop. Record genuine delayed recall separately from clock simulations. |

### Regression cases from the handoff audit

- **QA01.** Check that each role file parses, its name matches its filename and the [role table](implementation-agents.md#responsibilities) agrees with its model and effort. Verify each referenced document and study exists. Report live role discovery separately.
- **QA03 and QA09.** Run the [twelve-definition C06 example](data-model.md#answer-resolution). Reject duplicate, missing, foreign and stale answers. Switch with an edited plate count and numeric answer. Only the scene control follows the learner across languages.
- **QA09, QA10 and QA13.** Supply the word in C01. Open C06 immediately, reload, change languages and return. Verify no independent award. Count two distinct eligible skills, then test a fresh C06. Repeat with a glossary reveal, a duplicate event, a new round and the next day.
- **QA10 and QA12.** Reveal C10, open equivalent P03 from Challenges and repeat after a cosmetic revision. Preserve assistance. Exhaust the fresh pool, then add a reviewed case. Check that the original date survives and the new case can qualify. Run the exact-fill table in all three languages.
- **QA11.** Verify stale tabs cannot double-count intervening skills. A failed preference save must not overwrite the last durable setting. Test recovery of help and exposure independently of a draft.

## What counts as complete

- **Documentation** — Run QA01. Keep internal links relative and the project text in English. A proposed screen, route, range or criterion remains labeled as such. Inspect the staged paths for accidental code, generated helpers or collection files.
- **Implementation** — Use the commands documented by W01 for the relevant build, type checks, tests and browser workflows. A change to a mathematical result requires deterministic tests. A user-visible change requires inspecting the affected state, including failure and return paths. Record skipped checks with reasons.
- **Pilot release** — Require evidence for the affected scenarios in the release build. Block release on wrong math, incorrect scoring, data loss, an answer leak, mixed languages, a missing essential figure or an inaccessible required action. Record lesser issues with impact and a retest plan.
- **Import** — QA14 is a separate acceptance decision. A passing pilot does not authorize collection work.

## Divisibility practice

In the [D3 keyboard and touch check](../tests/e2e/divisibility-lab.spec.ts), correct an extra digit after the second retry. For `24?2` and divisor 6, verify the selected digits 1, 4 and 7 before reload, in the saved draft and on return. A global ready indicator can still describe the previous selection. Verify the corrected selection before using that indicator.

Check the [workbook](problem-practice.md#divisibility-practice) in Ukrainian, Russian and English. Use clean profiles and a synthetic profile containing version 1 work. Retest D1–D10 alongside [recovery and layout](#workbook-recovery-and-layout), [explanations](#workbook-explanations), [round compatibility](#better-rounds) and [lesson paths](#lesson-path-checks). Record results against the tested revision.

| Area | Required check |
| --- | --- |
| D1 generation · QA03, QA05 | Across 24 divisor selections, five activities and three levels, reproduce six distinct questions from a seed. Compare consecutive rounds. Inspect the distribution by position across seeds. Check that positions no longer predict a repeating 2, 1, 3 match count or fixed opening increases of 1 then 0. Check the level-specific gaps and number ranges. Include legal completions and worked values when checking separation from teaching examples. |
| D1 answers · QA05 | Compare [rule arithmetic](../tests/unit/divisibility.test.ts) with exact division from 0 through 9,999 and on generated five- and six-digit values. Enumerate legal digits independently, including linked gaps and a forbidden leading zero. Check one valid digit, a missing selection, an extra selection, the full set and the smallest increase, including zero and the combined tests for 4 and 6. |
| D1 recovery · QA04, QA11 | In the [practice flow](../tests/e2e/divisibility.spec.ts), switch levels, start another round and swap back. Reload and verify the same prompt, option order, position and draft. Restore an original version 1 position and answer before starting a new round. Verify that generated questions never inherit old drafts. |
| D2 reasoning · QA03, QA09 | Inspect all 16 rules, including zero-padded endings, the repeated reduction for 7 and a nonzero multiple of 11 as the alternating difference. Compare the picture, accessible description, arithmetic and verdict. Check each group member separately and return to the combined task with its original conditions. |
| D2 interaction · QA02, QA12 | Follow `tests/e2e/divisibility-lessons.spec.ts`. Check keyboard focus, touch, reduced motion and 320 CSS pixels at double text size. Keep the prediction result hidden until a choice. On return, preserve the exercise, draft and hint. Test entry from Practice and the Digits lesson. |
| D3 · QA03, QA05 | For all eight groups, enumerate the legal digits for each divisor independently and compare the intersection. Check a three-divisor case, linked gaps and a leading gap. Every question must have a solution. In `24?2`, verify that 4 survives the test for 6 alone. A selection of just 1 and 7 is incomplete for either divisor alone and correct for the intersection. Match each elimination to its explanation. |
| D4 · QA03, QA05 | Across 24 selections and three goals, enumerate distinct legal arrangements independently. Check repeated copies, an omitted or reused tile, leading zero, a valid but nonoptimal number and a false impossibility claim. With 0, 1, 1, 2 the counts for 4 then 6 must go from 9 to 2 to 0. Verify the smallest and largest whenever a solution exists. |
| D3 and D4 · QA04, QA11 | For each level, reproduce six questions from a seed. Verify the four-, five- and six-digit widths and separation from D2 examples. Vary the seed and check that D4 mixes possible and impossible tasks at varying positions. Leave a partial set or tile sequence. Change tabs, settings and D4 goals, start a new round, switch back and reload. Restore each draft on its original question. Preserve earlier Practice work. |
| D3 and D4 · QA02, QA12 | Enter from Practice and the Digits lesson. Check keyboard and touch at 320 CSS pixels with double text. Complete a task without dragging or relying on color. Verify that controls and accessible text keep solutions hidden until feedback. Check the return path. |
| D5 arguments · QA03, QA05 | Check each step and method independently. Include a true conclusion with a faulty argument. Require the first error or the sole sound method and its matching reason. A first selection opens reasons without giving a verdict. Reject a correct choice paired with a wrong reason. |
| D5 counterexamples · QA05 | Check 1 and 999999 against the claim. Reject empty input, zero, a leading zero, a sign, a decimal point, whitespace, non-ASCII digits and 1000000. Distinguish a failed premise from a number that meets the premises and confirms the claim. In the first case, reject 6 and 8 for different reasons. Accept both 4 and 12 and explain the submitted value. |
| D5 sets and classifications · QA03, QA05 | Enumerate digits independently, including linked gaps and a leading gap. For `31?2` and 4 the legal digits are 1, 3, 5, 7 and 9. Check an omission, an extra digit and a correct set with a faulty reason. For a divisor `d`, inspect the first `d` positive integers with the required ending. Adding `10 × d` repeats the pattern. Verify the classification and the reason. |
| D5 revisit · QA02, QA04, QA09, QA11 | Check five activities with six fixed cases each. Use keyboard and touch at 320 CSS pixels with double text. Switch cases, activities, tabs and languages, then reload. Recover each draft with the same matched choices or numeric input. Keep errors editable. Check success, reveal and retry separately. Keep the solution out of text and speech before disclosure. |
| D6 generation · QA03 | Replay multiple seeds and verify six distinct numbers with lengths 4, 4, 5, 5, 6, 6. Check all six distinct candidates by exact division. Require one to five matches. Verify that only one proposed rule works in general. For rules based on multiples, compare a full common period. |
| D6 decisions · QA05, QA12 | On 4314 select 2, 3 and 6. Only the explicit next step should ask about 12, without giving a verdict. Choose the test for 3 and 4 together. Check a missing divisor, an extra one, an omitted rule and the rule for 15. That rule also rejects 4314, but 36 passes the test for 12 and fails the test for 15. Verify editable feedback, the six comparisons, distinct reveal and success states and a clean retry. |
| D6 recovery · QA02, QA04, QA09, QA11 | At 320 CSS pixels with double text, use keyboard and touch. Check focus and speech on both steps. Change language and reload with partial choices. Move between questions, start a new round and return to the previous one. Verify each draft, the explanation step and unchanged work on other tabs. |
| D7 rounds · QA03 | Replay several seeds. In each round, check six distinct pairs of total and group size, two in each size range. Include exact, one left outside and one short in varying positions. Check that consecutive seeds share no pair. A later round can revisit an older pair after a swap, with a separate draft. |
| D7 arithmetic · QA03, QA05 | Check all 500 combinations of totals 40–89 and group sizes 3–12. Verify that the full groups and loose objects account for the original total and that the loose objects cannot fill another group. Independently search both directions from the starting total for the first multiple, including a change of zero. For 51 in sixes, both changes are 3. |
| D7 feedback · QA05, QA07 | For 50 in sixes, accept 2, 2, 4. Try swapped changes, 6 left outside, removing 8 or adding 10. Removing all 50 must not earn a message that the groups are full. For 48 in sixes, require three zeros. Check blank fields, leading zeros, signs, spaces, non-ASCII digits and the format boundary at 999 and 1000. Keep drafts editable and withhold the diagram and equations until success or reveal. Match the diagram, equations and speech, including equality at 48. |
| D7 recovery · QA02, QA04, QA09, QA11 | Use keyboard and touch at 320 CSS pixels with double text. Save a partial draft with zero and a blank. Move through six questions, start a new round, switch back, change language and reload. Check all three field values, focus and localized descriptions. Verify distinct reveal and success states, then retry. Check that neither prompts nor worked views expose the words tested by C06, C11 and C15 through text or speech. Confirm that cue history stays unchanged. |
| D8 enumeration · QA03, QA05 | Replay several seeds. For each of six questions, independently scan every integer from the lower through the upper bound. Compare the required ending, each of two or three divisor checks and the complete answer. For ending 4 with divisors 3 and 4, include both endpoints in 1344–1404. The ranges 1344–1403 and 1345–1404 each have one solution. |
| D8 response · QA05, QA12 | Accept 1344 and 1404 in either order for the first question, including a final value still in the field. Keep a malformed entry, a duplicate or 1464 editable on Add and Check. Accept 1320 and 1304 into the list, then flag the wrong ending or failed test on Check. Try an omission. Remove one entry without disturbing the rest. On the second question require **No solutions**. Verify that a blank response is incomplete and that the empty-set choice cannot accompany a listed or pending entry. |
| D8 explanation · QA02, QA09 | Keep the candidate list and results hidden before success or reveal, including in speech. Check 16 rows then 5 in the opening pair. Each step adds ten and each row reports every test. Compare success with reveal, then retry. Check reading order, focus and access by keyboard and touch at 320 CSS pixels with double text. |
| D8 recovery · QA04, QA11 | Leave a list and a partial number in one draft and the empty-set choice in another. Change tabs and language, reload, start a new round and return to the previous one. Restore each draft on its original question. Preserve earlier workbook drafts. |
| D9 stories · QA03, QA05 | Replay several seeds. Check each theme in both directions. Independently search one item at a time from zero change for the first positive total that works in both layouts. Reject mixing sizes. For 50 badges, choose 4 and 6 even though the third option, 5, also divides 60. |
| D9 response · QA05, QA12 | Check all parts together. Verify addition of 10 to reach 60, setting aside 2 to leave 48 and addition of 0 to keep 48. Require the permitted operation even for zero. Accept padded zeros within three ASCII digits. Try blanks, a sign, four digits, reversed fields, removing everything and adding 22 to reach the valid but excessive total of 72. Allow correction. |
| D9 explanation · QA02, QA09 | Keep the worked answer hidden in both text and speech until success or reveal. Verify the units, both diagrams and their equations. Check the first candidate list stops at 60 after rejecting 54, and the next two lists start and stop at 48. Compare reveal with success, then retry. Check keyboard, touch and double text at 320 CSS pixels. |
| D9 recovery · QA04, QA11 | Restore the last tab from each earlier version with the newer keys absent. Leave different partial drafts in two stories. Switch tabs and language, reload, start a new round and swap back. Preserve the selected sizes, operation, both entries and earlier workbook drafts. |
| D10 offer · QA05, QA12 | Submit a complete but incorrect answer in Mixed divisibility tests. Require one reason and a choice to start or skip. Combine errors and verify the priority order (extra, missing, rule). No new offer on blank or incomplete work, success, reveal, reload, another workbook activity or checking an unchanged response again, including after dismissal. |
| D10 arithmetic · QA03, QA05 | On 4314 omit 6 or add 4 in separate checks. Independently divide the new number by all six candidates. Require a match on 6 in the first case and failure on 4 in the second. With the right set, choose the rule for 15 instead of 12. Verify a new number distinct from the original and the feedback example, passing exactly one test. Require two explicit answers. |
| D10 interaction · QA02, QA09 | Try wrong answers, edit, succeed, reveal separately and return mid-task. Verify rules and equations for each row, no early answer in speech and no further offer within the example. Check focus, keyboard, touch and double text at 320 CSS pixels. Return to the unchanged original choices. |
| D10 recovery · QA04, QA11 | Restore an older checked draft without creating an offer. Ignore a stale offer from a different question or answer. Reload and change language and tabs with an offer, partial answers and worked rows. Test each [clearing action](data-model.md#mixed-practice-draft), including moving away and back and swapping rounds twice. Check for one optional record at most, intact ordinary drafts including D9 and no mistake history. |
| All tabs · QA09, QA10, QA13 | Change language with a draft open. Verify the same arithmetic, one language throughout and no exposed term answers. Compare attempts, review dates, scheduled round position and awards before and after practice, reveal, retry and reload. All must stay unchanged. |

Use `tests/unit/divisibility-lab.test.ts` for mathematics, `tests/unit/divisibility-lab-book.test.ts` for round recovery and `tests/e2e/divisibility-lab.spec.ts` for the browser scenarios.

For D5, use `tests/unit/reasoning-arguments.test.ts` and `tests/unit/reasoning.test.ts` for the mathematical cases and `tests/e2e/reasoning.spec.ts` for the workbook interactions.

For D6, use `tests/unit/divisibility-mixed.test.ts` for arithmetic and decisions, `tests/unit/divisibility-mixed-book.test.ts` for round recovery and `tests/e2e/divisibility-mixed.spec.ts` for the two-step interaction.

For D7, use `tests/unit/divisibility-groups.test.ts` for arithmetic and answer checks and `tests/e2e/divisibility-groups.spec.ts` for the workbook interaction. Run `tests/unit/divisibility-groups-book.test.ts` alongside the D6 round checks. Verify that a saved D6 draft survives a D7 round swap and that starting a new round after a swap advances the seed.

For D8, use `tests/unit/divisibility-solutions.test.ts` for enumeration and answer checks, `tests/unit/divisibility-solutions-book.test.ts` for saved rounds and `tests/e2e/divisibility-solutions.spec.ts` for the workbook interaction.

For D9, use `tests/unit/divisibility-stories.test.ts` for the story conditions and minimum changes and `tests/e2e/divisibility-stories.spec.ts` for the workbook interaction.

For D10, use `tests/unit/divisibility-followup.test.ts` for arithmetic and decisions, `tests/unit/divisibility-followup-book.test.ts` for recovery and clearing, and `tests/e2e/divisibility-followup.spec.ts` for the optional exercise and return.

Keep physical device checks, screen reader use, human editorial review and evidence of [transfer](pilot-observation.md#transfer-after-an-explanation) separate from automated checks.

### Workbook recovery and layout

Use synthetic profiles and the [D10 audit](divisibility-audit.md) as the baseline. Retain the following checks after the [D11 and D12 release](#d11-and-d12-publication).

| Area | Required check |
| --- | --- |
| D11 saves · QA04, QA11 | For the legacy 1207 draft, wait for the worked view **and** save confirmation. Repeat the acknowledged reload 20 times, covering normal and delayed writes. Require zero lost results. Separately interrupt before confirmation, then fail a controlled write and retry once. Check pending and failed notices, the previous confirmed state and the recovered answer. |
| D11 two tabs · QA09, QA11 | Open Full groups at 50 in groups of 6 in A and B. Save 2 outside in A, then enter 4 to add in stale B. Reapply in B and reload after confirmation. Expect 2 and 4. Repeat with discard, competing edits to one field and a different question or language. Continue typing after rejection and verify that the next digit cannot enter a different question or modify an accepted answer. While a manual correction is pending or has failed, never present it as saved. Verify the [recovery limits](data-model.md#full-groups-recovery). |
| D11 focus · QA02, QA04, QA09 | Reveal and retry D1 with the keyboard. Reach an answer before Check. Choose Add on the second D9 story and edit after checking. Require error context at the action group and access to both choices. Return to the entry link in Practice and Digits. Check the heading fallback separately. |
| D11 delivery · QA04, QA11 | Exercise [direct workbook entry and return](deployment.md#hosted-checks-and-recovery) with the project prefix. Verify restoration of the active D10 exercise and its source answer. Separate local packaged checks from hosted verification. |
| D12 controls · QA02, QA04, QA09 | Open all eight activities by keyboard and touch. Check the picker closes after selection. Try Apply and Cancel in Practice, Combine tests and Build a number. Restore prior settings, drafts, position, scroll and focus when returning. At widths up to 44rem, check all five links under Menu and return focus to Menu with Escape. Check the jump to the question and reduced motion. |
| D12 layout · QA02, QA09 | Repeat the [96 baseline measurements](divisibility-audit.md#access-and-readability) with the same initial states. At 360 × 744 and 944 × 720, require the full first Practice answer in all editions at default text size. Aim for at least 18 of 24 first controls visible at 360 × 744. Record exceptions and paired captures. |

Use `tests/e2e/divisibility-recovery.spec.ts` and `tests/e2e/divisibility-layout.spec.ts` alongside the existing workbook suites. Measure control boundaries against adjacent colors (target 3∶1), check the selected state without color, preserve 44 × 44 CSS px targets and require no horizontal page overflow. Check narrow worked views, 200% root text and browser zoom separately. Record physical devices and screen reader checks separately from emulation.

#### Local candidate measurements

**D11.** The 14 workbook recovery scenarios cover all 20 confirmed reloads of the legacy 1207 answer, including 10 deliberately delayed writes. Check the pending announcement only in the trainer. The array model must keep its own result as the only status when checking a frame. Hosted verification is separate.

**D12.** Playwright measured the packaged client in Chromium using the [D10 method](divisibility-audit.md#access-and-readability). Each row covers eight initial activities in three languages. The counts show how often the first answer button or field was fully visible before scrolling.

| Viewport in CSS px | Root text | D10 audit | D12 local |
| --- | --- | ---: | ---: |
| 360 × 744 | Default | 0 / 24 | 24 / 24 |
| 944 × 720 | Default | 7 / 24 | 24 / 24 |
| 1280 × 800 | Default | 16 / 24 | 24 / 24 |
| 320 × 640 | 200% | 0 / 24 | 0 / 24 |

The following synthetic Practice captures show the first viewport at 360 × 744. The earlier views show the activity list. The local views show an unanswered question.

| Edition | D10 on Pages | D12 local |
| --- | --- | --- |
| English | ![English activity list above the question](assets/divisibility-audit/practice-en-360.png) | ![English question with both answer buttons visible](assets/divisibility-layout/d12-en.png) |
| Ukrainian | ![Ukrainian activity list above the question](assets/divisibility-layout/d10-uk.png) | ![Ukrainian question with both answer buttons visible](assets/divisibility-layout/d12-uk.png) |
| Russian | ![Russian activity list above the question](assets/divisibility-layout/d10-ru.png) | ![Russian question with both answer buttons visible](assets/divisibility-layout/d12-ru.png) |

At 360 × 744, the Practice question heading started at 301 CSS px in English, 349 in Ukrainian and 314 in Russian. The first answer ended at 452, 500 and 465 CSS px respectively. At 320 × 640 with enlarged text, **To the task** moves focus to the question heading. The first answer still requires scrolling from the top.

None of the 96 views had horizontal page overflow or a measured target smaller than 44 × 44 CSS px inside `.dv`. The unselected Mixed practice border `#737eb8` gives approximately 3.88∶1 against white and 3.67∶1 against `#f7f8ff`. A separate Chromium run at 200% browser zoom (369 × 401 CSS px, device pixel ratio 2) reached the task heading by keyboard in each of the 24 activity and language combinations. Each heading received focus inside the viewport. The three D1 worked views also fitted horizontally. Physical device and screen reader checks remain open.

#### D11 and D12 publication

[PR 36](https://github.com/javaquasar/math-for-kids/pull/36) reached Pages at `61aa1d9`. The [main workflow](https://github.com/javaquasar/math-for-kids/actions/runs/50876155779) passed 2,407 unit tests and 423 browser tests. The hosted smoke check passed at 19:09:48 UTC on 21 December 2026. The workbook returned HTTP 200 and the served revision matched the merge.

An independent upgrade check used three synthetic D10 profiles. The D1 and D7 drafts survived. In D10, a No prediction stayed distinct from an unanswered test. These results apply to the published D11 and D12 build.

### Workbook explanations

Run `tests/e2e/divisibility-explanations.spec.ts` and `tests/e2e/divisibility-build-proof.spec.ts` alongside the existing workbook suites. Their matching unit tests check generated cases and arithmetic. Verify [draft compatibility](data-model.md#workbook-explanations) and the following cases in all three editions.

| Area | Acceptance check |
| --- | --- |
| D1 · QA03, QA05, QA11 | For `6?98` with 2 and 3, select 1 and 2, then reveal. The chosen set includes an invalid 2 and omits 4 and 7. Account for all ten digits and the valid set 1, 4, 7. Reload after confirmation, retry and restore an older reveal with no recorded selection. Also check a blank reveal, leading zero, linked gaps and a case where every digit works. |
| D2 · QA02, QA05 | Predict Yes for 9124 and divisor 8. Keep Yes visible alongside `124 = 15 × 8 + 4`. Neither answer can change the verdict. Start another number with no choice. Return to the original exercise with its draft intact. Reloading must not restore the prediction. |
| D4 · QA03, QA05 | Independently enumerate distinct legal orders. For 6, 4, 1, 5 and divisor 11, expect three groups of eight with differences 6, 4 and 2. For tiles 7, 6, 0, 7 and divisor 7, expect nine numbers. Three leave 1 after division. Two each leave 4, 5 and 6. Inspect the calculations. Include repeated tiles and leading-zero exclusions across four to six digits. |
| D10 · QA05, QA11 | For 4314 choose 2, 3 and 6, then the rule for 15 instead of 12. On 9756 predict No for 12 and Yes for 15, then reveal. Compare each prediction to the opposite result. Repeat with one error, both correct, No plus a blank and both blank. Return to the unchanged 4314 draft without a second offer. Where no ending determines a test, show the calculation directly, such as `9002 = 1286 × 7`. |

For QA02, QA04 and QA09, check keyboard access, enlarged text, reload and all six language switch directions for persistent work. Compare visible and spoken arithmetic. Before success or reveal, keep the D1, D4 and D10 worked comparisons hidden in both channels. Distinguish reveal from success. Preserve the [ungraded boundary](problem-practice.md#evidence-across-the-workbook).

#### D13 publication

[PR 37](https://github.com/javaquasar/math-for-kids/pull/37) merged at `b8308062cd83992422d26ad9a2b283fb66d9d388`. The [main workflow](https://github.com/javaquasar/math-for-kids/actions/runs/50885701001) passed 2,420 unit tests and 435 browser tests. Pages deployed at 20:01:32 UTC on 21 December 2026. Hosted smoke passed at 20:01:50 UTC.

An independent check on the published build used synthetic D12 profiles in English, Ukrainian and Russian. D1 showed the solution without inventing a learner selection for an older reveal. A newly recorded selection survived reload. The D7 draft retained the value 2. D10 distinguished No from an unanswered test. Scheduled review stayed unchanged.

### Better rounds

Use `tests/unit/divisibility-better-rounds.test.ts` and `tests/e2e/divisibility-better-rounds.spec.ts` alongside the earlier workbook suites. See the [publication record](#d14-and-d15-publication).

| Area | Acceptance check |
| --- | --- |
| Upgrade · QA04, QA09, QA11 | Restore pre-D1, D9, D10 and D13 synthetic work. Verify [version selection](data-model.md#workbook-versions), including an implicit D1 or D3 round. Change settings before editing, return, start a new round and swap twice. Compare prompts, semantic choices, order, original digits, feedback, language and positions after reload. Verify the three older records remain intact. Later writes from an older client must leave the new records unchanged. |
| D1 and D3 · QA03, QA05 | Enumerate legal digits for every mask. For 2, 5 and 10 at level 1, allow at most one all-digit mask in each gap activity. For 100 at all three levels, check for a failing single-zero ending in both decision and selection rounds. Verify each D3 intermediate set and intersection. Keep `24?2` and the joint digits 1 and 7. Compare aligned D1 and D3 opening questions, then record all six positions by group and level. |
| D5 · QA03, QA09 | Restore an older book and open a new one. Check each method slot pairs with two different reason slots in the new book. Inspect repeated offsets, answer lengths and grammatical cues in each edition. Verify the same decisions after checking, reveal, reload and language changes. |
| New rounds · QA05, QA11 | Compare every candidate question with all six questions in each saved round after ordinary and swapped starts. Reproduce D7 at 13→14→13→new, D8 at 538 and D9 at 132. Test seed wrap, reordered options, and repeated tile values. Force 32 overlapping candidates. Verify the fewest repeats with the retained round first, then the displaced one, then the earliest tie. |
| D8 · QA03, QA05, QA09 | Enumerate every integer in each inclusive range. Check all 15 three-divisor combinations for implication among divisors alone. In (2, 3, 4), passing 4 implies passing 2. In (3, 4, 8), passing 8 implies passing 4. For the other 13, confirm that no test follows from the other two alone. Keep D8 worked explanations, including the second starter’s [range comparison](problem-practice.md#d8--all-solutions), hidden in text and speech until success or reveal. |

Preserve the existing review queue, attempts, term evidence and awards.

#### Local generator sample

The D14 rerun used the [audit seeds and arithmetic checks](divisibility-audit.md#arithmetic-and-content-checks). The following checks passed locally. Counts include repeated cases and describe only the sampled generators. Publication and learner outcomes require separate evidence.

| Activity | Coverage |
| --- | --- |
| D1 and D2 | 282,960 exercises and 80 teaching records. For 100, all 786 decision and selection rounds across the three levels included a failing number ending in exactly one zero. |
| D3 and D4 | 18,864 intersections, 40,086 individual digit sets and 24,624 tile sets. |
| D6–D9 | 24,582 questions per activity. D8 had 8,194 answer sets of each kind (empty, single and multiple). Of the empty cases, 647 retained an implied divisor for the worked explanation. |
| D10 | 60,012 follow-ups. |

Compare D3 with D1 **Find all digits** at the same group, level and seed. Each cell covers 786 prompts (131 seeds × 6 positions). The first count is a match in the same position, the second a match elsewhere in the corresponding D1 round.

| Divisors | Level 1 | Level 2 | Level 3 |
| --- | --- | --- | --- |
| 2, 3 | 0 / 0 | 0 / 0 | 0 / 0 |
| 3, 5 | 0 / 0 | 0 / 0 | 0 / 0 |
| 3, 4 | 0 / 0 | 0 / 0 | 0 / 0 |
| 4, 6 | 0 / 0 | 0 / 0 | 0 / 0 |
| 2, 9 | 0 / 0 | 0 / 0 | 0 / 0 |
| 5, 9 | 0 / 0 | 0 / 0 | 0 / 0 |
| 4, 9 | 0 / 0 | 0 / 0 | 0 / 0 |
| 2, 3, 5 | 0 / 0 | 0 / 0 | 0 / 0 |

The historical audit found 18,078 same-position matches out of 18,864. The local sample found none. Different seeds and actual learner histories can still produce repeats.

A separate sample compared a third round with both saved rounds after ordinary starts and swaps. None of 35,192 comparisons found a repeated question (D1 1,440, D3 96, D4 864 and D6–D9 8,198 each).

#### Local choice and recovery checks

In new D5 books, the six correct method → reason positions are 3→1, 1→3, 2→2, 1→1, 3→2 and 2→3. Each slot and each relative offset occurs twice. For each edition the table shows how often the correct text was longest or shortest in six cases, followed by the largest within-question ratio of longest to shortest text. These checks cover length cues only.

| Text | English | Ukrainian | Russian |
| --- | --- | --- | --- |
| Methods | 2 / 2 / 1.24 | 1 / 2 / 1.12 | 2 / 2 / 1.29 |
| Method reasons | 1 / 2 / 1.18 | 2 / 0 / 1.14 | 2 / 1 / 1.16 |
| Find every digit reasons | 2 / 2 / 1.17 | 2 / 2 / 1.19 | 2 / 2 / 1.17 |

Use `tests/unit/reasoning-presentation.test.ts` and `tests/e2e/reasoning-version.spec.ts` for the two layouts. The historical fixtures cover 90 localized cases and 480 grading combinations.

A local Chromium check of the built candidate confirmed 57 states using synthetic pre-D1, D9 and D10 profiles across all three editions. These included previous rounds in D1, D3, D8 and D9, a historical incorrect D5 choice and reveal, and D10 No versus an unanswered test.

### Lesson path checks

Check the [three paths](problem-practice.md#lesson-paths) in English, Ukrainian and Russian. Run the [path](../tests/unit/divisibility-paths.test.ts), [transfer](../tests/unit/divisibility-transfer.test.ts) and [browser checks](../tests/e2e/divisibility-paths.spec.ts). Use the following independent calculations for the familiar and unfamiliar situations.

| Path | Familiar calculation | New situation |
| --- | --- | --- |
| Digits | 9,432 = 3 × 3,144. Replacing a ten, hundred or thousand with one removes 9, 99 or 999. In `514?` only 2, 5 and 8 give a multiple of 3. Of the six D6 choices for 4,314 only 2, 3 and 6 pass. Test 12 by checking both 3 and 4. | Both counts end in 24. Adding the digits gives 17 for 5,624 and 18 for 5,724. Only 5,724 fills batches of three (1,908 batches). |
| Arrays | 12 passes 3 and 4 and also 4 and 6. The second pair shares 2, so 24 would count that 2 twice. For `24?2`, the common digits for 4 and 6 are 1 and 7. The tiles 7, 3, 6, 5 can form 5,736 = 12 × 478. | For rows of 6 or 9, try positive multiples of 9. Nine fails the test for 6. Eighteen gives three rows of six or two of nine. Both 27 and 54 fill rows of nine, but 27 fails the other test and 54 is too large to be minimal. |
| Sharing | 20 makes four groups of five. 50 gives eight full groups of six with two outside. Remove 2 or add 4 for groups of six alone. The nearest totals meeting both 4 and 6 are 48 and 60. Set aside 2 or add 10 as permitted. | Only 67 lanterns are available. The first lower multiple of 6, 66, fails the test for 4. Set aside 7 to keep 60, enough for 15 shelves of four or 10 of six. Adding 5 would require extra supply. |

| Area | Acceptance check |
| --- | --- |
| Entry · QA02, QA04, QA06 | From Practice and each lesson check first entry, ordinary resume and explicit path choice. Verify the saved activity and position for all eight views, including legacy records. Test keyboard activation, focus on return, direct entry, reload, narrow screens and enlarged text. |
| Isolation · QA06, QA09, QA11 | Start with another activity open and a partially answered D10. Change paths, reload and switch editions. Preserve both rounds, settings, original drafts and No versus blank. Check Skip and edits in each copy of D10. Changing regular rounds must leave the path's follow-up intact. |
| Transfer · QA03, QA05, QA09 | Verify the two decisions in each new situation, an error, a correction, success, explicit reveal and a retry of the same example. Hide the worked answer before success or reveal. Check a D2 prediction by direct division. Keep D2 temporary. |
| Review · QA05, QA09, QA10 | Pause a lesson review. Compare status, lesson, reserved case, position, dates, attempts and awards before and after the path. With C06, C11 or C15 active, inspect links, text, diagrams, title, accessible names and live feedback for the protected term. Compare against the state after the originating lesson's own word cues. Keep previous assistance intact. |

### D14 and D15 publication

Both pull requests passed verification. The corresponding main workflows verified the merged revisions, deployed them to Pages and passed the hosted smoke checks. All times below are UTC on 21 December 2026.

| Release | Merged revision | Main verification | Deployment | Hosted smoke |
| --- | --- | --- | --- | --- |
| D14 · [PR 38](https://github.com/javaquasar/math-for-kids/pull/38) · [PR checks](https://github.com/javaquasar/math-for-kids/actions/runs/50910995025) | `b2afe6e3fd4e6803a192c3604b900ee068abbb71` | [2,439 unit and 442 Chromium tests](https://github.com/javaquasar/math-for-kids/actions/runs/50912070161) | 22:21:37 | 22:21:52 |
| D15 · [PR 39](https://github.com/javaquasar/math-for-kids/pull/39) · [PR checks](https://github.com/javaquasar/math-for-kids/actions/runs/50912207661) | `27e91f0705a882263048d95566f584c0f5b7e7dd` | [2,448 unit and 448 Chromium tests](https://github.com/javaquasar/math-for-kids/actions/runs/50913566355) | 22:28:42 | 22:29:02 |

Independent Chromium checks matched the served SHA to each merge. On both releases, synthetic D13 profiles retained the D1 question and selection and the D7 draft in English, Ukrainian and Russian. On D15, all three paths opened from Practice. The regular D7 draft stayed separate through reload and resume. The final Arrays task kept its answer hidden before a decision.

### Workbook observation kit

[PR 40](https://github.com/javaquasar/math-for-kids/pull/40) published D16 at `aaf6e5faa575014e78736ee14950f0b607eaff9d`. The [main run](https://github.com/javaquasar/math-for-kids/actions/runs/50919535793) passed 2,448 unit and 451 Chromium tests. Deployment completed at 23:01:29 UTC on 21 December 2026 and the hosted smoke check passed at 23:01:43 UTC. The blank guides remain outside the Pages client. The original paper templates identify the D15 baseline. Always check the served revision and keep observations separate by build.

Use the [offline kit test](../tests/e2e/divisibility-kit.spec.ts) with the [adult guide](divisibility-session-review.md). Open each local edition in `tools/divisibility/` without networking. Check one A4 page per visit, one language throughout, a stopping option and space for private paper notes. Verify that the guides have no form inputs, store no answers and send no data. Keep only blank materials in Git.

**Open questions.** Can the learner resume the intended activity, identify the decisive condition after a mistake and choose a method on an unseen task after a real delay? No observations are available yet. Keep repeat attempts and uncertain prior exposure separate from independent work. The kit checks cannot resolve these questions or close [M5](m5-session-review.md), QA13 B or the [M6 curriculum decision](methodology-plan.md#m6--future-curriculum-options).

### D17 publication

[PR 41](https://github.com/javaquasar/math-for-kids/pull/41) passed [pull request verification](https://github.com/javaquasar/math-for-kids/actions/runs/50933160159). The [main workflow](https://github.com/javaquasar/math-for-kids/actions/runs/50934247976) verified, published and checked `eb43a3bf49a9eda793d8b2252df47048da91ad7f`. The [local timing report](divisibility-delivery.md) measures synthetic cold visits. The hosted check verifies the revision, routes and recovery. No child session was observed.

### Workbook delivery checks

Run the [D17 browser tests](../tests/e2e/divisibility-delivery.spec.ts) on the packaged client under the project prefix. Keep timing comparisons outside CI. Use the [paired experiment](divisibility-delivery.md) for measurements and the [D17 criteria](divisibility-development-plan.md#delivery-experiment) for the adoption decision.

| Check | Expected result |
| --- | --- |
| QA04 · Entry | Fresh Practice, Digits and Review visits can reach their normal controls without a request for the trainer module. Direct entry loads it and restores a confirmed answer on refresh. |
| QA06 · Navigation | The title and Back link remain available when loading is slow. A completed load stays on the intended question. Returning to the lesson or Practice restores focus to the initiating link, including after resuming the lesson from Today. |
| QA09 · Localized feedback | Use English, Ukrainian and Russian separately across pending, error and restored views. Check the current language, reachable controls and readable feedback at narrow widths. |
| QA11 · Recovery | Fail the exercise script and stylesheet separately. An explicit retry with connectivity restored opens the selected step and draft. Back remains an exit. Preserve the regular workbook, a partial D10 and a paused review. No attempt or award is created by loading. |

### Library delivery checks

Run the [W42 comparison](library-delivery.md#repeat-the-comparison) separately from CI and from other builds. Use a single machine, pinned tools and disposable profiles. Identify both packages and the source of each. Keep timings and synthetic histories out of the web client.

| Check | Expected evidence |
| --- | --- |
| QA04 · First use | Alternate two builds for at least six cold visits per route per build. Rotate Learn, Review, Practice, Library and an illustrated task opened through the catalogue. Record requests, encoded JavaScript bytes, median and range to a visible enabled control with the learner store ready. For the task, require the matching picture and separate the final activation from the full journey. |
| QA11 · Profile size | Compare input to confirmed save, then reopening, with 0, 100 and 1,000 synthetic review events. Match the attempt records to the events. Confirm the new draft reached storage and the exact value returned. Reject a pre-existing ready state, a failed write or a changed history. Investigate slower interactions or writes outside baseline variation. |
| QA14 · Optional activity | For a split, Learn, Review and Practice transfer less JavaScript and never request the activity module. Distinguish the W41 edition lookup for an existing set from the module. Confirm both direct entry and the [Practice return](#return-to-a-library-set) with a profile from the earlier build. |
| QA06, QA09, QA11 · Recovery | Hold and fail the deferred script and any deferred stylesheet separately. Check Back, explicit retry, restored focus, original problem, illustration, clue and draft. Observe the loading and error messages in each language. Keep earlier progress and review records intact. |

### Workbook generator audit

Reproduce the [D18 matrix](divisibility-generators.md) for QA03, QA05 and QA11. Keep existing generated identities, replay and mathematical results stable. Reproduce a mismatch before changing an algorithm. Preserve every published version needed to restore saved work.

### D20 mobile access

Run `npm run build` and `npx playwright test tests/e2e/divisibility-accessibility.spec.ts`. On the packaged D19 client at `3ff70df`, all nine [D20 checks](../tests/e2e/divisibility-accessibility.spec.ts) passed under the project prefix. The test names and assertions identify the language, zoom, task and failing step when a regression occurs.

| Input or setting | Exercise | Browser result |
| --- | --- | --- |
| Keyboard, reduced motion | English, Ukrainian and Russian at 100% and 200% root text size. Use 320 × 640, 360 × 744, 768 × 1024 and 944 × 720 CSS pixels. | Across 264 combinations of eight activities and three path transfer tasks, the task shortcut reached the heading. Tab reached the named first answer. Its focus indicator was visible and its centre unobstructed. Enabled targets measured at least 44 × 44 CSS pixels. No page overflow. |
| Touch emulation | 320 × 640 at 200% in each edition | All 33 first responses activated or accepted focus. Tile buttons provide a non-dragging alternative. |
| Resize while editing | Ukrainian Full groups, 768 × 1024 to 944 × 768, then 320 × 640 and 320 × 320 | A typed 2 survived. Focus and the next response remained accessible when the available height shrank. |
| Grayscale, English | Select 2 in Mixed practice. Open and close a solution row for 1304. Submit a blank Full groups form. | A check mark and pressed state identified selection. The disclosure worked by keyboard and touch. One settled nonempty update reached the task status region. |
| Failed stylesheet | Russian Arrays link at 320 × 420 with 200% text | The error was visible and focused. Back returned focus to the originating link. |

No repair was needed for this browser sample. A resized viewport approximates loss of vertical space. It cannot reproduce a phone's actual keyboard. A single DOM update does not establish how many announcements a screen reader makes.

For the next physical check record the build, OS, browser, input method, assistive technology, edition, viewport and failing step. On a phone, open the software keyboard in Full groups, rotate and reach the next field. With speech enabled, check the question, numeric field label, selection state and settled feedback once each. Repeat the failure and return on a touch device. Device and screen reader results remain pending.

### Workbook study and import boundaries

- D19 checks the [three editions](divisibility-editorial.md) in isolation and all six switch directions. Preserve the selected conditions, quantities and unfinished input.
- D21 exercises each [visual comparison](../tests/e2e/divisibility-visual.spec.ts) in each edition. Check the original prediction, pass and fail branches, the component tests for 12, the accessible diagram and keyboard return.
- D22 checks [retrieval and application](../tests/e2e/divisibility-recall.spec.ts). Keep the answer out of visible text and the accessibility tree before disclosure. Check a blank, a misconception, help, comparison, new quantities, another try and a subject or language switch.
- For both activities [compare the complete stored record](../tests/e2e/workbook-study.ts) before and after the visit. Include the 15-skill review state, award evidence, language-scoped term queues, saved practice and pending writes. Use the existing D17 cold-entry tests and rerun the D20 matrix on the packaged release.
- D23 is a [design walkthrough](divisibility-import-design.md). Check its links, diagrams, rollback examples, missing-edition behavior and ownership rules. The existing build must still work without external sources. The D23 example does not count as W15 verification.

### Workshop checks

Use the [workbook plan](divisibility-development-plan.md) and an independent arithmetic oracle for each activity. Try each edition separately. Start from Practice and the open workbook, then return to the original question. Keep regular answers, settings, lesson paths, pending writes, the 15 assessed skills and language-specific queues intact. Check a narrow viewport and keyboard focus. Change question and language, reload and return to a partial answer. Check that hints, revealing a solution and trying again affect only the intended case.

- **D24** Enumerate both positions independently. Reject an initial zero, allow zero elsewhere and include repeated digits when valid. Try a duplicate, a valid subset, a set containing an invalid number and the exact set in a different order. Check that the explanation covers all conditions.
- **D25** Enumerate the legal strings of the requested length. Check repeated digits, required digits, a forbidden initial zero, undo and the difference between a valid candidate and the requested extreme. For a list, compare the complete set.
- **D26** Check both the premise and the conclusion on each proposed example. A number outside the premise proves nothing. A single supporting example cannot justify a universal claim. Match the explanation to a general argument or a valid counterexample.
- **D27** Verify the grouping picture independently against the total, group size and number outside the groups. Check reconstruction, the boundary at one full group and the closest changes in both directions. For an exact division, check whether any change is needed.
- **D28** Compare each intermediate and final value against direct arithmetic. Enumerate all permitted missing values in the product cases. Distinguish an empty set from a set containing zero and reject an incomplete set.
- **D29** Enumerate the stated positive domain, including both endpoints. Check each candidate against both conditions. Include 1 when valid. Distinguish all matches from an interval minimum or maximum. Verify equal offsets, different offsets and an impossible pairing.

### Problem library checks

Apply QA14 to the [W15 adaptations](implementation-roadmap.md#separate-collection-import). Keep the source reconciliation local. These are acceptance scenarios, not a record of learner observations.

| Area | Expected evidence |
| --- | --- |
| Coverage and independence | Map 118 unique source tasks to M001–M118. Check the transformation, answer, reasoning and new diagrams against the intended method. A shared idea may survive. Copied wording or image files may not. Repeating the mapping must produce the same IDs and order. |
| Ownership | Preserve private source fragments, shared references and figure order. Cover all 24 directly illustrated tasks and six more that originally used a shared picture. Revision 1 adds two further drawings for M005 and M114. Require all 32 drawings, including those that carry essential data such as the tiles in M057. Compare every illustrated edition with its accessible description. Check that a missing required drawing or alternative blocks the package. |
| Packaging | Reject missing, unknown or duplicate IDs and invalid answers. With the optional file absent, build the original pilot without a library entry or payload. With it present, reload the project-prefixed route and fetch only the current edition. Exercise a failed fetch and retry. |
| Discovery | Browse, paginate, search by number and words, combine topic, difficulty and illustration filters, clear an empty result and return to the selected card. Check keyboard focus, touch targets, narrow screens and enlarged text. |
| Attempts | Check blank, zero, invalid input, wrong and correct integers, both Boolean choices, a hint, solution disclosure and retry. Keep the solution out of the visible and accessible prompt. Check a second case, reload and return. Confirm independent drafts and unchanged assessed progress. |
| Language | Switch among all three editions. Retain the current mathematical case, values and disclosure state. Change question, hint, feedback, alternative and explanation together. Keep typed searches separate by language. |

### Interactive library checks

Run [W16](implementation-roadmap.md#interactive-library-practice) against the optional library. Preserve the [QA14 checks](#problem-library-checks) and verify that a release without the library still builds. Compare with the [visual audit](library-audit.md#scope-and-evidence).

| Case or state | Expected result |
| --- | --- |
| Discovery | **Boards and visual models** shows M071, M079 and M102 plus [M104 and M113](#snapshot-and-tray-checks) from W21 and [M107](#checking-library-visuals) from W47. Combine other filters, clear an empty search and return from a problem. The other 117 cases keep their existing controls. |
| M102 | From the initial state, select and cancel without counting a move. Try either pairing of the two misplaced tiles and the two missing positions. Both reach the goal in two moves. A detour can reach it in three. The model accepts the construction and leaves the minimum for the learner. |
| M071 | Enumerate the legal boards independently. Exactly three layouts meet all four row totals and five column totals. Check an incomplete row and a wrong column with the correct row sums. Keep a valid board just once, then reopen it. |
| M079 | Enumerate all subsets of the eight unnumbered cells. Three pass. Include diagonal neighbours and the zero clue. Exclusion marks never count as lights. The same lights with different notes still form a duplicate. |
| Visibility | Before submitting the number, inspect the DOM and accessible text. Never show the total number of valid boards or the minimum in advance. A correct number and an explicit reveal both open the worked explanation. They do not grade the trial. |
| Recovery | Switch languages and reload a partially completed board. Restore its state and number. Undo, reset and retry have distinct effects. Preserve legacy W15 drafts, another case and assessed progress. |
| Accessibility | At 320 px with text enlarged to 200%, check reachable controls of at least 44 × 44 CSS pixels, distinguishable cell states, fixed clues and visible focus. Use keyboard and touch without dragging. Verify localized control names and feedback. |
| Content | Open M009, M100, M102 and M112 in each edition. Read the solution before any hint. Compare the argument to the givens. The four results remain 55, 16, 2 and 36 respectively. |

### Library path checks

For [W17](problem-practice.md#strategy-paths), use the same packaged library as QA14 and QA15. Run a second build without the optional library. Preserve existing entry points for the pilot.

| Scenario | Expected observation |
| --- | --- |
| Content | Compare all six ordered ID lists with the practice contract in each language. Resolve each reference against the published catalogue. Review all 22 prompts for meaning, readability and premature answers. |
| Choose any step | Open a middle problem without submitting an earlier one. Move from M058 to M009, then back. Endpoints stop at the edge of the path. The current position never implies a score. |
| Two ways in | Filter the catalogue to a different topic or a single ID. Enter a path, work on a step, then return to the catalogue. Recover the previous selection. Open the same problem from the catalogue and check that its answer and disclosure state agree. |
| Continue | Change language with a partial response. Reload. Verify the path, active problem, prompt, answer and current controls. Repeat with a W16 board. Open a saved W15 or W16 case without a path. |
| Keyboard and layout | Enter a path by keyboard. Check focus after opening a problem and returning. Try long labels at 320 CSS px with 200% text. Check the reading order, visible focus, touch targets and access to the question. |
| Isolation | Check that switching views, skipping a step, opening help and moving beyond a solved case leave the 15 assessed skills, awards and scheduled reviews unchanged. |

### Library help checks

Test [W18, W19 and W46](problem-practice.md#help-with-a-problem) in all three languages under the project prefix. Include a build without the optional library. Preserve the [board](#interactive-library-checks) and [path](#library-path-checks) checks.

| Check | Expected observation |
| --- | --- |
| QA17 · Three levels | Open each level first on M045, M081 and M090. Read it without the other two. Open a different level and close it. Check the visible page and accessibility tree for unrequested text. On M045 the original diagram and its description stay available. |
| QA17 · Independence | Type a number, switch clues and return after a reload and language change. Keep the number and the chosen level. Open a worked solution without any hint. Retry clears the case. Verify a legacy open hint and an ordinary single-hint problem. |
| QA18 · Matched values | Check M080 with 17, M081 with 86, M088 with 8, M090 with 6 and M103 with 6. Check [M020 and M104](#checking-library-prompts) with 7. Include a valid leading-zero form. Compare the next action against the [editorial examples](library-audit.md#feedback-examples). Do not imply that the child's method is known. |
| QA18 · Other responses | Check an empty field, invalid text, a different wrong number, zero and the correct answer. Typing alone never triggers targeted feedback. Edit a checked answer and recheck it. Distinguish M090 and M103 for the same input. |
| Both · Recovery | For M081 and M090, keep a clue open while correcting a mistake. For M080 or M088, switch between the catalogue and a strategy path. Verify the selected language after returning and after reload. Confirm unchanged assessed attempts, awards and due dates. |
| Both · Access | Use Enter, Space and touch. Check focus, expanded state, status announcements and 44 CSS px targets. Inspect text at 200% in a 320 CSS px viewport. |

### Library construction checks

Run [W20](problem-practice.md#checking-your-work) in English, Ukrainian and Russian. The values below are verification examples. Keep valid examples, missing entries and the final answer out of the initial instructions and accessible descriptions.

| Check | Expected observation |
| --- | --- |
| M020 · Membership | Enumerate adding each digit separately on each side of 66. Accept 366, 660, 663, 666, 669 and 966 in any order. Reject 066 (leading zero), 606 (no adjacent sixes), 661 (not divisible by 3) and an empty entry between commas. Distinguish a repeated 666 from a missing entry. Preserve the entered order while editing. |
| M067 · Counterexample | Try 12 and 18 separately to rule out checking just one initial condition. Both 36 and 108 refute the claim. With 72 all three tray sizes fit, so that single example does not settle the question. Reject zero, a negative number and a fraction. Keep the diagram available. Try a large integer beyond the safe range for floating-point arithmetic. |
| M054 · Expression | Accept `(4 + 4) ÷ 4` and `(4+4)/4`. Check the value of `4+4/4` using ordinary precedence. Distinguish `4/(4-4)`, `44/4`, `4++4+4`, a wrong digit, unmatched parentheses and an empty entry. Do not execute arbitrary input. |
| Independence | Use each original number or Yes/No control with the panel closed. Check a trial while a different short answer is saved. Verify that only the trial changes. Check for no premature reveal, no new assessed attempts and no change in review history. |
| Recovery | Close and reopen the panel. Reload, change language and reopen M067 through its strategy path. Recover the trial and its feedback in the active edition. Edit, check, clear just the trial, then retry the whole problem. Repeat with an older draft lacking construction fields. |
| Access and scope | Check keyboard navigation, touch targets of at least 44 CSS px, feedback announcements, a width of 320 CSS px and 200% text. Confirm that the other 120 cases retain their controls and that a build without the library still works. |

### Snapshot and tray checks

For [W21](interactive-models.md#snapshots-and-support), check all three editions. Retain the [earlier board checks](#interactive-library-checks) and the original strategy paths.

| Check | Expected result |
| --- | --- |
| Discovery | Six problems under **Boards and visual models**, two in Geometry (M102 and M113). M104 belongs to Patterns and M107 to Counting. Clear a conflicting search, open M115 and verify that the ordinary picture and answer still work. |
| M104 | Start with lit positions 1, 3, 4 and 5 in reading order. At every step each of the six lamps changes state. Compare the previous and current images through frame 7. Check both ends, step back and reset. Verify that neither the visible nor spoken output gives a running total. |
| M113 · Support | Try A on the top row, across a fixed cell and beyond the edge. Each rejection explains the failed condition without altering the tray. After A starts at bottom 1, all four upper starts for B are legal. Starting at 2 or 3 leaves no continuous space for C. Reject a collision, then undo B in one action. |
| M113 · Alternatives | Complete the top row with B at 1 and C at 3. Undo, then build it with B at 4 and C at 1. Accept both arrangements and leave the minimum for the learner. |
| Independence | Check a number without using a board. Preserve a different draft number during exploration, reload, language change, undo and board reset. Confirm that only the ordinary check or reveal opens the solution. Check 22 for M104 and 3 for M113. Retry only the current case. Include a draft from before W21 and verify that assessed progress stays unchanged. |
| Access | Compare the owned figure and its localized description with the initial board. Verify keyboard focus, touch targets of at least 44 × 44 CSS px, readable feedback and non-colour cues at 320 px with text at 200%. Check that the library can still be omitted from the build. |

### Strategy card checks

Run [W22](problem-practice.md#strategy-cards) in English, Ukrainian and Russian. Keep [QA16](#library-path-checks) and the [M067 checks](#library-construction-checks) in the regression suite.

| Scenario | Expected result |
| --- | --- |
| Discovery | Only the reverse, pairs and always paths offer a card. Check all 11 linked problems from both the step list and catalogue. Preserve six paths, their 22 ordered steps, the 123 problems and the interactive board filter. Check a build without the library. |
| Reverse | Read the operations and the direction in the picture. Undo the last change first. Check that 9 × 2 + 5 = 23 and that the fresh example gives (11 + 3) × 2 = 28. |
| Pairs | Enumerate the three unordered pairs without repeats or self-pairs. A fourth shape introduces three more pairs for a total of six. Distinguish exchanging different roles from naming the same pair in reverse. |
| Always | Both 6 and 8 form pairs. Only 6 fills groups of three. Verify that the picture accounts for all eight objects and that the explanation of the new question applies to every group of six. |
| Disclosure | Inspect the page and accessibility tree. Keep card contents hidden until opened and the extra explanation absent until separately requested. Reopen after closing, changing context or language, and reloading. Check for unused languages, premature library solutions and protected recall words. |
| Preserve work | Keep a partially entered number and a checked M067 bead trial with a Yes/No response. Toggle both disclosures. Revisit from the other entry point. Preserve the original figure, help, search, draft and assessed history. |
| Access | Compare each picture with its localized description. Check keyboard focus, touch targets of at least 44 × 44 CSS px, reading order and wrapping at 320 px with text at 200%. |

### Related problem checks

Run [W23](problem-practice.md#related-problems) in all three languages. Apply [QA14](#problem-library-checks) to the unchanged adaptations and [ADR 0003](adr/0003-related-library-cases.md) to the extended inventory.

| Area | Expected result |
| --- | --- |
| Inventory | Compare M001–M118 with the W22 release. Keep all records and 32 illustrations intact. Require M119 and M120, both drawings and alternatives in all three editions. Reject a missing, duplicate or unknown ID, an extra figure owner or a missing alternative. Keep the 120 W23 entries and their 34 drawings within the [current inventory](#foundation-practice-checks). Preserve the five original boards and six paths. Include the optional [jump model](#checking-library-visuals) when checking the current interactive inventory. Verify a separate build without the library. |
| M013 and M119 | Enumerate legal replies from small piles through 18 for both rules. With last move losing, take 2 and leave 16. With last move winning, take 3 and leave 15. Check that the alternatives allow the opponent to win. Count all 18 objects in each drawing. |
| M050 and M120 | Independently enumerate unique permutations, discarding a leading zero. The 48 numbers split into 9 odd and 39 even. The even endings 0, 2 and 8 yield 12, 18 and 9 respectively. Check the two identical tiles and the absence of an illustration on M050. |
| Discovery and return | Start in both directions. Open M120 from M050 with the illustration filter excluding M120. Return to the original result. Start at M120 on page 15, follow the link to M050 and return to page 15. Keep the search, filters and keyboard focus. Opening another problem must clear any stale comparison. |
| Recovery | Load a W22 draft, switch cases, enter a different response and reload. Switch languages. Reopen each side directly. Check that hints, solutions, failed answers and retry affect just the active problem. Preserve the 15 assessed skills and scheduled reviews. |
| Access | Compare the question, figure, accessible description and discussion prompt. Keep answers and solutions hidden until the normal check or reveal. Verify keyboard and touch, 44 × 44 CSS px targets, focus after switching and no horizontal overflow at 320 px with text at 200%. |

### Foundation practice checks

Run [W24](problem-practice.md#first-steps) in English, Ukrainian and Russian. Keep [QA22](#related-problem-checks) for the earlier comparisons.

| Area | Expected result |
| --- | --- |
| Publication | Compare M001–M120 with the W23 release. Require M121–M123 and their three drawings and alternatives. Check exactly 123 IDs and 37 drawing owners, reject M124 and misplaced art, and repeat the optional build without a library. |
| Discovery | First steps returns only M121, M122 and M123. Check each topic, search, level 1, an incompatible level, the illustration filter, clearing and restoring the selection. **Boards and visual models** returns [six cases](#checking-library-visuals) when no additional filters are active. The unfiltered last page is page 16. |
| M121 | Try every departure order. Only 3, 1, 2 meets both clues. Check that the input asks for the first robot's label. The drawing shows a roster. M046 asks for a count under a partial order. |
| M122 | Pair each of the two letters with each of the three shapes exactly once. Check all six outcomes independently. The picture shows choices, keeping the complete list for the learner. M094 adds restrictions on the first digit. |
| M123 | Check both openings from two groups of two. Taking two allows the second player to finish immediately. Taking one lets the second player leave one on each tree and win on the next reply. Verify Yes, No and no selection separately. M024 changes both the initial position and the requested decision. |
| Return | Use both directions of all three links. Open a challenge outside the active filter. Keep the original result, page and keyboard focus on return. Switch language and reload. Check an existing W23 draft, a new attempt, hints, reveal and retry on each side. Preserve all earlier comparisons, paths, assessed progress and awards. |
| Access | Compare diagrams with accessible descriptions. Check hidden solutions, localized captions, visible focus, touch targets of at least 44 × 44 CSS px and 320 px at 200% text. Keep the two groups in M123 distinct and the options in M122 legible. |

### Library observation checks

Use [W27](library-session-review.md) with one language and one route per pair of visits. Keep all test profiles synthetic. Run the [offline sheets](../tests/e2e/library-kit.spec.ts) in every build. The [two-visit rehearsal](../tests/e2e/library-observation.spec.ts) requires the optional library. With a built client and a free preview port, run `npm run test:e2e -- tests/e2e/library-kit.spec.ts tests/e2e/library-observation.spec.ts`.

| Check | Expected evidence |
| --- | --- |
| Blank sheets | Open each edition offline. Only the local page and adjacent CSS are needed. Check both visits, an option to stop, support timing, privacy and two intervals with units or unknown. Verify no script, form submission, storage, answers or network calls. |
| Reading and print | At 320 CSS px with text at 200%, scroll by keyboard without horizontal overflow. Print at actual size on two A4 pages with browser headers and footers off. Inspect both footers, writing space and the boundary between visits after any wording or layout change. Keep the sheets outside the deployed client. |
| A · Direct search | In a fresh profile filter to M051. Confirm M052 is absent from the filtered list. Return on a new page in the same profile and open M052 by exact ID. Keep the trail, strategy explanation, hints and solution out of the initial view. Check the two drafts separately. |
| B · Supported return | From M121 choose M046 explicitly. Check that the reminder is already available on visit one. On return confirm the saved prompt is visible without automatically opening the problem. Open it voluntarily. Distinguish the existing prompt from the separate case hint. Verify that neither route writes assessed evidence. |
| Human evidence | Keep an opportunity open until an actual learner returns after a break. Record prior exposure, first action, support and outcome separately. Use the [anonymous summary](library-session-review.md#anonymous-summary). Exclude a seen or uncertain target from independent transfer claims. Keep a later assisted attempt in its eligible denominator. |

### Saved library choice checks

Run [W26](problem-practice.md#a-problem-for-next-time) in English, Ukrainian and Russian. Use synthetic profiles and inspect [the saved choice](data-model.md#saved-library-choice) separately from answers and assessed evidence.

| Area | Acceptance check |
| --- | --- |
| Choice | On a fresh profile and a W25 profile, browse, answer and open a comparison without saving. Expect no preference. Check that the learner can read what is kept before opting in. Save one partner without answering. Check the choice immediately and after leaving and returning to the library. |
| Direction | Exercise M013 ↔ M119, M050 ↔ M120, M121 ↔ M046, M122 ↔ M094 and M123 ↔ M024. Verify target ID and prompt in both directions. A saved M046 refers to the boat race. A saved M121 refers to the robots. No answer, translated fallback or invented mastery claim may appear in an offer. |
| Control | Ignore the offer, revisit, open, answer and retry. The choice remains. Replace it with a different target through an action naming both IDs. Remove it from the case and, in a separate trial, the list. Reload after removal. Reject stale actions that would erase a newer choice. |
| Return | Check a saved target inside the results, outside the active filter and against an empty search. Keep the saved offer separate from counts, filters and pagination. Open the ordinary problem with its existing draft. Restore the matching result on return or keep the filtered page and a useful focus target if excluded. Preserve a saved No, an existing hint and an earlier solution. |
| Recovery | Switch language, reload and return through Practice. Keep the active problem, comparison, path or creative activity in place. Resolve the saved prompt in the selected edition. Ignore a malformed, unpaired or missing ID without clearing other work. Exercise a failed local write and retry. |
| Access | Use keyboard alone and touch. Check visible focus after save, replacement, open and removal. Identify the target and current state without relying on colour. Verify controls of at least 44 × 44 CSS px and wrapping at 320 px with text at 200%. |
| Boundaries | Verify the preference holds only one target ID or null. No inferred assignments, dates, visit logs, reminders, assessment events or changes to review and awards. Keep the inventory and [creative activities](#creative-mathematics-checks) intact. Verify the optional build without the library. |

### Creative mathematics checks

Run [W25](problem-practice.md#creative-mathematics) in English, Ukrainian and Russian. Use independent enumeration, game analysis and shortest paths to check the [arguments](interactive-models.md#creative-investigations).

| Area | Acceptance check |
| --- | --- |
| Cut | Enumerate all 924 ways to mark six squares. Check edge connectivity separately for both halves. Expect 38 valid selections, counting complementary selections separately. Reject a disconnected complement even when the marked side is connected. Exclude outside edges, count shared boundaries once and compare lengths from 3 to 7. Check other sizes, undo, clearing and the learner's best valid length. |
| Game | Work backwards from the empty pile. Only 4 and 8 are losing positions among 1 to 11. Check every opening, legal replies at each pile size, both winners, no reply after zero and undo of a full exchange including at the end. Replay begins with 11. |
| Tiles | Reject the starting pattern and targets of the wrong size. Search by completed moves from the start. Of 125 other targets, 20 need one move, 60 need two, 40 need three and 5 need four. Check selection changes, cancellation, a detour, undo, retry with the same target and a new design. The explanation uses the original start. |
| Disclosure | Look for premature answers in the visible UI, control names and accessible descriptions. An attempt can succeed even when a shorter route exists. Check the separate request for an explanation and its removal after changing the trial. |
| Recovery | Keep the three experiments independent. Reload mid-trial and switch language. Compare state, labels, feedback and explanations. Restore the filtered catalogue, page and keyboard focus. Preserve case drafts, assessed progress, reviews and awards. |
| Access | Use keyboard alone and touch without dragging. Verify cell positions and states without relying on colour, feedback announcements, focus after each move, targets of at least 44 × 44 CSS px and wrapping at 320 px with text at 200%. |
| Scope | Repeat [QA23](#foundation-practice-checks) for the existing catalogue. Keep 123 entries, 37 drawings, [six interactive cases](#checking-library-visuals) and six paths. Build without the optional library and verify that the activities are unavailable and ordinary practice still works. |

### Math puzzle checks

Use the [D30–D32 plan](divisibility-development-plan.md#math-workshop) and [practice contract](problem-practice.md#math-puzzles). Verify a direct visit, a refresh under the project prefix and a return to the Practice entry. Exercise the keyboard and touch controls in English, Ukrainian and Russian. Check 44 px targets, focus, non-color cues, narrow layouts and 200% text. Inspect each initial diagram and its accessible equivalent for premature answers. Check a hint, a mistaken attempt, a correction, the worked answer and [a confirmed restart](#regression-checks-after-w65).

Save a partial answer and change language in all six directions. Verify the same mathematical work with newly localized labels. Switch cases, reload and return to the draft. Check that existing practice, the 15 assessed skills, submitted attempts, queued reviews, language-specific terms and awards remain intact. Distinguish Chromium emulation from physical devices and assistive technology.

- **D30** Enumerate distinct assignments independently. Compare each unordered pair with both role assignments. Try a repeated item, an exact duplicate, a reversed duplicate, an incomplete list and a complete list in a different order. Check that swapping changes the result only when the roles differ.
- **D31** Enumerate the permutations for each grid independently. Require a unique solution. Remove a decisive clue or add a contradiction to test ambiguous and impossible records. Exercise all three marks, two matches in one row or column, an incomplete grid, a complete assignment that violates a clue and the correct solution. Check that revising a mark preserves unrelated work.
- **D32** Check both parts of the cut for edge connectivity, area and source coverage. Enumerate legal rotations and placements independently. Reject an empty piece, a disconnected selection, cells outside the outline, overlap and incomplete coverage. Accept alternate exact covers. Check that a preview cannot replace an explicit placement, even when either version would fit. Check a change of cut and recovery after a turn or a placement. Complete a construction by keyboard and again by touch. Compare every worked diagram with the cell sets used for checking.

Check each step against its independent tests before the cumulative run.

| Step | Mathematical evidence | Browser evidence |
| --- | --- | --- |
| D30 | [Unordered teams and ordered roles](../tests/unit/puzzles-d30.test.ts) | [Direct links, recovery, comparison and saved selections](../tests/e2e/puzzles-d30.spec.ts) |
| D31 | [Unique matching, invalid clues and incomplete answers](../tests/unit/puzzles-d31.test.ts) | [Grid controls, corrections and deductions](../tests/e2e/puzzles-d31.spec.ts) |
| D32 | [Cuts, rotations and exact coverage](../tests/unit/puzzles-d32.test.ts) | [Construction, correction and return](../tests/e2e/puzzles-d32.spec.ts) |

Automated results describe the packaged client on the tested revision. Record the [hosted check](deployment.md#release-path) separately. Neither run establishes whether a child can transfer the idea to a new problem.

## Library audit checks

For [W44](library-quality-audit.md), pin the published content revision and reconcile the [register](library-audit-register.md) against the full ID set. Record one intended answer, a computation or proof and an editorial decision for each ID. Compare the question, hint, solution and any figure description separately in Ukrainian, Russian and English. Include the required originals when a model is present. Reconcile 7 Fix, 26 Improve and 90 OK decisions with 123 IDs. Distinguish the 369 base presentations, their 111 illustrated presentations and 18 additional editions of six related examples. State which were exercised in a browser and which received editorial or arithmetic review. Record any physical device checks separately.

For each disputed reading, record a witness, the affected languages and the smallest correction. Check a matching control, feedback message or diagram wherever it relies on the same condition. Distinguish a wrong key from an underspecified question, an early reveal and a proposed teaching experiment. Assign the finding a [follow-up and verification method](library-quality-plan.md). A complete review can leave open defects. Keep the candidate revision, browser coverage, device gaps and unanswered learner questions visible.

## Library clarification and map checks

For [W45](library-quality-plan.md#w45) use the [W44 audit](library-quality-audit.md#priority-corrections) as the before state. Exercise the seven IDs in Ukrainian, Russian and English. Start with help closed. Check the exact ID search result and accessible preview, then the full question. Keep the final answer out of early feedback. Where the final control accepts only a number, verify a competing interpretation by independent arithmetic and inspect the rule in the question. A rejected number alone cannot verify the wording.

| ID | Distinguishing check |
| --- | --- |
| M020 | Enter 066 in the list. Both the question and error now mention the first digit. Try 660, a repeated 666 and the full set in [QA19](#library-construction-checks). Preserve a different draft total. |
| M043 | Replace one basket with two unequal, nonempty parts. The other baskets keep their contents. At 25 singletons no move is possible. Check that the input asks for a player number. After 22 moves, player 3 is next. |
| M060 | 997641 has digit sum 36 but uses unavailable digits. Check that 777411 meets every rule and that a fourth 7 would fail divisibility. |
| M095 | For a sum of 48, 483 appends a digit. Arithmetic addition gives 49 or 56. Confirm the largest addend is 8. The explanation uses the remainder of the sum even when the sum itself is unknown. |
| M104 | Start with the visible grid. Total the seven counts 4, 2, 4, 2, 4, 2 and 4. Seven pictures give a sum of 22. Check each state and the original under [QA20](#snapshot-and-tray-checks). |
| M107 | Enumerate 3 × 4 × 3 allowed triples. Four reach 10. Include two jumps of 4 and two of 1 with no jump of 2. Reordering those jumps leaves a single selection. |
| M114 | Compare 0 → 6 with 0 → 2 → 1 → 6. Travel differs, but the ruler position is 6 in both. The description and drawing leave that position unknown. |

Open M043 and M095 through the cuts and remainders trails as well as by ID. Start a draft on the preceding build and reopen it in the candidate. Exercise editing, reload, help, a language switch, correct submission and a saved solution. Include the M020 construction and an M104 trial. Check word exposure by phase under [QA32](#recall-across-activities). Keep trail, mixed position, saved choice, local answers and assessed history independent.

Reconcile the [editorial map](library-skill-map.md) with all 123 unique IDs in eight topics. Verify levels, answer types, actual supports, six ordered trails and five pairs against the published definitions. Check each link for a target and a mathematical reason. Reject circular prerequisites. A reversible contrast is legitimate. Open both members of the affected relationships with separate drafts. The map stays outside the learner package and creates no additional assessed skills.

## Checking library prompts

Start [W46](library-quality-plan.md#w46) in each of the three languages. Use a fresh case and a restored draft. Inspect text and accessible names, keyboard focus, touch targets, announcements and the 320 px layout with enlarged text. Keep the separate [W44 evidence](library-quality-audit.md) for comparison.

| Case | Try | Expected result |
| --- | --- | --- |
| M020 | Check 7 and 07, edit the field, then try the optional list with 066 and with the complete set from QA19. | A checked 7 prompts a comparison of tickets. The list reports its own result. No missing ticket or final count is supplied. The protected digit-sum clue opens only on request under QA32. |
| M104 | Check 7, compare snapshots, reload and return to the original. | Ask what a mark represents. Preserve the trial and the checked answer independently. Reload and change language with the trial and the checked response still visible. The clue about pairing needs a separate request. Neither channel reports a running total. |
| M054 | Check an empty choice, No and Yes. Independently try an incomplete expression and a valid construction. | Only a requested hint asks what to do with two fours. It leaves the operation open. The expression result leaves the short answer intact. |
| M066 | Open directly and from the universal-claim trail. Try no selection, Yes, change to No and check again. | Ordinary feedback for the selection. Only a requested clue asks about the quantity shared. No example pack size or one-per-child instruction in the clue. A strategy card can open and close independently. |

For both numeric cases also check an empty field, invalid input, an unrelated incorrect number and the correct total. Typing alone gives no targeted question. Editing clears the old one. A language change resolves the same checked value in the selected edition. Reopen with help visible, then close it, request the full explanation and retry. A correct answer also opens the solution. Preserve the original illustration, the distinction between clues and solutions, and the absence of new assessment attempts, awards or due dates.

Compare the [23 editorial decisions](library-quality-plan.md#w46-editorial-decisions) with all three editions. Validate the first related M090 explanation separately from the original solution. Recheck protected words by phase, including M020, M021, M064, M077, M081, M090 and M112. Preserve the staged hint set, the six W30 examples, the three original method reviews and all [map links](library-skill-map.md#typed-links). Use QA17–QA21, QA28–QA29, QA32, QA39 and QA43 for the existing behavior.

## Checking library visuals

For [W47](interactive-models.md#library-visual-aids) use the local packaged site with Ukrainian, Russian and English sessions. Inspect a compact 320 px viewport at double text and a wide view. Check reachable controls, keyboard focus, readable diagrams, visible state changes, accessible names and equivalent localized status. Include touch targets of at least 44 × 44 CSS px. Keep [W48](library-quality-plan.md#w48) open for real devices.

| Check | Expected result |
| --- | --- |
| Catalogue | **Boards and visual models** returns six cases. The picture filter keeps M071, M079, M102, M104 and M113. The intersection with no picture contains M107 alone. Retain the 123 IDs and 37 required original figures. |
| Legends | Compare M065 with the six shelves and M067 with the three divisions. Match the visible caption to the accessible description once. Preserve symbols, unknowns, construction controls and protected words on the universal-claim trail. |
| M104 | Inspect the original and the six transitions under [QA20](#snapshot-and-tray-checks). Enter an intentionally different count, zero and blank. Correct an earlier entry. Retain the others through navigation. Leave all seven counts ungraded and unsummed, including after reload and a language switch. |
| M107 | Independently enumerate a = 0…2, b = 0…3 and c = 0…2. Compare each endpoint with 4a + 2b + c. Only (1, 2, 2), (1, 3, 0), (2, 0, 2) and (2, 1, 0) reach 10. Compare the text sequence with the drawn path. Distinguish a stop at 10 followed by a jump to 11 from a final landing at 10. Check the starting point 0, maximum 16, an overshoot, coincident markers, undo, reset and equivalent edit orders. |
| Independence | Keep a checked 07 on M104 and a different answer draft on M107. Change each trial, reset and retry. A trial never fills the answer, counts successful selections or reveals the solution. A correct answer or requested solution still works with the model closed. |
| Recovery | Reopen [earlier drafts](data-model.md#visual-aid-drafts) without the new fields. Preserve frame, trial, hint, original, saved choice, mixed position, previous assessed evidence and due dates as applicable. Test reload, language switch and return to each case. |

Check the [optional library build](#checking-newer-activities) and [deferred activity loading](#library-delivery-checks). Retain QA07, QA15, QA19, QA20, QA31, QA32, QA43 and QA45. A mathematical comparison of the representations supports the design choice. Observing how a child uses them requires a separate session.

## Checking library access

Use the [W48 session card and results](library-access.md) with the [stage requirements](library-quality-plan.md#w48). Begin from the packaged library. Keep an unmodified baseline for every repair. Identify the tested revision, edition and viewport or device before interpreting a result.

- **Originals.** Under QA03 and QA43 open all 37 illustrated cases in all three languages at 320 CSS px with doubled text. Expand each original when necessary. Compare its visible givens and accessible name with that case, including the individual squares in M091 and both M102 boards. Inspect shape, spacing and direction at ordinary and doubled text. After one move and a resize, the original must remain unchanged.
- **Interaction.** Apply QA02 and QA06 at 320, 360, 768 and 944 CSS px. Check 44 × 44 px interactive targets, visible focus, hint boundaries, answer feedback and recovery. Include the W47 trials under [QA46](#checking-library-visuals) and the [mixed return](#return-to-a-library-set) under QA31 and QA40. A smaller simulated viewport does not establish that the real software keyboard leaves the answer accessible.
- **Physical sessions.** Follow the same journeys with the actual input method. Listen for selected-language labels, givens and feedback in a sensible order. Record any obstruction or disclosure with a reproducible step and repeat it after a fix. Browser accessibility snapshots can document names and structure. Only a listening session establishes what was spoken.

## Checking library admission

Run this as a paper review of the [recorded W49 cases](library-admission.md). Give the second reader the pinned questions, illustrations and hypothetical submissions before sharing the first reader's decisions. Compare results by ID and edition. Resolve any discrepancy against the givens and repeat the affected check.

1. For [QA22](#related-problem-checks), switch the last-piece rule and then the parity rule. Check the winning reply for every opening and count distinct numbers by final digit. Explain what would happen to a checked response if either rule were silently replaced.
2. For [QA29](#related-example-checks), solve each parent and both examples from their givens. Identify the requested quantity, the proof of completeness, which figures belong on screen, when help appears and what survives closing the panel, leaving the problem or changing language.
3. Use [QA43](#library-audit-checks) to compare the three editions, answer keys and complete explanations. Record a decision, the failing condition and a repair for each [hypothetical submission](library-admission.md#rejection-rehearsal). A correct number alone cannot establish that the submitted explanation, diagram or edition matches.
4. Respect the [QA14 import boundary](#problem-library-checks). Confirm that the review changes only documentation. Run the documentation checks, including links to the new file. Keep product tests, source reconciliation and generator runs separate from this evidence.

## Checking library topic filters

For [W51](library-development-plan.md#w51), use the W50 editions and a fresh profile in each language. Repeat with an older saved selection. Derive expected subjects from the mathematical work in the published cases.

1. Reconcile all 123 IDs and fourteen nonempty subject groups. Challenge the map with a missing case, unknown identifier, invalid subject and duplicate assignment. M118 belongs to counting and probability. M075 connects the pigeonhole principle and divisibility. Each result occurs once in catalogue order.
2. Combine the subject with the primary topic, level, picture, activity and local search. Check a multi-page result, a single ID and a contradiction. Changing the filter starts at the first page. Clear an empty result and verify the full list and focus. Preserve the six interactive cases and the three first steps.
3. Enter a draft, return to the catalogue, switch language and reload. Check the selected key, translated label, per-language query, page bounds and return focus. A missing or unrecognized saved subject leaves other valid fields intact. Check a paused mixed set separately.
4. Inspect the visible text and accessibility tree at desktop width and 320 CSS px with 200% text. Use keyboard and touch. Check long labels, option names, feedback and clearing. Respect [recall protections](#recall-across-activities) throughout. Browsing alone cannot grade an answer or record help.
5. Repeat the [release checks](#checking-library-releases) on the intact library. Keep the optional local omission rehearsal available. Record local verification separately from any later deployment.

## Checking squares and letter puzzles

Use the [W52 practice guide](problem-practice.md#trying-a-square-or-a-letter-puzzle). Check the optional trial independently of the ordinary answer and the worked solution. Start with a blank case and repeat with an older draft.

| Scope | Independent check | Evidence of a useful failure |
| --- | --- | --- |
| M003 · all eight lines | The nine tiles total 90. The three equal rows therefore total 30 each. Accept the rows `16 2 12 / 6 10 14 / 8 18 4` and every rotation and reflection. | In `10 6 14 / 2 16 12 / 18 8 4`, all rows, columns and one diagonal total 30. The other diagonal totals 48. Mirror it to isolate the opposite diagonal. Check missing and repeated tiles separately. |
| M038 · digit assignment | Enumerate different digits with nonzero A and B. Double the value of ABA and compare it with BCC. The sole solution is `494 + 494 = 988`. | With digits in A, B, C order, try `3 7 4`, `3 7 6` and `3 8 6`. The first conflict is in the units, tens and hundreds respectively. Reject a fourth digit, a leading zero and two letters sharing one digit. Zero is allowed for C. |
| Both trials | Enter an unfinished paper response. Check a trial, change one choice, undo, clear and retry the entire case. Return through the catalogue, reload and switch editions. | Feedback follows the current values and language. A trial never supplies a value to the paper field, requests help or opens a solution. Older or malformed trial data cannot erase the ordinary response. |
| Layout and access | Use keyboard alone and a narrow touch viewport at 320 CSS px with 200% text. Inspect all three languages. | Verify that a learner can identify a cell or letter, follow a conflict without colour, read all digits, revise a choice and reach the main answer. Check visible and accessible text before and after each disclosure. |

Retain the six existing Activity results, all 123 cases and their 37 original drawings. Compare the saved attempts, due reviews and awards before and after trying both panels. Record real-device and learner observations separately.

## Checking complete lists

Follow the [W53 walkthrough](problem-practice.md#building-a-complete-list). Derive the expected sets independently of the learner controls. Test an empty list, a single valid entry, a partial list and a complete list in different orders. Replacing a missing entry with a second copy of another must never pass.

| Case | Independent calculation | Checks |
| --- | --- | --- |
| M064 · bag sizes | Divide 90 by every integer from 1 to 90. The exact pairs are 1 × 90, 2 × 45, 3 × 30, 5 × 18, 6 × 15 and 9 × 10. Either position can be the size if the other is at least two. | Accept 1, 2, 3, 5, 6, 9, 10, 15, 18, 30 and 45. Reject 90 for one bag and 7 for uneven packing. Try zero, a non-integer, an oversized value and a repeated size entered as 03 and 3. Replace 45 with a second 30. |
| M072 · prime copies | For an independent numerical check choose 2, 3, 5 and 7. Count the positive integers that divide 420 exactly. Match them to products of the four primes with copy limits 2, 1, 1, 1. | Accept all 24 distinct choices, including the empty product and the full product. Remove an interior choice. Reject the resulting short list, a repeated choice in its place and extra copies of any prime. The child sees symbolic primes throughout. |

Verify a change, removal, undo, clear, close, reload, catalogue return and language switch. Confirm that a malformed trial cannot erase an ordinary answer or open hint. Retry one case and reopen the other. Compare the answers, help state, attempts, reviews and achievements before and after the trials. A complete list provides no evidence of an independent explanation.

Inspect all three languages with keyboard and touch, including a wide view and 320 CSS px with 200% text. Compare visible and accessible names for the two roles in a pair and the repeated letters in a product. Check for premature answers, missing entries supplied by the interface or protected words exposed before disclosure. Retain the M064 tree, its description, all 123 cases, 37 drawings and six Activity results.

## Checking weighing plans

For [W54](problem-practice.md#planning-balance-comparisons), use an independent physical model for M028. Give standard tiles mass 2. In turn, give each of A, B, C and D mass 1 or 3. Sum the masses on each pan. Write L when the left pan is heavier, R when the right is heavier and = for balance. In the table, A/B means A on the left and B on the right. A plus sign marks a heavier tile and a minus sign a lighter one.

| Odd tile | A+ | A− | B+ | B− | C+ | C− | D+ | D− |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A/B, then A/C for every reading | LL | RR | R= | L= | =R | =L | == | == |
| A/B, then AB/CD after either tilt or D/B after balance | LL | RR | RL | LR | == | == | =L | =R |
| AB/CD, then A/B after L or C/D after R | LL | R= | LR | R= | RL | L= | RR | L= |

The first two plans both work. Each final path identifies a single tile even when its weight difference is unknown. The last plan works for every heavy tile but fails for light tiles. L= still permits C or D. R= still permits A or B. AB/CD cannot balance, so the checker must never demand that branch. Each tilt after this opening leaves four identities for at most three further readings.

- Admit 12 oriented single-tile comparisons and six oriented two-against-two comparisons. Reject reused tiles, missing tiles on one pan, unequal counts, unknown labels and invalid branches. Verify the guarantee by grouping reachable paths by tile identity. Permuting tile names or swapping the pans with the corresponding branches preserves the result.
- Check blank, incomplete, ambiguous and successful plans. Check the first plan again after removing just one reachable follow-up. Change the opening, undo, clear, reopen, reload, switch language and retry. Reject corrupt plans and histories without losing the ordinary response or hint.
- Compare the visible pans, their spoken equivalents and feedback in English, Ukrainian and Russian with a keyboard and emulated touch. Check a wide screen and 320 CSS px at 200% text. Inspect before checking, after checking and after opening help. Never supply the minimum, a replacement comparison or a proof in the planner.
- Verify the original answer separately. One weighing gives at most three readings for four identities. A successful plan with two weighings and this lower bound establish the minimum together. Check that the planner changes no assessed attempts, reviews or awards. Keep 123 cases, 37 drawings and six Activity results.

## Checking geometric constructions

Use the [W55 walkthrough](problem-practice.md#cutting-and-assembling-shapes). Check the original figure and the editable drawing separately. Positions below give the row and column of the upper left cell, starting at 1. Count occupied grid cells independently of the shape checker.

| Trial | Independent expectation |
| --- | --- |
| M100 · horizontal pieces at A(1,1) and B(1,5) | Two rows of eight cells. Accept the translated shape and swapped pieces. |
| M100 · vertical pieces at A(1,1) and B(5,1) | Eight rows of two cells. Accept either orientation without requiring a particular move sequence. |
| M100 · horizontal A(1,1) | Reject horizontal B(2,1) for overlap, B(4,1) for a gap, B(3,2) for an offset and B(3,1) for a square. Keep the pieces inside the board. |
| M100 · horizontal A(1,1) and vertical B(1,3) | The outer box has area 16 but four cells are double-covered and four are empty. Reject even if the area totals agree. |
| M100 · length | The long edge spans eight cells. At 2 cm per cell it measures 16 cm. Check both entries. Reject 8 and 8, 2 and 4, missing values and fractional input. After a move, recheck the construction before accepting a measurement. |
| M109 · segments | Enumerate the 16 subsets of OA, OB, OC and OD in different orders. Only the full set works. For each of AB, BC, CD and DA, check that both endpoints connect to O. Reject a diagonal on its own and any three segments. Removing a segment must invalidate success. |

For M109, the original square must still show the four corners and centre without cuts. In the trial, an unbroken diagonal through O leaves O on the shared edge. Neither resulting triangle has O as a vertex. The construction proves sufficiency. Verify the lower bound separately in the existing solution. Every outer side needs a triangle, and a triangle with O as a vertex can cover at most one outer side.

For both cases, use the keyboard and emulated touch in Ukrainian, Russian and English. Inspect the drawings, accessible labels, visible focus, feedback and ordinary answer at desktop width and 320 CSS px with 200% text. Check the original figures before and after disclosure. Inspect undo, reset, closing, reloading, language changes, retry, older drafts and malformed history. Confirm that work never writes the answer, opens help or creates assessed progress. Retain all 123 cases, 37 drawings and six Activity results.

## Checking games and graphs

Follow the [W56 walkthrough](problem-practice.md#testing-a-strategy-and-drawing-a-network). Derive the losing positions independently. Work up from a pile of one. A player can win by taking the last object under the winning rule or by leaving a losing position to the opponent. Treat taking the last shell in M013 as an immediate loss. Only consider moves from 1 to 4 that fit the pile.

| Case | Winning plan | Countermoves to every other opening |
| --- | --- | --- |
| M013 · shells | Take 2 to leave 16. After the opponent takes 1, 2, 3 or 4, reply with 4, 3, 2 or 1 respectively. Leave 11, then 6, then 1. The opponent takes the last shell and loses. | Against openings 1, 3 and 4, the opponent takes 1, 4 and 3 respectively, leaving 16, 11 and 11. The opponent can now use the same reply rule. |
| M119 · stars | Take 3 to leave 15. Use the same four replies to leave 10, then 5, then 0. The first player takes the last star and wins. | Against openings 1, 2 and 4, the opponent takes 2, 1 and 4 respectively, leaving 15, 15 and 10. The opponent can now use the same reply rule. |

Check the same sequence of takes in both games. For example, 4, 4, 4, 4, 2 ends with the first player losing M013 and winning M119. No further move is legal. The result describes only this play.

For each game, try an incomplete plan, then check every legal opponent move at every reachable position until play ends. A reply larger than the remaining pile is illegal. In M119, for example, open with 3 and always reply with 4. If the opponent takes 4 on each turn, the pile falls from 15 to 11, then 7, then 3. Reject the next planned 4 without making that move.

In M013, open with 2 and always reply with 4. The first player wins if the opponent always takes 1, but loses when the opponent takes 4 twice. In M119, open with 3 and always reply with 1. The first player wins against repeated takes of 4 and loses against repeated takes of 1. Reject both plans. Replay any reported counterexample against the submitted choices. A failing example must leave the repair to the learner.

For M022 count the two endpoints of each path independently. Count a marker towards the target only if its degree is positive and even. A crossing adds no marker. Selecting one marker twice or trying to add an existing pair in reverse order must leave all counts unchanged. Removing a path reduces both endpoint counts by one. Check these drawings in different orders.

| Drawing on nine markers | Expected decision |
| --- | --- |
| Triangle and two disjoint pairs, with two markers unused | Three positive even counts, but two markers have no path. Reject. |
| One central marker joined to the other eight | One even count. Every marker has a path, but the question requires at least two even counts. |
| A cycle through all nine markers | Nine even counts. The drawing meets both conditions and can be improved. |
| Triangle and three disjoint pairs | Three markers of degree two and six of degree one. Accept. |
| A chain of five markers and two disjoint pairs | The three internal markers have degree two. Accept this different minimum as well. |

Inspect the M022 explanation prompt before the first move. Ask whether two even counts are possible. A heading such as “Explain why two cannot work” gives away the first decision. Leave the conclusion and the endpoint argument out of the initial instructions and accessible descriptions.

Check the lower bound separately. Every path contributes two ends, so the sum of degrees is even. Exactly two even degrees would leave seven odd degrees and an odd sum. The two constructions with three even degrees establish attainability. Compare this reasoning with the disclosed solution. Neither a drawing nor text entered in the explanation field certifies a proof.

Use keyboard and emulated touch in Ukrainian, Russian and English on a wide screen and at 320 CSS px with 200% text. Compare visible focus, move logs, paths, counts and feedback with the accessible descriptions. Inspect all channels before help, after a hint and after deliberate disclosure. Check undo, reset, closing, reloading, related-case return, a language switch, case retry and older or malformed drafts. Keep the two game drafts separate. Restore the drawing across languages and each explanation only in its own language. Check the original figures and ordinary answers independently. Preserve help, attempts, reviews, awards, 123 cases, 37 original drawings and six Activity results.

## Checking chance and frequency

Use the [W57 walkthrough](problem-practice.md#comparing-draws-with-all-possible-pairs). Derive expectations from the original M118 grid. For each of six first tiles there are five choices left. The other row has two tiles with a different shape. That gives 12 wins in 30 equally likely ordered draws. Each unordered pair has two orders, so 6 of 15 pairs win and the exact chance is 40%.

| Check | Independent expectation |
| --- | --- |
| Sampling | Supply repeatable choices covering all six first positions and each of the five remaining positions. Each ordered pair occurs once across these 30 choices. Reject any self-pair. Restore the full tray before each new trial. |
| Prediction | Try no prediction, 0, 100, a fraction and a value above 100. Save only whole percentages in range. Freeze a saved prediction on the first draw. At zero trials show no observed percentage. |
| Frequency | Use one win and one loss to show 50%. Add one win and two losses to reach 40%. In both cases the percentage describes the sample. For one win in three, mark 33.3% as approximate in the current locale. Repeating a pair in separate draws is legal. No sample establishes the exact chance. |
| Batches | Compare two successive batches of ten with the same 20 single draws. Match the cumulative counts and last pair. Allow ten at 990, only singles at 991 and no draws at 1,000. Check restart and undo. |
| List | Build in another order without drawing. Accept a pair once. Reject a tile with itself, a duplicate and its reverse. Check a list of 14 without identifying the missing pair. Add it, check again, then remove a pair and confirm that the previous success disappears. |
| Disclosure | With a complete checked list, show 6 out of 15 and ask for the conversion. A prediction, a hint, a wrong answer or a matching sample cannot unlock the exact percentage. Keep the complete list in place and test both ways to see the exact percentage. First submit a correct answer. In a separate visit, request the solution and wait for it to open. Neither route supplies a missing list. Inspect visible text, accessible names and announcements. |

Use keyboard and emulated touch in Ukrainian, Russian and English on a wide screen and at 320 CSS px with 200% text. Compare the original grid, latest draw, tile names, counts and feedback. Check closing, reload, language change, undo, reset, whole-case retry, earlier saves and malformed history. Verify that working in the experiment leaves the ordinary response, help and solution state alone. Preserve assessed attempts, reviews, awards, 123 problems, 37 original drawings and six Activity results.

## Checking stepwise arguments

Run the [W58 walkthroughs](problem-practice.md#building-an-argument) in Ukrainian, Russian and English. Solve each problem independently. Compare the following arguments with both the original solution and the optional review. The site checks only a choice or number. A learner may use a different argument.

| Problem | Complete reasoning and alternatives | Incomplete reasoning to catch |
| --- | --- | --- |
| M075 | There are six possible remainders, 0 to 5. Among seven different positive numbers two must share one. Write them as `6a + r` and `6b + r` with `a > b`. Their difference is `6(a − b)`, a positive multiple of six. Equivalently, colour a number line with six colours repeating in order. Two stops must share a colour and their distance spans whole cycles. | Stops 8 and 14 work on one ticket. This gives no guarantee for another ticket. Six stops numbered 1 to 6 show why the seventh matters. A repeated group alone still needs the subtraction argument. |
| M022 | Count both ends of each path. Exactly two even counts among nine would leave seven odd counts and an odd sum. The minimum is three. The original solution uses a triangle and three disjoint pairs. The method review uses three separate chains of three markers. Each middle marker touches two paths and each end marker touches one. Compare a [chain of five and two disjoint pairs](#checking-games-and-graphs) as another valid drawing. | A successful drawing establishes attainability alone. Ruling out two without building a valid example leaves attainability open. A triangle with six unused markers breaks the first rule. |
| M118 | In a fixed order the partner counts are 5, 4, 3, 2 and 1. This gives 15 pairs. Each of the three tiles in the first row has two winning partners in the second row, so 6 pairs win. Equivalently, any first tile leaves 2 winning choices among 5. Both give 40%. | Two wins in five trials can occur by chance. An observed 40% is still a sample. Counting reversed pairs twice only in the denominator gives a wrong fraction. Follow [QA56](#checking-chance-and-frequency) for the separate checked list. |

1. **Check the inventory.** In each edition require the [original three](#worked-reasoning-checks) and these three to have an ordered walkthrough and a matching [method review](#method-review-checks). Keep both controls off the other 117. Reject a missing edition, swapped steps, a plan on the wrong case or a changed answer type. Preserve the three graduated hint sets, three problems with first-step choices, the six W30 examples and the two [W59 examples](#checking-tile-guarantees), 123 IDs, 37 original drawings and six Activity results.
2. **Inspect each disclosure.** Start fresh, with a wrong answer and with a hint. Check visible text, accessible names and announcements before opening, after each step and after closing. Keep only the current question and earlier disclosures in the panel. Keep the final guarantee, minimum and exact percentage out of the walkthrough until the solution opens. Preserve the separate feedback a learner can obtain by checking their own minimum drawing in M022 or complete list in M118. Neither check supplies the proof or opens the ordinary solution.
3. **Check each way to finish.** Try a correct first response, a direct reveal and a reveal from the last question. Compare the response, outcome and saved solution. Selecting Yes without submitting it must leave M075 open. Checking Yes must confirm only the choice. Contrast an empty choice and No. Neither reading nor checking a number certifies the reasoning. Keep the comparison prompt and closed review inside the visible solution. Read the three steps in order without prediction prompts.
4. **Protect recall.** With a pending C06 draft, inspect M075 before requesting help. Keep the protected term out of the walkthrough. Cancel a hint, a direct solution request and the final walkthrough request separately. Check that focus returns to the opener, the draft stays intact and hidden content stays out of the accessibility tree. On a correct answer or a saved solution, withhold the method and comparison until the solution passes the existing word check. Only the ordinary disclosure may record a cue.
5. **Return and recover.** Close and reopen, restart the walkthrough, reload, switch language and retry the case. Check [visit and draft rules](data-model.md#problem-library-drafts) from the catalogue and M075 strategy path. Compare the answer, hint, M022 paths and notes in each language, M118 grid, trials and list before and after reading. Keep review dates, attempts and awards unchanged. Test keyboard focus, Escape, touch, 44 × 44 CSS px targets and wrapping on a wide screen and at 320 CSS px with 200% text.

## Checking tile guarantees

For [W59](library-development-plan.md#w59), start with [M068 and its two examples](library-admission.md#w59-tile-draws). In each of `uk`, `ru` and `en`, solve from the prompt before looking at the key. Keep the two changes relative to the parent. Asking for a pair among four shapes would change both conditions and give a minimum of five.

| Case | A legal draw that still misses the target | Why one more always works |
| --- | --- | --- |
| M068 | Two of each of five shapes make 10 without a triple. | With 11 tiles, some shape exceeds two. |
| M068-v1 | Two of each of four shapes make 8 without a triple. | With 9 tiles, some shape exceeds two. |
| M068-v2 | One of each of five shapes makes 5 without a pair. | With 6 tiles, some shape repeats. |

1. **Check the content.** Compare all six [edition handoffs](library-admission.md#edition-handoff) with the compiled prompts and all three solution steps. Require blind draws without replacement, at least three tiles of every shape and a least guaranteed count for any one shape. Reject a missing edition, swapped examples, altered givens, a wrong key or an explanation that still argues for a triple on the pair question. Identical numbers across languages alone cannot detect that last error.
2. **Control disclosure.** Open M068 from the library. Inspect the page and accessibility tree when fresh, after the hint and after a checked 10. Keep both examples unavailable until a correct 11 or an explicit solution request. Use both routes. M068 keeps its one hint and has no walkthrough. Restore an earlier saved solution with both examples fresh.
3. **Check one example at a time.** Try each first. Check empty and malformed input, the largest draw that can miss, the parent's 11 and the sibling's answer. A larger draw can guarantee a match and still fail the minimum. Correct the response or request the solution. Only the active example may show its three steps. Distinguish a revealed answer from a correct response. Neither certifies a proof.
4. **Recover and retry.** Keep different responses in the two examples. Switch, close and reopen. Check both responses, feedback and solution visibility. Retry one while the other has work. Compare the parent draft and saved records before and after the visit. Check [reset boundaries](data-model.md#problem-library-drafts) on parent retry, exit, language change and reload. Expect no example work in storage, attempts, reviews or awards.
5. **Check access and inventory.** Exercise the [QA29 controls](#related-example-checks), including arrow keys, Escape back to the original solution, focus on retry, accessible feedback and 44 × 44 CSS px targets. Use a wide view and emulated touch at 320 CSS px with 200% text. Retain the six W30 examples, both original example drawings, 123 catalogue problems, 37 catalogue drawings and six Activity results per language. Reconcile all eight examples under [QA49](#checking-library-releases).

## Checking library extensions

Use the [stage criteria](library-development-plan.md) with QA51–QA59 in the [verification matrix](#verification-matrix). For each implemented activity, start with a valid solution and an independently derived alternative where one exists. Introduce one invalid step, recover, reopen the draft and compare all three editions. Test the same mathematical decision with keyboard and touch. Inspect what is visible and spoken before help, after a hint and after disclosure. Check existing records before and after the activity. A successful construction, a selected explanation and an independent argument are different evidence.

At [W60](library-development-plan.md#w60), report which stages and versions were actually available. Reproduce the most consequential failure in each area. Record evidence gaps explicitly, including any missing learner observations, physical devices or assistive technology checks.

### QA59 audit record

The [W60 audit](library-teaching-usability-audit.md) uses the [W59 publication](deployment.md#w59-publication-record) at `c95ac1526782362480c5e994edf9096ab10e3a56`. Follow its [stage checks](library-teaching-usability-audit.md#stage-checks) and [journeys](library-teaching-usability-audit.md#learner-journeys) with a synthetic profile. Compare the same ordinary answer after an edit, a trial reset and a whole-problem retry. Check the original draft and visit-only work separately on return. Record the revision, language, route, input method, viewport, disclosure state, expected and actual result for each failure and retest.

Use the [priorities and retests](library-teaching-usability-audit.md#priorities-and-retests) to reproduce a specific concern. Distinguish a rejected strategy and an intentional reset from a failed save. Keep [two-visit evidence](library-teaching-usability-audit.md#questions-for-two-visits), device sessions and human editorial review open until observed.

## Checking the audit follow-up

Use [W61–W65](library-development-plan.md#follow-up-to-the-w60-audit) and the [W60 baseline](library-teaching-usability-audit.md#priorities-and-retests). For W61, apply the [restart rules](problem-practice.md#correcting-an-answer-or-starting-over) wherever a check calls for retrying the whole problem. Record the revision, problem, language, route, starting work, expected and actual states, focus, failure and retest. Use synthetic profiles. Compare Ukrainian, Russian and English, keyboard and touch, wide and 320 CSS px views with text enlarged to 200%. Check visible focus, 44 × 44 CSS px targets, wrapping, accessible names and descriptions. Keep physical device, screen reader and learner observations separate from browser automation.

### Checking a problem restart

For [W61](library-development-plan.md#w61), test each row of [work at risk](library-development-plan.md#work-at-risk) independently against a fresh draft and the same tool opened with no work. Include previous saves without the optional field and rejected malformed states where a reader already validates them. Exercise these paths in the browser.

1. **Correct.** Recreate [the two failed checks](library-teaching-usability-audit.md#correcting-a-number-without-starting-over). Use six paths, a checked minimum, a note, a hint and 4 in M022. In M118 use a 30% prediction, two controlled trials with one win, two listed pairs, an incomplete result, a hint and 41. Choose **Edit my answer**. Verify focus, the original value and unchanged feedback, help and work before typing. Replace the values with 3 and 40 and check again. Compare direct editing. On M075 check No and focus that selected radio without changing it. Moving focus alone must never submit or save.
2. **Keep.** From each miss and again after a correct check or an explicit reveal, request a restart. Include a closed work area. Inspect what the dialog names and describes. Test Tab and Shift+Tab, Enter on the initially focused **Keep my work**, Escape and touch cancellation. Return to the initiating button with the same answer, hint or solution, work, Undo and saved data. Check that dismissal cannot activate an underlying control. Preserve the existing saved-layout description at both entry points.
3. **Restart.** Confirm from both locations. Verify one reset and focus on the answer after a miss or on the question heading after a solution. Wait for save, reload and reopen the same problem. Expect a blank answer, no open help or solution and fresh tools with no prior notes, trials, layouts or recoverable history. Check another problem, filters, saved choices, mixed sets and assessed records for unrelated changes.
4. **Try the boundaries.** Open, close or check an unused area. Ordinary input and help alone still allow a direct restart. Repeat with only a note in another language in M022, an unfinished M118 prediction, a stored zero, one tile of a pair and an empty tool with prior work still available through Undo. Each must prompt. **Reset drawing** still keeps notes. Resetting the working board still keeps saved layouts. A whole-problem restart must protect those remnants too.
5. **Compare temporary answers.** Enter different values in the M068 examples. Retry one, switch to the blank one and close the panel. The hidden answer alone requires confirmation. Cancel and reopen to verify both states. Confirm a parent restart and return to the solution to verify both are fresh. A completely empty pair must allow immediate restart. Keep all temporary entries and the dialog out of storage.
6. **Check isolation.** Revisit the same draft through another available route. Verify that a stale confirmation cannot reset a different problem. Repeat [QA34](#competing-drafts) with a rejected numeric edit. Editing, cancelling and restarting must never silently accept or discard the pending replacement. Exercise the [word safeguards](#recall-across-activities) separately. Restart consent must never count as permission to disclose a word. Compare the stored draft and the 15 assessed skill histories before and after each branch.

### Checking work area discovery

Use the [W62 catalogue rules](problem-practice.md#finding-a-work-area) in all three languages. Repeat the [W51 checks](#checking-library-topic-filters), including an older saved `interactive` filter, a language switch, reload and return to the focused result. Compare the selected label, accessible option and badges on the [six problems](library-development-plan.md#w62). Check that long labels fit in narrow columns even on a wide screen.

1. With **Boards and visual models** selected, search for M013 under the games subject and M118 under probability. In both cases also try Games as Topic, level 3 and an illustration. Check the status message and activate **Search all activities**. Expect **Any activity**, the same query and other filters, and focus on the first result without opening it. Repeat with just the games subject and the board filter, leaving the query blank. Expect several results starting at M013. Changing the selector directly keeps focus there.
2. Repeat with a conflicting topic, an unknown ID or **First steps**. Expect no shortcut. Check the separate **Clear filters** action and its return to search.
3. Start with only the board filter active. Compare the English queries `M078 sorter`, `M078 remainder` and `M078 eight slots`. Only the first matches both the original and the neutral preview. Only that query should offer the shortcut. Repeat with equivalent words in the other editions. An exact M078 search can offer it. Inspect the status, controls and restored preview for [protected words](#recall-across-activities). Keep the C06 draft, help history and assessed records unchanged.

### Checking focus after a strategy error

For [W63](library-development-plan.md#w63), try the [strategy controls](problem-practice.md#testing-a-strategy-and-drawing-a-network) in M013 and M119. In the table, replies follow the opponent's takes of 1, 2, 3 and 4 in that order. Compare each trace with the [last-move rules](#checking-games-and-graphs).

| Plan to check | Expected result and keyboard focus |
| --- | --- |
| Leave everything blank. Check twice without editing. | Each check returns directly to the opening. |
| Choose only the opening. Leave all four replies blank. | The check asks about a take of 4. Focus that reply even though an earlier field is empty. |
| Open with 2 in M013 or 3 in M119. Enter 4, 3, 2, 1 and omit one reply in turn. | Focus the omitted reply. Filling it and checking again gives a guaranteed win. Focus stays on the button. |
| Open with 1 and enter 4, 3, 2, 1. | The trace 1, 1, 4, 1, 4, 1, 4, 1 leaves one object. Focus the reply to a take of 1. The planned 4 is illegal and stays out of the trace. |
| Open with 3 in M013 or 2 in M119. Enter 4, 3, 2, 1. | The losing trace reaches zero. Keep focus on the button with no invalid field. In M013 repeat with only the reply to 1 filled. The loss still takes priority. |

For a field error, check visible focus, one invalid selector and its accessible description against the localized status. Preserve the played moves, other choices, ordinary answer and hint. Editing the plan removes stale feedback. Reopen, reload, change language, play a move and undo without replaying the focus change. Verify the spoken result separately on a device.

### Checking the example notice

For [W64](library-development-plan.md#w64), check both [related examples](problem-practice.md#related-examples) on each of M045, M068, M081 and M090. Repeat [QA29](#related-example-checks) and [QA58](#checking-tile-guarantees) across all three editions.

1. **Read before entering an answer.** Solve the original problem or open its solution. The notice appears only when the example panel is open. Find it once between **Choose an example** and the two options. Verify the group's accessible name and its description from both sentences. Opening focuses the panel heading. Tab to the selected radio, switch with the arrow keys and Tab to the answer. Verify that the answer field’s accessible description still includes the question and any feedback. The notice adds no focus stop or live region. Compare [word safeguards](#recall-across-activities) before and after opening the panel from the same visible solution. The notice must add no visible or spoken clue or new help for C06, C11 or C15.
2. **Keep both answers.** Enter different values and check one. Switch examples, close with Escape and verify focus on the original solution. Reopen and check the selection, both entries and their separate feedback. Repeat with the close button. **Clear this answer** before completion and **Try this example again** after a correct check or reveal must each reset only the selected example.
3. **Cancel a restart.** Close the panel with only the unselected example filled. Follow [QA60](#checking-a-problem-restart) with **Keep my work** and Escape separately. Reopen to check both states. With no other work, a blank pair alone must allow a direct restart.
4. **Start fresh.** Recreate two entries before each independent action. Leave and return, reload, change language or confirm a whole-problem restart. The first three preserve the saved original solution. The last clears it too, so solve or reveal again. Reopen each time. The first example is selected and both have blank inputs, no feedback and hidden explanations. Verify that neither example creates saved entries, attempts or reviews.

### Checking the weighing hint and subject label

For [W65](library-development-plan.md#w65), compare the [audit examples](library-teaching-usability-audit.md#priorities-and-retests) with the two wording decisions in each edition. Check the packaged hints and the rendered subject options independently.

1. **M028.** Start with the hint and planner closed. Open only the hint. It leaves the standard tile, next weighing and minimum for the learner. Restore the open hint with an unfinished plan after reload and a language switch. For A against B, check left heavier, balance and right heavier. AB against CD can tilt either way but cannot balance. Check text, pan positions and accessible descriptions against the [eight hidden cases](#checking-weighing-plans). In a learner observation, ask why one weighing cannot suffice before opening the planner. Its depth already suggests a possible answer.
2. **Subject.** With the query and all other filters cleared, the saved `pigeonhole` key must return exactly M028, M068, M069, M075 and M078 in that order. Check the selected caption and accessible option, announcements, return focus and language changes. The label must stay out of search text and result cards. Inspect the neutral M078 preview. Repeat [Activity recovery](#checking-work-area-discovery) with the subject selected. The shortcut must never confirm a word found only in the protected question.
3. **M075.** Compare three fresh starts. Privately prepare the first by searching for the exact ID with unrestricted filters and opening the result out of view and earshot. In the second, inspect the subject and previews before opening the ticket. In the third, inspect the [strategy path](problem-practice.md#strategy-paths) at step four of **Does it always work?** The prompt about groups of six already offers support. A Yes response alone supplies no proof.
4. **Protect recall.** With a pending C06 draft, check the [word safeguards](#recall-across-activities) at the M078 question and the M075 hint and solution. Check cancellation, the warning after a correct choice and explicit consent separately. Browsing alone must preserve the draft and add no help, attempts or reviews.

## Checking library releases

Use the [W50 verification record](library-release-checks.md) and the [W49 admission decisions](library-admission.md). Keep a clean copy of the input. Change one condition at a time in a disposable copy or in memory. Confirm that the diagnostic identifies the intended fault, then check the unmodified input again.

- Reconcile the 123 identities, 369 base presentations, 37 original figure owners, 111 localized originals and eight temporary examples in three editions. Count the 24 example presentations separately, including six for [M068](#checking-tile-guarantees).
- Retain the focused checks for the W45 map, W46 clues, W47 models and [W48 visual access](#checking-library-access). Match each calculation to its actual problem and distinguish a stored key comparison from a fresh derivation.
- Verify the production build under the project prefix. Reject a missing edition, missing problem or unexpected file. Repeat [QA36](#checking-newer-activities) on an isolated local package with the entire library absent. That package must fail the normal release check.
- Record times for content validation, focused unit tests, build, library browser checks and full verification. Keep the tested digest and the [delivery evidence](deployment.md#release-path) for the corresponding revision. A local run cannot establish the served revision.

## Two-visit comparison checks

Use the [W43 adult guide](return-and-transfer.md) and [offline tests](../tests/e2e/visits-kit.spec.ts). Exercise all six choices in each of the three languages. Use synthetic profiles for rehearsals. Never use a real learner's profile to test a failure or change the clock to simulate delayed recall.

| Check | Expected evidence |
| --- | --- |
| Local sheets | With networking disabled, select one question by keyboard. Check direct fragments, switching and an empty or unknown fragment. Only one pair is visible. The same code appears on both sheets. No executable script, inputs, tracking, remote resources, saved records or completed examples. Keep the guides outside the [published package](deployment.md#local-commands). |
| Layout | Check 320 CSS px at 200% text and a desktop viewport. Review all 18 print combinations with one A4 page per visit at actual size, browser headers and footers off. Check margins, room to mark paper and isolation from other questions. |
| M5 and D16 | Rehearse the [sharing comparison](#explaining-a-decision) and [Digits path](#lesson-path-checks). Check the boundary of exactly four and the two counts with matching endings. Showing a reason or a strategy list first changes the evidence. Keep [delayed review](#pilot-review) separate. |
| W27 A and B | Use the [library rehearsal](#library-observation-checks). An exposed M052, a preview in another language or uncertain exposure cannot count as fresh. A declined M046 offer does not create a saved-choice opportunity. |
| W41 | Repeat [QA40](#return-to-a-library-set) with a confirmed problem and overview. Inspect position, figure, help and draft on return. A deliberate catalogue exit hides the shortcut. A missing confirmed draft requires investigation. |
| W40 | Repeat [QA39](#method-review-checks) and [QA29](#related-example-checks). Confirm the original solution stays available beside the related activity. Check both multipliers privately. Only an unexposed target shown separately before help can test a fresh first reason. |
| Interpretation | Apply the [decision record](return-and-transfer.md#decision-record) to a changed build, a voluntary stop, an assisted start, help after an independent start and zero eligible pairs. The counts must reconcile for each measure. Never treat a rehearsal as a learner visit. |

## Pilot review

The [W14 report](pilot-readiness.md) identifies the release candidate. Keep [Stage 5 evidence](stage-5-evidence.md) separate from the [M5 record](m5-session-review.md) by revision. Run the [three first-visit journeys](../tests/e2e/pilot-journey.spec.ts) in separate synthetic profiles and the [recovery rehearsal](../tests/e2e/release-recovery.spec.ts) on loopback. Repeat the [scored C10 and C13 checks](../tests/e2e/contrast-locales.spec.ts) in Ukrainian and Russian alongside the [English checks](../tests/e2e/contrast-cards.spec.ts).

Check the [offline guides](../tests/e2e/pilot-kit.spec.ts) in all three languages. Open each local file without networking and inspect print preview. Verify one A4 page per visit, a stopping option, room for private notes and no inputs, storage or external requests. Check both elapsed intervals, the no-review path and the conditions for observing a due C06 before a clue. Keep the [two-visit observation sheet](pilot-observation.md) and guides blank in Git. These checks leave **QA13 B open**.

Use the [Stage 8 observation guide](progress-and-motivation.md#pilot-observation) from the first lesson through a delayed return. Keep simulated dates for navigation tests separate from genuine recall observations. Record what to keep, revise and retest or investigate further before adding a topic. An unobserved task stays unverified.

Observe children in the intended age range using a first lesson, an unseen check and a return visit. Give one goal at a time. Ask “Where would you start?”, “Can you show why that works?” and “What would you practise next?” Wait for the first action before offering a clue.

| Record | Capture |
| --- | --- |
| Context | SHA, case, prior exposure, selected language, viewport, input method, motion setting and real intervals since visit 1 and the last relevant cue. |
| Observation | First action, point of hesitation, explanation in paraphrase and help used. Separate the quantity, term and reason. Track technical barriers separately. |
| Decision | Expected versus observed behavior, impact, proposed change and relevant QA ID. |
| Retest | After repair, repeat with an unseen equivalent case under comparable conditions. Check for shared cases such as C10 and P03. Compare difficulty and support. |

Keep notes anonymous and separate observed behavior from interpretation. Do not infer recall from copying an exposed label or infer comprehension from a completed animation. Use findings to revise the relevant specification before expanding the curriculum.
