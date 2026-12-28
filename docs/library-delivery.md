# W42 · Library delivery and profile costs

**Keep the split in the local candidate.** On Learn, Review and Practice a fresh browser fetched 44,572 fewer compressed JavaScript bytes per visit (9.55%). None requested the library activity script or stylesheet. The trade-off on direct library entry was four more requests and 3,020 extra script bytes (0.65%). The median time to the catalogue increased by about 27 ms, within the W41 sample range.

**Keep the current profile format.** Larger histories took longer to save on both builds. With 1,000 events the candidate median was 43.95 ms, 2.90 ms above W41. Two runs of identical W41 code differed by 5 ms at this size. Investigate slower devices and more varied histories separately before changing how progress is stored.

## Paired results

We measured [W41](deployment.md#w41-publication-record) and the [W42 implementation](implementation-roadmap.md#client-delivery-and-profile-costs) on one Intel Core Ultra 7 258V computer with eight logical CPUs, Windows build 26200, Node 24.6.0, npm 11.6.1 and Chromium 160.0.8195.19. Each series includes 60 cold visits and 36 save and reload visits. Each cell represents six samples. Times are medians with the full range in milliseconds. Byte and request counts were constant within each journey and build.

| Journey | Requests W41 → W42 | Encoded JS bytes W41 → W42 | All encoded bytes W41 → W42 |
| --- | ---: | ---: | ---: |
| Learn | 39 → 40 | 466,629 → 422,057 | 552,939 → 499,726 |
| Review | 38 → 39 | 466,629 → 422,057 | 552,439 → 499,226 |
| Practice | 39 → 40 | 466,629 → 422,057 | 554,124 → 500,911 |
| Library | 39 → 43 | 466,629 → 469,649 | 581,525 → 589,780 |
| M045 via search | 39 → 43 | 466,629 → 469,649 | 581,525 → 589,780 |

| First useful control | W41, ms | W42, ms |
| --- | ---: | ---: |
| Learn | 1,288.75 (1,207–1,303.3) | 1,231.3 (1,155.7–1,546.3) |
| Review | 1,308.75 (1,271.2–7,164.1) | 1,276.35 (1,242.8–1,313.8) |
| Practice | 1,346.5 (1,240.8–1,495.6) | 1,268.7 (1,228.2–1,326.5) |
| Library | 1,339.95 (1,315.1–1,469.6) | 1,367.25 (1,303–1,690.5) |
| M045 via search | 1,618.7 (1,527.6–1,745.2) | 1,629.95 (1,528.8–1,720.6) |
| M045 after result activation only | 68.6 (58.1–90) | 62.25 (38.7–72.9) |

| Events | W41 save, ms | W42 save, ms | W41 reopen, ms | W42 reopen, ms |
| ---: | ---: | ---: | ---: | ---: |
| 0 | 18.25 (10.4–24.3) | 13.7 (10.8–17) | 1,274.7 (1,182.8–1,636.1) | 1,332.3 (1,242.7–1,715.4) |
| 100 | 17.65 (14.5–26.8) | 18.3 (12.2–38.5) | 1,205.7 (1,159.1–2,019.5) | 1,208.5 (1,179.3–1,613.9) |
| 1,000 | 41.05 (30.7–54.1) | 43.95 (35.9–45.6) | 1,287.15 (1,229–1,455.8) | 1,280.5 (1,219.1–1,468.3) |

All 36 drafts reopened with the original picture, exact input, unchanged history and no pending write. One W41 Review visit took 7,164.1 ms. The longest W42 Learn and Library visits also exceeded their respective W41 maxima. We kept these samples. No slower candidate median exceeded the corresponding W41 maximum.

### Variation with the same package

We repeated the protocol with W41 on both servers. Request and byte counts matched exactly. The largest absolute difference between the two cold entry medians was 3.6% on the full M045 journey. The control also had isolated slow visits, including a 2,680.7 ms reload with no review events. These small samples support the consistent reduction in bytes. They cannot establish a general speed improvement or predict timing on Pages or a child's device.

| Journey | First copy, ms | Second copy, ms |
| --- | ---: | ---: |
| Learn | 1,293.35 (1,237.4–1,313.6) | 1,289.65 (1,194.8–1,582.4) |
| Review | 1,282.75 (1,235.3–1,355.3) | 1,290.8 (1,235–1,391.7) |
| Practice | 1,327.8 (1,246.7–1,431.2) | 1,308.75 (1,235–1,337.3) |
| Library | 1,349.4 (1,318.5–1,407.8) | 1,341.35 (1,293.9–1,563.8) |
| M045 via search | 1,597.9 (1,409.6–1,812.1) | 1,540.45 (1,454.4–1,659.2) |
| M045 after result activation only | 58 (47.7–68.6) | 56.8 (50.8–68.2) |

| Events | First save, ms | Second save, ms | First reopen, ms | Second reopen, ms |
| ---: | ---: | ---: | ---: | ---: |
| 0 | 13.65 (10.6–20.9) | 15.3 (11.1–18.5) | 1,179.25 (1,103.3–1,430.5) | 1,196.4 (1,151.4–2,680.7) |
| 100 | 18.2 (12.8–20) | 17 (14–20.3) | 1,164.7 (1,133–1,205.6) | 1,175.8 (1,149.3–1,220.8) |
| 1,000 | 41.5 (30.1–49.3) | 36.5 (29.8–47.4) | 1,244.5 (1,187–1,277.4) | 1,208.3 (1,168.5–1,261.2) |

## Tested packages

Both measurements used local builds from W41 `b45ae75eaf170ae8639b465bcfea80b86aa718ea`. The W42 build included the library loading changes. The three library editions were byte-identical across builds.

| Item | SHA-256 |
| --- | --- |
| W41 local client, 1,092 files | `ac36181ebe45d8dd280e68a062833a58e0623b011b0b18236701721bd0677163` |
| W42 local client, 1,095 files | `1eb1c054cf2e166c42a50a2671d96e71db655172ebf259caac151b0c8863df5a` |
| Source patch applied to W41 for the experiment | `58018ff3f9cae485264770ce555a79a2e3ac62435821d8d5058a8992cc58393b` |
| Measurement script | `c6d6bf88fdb5d3e586f0056e52fd2d50ceb1681a9f775f55565f1c0d63f118a8` |

## Repeat the comparison

Use two separate checkouts. Build the [published W41 source](https://github.com/javaquasar/math-for-kids/commit/b45ae75eaf170ae8639b465bcfea80b86aa718ea) in `../w41`. Build the W42 candidate in the current checkout. Use the [pinned tools](deployment.md#local-commands) and the committed lockfile in each. Run `npm ci`, `npm run build` and `npm run check:artifact` in both without setting `GITHUB_SHA`. Install the matching browser with `npx playwright install chromium --only-shell`. Run the [measurement script](../scripts/measure-library.mjs) from the candidate checkout with other builds and tests stopped. Choose two new report paths outside both checkouts.

```sh
node scripts/measure-library.mjs ../w41/build/client build/client ../w42-pair.json 6
node scripts/measure-library.mjs ../w41/build/client ../w41/build/client ../w42-control.json 6
```

The first command compares the two clients. The second runs the same W41 package on both servers to estimate variation. Use an even number of rounds, at least six. A single `--smoke` round can diagnose setup problems. Exclude it from the comparison. The script fingerprints both directories before and after the run. Each digest covers sorted relative paths and file hashes. The local marker for both builds is `local`. The [Pages record](deployment.md#w41-publication-record) identifies the separate hosted build.

### What the clocks measure

The [D17 method](divisibility-delivery.md) pairs visits to compressed Vite preview servers under `/math-for-kids/`. Each round rotates the starting journey and reverses which build comes first. Each visit uses a fresh English Chromium context, UTC, reduced motion, a 375 × 812 CSS pixel viewport, 2× CPU slowdown, 40 ms simulated latency, 10 Mbit/s down and 2 Mbit/s up. HTTP caching stays disabled, including on reload.

| Journey | First useful control |
| --- | --- |
| Learn | Shortcut to Sharing |
| Review | First practice card link |
| Practice | Main library link |
| Library | Catalogue search field |
| Illustrated task | Search for M045 and press Enter on its catalogue result. Require its heading, visible drawing with the expected description and editable answer field. |

Time starts at navigation and ends on the first frame with the target rendered, enabled and outside an inert region, with the profile ready. A control may be below the fold. The full M045 journey includes automated catalogue interaction. A separate clock starts when the browser activates the result. Request counts include the document. Encoded script bytes count compressed JavaScript response bodies without headers, recorded after the network settles.

Each storage visit starts with a review history containing 0, 100 or 1,000 distinct synthetic misses on C07-B. The [review engine](../src/learning/review.ts) creates the decisions. IndexedDB receives the matching profile and receipts before navigation. These repeated events exercise history size under one skill. They do not model a child's learning pattern.

Open M045 from search and type one digit. Time from the trusted input event through the transition from saving to ready. Outside that interval verify one new profile revision, the exact draft, unchanged review state and receipts, and an empty pending queue. Reload in the same profile. Stop the second clock only when the enabled field contains the digit with the original illustrated problem. Compare the stored snapshot again.

## Failure and return checks

Use [QA41](quality-assurance.md#library-delivery-checks) alongside [QA40](quality-assurance.md#return-to-a-library-set). The [library entry](../src/library-entry.tsx) can read the selected edition to validate a mixed set while Practice is open. The [library page](../src/library-page.tsx) starts the activity import on entry. Its title and Back link remain outside the [catalogue](../src/library-catalogue.tsx).

The [retry control](../src/use-retry-client-assets.ts) checks that work can safely be left and the current document can be reached. A successful check reloads the same history entry to retry failed JavaScript and styles. Back remains available. A successful document request cannot guarantee that the next asset request will succeed.

The [packaged tests](../tests/e2e/library-delivery.spec.ts) cover separate script and stylesheet failures, an offline retry, leaving during a connection check, a refused draft write and the W41 mixed-set return. A separate local upgrade rehearsal opened profiles created by W41 in the W42 client in English, Ukrainian and Russian.
