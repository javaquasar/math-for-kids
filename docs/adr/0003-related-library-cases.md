# ADR 0003 — Stable identities for related library problems

**Status** Accepted for W23. [ADR 0004](0004-foundation-practice.md) supersedes the inventory counts for W24. The identity and draft rules remain in force.

## Context

The [W15 collection](../implementation-roadmap.md#separate-collection-import) maps 118 approved tasks to M001–M118. Their answers, hints and solution visibility persist by problem ID. Changing the winning rule of M013 or the parity condition of M050 under the same ID would make a saved response refer to a different question.

## Decision

Keep all 118 records and the original 32 drawing owners unchanged. Append two newly authored revision 1 records to the optional library. Each edition contains exactly M001–M120 and 34 illustrated problems.

| New ID | Compared with | Origin of the new problem and drawing |
| --- | --- | --- |
| M119 | M013 | A new game story with a shared pile of 18 stars. Change the outcome of taking the last object. Draw the stars from this case's own grid. |
| M120 | M050 | A new use for the same five digit tiles. Change the required parity. Draw the five tiles in a separate grid, including both copies of 2. |

Use the same identity across equivalent Ukrainian, Russian and English editions. Keep both new questions searchable and link each pair in both directions. Each problem has an independent answer check, optional help and worked explanation. The relation itself has no score.

The two additions use the published mathematical ideas and their givens. No new source task, private reference or image enters the package. Keep the W15 editorial reconciliation at 118 entries and document the new items here.

## Consequences

- Validate the exact ID and figure sets. Missing or unexpected records and misplaced art fail publication. The build without the optional file remains supported.
- Existing drafts need no rewrite. The optional [comparison state](../data-model.md#related-problem-navigation) preserves the catalogue return point separately from the displayed problem.
- A future change to a mathematical decision requires a distinct ID or an explicit migration. A wording correction that preserves the decision can keep its identity.
- Use [QA22](../quality-assurance.md#related-problem-checks) to check both rules, ownership, navigation and compatibility with W22.
