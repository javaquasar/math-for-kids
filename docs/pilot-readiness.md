# W14 pilot readiness

**17 December 2026 · Gather missing evidence before expanding the curriculum.** See the [current M4 candidate and M5 review](m5-session-review.md) and the earlier [Stage 5 decision](stage-5-evidence.md). The [public preview](https://javaquasar.github.io/math-for-kids/) is available. The [learner pilot](quality-assurance.md#pilot-review) remains open. Use the [two-visit observation sheet](pilot-observation.md) for private notes.

## Current observation materials

[W43](return-and-transfer.md) uses [W42](deployment.md#w42-publication-record) as the reference build for the combined guide. Check the actual served revision on both visits. The local sheets and technical rehearsals leave QA13 B, the physical device checks, editorial review and the pilot decision open. The earlier delivery records below identify their own builds.

## Candidate and delivery

This baseline records the W13 candidate at the start of W14 on 16 December 2026.

| Check | Evidence |
| --- | --- |
| Review | [PR #12](https://github.com/javaquasar/math-for-kids/pull/12) passed [verification](https://github.com/javaquasar/math-for-kids/actions/runs/49905408240) on the temporary merge `31bb943` with branch head `24b21b7`. Deployment was skipped on the PR. |
| Main verification | [Push run 49906074953](https://github.com/javaquasar/math-for-kids/actions/runs/49906074953) tested [W13](https://github.com/javaquasar/math-for-kids/commit/91a536d27aa886b043af127b99222ec4f53b1039) with the same Git tree as the PR branch head. All 211 Chromium checks passed before upload. |
| Deployment | The `Publish and check Pages` job used the `github-pages` environment to publish artifact `17049862909` to [Math for Kids](https://javaquasar.github.io/math-for-kids/). The uploaded archive SHA-256 was `889dccc09849eaa7b66928e43cd3ff480a961620a88476dc2c5ed21030dae122`. |
| Served revision | Expected and [served](https://javaquasar.github.io/math-for-kids/revision.txt) SHA at verification time was `91a536d27aa886b043af127b99222ec4f53b1039`. The [hosted browser checks](../scripts/smoke.mjs) passed at 21:17:29 UTC and passed again from a fresh Chromium profile at 21:19:02 UTC. The live link changes with later releases. |
| Downloaded client | The 987-file [client digest](../scripts/artifact.mjs) was `8ce9f94b6a416a7ad3c2122553c93f60d9bbdf1bccb2179fdd5191dd4595bdfd` in Actions and before and after the isolated replay. This digest covers the sorted paths, lengths and file bytes inside the archive. |
| Prior verified release | [W11–W12](https://github.com/javaquasar/math-for-kids/actions/runs/49898449969) served `d61a24a124950d5901d4ca7ab2577a699addc04b` at 20:38:52 UTC. No compatibility decision follows from a successful deployment alone. |

The hosted checks visited and reloaded all 16 progress entries, lesson and practice routes, switched languages and checked images without submitting answers. A separate hosted pass confirmed 404 responses for `review/C99/` and `media/missing-picture.png`. Fresh profiles showed an [empty Ukrainian map](assets/w14/uk.png), a [Russian word skill without its answer](assets/w14/ru.png) and the [English C04 picture and choices](assets/w14/en.png). These captures contain no learner history.

## Stage 1 publication

On 17 December 2026, [PR #15](https://github.com/javaquasar/math-for-kids/pull/15) corrected C07 and dialog focus. [PR #16](https://github.com/javaquasar/math-for-kids/pull/16) fixed an immediate review start during navigation from My progress. [Main run 50000655587](https://github.com/javaquasar/math-for-kids/actions/runs/50000655587) passed 2,138 unit tests and 228 Chromium checks.

| Publication record | Verified value |
| --- | --- |
| Main and served revision | [`7d3c71513f41a46d8aba15a9bb90e3b29be6fec9`](https://github.com/javaquasar/math-for-kids/commit/7d3c71513f41a46d8aba15a9bb90e3b29be6fec9) |
| Pages artifact | `17090832807` |
| Archive SHA-256 | `9312bbd1457af53727efe41fbdb2eb9c2108edf776639ae49f630f2c17b0493a` |
| Verified client digest | `684020395c93f27216c0d3804c41f38ecb537aed9dadf23c1fe8b52388ac7189` |
| Hosted check | The revision matched and the Pages smoke check passed at `2026-12-17T07:30:28.024Z`. |

This delivery record covers the development preview. Physical device, screen-reader, editorial and learner evidence remain open. The recovery exercise and verification matrix below describe the original W14 review.

## Stage 2 publication

On 17 December 2026, [PR #17](https://github.com/javaquasar/math-for-kids/pull/17) addressed the [four return issues](quality-assurance.md#stage-2-return-checks). [Main run 50019208041](https://github.com/javaquasar/math-for-kids/actions/runs/50019208041) passed 2,141 Vitest tests and 241 Chromium checks.

| Publication record | Verified value |
| --- | --- |
| Main and served revision | [`86362e0c8f8f0bbcd429e96108f1477da27120a0`](https://github.com/javaquasar/math-for-kids/commit/86362e0c8f8f0bbcd429e96108f1477da27120a0) |
| Pages artifact | `17099114180` |
| Archive SHA-256 | `2767b583f72a3420703451fcebaae0d6f9579d9cfc1732c158f1dbf112cdd67d` |
| Verified client SHA-256 | `4c5ee22303943e6cf7b2e27f3454cf3510561edfb03fd19413bf28481b495a5e` |
| Hosted check | The revision matched and the Pages smoke check passed at `2026-12-17T09:23:52.779Z`. |

## Stage 3 publication

On 17 December 2026, [PR #18](https://github.com/javaquasar/math-for-kids/pull/18) delivered the [entry and layout changes](stage-3-comparison.md). Both [PR verification](https://github.com/javaquasar/math-for-kids/actions/runs/50026706892) and [main verification](https://github.com/javaquasar/math-for-kids/actions/runs/50027582833) passed. The main run covered 2,143 Vitest tests and 265 Chromium checks.

| Publication record | Verified value |
| --- | --- |
| Main and served revision | [`d1bbdc397e399f18814080592178569476f9bd2c`](https://github.com/javaquasar/math-for-kids/commit/d1bbdc397e399f18814080592178569476f9bd2c) |
| Pages artifact | [17103510692](https://github.com/javaquasar/math-for-kids/actions/runs/50027582833/artifacts/17103510692) |
| Archive SHA-256 | `c2e0e7abd45bd7e5a7022635ff29d1ef7359ab4ee5c95905dd44cee1644ce9fd` |
| Verified client SHA-256 | `3ca498ee2cb3c8525c5618e506dda6f6404bcb9532bfdb492f4db6e875672d7b` (987 files) |
| Hosted check | Smoke passed at `2026-12-17T10:10:59.258Z`. An independent request for `revision.txt` returned HTTP 200 and the same SHA at `10:11:38.040Z`. |

The pilot decision remains open. See the [next publication](#stage-4-publication) for the contrast cases.

## Stage 4 publication

On 17 December 2026, [PR #19](https://github.com/javaquasar/math-for-kids/pull/19) delivered the [teaching comparisons](stage-4-comparison.md). [PR verification](https://github.com/javaquasar/math-for-kids/actions/runs/50031892605) passed. The merge preserved the tree of `a4d96f8`. [Main verification](https://github.com/javaquasar/math-for-kids/actions/runs/50032747756) passed 2,175 unit tests and 286 Chromium checks before upload.

| Publication record | Verified value |
| --- | --- |
| Main and served revision | [`37ee11737d464a73f5dde0fdcc39e445072d9ec5`](https://github.com/javaquasar/math-for-kids/commit/37ee11737d464a73f5dde0fdcc39e445072d9ec5) |
| Pages artifact | [17104758230](https://github.com/javaquasar/math-for-kids/actions/runs/50032747756/artifacts/17104758230) |
| Archive SHA-256 | `ee2e73dcf19dc0e564fd09bf787ee27798a1aefb846341eead6f6d2d5d999a6c` matched the downloaded ZIP. |
| Verified client SHA-256 | `19b3470b33eda373af9307a5abfc30ccc44a00f005189a35a85b5a4f901d75ab` (1,050 files) |
| Hosted check | Deployment completed at 10:38:51 UTC. Smoke passed at 10:39:07 UTC. An independent [revision request](https://javaquasar.github.io/math-for-kids/revision.txt) returned HTTP 200 and the full merge SHA at 10:39:43 UTC. |

Use the [Stage 5 evidence and decision record](stage-5-evidence.md) for this candidate. The original W14 recovery rehearsal and findings below describe the earlier build.

## Isolated recovery

Use the [local commands](deployment.md#local-commands) and the [release rehearsal](../tests/e2e/release-recovery.spec.ts). Reserve the real site for read-only hosted checks.

1. In a disposable English profile, confirm one C05 answer on 1 May and pause C06 with a partial response and clue. Check the stored event and 4 May due date.
2. Return an all-zero synthetic revision and HTTP 503 for the client entry module. The shell still returns 200. Opening the existing schema 2 store with the earlier schema 1 version fails with `VersionError`. Compare the saved state before and after the failure.
3. Choose a compatible forward fix for that incompatibility. Simulate restored service by removing the overrides and loading the intact W13 package at the same origin. Check the marker, module, single attempt, unchanged due date, empty pending queue and resumed draft with its original clue. No progress was cleared. The version probe models an older schema, without implying W12 used that schema.
4. Separately, a loopback server returned the prior revision to the unchanged smoke script. It failed after five requests spaced 30 seconds apart. Serving the verified W13 archive on that same port passed at 21:23:02 UTC. The workflow's main-tip comparison with a simulated ref skipped the superseded candidate and selected the current one.

The last good and recovered copies both used the W13 SHA above. No bad revision, revert or corrective deployment went live. For a real incident, verify a newly reviewed main revision and record the fresh run, SHA, compatibility result and hosted checks under [release recovery](deployment.md#hosted-checks-and-recovery).

## Verification matrix

The [quality plan](quality-assurance.md#verification-matrix) defines the full criteria. W14 adds three [localized journeys](../tests/e2e/pilot-journey.spec.ts) and one recovery test. On Node 24.6.0 and npm 11.6.1, the Windows verification run passed 2,136 unit tests and 215 Chromium tests. A byte comparison found that 986 of the 987 locally built files matched the downloaded client. Only `revision.txt` differed as expected for a local build. The browser checks use disposable profiles. Calendar changes simulate scheduling.

| QA | Checked on this candidate | Remaining evidence |
| --- | --- | --- |
| 02 | The three hosted views above fit at 320, 360, 768 and 944 CSS px at normal and double text size. [Keyboard and touch tests](../tests/e2e/first-lesson.spec.ts) cover focus and target size. | Physical phone and tablet, rotation and a real software keyboard. |
| 03 | [Validation](quality-assurance.md#content-integrity) covers invalid identities, graph cycles, answers, ranges and missing pictures. The package has 90 card cases and six Garden club cases per language. | Repeat on content changes. |
| 04 | [Direct routes](../tests/e2e/navigation.spec.ts), reload, missing paths, real pictures and hosted checks passed. | Repeat on each deployment. |
| 05–06 | [C04](quality-assurance.md#interactive-card) distinguishes assisted work and retry. [Inputs](../tests/e2e/inventory.spec.ts) and [models](../tests/e2e/model-practice.spec.ts) cover blank, zero, incomplete pairs, help and return. | Recheck physical input and focus. |
| 07–08 | [Division](quality-assurance.md#division-audit), [Arrays and Digits](quality-assurance.md#arrays-and-digits-audit) and [15 English prompt comparisons](../tests/e2e/visibility.spec.ts) cover calculations, reset, speech semantics and hidden answers. | Listen to actual announcements, including rapid changes and replay. |
| 09 | [Edition checks](quality-assurance.md#language-audit) cover six switch directions. Each new journey confirms one language, decoded figure, local clue and feedback at 360 px with keyboard and reduced motion. | Human review of mathematics, accepted terms, wording, figures and speech in each edition. |
| 10–11 | [Review and recovery](quality-assurance.md#review-and-recovery) cover dates, round limits, native write failures, migration, duplicate events and two tabs. The rehearsal preserves stored work through a failed release. | A real delayed visit is required to assess recall. |
| 12 | [Garden club checks](../tests/e2e/garden-practice.spec.ts) cover ordered figures, interrupted work, return, self-assessment and combined scoring. | Observe whether a learner recognizes the difference between comparison and automatic grading. |
| 13 A | [Progress checks](quality-assurance.md#my-progress) and the three journeys cover assisted A on 1 May, fresh B on 2 May, the 5 May return date, focus and stopping. | These are scripted actions. |
| 13 B | **Unobserved.** No real first visit or delayed return has been recorded for this candidate in any language. | Follow the [observation guide](progress-and-motivation.md#pilot-observation) with children aged 8–12. |

## Findings and retests

- **Test timing.** Two PR checks failed before publication. [P02](https://github.com/javaquasar/math-for-kids/actions/runs/49903865342) could leave before the draft write was confirmed. [Keyboard return](https://github.com/javaquasar/math-for-kids/actions/runs/49904688538) could activate the overview's Back link before the skill opened. Each test now waits for its prerequisite and passed 20 consecutive local repeats plus the full PR and main runs. An abrupt exit before storage confirms a draft remains outside this evidence.
- **Artifact comparison.** The first replay passed 214 of 215 tests. The SVG byte check found CRLF in the Windows reference copy and LF in the published file. [Git attributes](../.gitattributes) now keep SVGs at LF. The reference files match the Git blobs and the byte assertion remains unchanged. All 215 Chromium tests passed against the unchanged archive on retest.

To repeat the archive check while the artifact is available, download `github-pages` from the identified run. Extract its tar file into an empty directory outside the checkout. Use the same [preview server](../scripts/preview.mjs) with that directory as its output root and a free loopback port. Point both Playwright's server URL and browser base URL at that port under `/math-for-kids/`. Set `GITHUB_SHA` to the archived revision for the browser run. Compare the sorted [client digest](../scripts/artifact.mjs) with the Actions log before and after the tests. Keep the matching content references in the checkout. A later rebuild is separate evidence.

## Decision and next review

Keep the current visual patterns and review intervals provisional. There is no learner evidence yet for comprehension, transfer, recall, finding a stopping point or willingness to use help. Keep expansion on hold.

- The tester should repeat the physical and assistive checks above, including the C05 numeric keyboard and a C06 word cue. Record platform, language and whether required actions remain reachable.
- The coordinator should arrange the editorial checks and the two real visits. Record the first independent action, actual delay, assistance and an anonymous summary of each finding. Keep completed sheets outside Git.
- For each issue, the architect should identify the affected rule and the developer should address the cause. The tester should repeat with a fresh equivalent case. The reviewer should apply the [release criteria](quality-assurance.md#what-counts-as-complete) before a new decision. Collection import requires separate authorization.
