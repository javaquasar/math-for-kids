# Deployment

[ADR 0002](adr/0002-github-actions-and-pages.md) selects GitHub Actions and GitHub Pages. W01 implements the [delivery workflow](../.github/workflows/delivery.yml). The owner approved public access to the repository and the preview on 15 December 2026. A specific release is verified only when its [Actions run](https://github.com/javaquasar/math-for-kids/actions/workflows/delivery.yml) confirms the served revision.

## Local commands

Use Node 24.6.0 from [the version file](../.nvmrc) and npm 11.6.1. CI uses Ubuntu 24.04. W01 selects React 19.3.1, React Router 7.18.7 in Framework Mode, Vite 8.4.4, TypeScript 6.0.3, Vitest 5.1.2 and Playwright 1.66.0 with its matching Chromium headless shell. Restore the exact dependency tree with the committed lockfile.

| Command from the repository root | Result |
| --- | --- |
| `npm ci` | Install the locked dependencies. |
| `npx playwright install chromium --only-shell` | Install the browser. Add `--with-deps` on a fresh Linux runner. |
| `npm run dev` | Run React Router locally under `/math-for-kids/`. |
| `npm run check:docs` | Resolve tracked links, validate agent records and card coverage, render Mermaid diagrams and decode the PNG studies. Stage new linked files before running this check. |
| `npm run lint`, `npm run typecheck`, `npm test` | Run ESLint, generate route types, check TypeScript and run Vitest. |
| `npm run check:content` | Validate the [Sharing package and preview selection](data-model.md#sharing-package) with Zod 4.6.7 and check all referenced files and review digests. |
| `npm run build` | Run the content gate before Vite. Build the SPA, published route entries, approved images, recovery page and revision marker into `build/client`. A local build uses `local` unless `GITHUB_SHA` is set. |
| `npm run check:artifact`, `npm run test:e2e` | Inspect an existing build and run Playwright against the prefixed production directory on port 4173. |
| `npm run verify` | Run all checks, build once, require the [complete library](library-release-checks.md) before Playwright and compare directory digests across browser tests. Stop the local preview first. |
| `npm run preview` | Open `http://127.0.0.1:4173/math-for-kids/` after building. |
| `node scripts/smoke.mjs` | Check the URL in `SITE_URL` against `GITHUB_SHA` using fresh browser contexts. |

The W13 package calls for **59 static route entries and 33 figures**. The [route inventory](information-architecture.md#published-walkthrough) adds one progress overview and 15 skill details to the 43 existing entries. Count the root shell and custom error page separately. All three languages share the same route entries. The [packager](../scripts/package.mjs) copies the locale-neutral shell into each route directory and includes the approved figures and deferred JSON under `steps/`. Verify the generated inventory for all three editions against the reviewed publication. Each edition needs its workbook, reference index, lesson notes, prompts, clues and solutions. Validate the deferred Garden club editions and required context for P02 and P03 alongside the card resources. The diagrams render from validated scene data. The Sharing, Arrays and Digits labs use the existing lesson entries. Their reviewed settings and prompts are part of the workbook. The source and review JSON files stay outside the deployed client. Clues and explanations are public static resources. The client requests them only when needed and checks their SHA-256 digests before use. This protects the learning sequence. Anyone can inspect a public resource. The [artifact check](../scripts/artifact.mjs) compares the shell, nested entries, generated assets, media, JSON steps, revision, license and 404 page against the expected files and bytes. A local hash inventory stays in `build/client-build.sha256`, outside the uploaded directory. Run verification against a fresh build. Do not copy the full content directory into Pages.

## Release path

```mermaid
flowchart TD
    PR[Pull request to main] --> Verify[Verify the checked out revision]
    Main[Push to main] --> Verify
    Verify --> Check[Lint, type, unit and content checks]
    Check --> Pack[Build and prepare static entries]
    Pack --> Inventory{Complete library and approved files?}
    Inventory -->|No| Stop
    Inventory -->|Yes| Browser[Playwright against final files]
    Browser --> Gate{All required checks passed?}
    Gate -->|No| Stop[Report failure and keep current site]
    Gate -->|Yes| Source{Current main push?}
    Source -->|No| Report[Report checks only]
    Source -->|Yes| Ready{Pages activated?}
    Ready -->|No| Hold[Record deployment pending]
    Ready -->|Yes| Upload[Upload tested Pages artifact]
    Upload --> Deploy[Serialized deployment]
    Deploy --> Live{Hosted revision and smoke checks pass?}
    Live -->|Yes| Record[Record verified release]
    Live -->|No| Recover[Investigate and recover]
```

The diagram summarizes the normal path. An error in any required step stops the dependent jobs. A deploy error or timeout requires checking what is actually live. Never assume a failed run left the previous release intact.

| Event | Required outcome |
| --- | --- |
| Pull request targeting `main`, including an update | Validate the proposed merge result, report the tested SHA and checks on the pull request. No Pages deployment or deployment permissions. |
| Push to `main`, including merges and reverts | Verify the actual push SHA afresh. After activation, publish the current passing revision automatically and verify the hosted result. Include documentation changes. |
| Other branch push or tag alone | No production deployment. A pull request from the branch still receives CI. |
| Rerun or overlapping push | Allow obsolete verification to stop. Serialize production deployment and hosted checks together. Recheck the branch tip immediately before deployment. An older rerun cannot replace a newer release. |

## First activation

The repository is `javaquasar/math-for-kids`. The project owner `javaquasar` controls the public site [Math for Kids](https://javaquasar.github.io/math-for-kids/). Pages uses the Actions source and the `github-pages` environment restricts deployments to the `main` branch. Branch protection requires the `Verify W01` status on an up-to-date branch for ordinary merges. Administrators retain their bypass. The pinned action commits and runner are recorded in the workflow. The production queue retains pending deployments. Immediately before publication, a superseded candidate exits without deploying.

1. The owner changed the original private-repository decision during W01. Keep the public audience explicit and review [site visibility](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) before any hosting change. Never include a child's records or unapproved materials.
2. With publication authorized, select GitHub Actions as the Pages source. Restrict the `github-pages` environment to `main`. Keep the required check name synchronized with the job name in the workflow. Routine passing main pushes deploy automatically once enabled.
3. Choose compatible runner, Node, package manager, browser and action versions with the W01 lockfile. Record exact local commands and production output path. Review and pin action revisions. Give verification read access to repository contents only. Keep the deployment job separate from verification and dependent on the verified upload. Grant only that job `pages: write` and `id-token: write`. Use GitHub's [custom Pages workflow](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) and its reported deployment URL.
4. Demonstrate a pull request run with no release, a failing check that prevents publication and a successful main deployment with hosted evidence. If activation is unavailable, exercise the production files locally, report CI and CD separately and keep the live check open. Never label that state deployed.

## Verification and packaging

Run from a clean checkout with a frozen dependency install. The same documented commands should reproduce each check locally. Introduce suites with the corresponding [roadmap items](implementation-roadmap.md). A required suite that should exist but runs no tests is a failure.

| First required | Gate and acceptance evidence |
| --- | --- |
| W01 | Run documentation integrity checks, ESLint, TypeScript checks, a meaningful Vitest shell check, production build and Playwright startup check under the actual project prefix. Record tool versions and the tested revision. |
| W02 | Test the activity layout, keyboard focus, touch targets, dialog and motion preferences. The hosted check opens the preview, changes the shape and returns to the cover. The protected check retains its original name, `Verify W01`, and runs the cumulative suite. |
| W03 | Validate reviewed packages, IDs, cycles, answer sets, exact locale coverage for the published scope, figure ownership, order, path case and asset availability. Reject a missing second required figure. |
| W04–W09 | Verify the route inventory, direct links and refresh. Exercise C04 help and return, missing media, keyboard access, reduced motion and exact-fill cases as each feature lands. |
| W10–W11 | Verify three complete editions, 45 card variants, six switch directions, isolated terminology, persistence, duplicate delivery and [W10 preference compatibility and synthetic schema migration](data-model.md#w11-browser-store). |
| W12 | Open and refresh the six [Garden club destinations](problem-practice.md#garden-club-walkthrough) under the Pages prefix. Check both P01 figures and direct access to shared context. |
| W13 | Verify the progress overview and each skill path on direct entry and refresh. Check that the generated shell contains no learner state or recall answer. |
| W14 | Retain the practice and progress checks. Keep real learner observations and the pilot release decision separate from automated checks. |

Apply all applicable gates cumulatively. A W01 shell does not need unpublished lessons. Before W10 publish only explicitly reviewed editions. Never treat a missing required file in a published edition as an optional language. At W14 require the full [quality plan](quality-assurance.md#pilot-review) before pilot sign-off. Publication of a development build alone cannot certify educational readiness.

For D11, open the packaged workbook directly under the project prefix. In Mixed divisibility tests, check an incorrect but complete synthetic response to 4314. Start the optional exercise, wait for save confirmation, reload and return to the original choices. Keep minimal failure diagnostics from synthetic checks outside the public directory.

Build once per tested revision. Stage the complete client, including route entries, required chunks, fonts, locale bundles, reviewed content, illustrations, a recovery page and a revision marker carrying the commit SHA. Inspect the final file list before upload. Exclude source documents, design studies, extracted collections, repository configuration, test artifacts, learner records, local databases, secrets and environment files. Use synthetic data for test evidence. Keep reports outside the public directory.

Serve that exact directory locally under the project prefix without a catch-all rewrite. Run Playwright against it. Record the artifact digest and verify that the directory is unchanged before upload. For eligible main pushes use `actions/configure-pages` for site metadata, `actions/upload-pages-artifact` for the tested directory and `actions/deploy-pages` for the same run's artifact. Resolve site metadata before building if it affects the base path. Pull request checks use the declared project base without requiring Pages privileges. Never publish an artifact from a pull request or rebuild inside the deploy job.

## Paths and direct visits

The configured project URL is `https://javaquasar.github.io/math-for-kids/`. Verify the URL returned by the deployment action. Use the same project prefix for Vite's public base and React Router's basename. Resolve runtime JSON, media and fonts against that base exactly once. Use stable logical IDs throughout the content and progress models.

| Logical address | Example hosted path | Required result |
| --- | --- | --- |
| `/` | `/math-for-kids/` | Today after any required language confirmation |
| `/review` | `/math-for-kids/review/` | The same eligible queue as Today and the card catalogue |
| `/review/C04` | `/math-for-kids/review/C04/` | A direct visit and refresh reach the same card after any required chooser |
| `/learn/sharing/:stepId` | `/math-for-kids/learn/sharing/<published-step>/` | Replace the placeholder with a real reviewed step ID and preserve it on return |
| `/practice` | `/math-for-kids/practice/` | Catalogue for the selected language |
| `/collections/garden-club` | `/math-for-kids/collections/garden-club/` | All positions in the original set |
| `/problems/:problemId` | `/math-for-kids/problems/P03/` | Generate separate entries for P01, P02 and P03. Resolve each required context on direct visits. |
| `/challenges` | `/math-for-kids/challenges/` | Challenges use the existing problem entries |
| `/progress` | `/math-for-kids/progress/` | My progress with the three expandable lessons |
| `/progress/skills/:key` | `/math-for-kids/progress/skills/s06/` | Generate `s01` through `s15`. Preserve the destination during language confirmation and load local history only in the browser. |
| Unknown ID | `/math-for-kids/review/unknown/` | A direct request returns HTTP 404 with a safe way back. In-app navigation offers the corresponding recovery screen. |
| `/reference/rule/R2` | `/math-for-kids/reference/rule/R2/` | The rule opens with S. A direct visit returns to Sharing. |
| Missing picture | `/math-for-kids/media/missing.png` | HTTP 404. The affected activity preserves the draft and blocks grading for missing required media. |

At build time enumerate [published routes](information-architecture.md#screen-contracts) and expand every dynamic segment from reviewed public IDs. Include the union of available editions. Generate a static `index.html` entry from the same locale-neutral React Router SPA shell in each published route directory. Keep the prefix at the host mount point. Do not add a second `math-for-kids` directory inside the artifact. Verify exact case, collisions, slash normalization, root entry and direct visits to every generated path. A redirect to a trailing slash may precede the final HTTP 200.

Resolve the chosen language and any saved draft in the browser. Preserve the requested destination through language choice. A missing edition follows [language recovery](language-selection.md) without translating or swapping content. Keep learner text, hidden terms and answers out of URLs and generated HTML. Use a separate [custom 404 page](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-custom-404-page-for-your-github-pages-site) with a base-aware return to the application. Do not mask a missing resource with a successful HTML response.

## An open tab during a release

The client holds the revision used to build it. A failed content request can prompt a fresh same-origin check of the project’s `revision.txt`. A changed, valid release marker can explain why a retry keeps failing. A local marker, unknown revision or failed probe cannot establish that a new release is available. Keep all existing resource checks active.

```mermaid
flowchart TD
    Open[Request a step] --> Verified{Content verified?}
    Verified -->|Yes| Render[Display the step]
    Verified -->|No| Retry[Keep work and offer retry]
    Retry -->|Try again| Open
    Retry --> Compare{Different verified release markers?}
    Compare -->|No or unknown| Stay[Stay on the current client]
    Compare -->|Yes| Saved{Safe to reload?}
    Saved -->|No| Recover[Resolve pending work first]
    Saved -->|Yes| Choice[Explain temporary work and offer update]
    Choice -->|Stay| Stay
    Choice -->|Update| Confirm{Still safe?}
    Confirm -->|Yes| Reload[Reload the current destination]
    Confirm -->|No| Recover
```

[W36 checks](quality-assurance.md#return-across-releases) use disposable local builds. Retry must work even when the version probe fails. A new marker alone never triggers navigation, clears a profile or confirms a pending write. Keep deployment rollback a separate operator decision.

## W33–W36 release record

[PR 59](https://github.com/javaquasar/math-for-kids/pull/59) shipped W33–W36 in [v0.6.0](https://github.com/javaquasar/math-for-kids/releases/tag/v0.6.0) on 27 December 2026. The [first run](https://github.com/javaquasar/math-for-kids/actions/runs/52154707493) read the previous saved state in two W35 tests. Both now wait for the recovery panel to close after the write completes. The [passing PR run](https://github.com/javaquasar/math-for-kids/actions/runs/52156190698) and the [main run](https://github.com/javaquasar/math-for-kids/actions/runs/52157300053) each passed 2,832 unit tests and 787 Chromium tests.

| Evidence | Result |
| --- | --- |
| Main, release tag and served revision | `fde77e29b1ccc0ceefb3d8c36abaea6f1a9696c0` |
| Verified main client SHA-256 | `e54870e6a9803cbfb0df1a0eb8379ac2d20c90950a84d2c4b0bb50e7dd04cf49` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/52157300053/job/161286032208) | Deployed at 19:19:28 UTC. The existing hosted check passed at 19:19:48 UTC. |
| Independent [site](https://javaquasar.github.io/math-for-kids/) visit | Twelve direct URLs returned 200. Desktop and narrow navigation opened. The C06 draft survived the M030 hint choice and reload. Only the confirmed reveal created a word cue. |

## W37 publication record

[PR 60](https://github.com/javaquasar/math-for-kids/pull/60) extended the post-deployment checks on 27 December 2026. A [first run](https://github.com/javaquasar/math-for-kids/actions/runs/52182397675) timed out after retrying C04. Holding the drawing request on loopback showed that an answer could be selected while Check was still disabled. The test now verifies the selection and waits for the button before pressing Enter.

| Evidence | Result |
| --- | --- |
| [PR verification](https://github.com/javaquasar/math-for-kids/actions/runs/52184077057) and [main verification](https://github.com/javaquasar/math-for-kids/actions/runs/52185140472) | Both passed 2,832 Vitest and 791 Chromium tests. |
| Main and served revision | `3257a1e07803ca699cb267bff7eaa58a0bcc3dbb` |
| Verified main client SHA-256 | `2f5854a3d2b22c1ade99309cd7f6c99feb4971863ed7e3e22d2a5e25695f7a80` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/52185140472/job/161374917568) | Deployed at 23:11:41 UTC. The expanded check passed at 23:12:05 UTC in 23.1 seconds with the library required. |
| Independent visit | The same revision was served before and after the visit. All 12 sampled routes returned 200. Desktop and compact navigation opened without browser or asset errors. |

## W65 publication record

[PR 85](https://github.com/javaquasar/math-for-kids/pull/85) published the [weighing hint and subject label](library-development-plan.md#w65) on 2 January 2027. The [PR check](https://github.com/javaquasar/math-for-kids/actions/runs/53314400981/job/165108559140) and [main run](https://github.com/javaquasar/math-for-kids/actions/runs/53315887514) each passed 3,076 Vitest and 1,013 Chromium tests.

| Evidence | Result |
| --- | --- |
| Main and served revision | `2f64dcff8d3b6a98387a2d3c7513fc4c10b5d79e` |
| [Verified main client](https://github.com/javaquasar/math-for-kids/actions/runs/53315887514/artifacts/18472129730) | 1,095 files. Client SHA-256 `f634cdd5a30a22de2ff9a0b23dafb40a83f2e8a3d5cfd2a3be07aad64f0d26b6` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/53315887514/job/165117971149) | Deployment completed at 15:27:17 UTC. The hosted browser check passed at 15:27:33 UTC. |
| Served files | Eleven responses returned 200 and matched the verified client byte for byte, including all three library editions. An unpublished route and a missing image each returned 404. |
| Independent [library visit](https://javaquasar.github.io/math-for-kids/practice/library/) | All 31 checks passed. The served revision matched at 15:28:05 UTC before the browser checks and 15:28:44 UTC afterwards. Each edition had 123 problems, 37 original drawings and eight temporary examples. |

Six synthetic profiles covered English, Ukrainian and Russian with a keyboard at 1,440 CSS px and emulated touch at 320 CSS px with 200% text. They checked the five subject results, 18 openings of M075 by number, subject or strategy path, and 30 readings of the M028 scale diagrams. The selected subject and an unfinished weighing plan survived reload. The checks compared the visible pans and their accessible descriptions. Screen reader speech and children's reasoning remain open for observation.

## W64 publication record

[PR 84](https://github.com/javaquasar/math-for-kids/pull/84) published the [notice about temporary answers](problem-practice.md#related-examples) on 2 January 2027. The [PR check](https://github.com/javaquasar/math-for-kids/actions/runs/53297805197/job/165056568719) and [main run](https://github.com/javaquasar/math-for-kids/actions/runs/53299389940) each passed 3,074 Vitest and 1,007 Chromium tests.

| Evidence | Result |
| --- | --- |
| Main and served revision | `def8089dc5a2e30ca7df117153953b360e0580c5` |
| [Verified main client](https://github.com/javaquasar/math-for-kids/actions/runs/53299389940/artifacts/18466866482) | 1,095 files. Client SHA-256 `8e1e4732155b4e5e3fffa1f13c1f4a071415af35aaa1ae2d050e29e873ea6a90` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/53299389940/job/165066103810) | Deployment completed at 13:01:32 UTC. The hosted browser check passed at 13:01:47 UTC. |
| Served files | Eleven responses returned 200 and matched the verified client byte for byte, including all three library editions. An unpublished route and a missing image each returned 404. |
| Independent [library visit](https://javaquasar.github.io/math-for-kids/practice/library/) | All 43 checks passed between 13:02:13 and 13:03:15 UTC. The served revision matched before and after the visit. Each edition had 123 problems, 37 original drawings and eight temporary examples. |

The independent browser checks covered both examples on M045, M068, M081 and M090 in Ukrainian, Russian and English at 1,440 CSS px and at 320 CSS px with 200% text. They checked the group's description and the notice layout. Closing the section kept both answers. Clearing or retrying one example preserved the other. Reloading left both empty. The visit also covered return focus, catalogue navigation and both reference guides.

## W63 publication record

[PR 83](https://github.com/javaquasar/math-for-kids/pull/83) published [focus after a strategy check](problem-practice.md#testing-a-strategy-and-drawing-a-network) on 2 January 2027. The [PR check](https://github.com/javaquasar/math-for-kids/actions/runs/53288776382/job/165028183059) and [main run](https://github.com/javaquasar/math-for-kids/actions/runs/53290112560) each passed 3,074 Vitest and 992 Chromium tests.

| Evidence | Result |
| --- | --- |
| Main and served revision | `7cc42cedfb8e5ba5950f90934120ddc96673d9c9` |
| [Verified main client](https://github.com/javaquasar/math-for-kids/actions/runs/53290112560/artifacts/18463731257) | 1,095 files. Client SHA-256 `e5f173eaecabd8df4157b57050afbc028671b95e45b35edeca1d7654f631fa76` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/53290112560/job/165037845113) | Deployment completed at 11:37:21 UTC. The hosted browser check passed at 11:37:43 UTC. |
| Served files | Eleven responses returned 200 and matched the verified client byte for byte, including all three library editions. An unpublished route and a missing image each returned 404. |
| Independent [library visit](https://javaquasar.github.io/math-for-kids/practice/library/) | All 31 checks passed between 11:38:11 and 11:38:59 UTC. The served revision matched before and after the visit. Each edition had 123 problems, 37 original drawings and eight temporary examples. |

The independent browser checks covered Ukrainian, Russian and English at 1,440 CSS px and at 320 CSS px with 200% text. In M013 and M119, the checks followed focus to a missing opening, a missing reply and an illegal reply, including repeated checks. They also covered a losing line and a guaranteed win. The game in progress, ordinary answer and hint survived the strategy checks. Returning to the catalogue restored focus to the result. The visit also covered navigation and both reference guides.

## W61 and W62 publication record

[PR 82](https://github.com/javaquasar/math-for-kids/pull/82) published [answer correction and restart](problem-practice.md#correcting-an-answer-or-starting-over) and [Activity filter recovery](problem-practice.md#finding-a-work-area) together on 1 January 2027. The [PR check](https://github.com/javaquasar/math-for-kids/actions/runs/53204875903/job/164760142906) and [main run](https://github.com/javaquasar/math-for-kids/actions/runs/53206797662) each passed 3,074 Vitest and 977 Chromium tests.

| Evidence | Result |
| --- | --- |
| Main and served revision | `cb3d2c83d5a975a1555dbcc65f7e6f2a295c9375` |
| [Verified main client](https://github.com/javaquasar/math-for-kids/actions/runs/53206797662/artifacts/18429146736) | 1,095 files. Client SHA-256 `4924b1feaf355bf4a7ec2d04d5e702d3a95c4565f51951975ef0d32c9856da68` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/53206797662/job/164771987725) | Deployment completed at 22:22:10 UTC. The hosted browser check passed at 22:22:24 UTC. |
| Served files | Eleven responses returned 200 and matched the corresponding files in the verified client byte for byte, including all three library editions. An unpublished route and a missing image each returned 404. |
| Independent [library visit](https://javaquasar.github.io/math-for-kids/practice/library/) | All 37 checks passed between 22:23:08 and 22:24:06 UTC. The served revision matched before and after the visit. Each edition had 123 problems, 37 original drawings and eight temporary examples. |

The independent browser checks covered Ukrainian, Russian and English with keyboard input at 1,440 CSS px and emulated touch at 320 CSS px with 200% text. In M022 and M118 editing or cancelling kept the separate work. Confirming a restart left a fresh draft after reload. Changing only Activity restored M013 and M118 with focus on the first result. The shortcut stayed hidden for genuine misses and protected wording in M078. The visit also covered navigation, both reference guides and the M068 examples.

## W59 publication record

[PR 81](https://github.com/javaquasar/math-for-kids/pull/81) published the [two M068 examples](library-admission.md#w59-tile-draws) on 1 January 2027. The [PR check](https://github.com/javaquasar/math-for-kids/actions/runs/53159307821/job/164616002522) and [main check](https://github.com/javaquasar/math-for-kids/actions/runs/53160717775/job/164620432068) each passed 3,054 Vitest and 947 Chromium tests.

| Evidence | Result |
| --- | --- |
| Main and served revision | `c95ac1526782362480c5e994edf9096ab10e3a56` |
| [Verified main client](https://github.com/javaquasar/math-for-kids/actions/runs/53160717775/artifacts/18410661550) | 1,095 files. Client SHA-256 `11beef85d478bbe360d4ff1e4b8005fb8578654af9b856ec9769caf822b04f63` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/53160717775/job/164624620515) | Deployment completed at 15:56:43 UTC. The hosted browser check passed at 15:57:00 UTC. |
| Independent [library visit](https://javaquasar.github.io/math-for-kids/practice/library/) | All 25 checks passed. The served revision matched before and after the visit. Each edition had 123 problems, 37 original drawings and eight temporary examples. |

The browser visit covered the menu, catalogue and both M068 examples in Ukrainian, Russian and English at 1,440 and 320 CSS px. Retrying one example left the other intact. Both started fresh after reload. The saved parent and assessed records stayed unchanged. Both reference guides returned keyboard focus to their openers from Learn and from Terms and rules. The [W60 audit](library-teaching-usability-audit.md) uses this release as its baseline.

## W58 publication record

[PR 80](https://github.com/javaquasar/math-for-kids/pull/80) published [stepwise arguments](problem-practice.md#building-an-argument) on 1 January 2027. The [PR check](https://github.com/javaquasar/math-for-kids/actions/runs/53147898187/job/164580219633) and [main check](https://github.com/javaquasar/math-for-kids/actions/runs/53149388262/job/164584891101) each passed 3,035 Vitest and 940 Chromium tests.

| Evidence | Result |
| --- | --- |
| Main and served revision | `69ac86c941e98467dce621ace910a7e7bd96bec7` |
| [Verified main client](https://github.com/javaquasar/math-for-kids/actions/runs/53149388262/artifacts/18406113067) | 1,095 files. Client SHA-256 `255806792ccacdb46e2626b487d0524439ec64445a7fe6021bc30892e9cfd5e6` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/53149388262/job/164588970946) | Deployment completed at 14:19:18 UTC. The hosted browser check passed at 14:19:40 UTC. |
| Independent [library visit](https://javaquasar.github.io/math-for-kids/practice/library/) | All 38 checks passed. The served revision matched before and after the visit. Each edition had 123 problems, 37 original drawings and six temporary examples. |

The browser visit covered the menu, catalogue and walkthroughs for M075, M022 and M118 in all three languages. The wide view used a correct response and the 320 CSS px view used the final solution request. Reload preserved the work and reading the steps left assessed evidence unchanged. Cancelling help protected the C06 draft. Both reference guides returned keyboard focus to their openers from Learn and from Terms and rules. Learner observations remain open.

## W57 publication record

[PR 79](https://github.com/javaquasar/math-for-kids/pull/79) published the [M118 probability experiment](problem-practice.md#comparing-draws-with-all-possible-pairs) on 31 December 2026. The [PR check](https://github.com/javaquasar/math-for-kids/actions/runs/53010443515/job/164138656361) and [main check](https://github.com/javaquasar/math-for-kids/actions/runs/53012087663/job/164144159400) each passed 3,029 Vitest and 923 Chromium tests.

| Evidence | Result |
| --- | --- |
| Main and served revision | `6df9355ce475d803fef646d912c9143b5d7b617c` |
| [Verified main client](https://github.com/javaquasar/math-for-kids/actions/runs/53012087663/artifacts/18350062191) | 1,095 files. Client SHA-256 `0377dbf8205374602e0a27bc2b18724a277342e22df3bc98aa113a746cecb636` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/53012087663/job/164149269698) | Deployment completed at 18:05:02 UTC. The hosted browser check passed at 18:05:19 UTC. |
| Independent [library visit](https://javaquasar.github.io/math-for-kids/practice/library/) | All 25 checks passed. The served revision matched before and after the visit. Each edition retained 123 problems, 37 original drawings and six results under Activity. |

The browser visit covered the menu, catalogue and experiment in all three languages. A controlled sequence of 12 draws gave six wins (50%). The list of 15 possible pairs contained six wins (40%). After reload the wide view used a correct answer and the 320 CSS px view used a solution request to disclose the exact percentage. Both reference guides returned keyboard focus to their openers from Learn and from Terms and rules. Learner observations remain open.

## W56 publication record

[PR 78](https://github.com/javaquasar/math-for-kids/pull/78) published the [game and network activities](problem-practice.md#testing-a-strategy-and-drawing-a-network) on 31 December 2026. The [PR check](https://github.com/javaquasar/math-for-kids/actions/runs/52976055401/job/164023470945) and [main check](https://github.com/javaquasar/math-for-kids/actions/runs/52978203129/job/164030599231) each passed 3,021 Vitest and 912 Chromium tests.

| Evidence | Result |
| --- | --- |
| Main and served revision | `7694439bcb1a795c060e39832a34f30d427c16bb` |
| [Verified main client](https://github.com/javaquasar/math-for-kids/actions/runs/52978203129/artifacts/18334909640) | 1,095 files. Client SHA-256 `26b27ad6e30fd945964fa7c4645759ea44c03fdd9a58a702743294b96928493d` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/52978203129/job/164037575582) | Deployment completed at 14:18:57 UTC. The hosted browser check passed at 14:19:17 UTC. |
| Independent [library visit](https://javaquasar.github.io/math-for-kids/practice/library/) | All 31 checks passed. The served revision matched before and after the visit. Each edition retained 123 problems, 37 original drawings and six results under Activity. |

The browser visit covered the menu, M013 and M119 strategies and the M022 network in all three languages on desktop and at 320 CSS px. Both reference guides returned keyboard focus to their openers from Learn and from Terms and rules. Learner observations remain open.

## W55 publication record

[PR 77](https://github.com/javaquasar/math-for-kids/pull/77) published the [geometry work areas](problem-practice.md#cutting-and-assembling-shapes) and a revised workbook menu on 31 December 2026. The [PR check](https://github.com/javaquasar/math-for-kids/actions/runs/52956853629/job/163959851828) and [main check](https://github.com/javaquasar/math-for-kids/actions/runs/52959672656/job/163969168859) each passed 3,013 Vitest and 898 Chromium tests.

| Evidence | Result |
| --- | --- |
| Main and served revision | `6e7be7c45c750737d5d7c68112f4c67ac97812f7` |
| [Verified main client](https://github.com/javaquasar/math-for-kids/actions/runs/52959672656/artifacts/18328795373) | 1,095 files. Client SHA-256 `253bc1c7c6a32e12e47a16a76c7fc3be048c17bfb49ddd2d3814cee137f901f2` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/52959672656/job/163974255881) | Deployment completed at 12:04:42 UTC. The hosted browser check passed at 12:05:03 UTC. |
| Independent [library visit](https://javaquasar.github.io/math-for-kids/practice/library/) | All 25 checks passed with the same revision before and after the visit. Each edition retained 123 problems and 37 original drawings. The menu and library worked on desktop and at 320 CSS px. |

The browser visit covered M100 measurements and M109 partitions in all three languages, including 200% text on narrow screens. The original figures stayed intact, drafts returned after a language change and assessed records stayed unchanged. Both reference guides returned keyboard focus to their openers from Learn and from Terms and rules.

A separate local check reproduced a focus problem when the Garden rule picture loaded late. With the fix, pressing Enter on Back restored the P01 response and input focus. The delayed-picture check used a local fixture. Learner observations remain open.

## W54 publication record

[PR 76](https://github.com/javaquasar/math-for-kids/pull/76) published the [weighing planner](problem-practice.md#planning-balance-comparisons) on 30 December 2026. The [PR check](https://github.com/javaquasar/math-for-kids/actions/runs/52730442346/job/163198338288) and [successful main check](https://github.com/javaquasar/math-for-kids/actions/runs/52732411346/job/163212098264) each passed 3,002 Vitest and 875 Chromium tests.

The [first main check](https://github.com/javaquasar/math-for-kids/actions/runs/52732411346/job/163204971183) passed 874 browser scenarios and timed out while waiting for the link back to Terms and rules. That attempt skipped deployment. The same test passed ten consecutive times on the local package. Rerunning the failed job on the same revision passed without changes to the code, tests or workflow. The cause of the timeout remains unconfirmed.

| Evidence | Result |
| --- | --- |
| Main and served revision | `68f72d3d27a5e454e42baf061ac3f4c4320dda35` |
| [Verified main client](https://github.com/javaquasar/math-for-kids/actions/runs/52732411346/artifacts/18234693494) | 1,095 files. Client SHA-256 `77ff06b02c350b1c867f90cdec28d67a9afce7743500107795953bb62cf06976` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/52732411346/job/163219473944) | Hosted smoke verified the served revision and required library at 11:05:33 UTC. |
| Independent [library visit](https://javaquasar.github.io/math-for-kids/practice/library/) | All 25 checks passed with the same revision before and after the visit. All three languages worked on desktop and at 320 CSS px with emulated touch and 200% text in the planner. |

The browser checks covered navigation, incomplete, ambiguous and successful M028 plans, pan positions, tile placement, disclosure and draft recovery. Both reference guides returned to the expected page and restored keyboard focus from Learn and from Terms and rules. These were browser checks. Learner observations remain open.

## W53 publication record

[PR 75](https://github.com/javaquasar/math-for-kids/pull/75) published [factor pairs and prime choices](problem-practice.md#building-a-complete-list) on 30 December 2026. The [PR check](https://github.com/javaquasar/math-for-kids/actions/runs/52715435375/job/163147747464) and [main check](https://github.com/javaquasar/math-for-kids/actions/runs/52717043845/job/163153176999) each passed 2,991 Vitest and 867 Chromium tests.

| Evidence | Result |
| --- | --- |
| Main and served revision | `44649859cb29645155d872651b9edb3232d087f4` |
| [Verified main client](https://github.com/javaquasar/math-for-kids/actions/runs/52717043845/artifacts/18227770346) | 1,095 files. Client SHA-256 `cc9fbe6b99712eb0b6f822d9c161c1bec99b501c16aa1014eb68c87591a3c12b` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/52717043845/job/163158145577) | Hosted smoke verified the served revision and required library at 09:12:11 UTC. |
| Independent [library visit](https://javaquasar.github.io/math-for-kids/practice/library/) | All 24 checks passed. The revision matched before and after the visit. Each language worked on desktop and at 320 CSS px with emulated touch and 200% text in the work areas. |

The browser checks covered the catalogue, all 11 bag sizes in M064 and 24 products in M072, partial lists, duplicates, completed lists and draft recovery. Reloading M064 showed the original figure again and recorded its expected cue. Using either work area left the ordinary answer and assessment unchanged. These checks cover browser behavior. Learner observations remain open.

## W52 publication record

[PR 74](https://github.com/javaquasar/math-for-kids/pull/74) published the [magic square and letter puzzle](problem-practice.md#trying-a-square-or-a-letter-puzzle) on 30 December 2026. The [PR check](https://github.com/javaquasar/math-for-kids/actions/runs/52698782601/job/163092858051) and [main check](https://github.com/javaquasar/math-for-kids/actions/runs/52700690558/job/163099092211) each passed 2,963 Vitest and 858 Chromium tests.

| Evidence | Result |
| --- | --- |
| Main and served revision | `d6165c4fae81249647aab40eda65e45592cf755e` |
| [Verified main client](https://github.com/javaquasar/math-for-kids/actions/runs/52700690558/artifacts/18220791176) | 1,095 files. Client SHA-256 `17cd3f281edc24aaf0a5d8fc8dfa1acdb66bb4ac07ba6427f4b291c621cf0731` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/52700690558/job/163105265479) | Hosted smoke verified the served revision and required library at 07:24:54 UTC. |
| Independent [library visit](https://javaquasar.github.io/math-for-kids/practice/library/) | All 24 checks passed across three languages at desktop and narrow touch sizes. The marker matched before and after the visit. Each edition retained 123 problems, 37 drawings and six examples. |

The browser checks covered navigation, correct and incorrect work in M003 and M038, draft recovery on reload and language change, and separation from answer submission and assessment. Touch sizes were emulated. These checks do not measure learning.

## W51 publication record

[PR 73](https://github.com/javaquasar/math-for-kids/pull/73) published the [subject filter](library-development-plan.md#w51) on 30 December 2026. The [PR check](https://github.com/javaquasar/math-for-kids/actions/runs/52649578907/job/162931270197) and [main check](https://github.com/javaquasar/math-for-kids/actions/runs/52651509986/job/162937640938) each passed 2,953 Vitest and 850 Playwright tests.

| Evidence | Result |
| --- | --- |
| Main and served revision | `5cebd3a399655324dd8160cf7c73aabdbf4344a1` |
| [Verified main client](https://github.com/javaquasar/math-for-kids/actions/runs/52651509986/artifacts/18200191304) | 1,095 files. Client SHA-256 `855d62b056150e0cfdfdfda3c94b446f90f8689661492e0d01105566fef14a56` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/52651509986/job/162942083403) | The hosted check confirmed the expected revision and required library at 01:19:51 UTC. |
| Independent [catalogue visit](https://javaquasar.github.io/math-for-kids/practice/library/) | All 12 checks passed. Desktop and narrow touch visits covered all three editions. Each exposed 14 subjects, found M118 and M075 through two subjects each, and returned to 123 results after clearing conflicting filters. |

The [test repair](https://github.com/javaquasar/math-for-kids/commit/b3b25dc861f7839f54fa893a002dfe6ec1cffb9b) separates the 45-second C05 keyboard setup from the interaction checks. The local smoke fixture reports a stalled stage after 75 seconds without progress and bounds the whole child process. The hosted command retains its seven-minute budget. The two complete post-repair runs above were on GitHub Actions. Local checks also exercised slow startup, stalled output and continuous progress up to the process limit.

## W50 publication record

[PR 72](https://github.com/javaquasar/math-for-kids/pull/72) published the [library release checks](library-release-checks.md) on 29 December 2026. [PR verification](https://github.com/javaquasar/math-for-kids/actions/runs/52520919712/job/162489873697) and [main verification](https://github.com/javaquasar/math-for-kids/actions/runs/52522954920/job/162496747106) each passed 2,930 Vitest and 841 Playwright tests.

| Evidence | Result |
| --- | --- |
| Main and served revision | `41075b52298cd3b10772cd34a8945a58c693ddfa` |
| [Verified main client](https://github.com/javaquasar/math-for-kids/actions/runs/52522954920/artifacts/18144389185) | 1,095 files. Client SHA-256 `2c02f3b87bac76e5fd3ca69c0bf2c5d4906d43a826b781b6bfaf0067e7d4cfef` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/52522954920/job/162502433714) | Deployment completed at 12:53:11 UTC. The hosted check with the required library passed at 12:53:27 UTC. |
| Independent [library visit](https://javaquasar.github.io/math-for-kids/practice/library/) | All 12 checks passed on the same revision. Each edition had 123 cases, 37 drawings and six related examples. Desktop and 320 CSS px checks covered navigation, reload, the six interactive results, exact lookups and clearing an empty result. |

## W49 publication record

[PR 71](https://github.com/javaquasar/math-for-kids/pull/71) published the [admission rehearsal](library-admission.md) on 29 December 2026. [PR verification](https://github.com/javaquasar/math-for-kids/actions/runs/52490211694/job/162386178231) passed at 09:31:37 UTC. The verified head `20298d0daae90815724162a299380ca837e7b35a` merged at 09:32:15. [Main verification](https://github.com/javaquasar/math-for-kids/actions/runs/52491924103/job/162391956013) passed at 09:43:41. Both runs passed 2,904 Vitest and 841 Playwright tests.

| Evidence | Result |
| --- | --- |
| Main and served revision | `3ea55118f47f573456551669d49c9ef17f4a1051` |
| [Verified main client](https://github.com/javaquasar/math-for-kids/actions/runs/52491924103/artifacts/18132803691) | Client SHA-256 `e9efe84d927a7a4089f6d448168555b55e7424201a9dc1dce0c0da4bbbf17505` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/52491924103/job/162398256195) | Deployment completed at 09:45:05 UTC. The browser check of the public revision and required library passed at 09:45:26. |
| Independent [site visit](https://javaquasar.github.io/math-for-kids/) | The exact revision matched before and after the visit. All 13 routes returned HTTP 200. The browser completed 31 navigation and recovery checks without loading or script errors. M091 and M102 passed in each language at 320 CSS px with ordinary and doubled text and at desktop width. |

## W48 publication record

[PR 70](https://github.com/javaquasar/math-for-kids/pull/70) published the M091 and M102 drawing fixes on 29 December 2026. [PR verification](https://github.com/javaquasar/math-for-kids/actions/runs/52475806810/job/162338138626) passed at 07:58:10 UTC. The verified head `dd06f9435d5456ebf41639d1aaefa713e54deb7a` merged at 07:58:37. Both the PR and [main verification](https://github.com/javaquasar/math-for-kids/actions/runs/52477329536/job/162343171183) passed 2,904 Vitest and 841 Playwright tests.

| Evidence | Result |
| --- | --- |
| Main and served revision | `92e6d13e13fdd14ac64fd0c2c693c72a16a0d137` |
| [Verified main client](https://github.com/javaquasar/math-for-kids/actions/runs/52477329536/artifacts/18127530232) | Client SHA-256 `608bfc712bdb807ccfc190859bed473481d26ba9dec95ebd05150ceb94301a8e` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/52477329536/job/162348461017) | Deployment completed at 08:10:23 UTC. The hosted check with the library passed in 22.0 seconds. |
| Independent [site visit](https://javaquasar.github.io/math-for-kids/) | The revision matched before and after the visit. All 13 routes returned HTTP 200. The browser completed 31 navigation and recovery checks. M091 and M102 were checked in three languages at 320 CSS px with ordinary and doubled text and at desktop width. The [physical device and speech sessions](library-access.md#hands-on-sessions) remain open. |

## W47 publication record

[PR 69](https://github.com/javaquasar/math-for-kids/pull/69) published the visual aids on 29 December 2026. [PR verification](https://github.com/javaquasar/math-for-kids/actions/runs/52411668602/job/162124967386) passed at 00:03:56 UTC. The verified head `048b7981ace46a1dba208dd5b84f2d223f82059b` merged at 00:04:39. [Main verification](https://github.com/javaquasar/math-for-kids/actions/runs/52413744575/job/162131934509) passed at 00:14:39. Each run passed 2,904 Vitest and 835 Playwright tests.

| Evidence | Result |
| --- | --- |
| Main and served revision | `75b0c52838245ed4ea157b895274f776f25513eb` |
| [Verified main client](https://github.com/javaquasar/math-for-kids/actions/runs/52413744575/artifacts/18100925109) | Client SHA-256 `0fe25eff1fe28da1c1a0e0033b5c42ca726f4a81578bac3a903adfe2ae8a9390` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/52413744575/job/162136814959) | Deployment completed at 00:15:27 UTC. The hosted check with the library passed in 17.2 seconds. |
| Independent [site visit](https://javaquasar.github.io/math-for-kids/) | The revision matched before and after the visit. All 13 routes returned HTTP 200. The browser completed 31 navigation and recovery checks without loading or script errors. The three editions showed both legends and the new tally. All 36 jump selections were checked in each edition at desktop size and at 320 CSS px with doubled text, giving 216 rendered states. |

## W46 publication record

[PR 68](https://github.com/javaquasar/math-for-kids/pull/68) published the library hint and feedback changes on 28 December 2026. [PR verification](https://github.com/javaquasar/math-for-kids/actions/runs/52392739407/job/162061150063) passed at 22:01:31 UTC. The merge followed at 22:02:05. [Main verification](https://github.com/javaquasar/math-for-kids/actions/runs/52394897705/job/162068481386) finished at 22:11:31. Both runs passed 2,897 Vitest and 825 Playwright tests.

| Evidence | Result |
| --- | --- |
| Main and served revision | `9b1ccd0fd822ea39e4957f9098bf8c113343e328` |
| [Verified main client](https://github.com/javaquasar/math-for-kids/actions/runs/52394897705/artifacts/18090169434) | Client SHA-256 `06d96782e36e7256e15795f12f7f263b50414605d826b369f00106b1f0858a16` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/52394897705/job/162073741173) | Deployed by 22:12:38 UTC. The hosted check with the library passed in 25.1 seconds. |
| Independent [site visit](https://javaquasar.github.io/math-for-kids/) | The served revision matched before and after the visit. All 13 routes returned 200. No loading or script errors appeared across the monitored journeys. Checked navigation, mixed sets, recovery, all four W46 cases in three languages at 320 px with double text and the Russian desktop cases. The checked 07 and the independent trial both survived. |

## W45 publication record

[PR 67](https://github.com/javaquasar/math-for-kids/pull/67) brought the W44 audit and W45 library clarifications to main on 28 December 2026 at 20:35:08 UTC. Both [PR verification](https://github.com/javaquasar/math-for-kids/actions/runs/52378080067/job/162011190415) and [main verification](https://github.com/javaquasar/math-for-kids/actions/runs/52380332278/job/162018923781) passed 2,885 Vitest and 821 Playwright tests.

| Evidence | Result |
| --- | --- |
| Main and served revision | `64c6ab05a64b9013406d109ae9691d38a1a665be` |
| [Verified main client](https://github.com/javaquasar/math-for-kids/actions/runs/52380332278/artifacts/18085908490) | Client SHA-256 `74a36cc3992d9394ea1072d6f322bab522fce3e65711ce8e50a13e9348bbeda5` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/52380332278/job/162026000669) | Deployed by 20:48:22 UTC. The hosted check with the library passed in 13.8 seconds. |
| Independent [site visit](https://javaquasar.github.io/math-for-kids/) | The same revision was served before and after the visit. All 13 routes returned 200. No script or loading errors appeared. Checked navigation, mixed sets and saved work, the seven corrected questions and both relevant trails in all three languages at 320 px with double text. Repeated the seven questions and both trails in Russian on desktop. |

## W42 publication record

[PR 65](https://github.com/javaquasar/math-for-kids/pull/65) published [on-demand library activities](architecture.md#library-loading) on 28 December 2026. The [PR check](https://github.com/javaquasar/math-for-kids/actions/runs/52319995387) passed before the merge at 15:07:42 UTC. The [main check](https://github.com/javaquasar/math-for-kids/actions/runs/52322336918/job/161819985258) finished at 15:17:07 UTC. Each passed 2,854 Vitest and 818 Chromium tests.

| Evidence | Result |
| --- | --- |
| Main and served revision | `f7e71bd93ff19ae341d4f5a9f4b187294d28d6a2` |
| [Verified main client](https://github.com/javaquasar/math-for-kids/actions/runs/52322336918/artifacts/18061027884) | 1,095 files, SHA-256 `af7de0a3a06aa13fb14887ddad525a08a2bc15e4312b2614821c9ceb991c6e75` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/52322336918/job/161825922254) | Deployed at 15:18:16 UTC. The hosted check with the library passed in 14.5 seconds. |
| Independent visit | The same revision was served before and after the checks. All 13 sampled routes returned 200. Across 31 checks the three fresh shared pages skipped the activity assets and the library requested them on entry. M045 restored its picture, draft and hint. The W41 problem and overview returns worked in all three languages at 320 px with double text. |

The [paired measurements](library-delivery.md) describe local builds. The hosted checks confirmed delivery and recovery on the public site. Use the actual served revision at each [W43 visit](return-and-transfer.md).

## W41 publication record

[PR 64](https://github.com/javaquasar/math-for-kids/pull/64) published [return to a mixed library set](information-architecture.md#returning-to-a-library-set) on 28 December 2026. The [first run](https://github.com/javaquasar/math-for-kids/actions/runs/52300877666/job/161747183216) stopped in D2 when the rule stayed on 4. A controlled delay on W40 and W41 reproduced how closing Settings could redirect Enter to the settings button. The [test](../tests/e2e/divisibility-lessons.spec.ts) now waits for focus to return and checks 4 → 6 → 4 → 6. The [final PR check](https://github.com/javaquasar/math-for-kids/actions/runs/52304064248) and [main check](https://github.com/javaquasar/math-for-kids/actions/runs/52305824845) each passed 2,854 Vitest and 808 Chromium tests.

| Evidence | Result |
| --- | --- |
| Main and served revision | `b45ae75eaf170ae8639b465bcfea80b86aa718ea` |
| Verified main client | 1,092 files, SHA-256 `2025ecf56bdeccbc7a86fff5e31cc4651eb5e22f365f5062a5060d0d01c975e2` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/52305824845/job/161770708965) | Deployment completed at 13:46:50 UTC. The hosted check with the library passed in 15.8 seconds. |
| Independent visit | The same revision was served before and after the visit. All 13 sampled routes returned 200. The 17 browser checks included all three languages at 320 px with double text. M102 reopened at 4 of 4 with the figure, draft and clue. The overview reopened at 3 of 6. The main link still opened the catalogue. |

## W40 publication record

[PR 63](https://github.com/javaquasar/math-for-kids/pull/63) published [method review after solving](problem-practice.md#reviewing-a-method-after-solving) on 28 December 2026. The [PR check](https://github.com/javaquasar/math-for-kids/actions/runs/52289023705) and [main check](https://github.com/javaquasar/math-for-kids/actions/runs/52291227257) each passed 2,853 Vitest and 804 Chromium tests.

| Evidence | Result |
| --- | --- |
| Main and served revision | `86ee3acd0081265d34c63729115142bfc6b5fc67` |
| Verified main client | 1,092 files, SHA-256 `20ee327fe356f75cb3bdd53beb32d039d6d9439641aff09c858f5b37765c25bf` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/52291227257/job/161721920796) | Deployment completed at 12:19:12 UTC. The hosted check with the library passed in 22.6 seconds. |
| Independent visit | The same revision was served before and after the visit. All 13 sampled routes returned 200. The 24 browser checks included M045, M081 and M090 in each language at 320 px with double text. Reading the steps preserved the saved work. |

## W39 publication record

[PR 62](https://github.com/javaquasar/math-for-kids/pull/62) published [arithmetic role contrasts](information-architecture.md#same-numbers-different-roles) on 28 December 2026. Both the [PR run](https://github.com/javaquasar/math-for-kids/actions/runs/52274332516) and the [main run](https://github.com/javaquasar/math-for-kids/actions/runs/52276396504) passed 2,852 Vitest and 798 Chromium tests.

| Evidence | Result |
| --- | --- |
| Main and served revision | `d70b9822a88cc2a603f01ef87bccc3963c52b429` |
| Verified main client | 1,092 files, SHA-256 `6f9c425dc82838d4756d3527466bfee24c09ba68fa540b694030c44b84c697ac` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/52276396504/job/161672083031) | Deployment completed at 10:44:20 UTC. The hosted browser check passed at 10:44:43 UTC in 22.2 seconds. |
| Independent visit | The revision matched before and after the visit. All 12 sampled routes returned 200. At 320 px in each language, 13 moved from first to second addend. The trainer rejected the previous position and accepted the new one. Both division formats worked by touch. |

The local release check also exercised the [progress map](quality-assurance.md#my-progress) with a 5.2-second delay reading the saved profile and [D3](quality-assurance.md#divisibility-practice) with a threefold CPU slowdown. Each case passed four times. These delays applied only to the local checks.

## W38 publication record

[PR 61](https://github.com/javaquasar/math-for-kids/pull/61) published the [Practice choices](information-architecture.md#practice-choices) on 28 December 2026. The [PR check](https://github.com/javaquasar/math-for-kids/actions/runs/52192235022) and the [main check](https://github.com/javaquasar/math-for-kids/actions/runs/52193285268) each passed 2,832 Vitest and 796 Chromium tests.

| Evidence | Result |
| --- | --- |
| Main and served revision | `23ef6d6234ffd6ce10214ff0221bd7cc11ed9bb3` |
| Verified main client SHA-256 | `df4e4dd7b83914a5f7dcc17a1c483077a7706ff3c9742abf0c039aeed8b4d0b6` |
| [Pages job](https://github.com/javaquasar/math-for-kids/actions/runs/52193285268/job/161402151424) | Deployment completed at 00:25:37 UTC. The W37 browser check passed at 00:25:50 UTC in 12.8 seconds. |
| Independent visit | The revision matched before and after the visit. All 12 sampled routes returned 200. At 320 × 680 px with normal text, all five choices were fully visible in all three languages. The four activities and Garden search were reachable in each edition. |

## W37 browser checks

The [smoke script](../scripts/smoke.mjs) uses the published URL and the revision supplied by the deployment job. It opens both guides, checks the factor comparison, starts arithmetic terminology, interacts with a puzzle and restores a mixed library position. See [QA36](quality-assurance.md#checking-newer-activities) for the expected answers and drawing. The normal run always requires the library. The Actions tests enforce this even when the source file is missing. Only a separate local copy can opt into a library-free rehearsal.

| Where | How to run | What counts as evidence |
| --- | --- | --- |
| Local full package | Run `npm run verify`. To repeat just the smoke fixtures after the build, run `npm run test:e2e -- tests/e2e/hosted-smoke.spec.ts`. | The same CLI must accept the full package and reject each simulated fault at its intended stage. The fixture server binds only to loopback. |
| Separate optional package | In a disposable source copy omit only `content/library.json`. Use the same lockfile, set a synthetic 40-character hexadecimal `GITHUB_SHA`, run `npm run build` and `npm run check:artifact`, then serve that directory on loopback under `/math-for-kids/`. | With that `SITE_URL` and SHA, run `node scripts/smoke.mjs` with `SMOKE_EXPECT_LIBRARY=absent` for this process only. The other activities must work. The library page and the data for all three languages must return 404. Repeat without the override and expect failure. Never publish this copy. |
| Pages | Keep the default library expectation. Run `node scripts/smoke.mjs` with the deployment URL as `SITE_URL` and the verified main commit as `GITHUB_SHA`. | Record the served revision, elapsed time and browser outcome in the deployment job. A successful manual run checks the current site only. |

Reserve the propagation retries for the release marker. A failed activity must identify its stage. Keep the entire check within seven minutes of the 15-minute publication job to leave time for setup and deployment. The PR job has a separate 18-minute limit.

## Hosted checks and recovery

For W14 see the [candidate record](pilot-readiness.md) and [isolated rehearsal](pilot-readiness.md#isolated-recovery). After a local build run `npm run test:e2e -- tests/e2e/release-recovery.spec.ts tests/e2e/pilot-journey.spec.ts`. Preserve the revision environment used for the build. The rehearsal only accepts a loopback server and intercepts requests in a disposable browser context.

After deployment, check the URL reported by Pages with a fresh browser profile. Allow up to five marker checks 30 seconds apart on Pages. Verify the served revision against the expected SHA before accepting a successful page load.

1. Open the root and confirm the application starts, styles and scripts load and no deployment path is doubled.
2. Open and refresh the Sharing step, R2 and C04 directly. In the Sharing lab add one orange, confirm the equation for 15 and reset to 14. Turn the 18-tile array and reset it. Change 132 to 142, verify the number makes 47 groups of three and reset it. Open C05, C10, C12 and C15 and check that each prompt loads a diagram and empty controls. Confirm C05 opens with 11 loose oranges and no completed equation. Confirm English on first entry and open the 15 reference items. On C06 switch to Ukrainian, Russian and back to English, checking the empty field each time. Verify a real required picture decodes and an absent resource returns 404. Do not submit a learner answer.
3. Open `/practice/divisibility/` directly under the project prefix in a disposable profile. In Mixed divisibility tests select only 2 for 4314 and the rule for 12. Check the synthetic response and start the optional exercise. Wait for save confirmation, reload and return to 4314. Verify the [ungraded workbook](quality-assurance.md#workbook-recovery-and-layout) shows the original feedback. Verify the served SHA independently.
4. For a [Math puzzles](problem-practice.md#math-puzzles) release, also open `/practice/puzzles/` under the project prefix. Launch from Practice in a fresh profile, check each topic, save a partial answer, switch language and reload. Complete the puzzle and return to Practice. Record the served revision and any asset or page errors.
5. Record run URL, event, SHA, artifact digest, environment, site URL, actual served SHA, smoke results and time. Retain the last verified revision separately from the last attempted deployment. A passing build alone does not complete this record.

| Failure | Response |
| --- | --- |
| Verification or upload fails | Stop before deployment. Report the first failing check and preserve the previous verified release. |
| Deployment fails or the served SHA stays stale | Mark delivery failed. Check the actual site, environment and run. Retry the same revision only if it is still the current main tip. |
| A regression is live | Identify the last verified SHA. Check browser database compatibility first. Prepare a reviewed revert of the faulty change or a forward fix and run all checks on the new main SHA. Verify the recovered site and record both revisions. |
| A previous client cannot read migrated progress | Use a compatible forward fix. Never clear a child's browser data to make a rollback appear successful. Rehearse this case with synthetic progress from W11. |

If no previous verified release exists, keep delivery marked failed and correct the initial release through the same pipeline. The coordinator records the recovery decision and obtains any required authorization for publishing a corrective change. Do not force-push history or deploy an arbitrary old run. Rehearse recovery before the W14 pilot and repeat the [delivery checks](quality-assurance.md#delivery-checks) on the candidate.
