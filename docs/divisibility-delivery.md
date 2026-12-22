# D17 · Divisibility workbook delivery

## Reproduce the comparison

Use the pinned Node version and lockfile. Build D16 at `aaf6e5faa575014e78736ee14950f0b607eaff9d` in a separate clean checkout with `npm ci` and `npm run build`. Keep that checkout's `build/client` available. In the candidate checkout run `npm ci`, `npx playwright install chromium --only-shell` and `npm run build`. Then run the [measurement script](../scripts/measure-divisibility.mjs) from the candidate root.

```sh
node scripts/measure-divisibility.mjs ../d16/build/client 6
```

Supply an even number of visits per route per build, at least six. Use the same computer without concurrent tests or builds. The script starts two local Vite preview servers with compression under the same project prefix. Each visit uses a fresh English Chromium context. The first build alternates between rounds and the four routes rotate. A separate [packaged client check](quality-assurance.md#workbook-delivery-checks) uses the project preview server.

The browser uses a 375 × 812 CSS pixel viewport, 2× CPU slowdown, 40 ms simulated latency, 10 Mbit/s down and 2 Mbit/s up. The clock starts at navigation. On the first animation frame with a visible, enabled target outside an inert region and the learner store ready, the script records elapsed milliseconds. This measures a control becoming available, including below the fold. It cannot measure how quickly a learner notices or understands it.

| Entry | Measured control |
| --- | --- |
| Practice | Regular workbook link |
| Digits | Regular workbook link in the lesson |
| Review | First practice card link |
| Workbook | First answer button |

Resource Timing provides the document and resource request counts after network idle. Encoded bytes count compressed response bodies without headers. Decoded JavaScript bytes count script bodies after decompression. Server compression, hardware and network conditions can change these values. Compare only the paired builds. Do not compare the absolute times with historical Pages visits.

## Control run

Two copies of the packaged D16 client ran through the comparison in Chromium 160.0.8195.19. Across six visits per route per copy, the largest difference between the two medians was 2.5% after rounding. For the workbook the medians were 1,068.5 and 1,086.5 ms. The two copies loaded identical byte counts on each route. This provides a check on measurement variation for this run.

## Local results

**Keep the split for the local candidate.** The three surrounding pages no longer fetch exercise JavaScript or its stylesheet on entry. Each transfers about 14% less data. Direct workbook entry costs 5,353 additional encoded bytes and 7 more requests. Its median time to the first enabled answer was 1,042 ms, 95.2% of D16. The [adoption limit](divisibility-development-plan.md#delivery-experiment) was 110%.

Node 24.6.0 and Chromium 160.0.8195.19 ran six cold visits per route per build, 48 visits in total. The following tables use the same paired run. Counts and byte sizes were stable within each route and build.

| Entry | D16 requests | D17 requests | D16 total encoded bytes | D17 total encoded bytes | Change |
| --- | ---: | ---: | ---: | ---: | ---: |
| Practice | 19 | 23 | 544,353 | 468,718 | -13.9% |
| Digits | 19 | 23 | 543,309 | 467,674 | -13.9% |
| Review | 18 | 22 | 542,668 | 467,033 | -13.9% |
| Workbook | 18 | 25 | 542,668 | 548,021 | 1.0% |

The largest decoded script on every route was `workbook-PjAoknEc.js` in D16 and `workbook-B_ek3TH7.js` in D17. Script counts are included in the requests above.

| Entry | D16 scripts | D16 encoded JS | D16 decoded JS | D16 largest | D17 scripts | D17 encoded JS | D17 decoded JS | D17 largest |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Practice | 12 | 462,682 | 1,484,706 | 682,672 | 14 | 393,973 | 1,244,088 | 437,566 |
| Digits | 12 | 462,682 | 1,484,706 | 682,672 | 14 | 393,973 | 1,244,088 | 437,566 |
| Review | 12 | 462,682 | 1,484,706 | 682,672 | 14 | 393,973 | 1,244,088 | 437,566 |
| Workbook | 12 | 462,682 | 1,484,706 | 682,672 | 15 | 465,676 | 1,492,942 | 437,566 |

| Entry | D16 median (range), ms | D17 median (range), ms | Median change |
| --- | ---: | ---: | ---: |
| Practice | 1,144 (1,117–1,278) | 1,070.5 (1,046–1,075) | -6.4% |
| Digits | 1,214 (1,184–1,237) | 1,165 (1,141–1,187) | -4.0% |
| Review | 1,052.5 (1,018–1,095) | 1,006 (960–1,024) | -4.4% |
| Workbook | 1,094.5 (1,088–1,155) | 1,042 (1,012–1,054) | -4.8% |

Splitting the workbook increases the request count even on the three smaller entries. The direct route starts its import as soon as the route is known, so it can overlap language and progress initialization. The sample is small. A preliminary build recorded a 2,823 ms Practice visit. We repeated the complete comparison after the lesson focus fix and kept all six visits for each entry in the final run. A real device and hosted network may show different results. This experiment provides no evidence about children's reading speed or learning.

## Failure and return checks

The [packaged tests](../tests/e2e/divisibility-delivery.spec.ts) exercise a held request, failed scripts and styles, an offline retry, a restored connection and direct entry. Loading keeps the title and Back available. After a load error, Retry checks the current document with a bounded HEAD request before reloading the same history entry. This clears a failed module import. It cannot guarantee that the next asset request will succeed. If it fails again the learner can leave or retry.

A one-use session storage entry carries the originating navigation point across that retry. The saved learner profile remains in IndexedDB. If session storage is unavailable, the exact focus return point may be lost. There is no automatic reload loop.

One regression test covers Back after a failed stylesheet load from Practice. Another reproduced a return to the lesson heading after resuming Digits from Today. Both now restore the initiating link.

An additional keyboard check opened the sharing path from Practice, held and then failed its script, retried and returned. The first run exposed lost focus when the catalogue mounted late. After the fix, the originating link regained focus in English, Ukrainian and Russian. At 320 CSS pixels and 200% root text size the pending and failed views had no horizontal overflow or visible main controls below 44 × 44 CSS pixels. In the English run, a paused C05 draft containing zero reopened with zero after recovery. The review state, attempt records and pending records were unchanged by the failed load and retry. These checks used synthetic profiles.
