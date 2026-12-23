# D18 · Generator and replay audit

The baseline is the D17 client at `eb43a3b`. This is a deterministic check of the free workbook, independent of the D16 observation protocol. No learner records or imported cases are used.

## Reproduce

Run the [matrix](../tests/unit/divisibility-generator-audit.test.ts) from the project root after installing the locked dependencies. The following PowerShell example prints case counts and the expected and actual values for one D9 seed. Omit the variables for the normal quiet suite.

```powershell
$env:D18_AUDIT_MATRIX = "1"
$env:D18_AUDIT_CASES = "D9"
$env:D18_AUDIT_SEED = "1"
npx vitest run tests/unit/divisibility-generator-audit.test.ts --reporter=verbose --silent=false
Remove-Item Env:D18_AUDIT_MATRIX, Env:D18_AUDIT_CASES, Env:D18_AUDIT_SEED
```

The trace filter adjusts output only. Each trace line records activity, version, seed, zero-based position, settings, comparison, expected and actual values. A failed block reports up to 20 counterexamples. Retain the smallest failing configuration in a dedicated regression test before changing a generator. Preserve the earlier version for drafts when an update can change a prompt.

The 17 seeds are 1, 2, 3, 5, 8, 13, 14, 21, 33, 91, 128, 132, 538, 4096, 2147483645, 2147483646 and 2147483647. Seed 0 denotes the original fixed D1 bank. Check all six positions of each sampled configuration.

## Later generator versions

The counts below record the D18 run. Practice v4 and Build a number v2 followed it. The matrix now also covers all 36,720 sampled v4 cases and the 918 v2 cases for 7. For the other selections v2 repeats the v1 tiles.

- Practice v4 allows one question per gap round where every legal digit works. In v3 such questions could fill a whole level 2 or 3 round for 2, 5 or 10.
- Build a number v2 gives every set of tiles for 7 a solution. A short reason exists for impossible sets for 11, but for 7 the learner could only check every arrangement.

## Case counts

| Generator | Coverage | Cases |
| --- | --- | ---: |
| D1 fixed | 24 selections × 5 activities × 6 positions | 720 |
| D1 v2 and v3 | 24 × 5 × 3 levels × 6 × 17 seeds per version | 73,440 |
| D3 v1 and v2 | 8 groups × 3 levels × 6 × 17 per version | 4,896 |
| D4 v1 | 24 selections × 3 goals × 3 levels × 6 × 17 | 22,032 |
| D6 with D10 | 6 × 17 source cases, including follow-up checks within each case | 102 |
| D7, D8 and D9 | 6 × 17 per activity | 306 |
| Total | Counts source cases once regardless of assertions or follow-ups | 101,496 |

All 101,496 source cases and 758 additional D10 variants matched the independent checks. No generator correction was needed. Counts below may overlap. The D10 comparisons are additional variants of the D6 prompts. Each D10 trace includes the selected choices, target and proposed rule, witness number and the independently calculated set or pair of decisions.

| Area | Observed boundary coverage |
| --- | --- |
| D1 | 3,312 leading gaps, 7,416 linked gaps, 3,724 all-digit sets, 3,948 exact fits, 169 single-zero misses for 100 |
| D3 | 10,404 intermediate sets, 544 leading gaps and 612 three-condition prompts |
| D4 | 15,901 repeated tile cases, 11,217 with zero, 5,447 impossible and 16,279 with different extrema |
| D10 | 116 missing choices, 438 extra choices and 204 wrong-rule contrasts |
| D7 | 19 exact totals |
| D8 | 34 empty, 34 single and 34 multiple sets, including 33 with a qualifying endpoint |
| D9 | 42 additions, 43 removals and 17 zero changes |

## Independent checks

- D1 and D3 substitute all digits, use the same digit in linked gaps, exclude a leading zero and divide by every requested divisor. Check each partial set before the intersection. Search upward from the starting number, including the starting number itself.
- D4 enumerates physical tile positions, disallows a leading zero and compares distinct legal values with both extremes. Check the counts after each condition and distinguish a duplicate position from two equal digits.
- D6 and D10 divide by every option and examine missing, extra and incorrect-rule responses, including counterexamples to a proposed rule.
- D7 and D9 search in the permitted direction for the closest valid total. D8 scans both endpoints and every number between them. Check the calculation trace, response and boundary flags together.

## Saved work

Use `npm run build` and `npx playwright test tests/e2e/divisibility-generator-replay.spec.ts tests/e2e/divisibility-better-rounds.spec.ts tests/e2e/divisibility-delivery.spec.ts`. Check [the new replay cases](../tests/e2e/divisibility-generator-replay.spec.ts) alongside [version recovery](../tests/e2e/divisibility-better-rounds.spec.ts) and [D10 recovery](../tests/e2e/divisibility-delivery.spec.ts).

The D4 replay uses divisibility by 100. Place one nonzero tile, then one specific zero. After swapping and reloading both rounds, verify the exact physical tile, displayed order, index and partial numeral. D8 alternates an explicit empty set at 1345–1403 with a pending zero in the other round. No solution is displayed by restoring either draft.

Serialization checks include the fixed bank, transitions D1 v2 to v3 and D3 v1 to v2, and D7–D9 drafts. Exercise the seed wrap at 2147483647. The independent enumeration covers the selected seeds, not every possible seed, response subset or history of edits and swaps. D2 studies and D5 authored reasoning cases are covered by their own checks. No generator coverage is inferred for them.
