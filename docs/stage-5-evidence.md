# Stage 5 · Decide with learners

**17 December 2026 · Gather missing evidence.** This record covers the earlier [Stage 4 release](pilot-readiness.md#stage-4-publication). Use the [M5 session review](m5-session-review.md) for new visits. QA13 B remains open for all three languages. Keep the teaching comparisons and intervals provisional. Defer curriculum expansion.

## Which build to observe

The Stage 5 baseline was `37ee11737d464a73f5dde0fdcc39e445072d9ec5`. Compare the [served revision](https://javaquasar.github.io/math-for-kids/revision.txt) with the [current candidate](m5-session-review.md#published-build) before each session. Record the actual revision privately. If the build changed, identify it separately and repeat affected checks. Use a fresh, separate local browser profile for each participant, especially on shared devices. Reserve it for that child's two visits. Keep technical checks in disposable profiles. Never prefill attempts, advance the clock or clear a returning learner's profile.

1. Open the [two-visit sheet](pilot-observation.md) and choose the matching local adult guide for [Ukrainian](../tools/pilot/uk.html), [Russian](../tools/pilot/ru.html) or [English](../tools/pilot/en.html). Keep the guide separate from the [child's screen](https://javaquasar.github.io/math-for-kids/). Print from the local file if preferred.
2. Wait for the first action. Use one prompt only when needed. Let the child stop at any point. Track the first attempt and any help separately, including a visible label, spoken clue or worked example.
3. Return after a real interval. Record time since the first visit and since the last relevant cue separately. An unknown interval stays unknown. If the child changes languages, start a separate word observation. Never ask for a translation.

## Technical checks on the published files

The downloaded Pages archive matched the [release record](pilot-readiness.md#stage-4-publication). We unpacked it into an empty directory, served it on loopback under `/math-for-kids/` and set `GITHUB_SHA` to the merge revision. All 286 original Chromium checks passed. The sorted digest of 1,050 files matched Actions before and after the replay.

| Scenario | Conditions and result |
| --- | --- |
| [First lesson and return](../tests/e2e/pilot-journey.spec.ts) | Separate synthetic profiles in Ukrainian, Russian and English. Keyboard, 360 × 800, reduced motion. C04 A with help on 1 May, B without help on 2 May, next date 5 May and a reachable stop. These dates came from a fixed clock. |
| [Lesson comparisons](../tests/e2e/lesson-contrast.spec.ts) | All three languages. Touch emulation and keyboard, 360 × 744, reduced motion, then 320 × 640 with double root text. Predictions changed the picture and created no scored attempts. |
| [Recovery](../tests/e2e/release-recovery.spec.ts) | An isolated English profile retained one C05 attempt, its due date and a paused C06 draft with help after a simulated stale revision and failed entry script. No fault was injected on Pages. |

Four [additional scored checks](../tests/e2e/contrast-locales.spec.ts) passed on the same archive after publication. They complement the original [English checks](../tests/e2e/contrast-cards.spec.ts). In Ukrainian and Russian, at 360 × 744 with reduced motion, keyboard navigation and radio selection, revealing A–F left no graded attempts. C10 G–I and C13 G–J then recorded independent outcomes in the selected language. The tests checked the displayed results, accessible descriptions and saved outcomes after reload. The client digest remained unchanged.

## Local facilitator materials

The local verification run passed 2,175 unit tests and 293 Chromium checks. The browser total includes the four additional scored checks and [three offline guide checks](../tests/e2e/pilot-kit.spec.ts). A byte comparison found only the expected `revision.txt` difference between the local build and the published package. All 1,049 other files matched. The adult materials stay outside the client.

At 320 × 640 with double root text and reduced motion, keyboard navigation displayed one prompt at a time. Stop hid the prompt and resume restored it. Each language printed to two A4 pages in Chromium at default scale, with five questions per visit and room to write. The guides run from local files without form fields, network requests or saved observations. Physical printing remains untested.

## Learner decision record

No individual records belong here. Keep the paper sheets private. Summarize only anonymous patterns, with gaps explicit. Do not copy session codes, answers, exact visit times or quotes into Git.

| Edition | First action, picture and help | Unseen case and reason | Real return and same-language recall | Changed skill, next review and stopping |
| --- | --- | --- | --- | --- |
| Ukrainian | Unobserved | Unobserved | Unobserved | Unobserved |
| Russian | Unobserved | Unobserved | Unobserved | Unobserved |
| English | Unobserved | Unobserved | Unobserved | Unobserved |

### What would change the decision?

| Question | Required observation | If evidence is weak |
| --- | --- | --- |
| Does the picture clarify the decision? | The child can point to the relevant quantity and explain a prediction on an unseen arrangement before feedback. | Check whether the difficulty is reading the figure, finding the control or applying the rule. Repeat with comparable difficulty and support. |
| Can the learner retrieve the term? | A real delayed attempt in the same language, with prior exposure and cues accounted for. Finding a quantity, naming it and explaining a rule have separate results. | Record the source of any clue. Preserve the supported result and seek a fresh opportunity for independent recall. |
| Can the learner judge the result and stop? | The child distinguishes self-check from grading, finds the changed skill and next opportunity and can stop freely. Observe an achievement only if earned. | Identify the point where navigation or feedback became unclear. Check whether the design discouraged asking for help. |

Apply the [release criteria](quality-assurance.md#what-counts-as-complete) to any blocker immediately. For each finding, record the affected QA check, edition, expected behavior, observed pattern, impact and remaining uncertainty. Separate interpretation from observation. The architect maps recurring confusion to a proposed change, the developer repairs it and the tester repeats the scenario on a genuinely unseen equivalent case. Compare help and recurrence. The reviewer checks the evidence before the coordinator records **keep**, **revise and retest** or **gather missing evidence**.

Physical device checks with a software keyboard, screen reader checks of speech and focus, and human review of mathematics, wording and figures remain open in each edition. No pilot decision authorizes [collection import](implementation-roadmap.md#separate-collection-import).

## Interpreting earlier attempts after M1

The [M1 audit](methodology-audit.md#1-two-routes-disagree-about-prior-help) found prior worked answers that the earlier pilot could miss. Keep the published observations above tied to their original build. Record the revision and whether a session starts with a new or returning profile.

M1 preserves previous decisions, dates and awards. A saved comparison or verified reveal can protect a later calculation. An old success receipt alone cannot establish that the explanation appeared. An interrupted or replaced draft may leave no usable record. Mark such prior exposure **unknown** in the facilitator notes. Choose a genuinely different example before drawing conclusions about independent work. Local regression checks supply no learner observations. QA13 B remains open.
