# W44 · Problem library audit

**The 123 stored answers agree with independent solutions under the intended rules.** Seven questions need a clearer statement of those rules. The strongest example is M020. The checker rejects a ticket that satisfies every condition named in its own error message. Begin with the wording and feedback, keeping the six valid tickets.

Use the [register](library-audit-register.md) for a calculation and editorial decision on any ID. Use the [W45–W50 plan](library-quality-plan.md) to turn the findings into reviewable changes. This review changes no problem, drawing, grade, schedule or learner record.

## What was reviewed

The baseline is [W43 at 5575107](https://github.com/javaquasar/math-for-kids/commit/5575107fb601f8521f91b639e3dc8d87ef25fa3f), [library data](../content/library.json) Git blob `dff834914432b6bc5bbac82aec9451d0508ccea7`. The [earlier audit](library-audit.md) covered 118 problems. W44 includes M119–M123. The six [related examples](../src/content/library-variant-content.ts) have their own answers and are counted separately.

Three Sol agents divided M001–M123 into consecutive groups of 41. Each followed the same ID across Ukrainian, Russian and English, including the question, optional hint, solution and any drawing and description. They solved the intended mathematics using independent calculations, enumeration, game trees or proof. For a possibility claim one witness can suffice. For a minimum, maximum, impossibility or count, check the boundary or exhaust the alternatives. Related examples under M045, M081 and M090 passed all six independent answer checks.

**Fix** means a competing reading can change what counts as a valid response or the guidance contradicts a check. **Improve** identifies an opportunity to explain, illustrate or preserve a reasoning step. **OK** records no specific issue found during this review. A problem receives its highest applicable priority. Totals refer to IDs once, even when several editions or surfaces need attention.

| Topic | Problems | Fix | Improve | OK |
| --- | ---: | ---: | ---: | ---: |
| Counting | 16 | 1 | 3 | 12 |
| Divisibility | 27 | 3 | 9 | 15 |
| Games | 9 | 1 | 2 | 6 |
| Geometry | 12 | 0 | 3 | 9 |
| Logic | 20 | 0 | 3 | 17 |
| Motion | 7 | 1 | 0 | 6 |
| Numbers | 27 | 0 | 5 | 22 |
| Patterns | 5 | 1 | 1 | 3 |
| **Total** | **123** | **7** | **26** | **90** |

The 123 problems yield 369 localized presentations. Levels 1, 2 and 3 contain 25, 66 and 32 problems respectively. There are 107 numeric answers, seven yes answers and nine no answers. The 37 illustrated problems have 18 grids and 19 diagrams, giving 111 localized originals. The other 86 problems have no required drawing.

Divisibility has the largest set of proposed edits, 12 of its 27 problems. Three of these affect which numbers qualify. Start with M020, M060 and M095 before adding more digit and remainder exercises. Motion has a single proposed edit. In M114 the distinction between position and path length determines whether the question has a unique answer.

## Priority corrections

The table gives the smallest proposed change and a way to challenge it. The quoted or abbreviated words identify the affected rule. These are editorial notes. Keep the learner's entire session in the selected language.

| ID and affected prompts | Why the wording matters | Proposed correction and regression |
| --- | --- | --- |
| M020 · all three | A three-digit integer excludes a leading zero. A ticket identifier can be padded. The [list checker](../src/math/library-construction.ts) rejects `066`, yet the [invalid-list message](../src/content/library-construction-copy.ts) mentions only three digits, 66 at an end and divisibility by 3. | State the nonzero first digit in the question **and** invalid-list feedback. Reject `066` with that reason. Accept `660` and count `666` once. The complete set is 366, 660, 663, 666, 669 and 966. Preserve the separate numerical response. |
| M043 · all three | The proof needs the basket count to rise by one. Redistributing seven shells to the two occupied baskets could instead leave 9 and 16. | Replace one basket by two nonempty baskets containing only its shells. Leave the rest untouched. An unequal split is legal. Going from 3 to 25 baskets takes 22 turns. Player 3 cannot move next. Check the cuts trail too. |
| M060 · all three | Unlimited supplies of 1, 4 and 7 leave the other digits implicit. If they are allowed, 997641 contains all three required digits and its digit sum is 36. | Specify **only** 1, 4 and 7, each at least once. Reject that larger example on the allowed digits. Enumeration over the restricted set gives 777411. |
| M095 · English and Ukrainian | “Add one digit” and “додай одну цифру” can suggest appending it. For 9 + 16 + 23 = 48, arithmetic addition gives 48 + 8 = 56. Appending 3 gives 483 = 69 × 7. | Ask for a number from 0 to 9 to add using the plus operation. Russian already uses “прибавь”. In all three explanations name 6 as the remainder of the sum. Both 1 and 8 work, so choose 8. |
| M104 · Ukrainian and Russian | “Скільки разів” and “Сколько раз” can count the seven pictures in which any lamp is lit. The intended quantity counts a lit lamp again whenever it appears. | Ask for the sum of the lit-lamp counts in the seven pictures. The original is picture one. The sequence 4, 2, 4, 2, 4, 2, 4 gives 22. Check each state and the hint about pairs. |
| M107 · English | A single “up to” can appear to qualify only the jumps of 4. Exactly three jumps of 2 and two of 1 would leave a distance of 2 to cover with jumps of 4. | Repeat the upper bound for **each** size, as in Ukrainian and Russian. Zero of a size is allowed. Check all 36 count triples. Four reach 10, ignoring order. |
| M114 · all three | The sight line fixes the position at 6 m. The trajectories 0 → 6 and 0 → 2 → 1 → 6 have lengths 6 m and 8 m. Both satisfy the alignment. | Ask for the camera's ruler position when the flags align. End the explanation with the same quantity. Keep the unknown position hidden in the diagram and its description. Check that the middle coordinate 10 is the average of 6 and 14. |

M020 has a reproducible feedback mismatch. The other six are risks identified by alternative readings. Their frequency among children is unknown. The intended answer can stay in every case. The seven rows affect 17 prompt editions, with additional checks on feedback and solutions.

## Improving the learning material

The 26 **Improve** decisions below are grouped by the first useful edit. Each ID appears once. Detailed edition differences are in the register.

| Goal | IDs | Example of a useful change |
| --- | --- | --- |
| Leave a decision to the learner in the first hint | M013, M024, M054, M066, M077 | M066 already fixes one sticker per child, which forces the counterexample of four per pack. Ask which quantity is shared. In M024 ask what each opening leaves before suggesting equality. |
| Make a unit, convention or condition explicit | M001, M023, M031, M041, M064, M069, M086, M112, M117 | M031 refers to positions “above” digits without an alignment row. Explain counting places from the right. M117 needs the pictured arrangement because the rods alone do not force a square. |
| Explain the missing mathematical step | M021, M032, M081, M082, M089, M090, M103, M115, M116 | In M089 subtract the carried two tens before dividing the remaining six tens by three. In M103 distinguish four printed symbols from the value of 0338. Check M090 against its longer reasoning and first variant. |
| Improve visual legibility | M065, M067, M102 | Define N and K beside the formula. Explain that separate squares can stand for different whole numbers. Keep the unknowns unresolved. Preserve a clear filled and empty distinction on compact boards. |

### How the problems fit together

The [six trails](../src/content/library-paths.ts) connect 22 distinct problems. The [five pairs](../src/content/library-related.ts) offer two rule contrasts and three starter-to-challenge links. These structures convey more than a topic label. A child counting assignments in M051 has to notice that the roles differ. In M052 the same two stalls in reverse order are one pair. This is a useful link to preserve in the skill map. An exact numerical response alone cannot show whether the learner made this distinction.

The richer first-step choices, worked reasoning, after-solve method review and two extra examples per problem are concentrated on M045, M081 and M090. All three are at levels 2 or 3. A reasonable next comparison is how much a first hint gives away in a level 1 construction such as M054. Keep wider adoption of the W40 walkthrough open until the relevant [two-visit comparison](return-and-transfer.md) has evidence.

### Pictures and controls

The [five interactive originals](../src/content/library-models.ts) are M071, M079, M102, M104 and M113. Check the original separately from any trial state. A description needs to preserve missing cells, order, symbols, units and unknown values. In M013 three rows still represent a single pile. In M114 the sight line shows a relationship without printing the answer. In M117 the supplied six-by-six drawing fixes an opening of four cells per side. The [construction checks](../src/math/library-construction.ts) on M020, M054 and M067 provide another channel where wording must match the mathematical rule.

### Browser verification

The local Chromium 160.0.8195.19 sweep used the packaged client under `/math-for-kids/`, synthetic profiles and a 320 × 680 CSS pixel viewport with the root text size doubled to 32 px. It checked the local build marker before and after the run. The local marker was synthetic. The root and library entry pages and all three served editions matched the previously verified local package byte for byte. The content fields were compared with the W43 source. Browser text comparisons normalized whitespace.

| Check | Result |
| --- | --- |
| Select by ID, open and compare the question | 123 of 123 in each language |
| Request help and compare the revealed text | 387 disclosures across 369 presentations, including the staged hints on M045, M081 and M090 |
| Submit the intended response and compare the solution | 369 of 369 |
| Open the original, including originals behind disclosures, and compare the accessible name | 111 of 111. Checked ordinary grid order, decorative cell inventories, preformatted rows and vector visibility. Geometric meaning also requires visual inspection. |
| Measure page and selected content widths across the question, help and solution states | No horizontal overflow detected in 1,134 samples |

A source record marked as a diagram can render as a grid. The browser counted 57 grid presentations, 36 preformatted drawings and 18 vector drawings. The six SVG cases M093, M101, M109, M111, M114 and M115 kept the same geometry across languages. Their measured element bounds, including half the stroke width, stayed inside the view box. All 18 cells of the M102 board pair matched their source positions in each edition.

Visual inspection included the cut corners of M005, the layout of M045, the unknown in M067, both boards in M102, the first snapshot in M104, the tray in M113 and the five newer illustrations M119–M123. A matching accessible name does not establish how a screen reader will announce it. Width checks alone cannot establish readability.

**M102 demonstrates the gap.** Open the original under the movable board at 320 px. At ordinary text size a cell was about 32 × 32 px. Doubling the text produced a cell about 23 × 35 px with a 20 px wide square glyph. Only a narrow strip of green remained on either side of the solid white mark. The marks were intact in the captured image. Check whether a child can distinguish the filled cells from the outlined empty cells, especially when comparing the two boards. Recheck at both sizes in [W48](library-quality-plan.md#w48).

At 1440 × 1000 px with default text, all 42 additional checks passed across three languages for M005, M045, M067, M090, M100–M102, M104, M113 and M119–M123. These repeat visits add no new IDs. The browser sweep covered the main problems. The six related examples received separate arithmetic and editorial checks.

### Repeating the checks

1. Use the [local packaging instructions](deployment.md#local-commands) on the recorded revision. Check the three published editions against the source by ID. Keep the revision and the package identity with the result.
2. Start a fresh profile for each language. Open Practice → Library. Clear filters, search by exact ID and open that result. Inspect the question before help. Open the original if a model occupies its place. Compare text, cell order, symbols, diagram labels and accessible name against the same edition.
3. Request each available hint in order. Check that the solution remains separate. Submit the independently calculated number or yes/no selection and compare the revealed solution. Measure page width and the question, figure, help, answer and solution containers at each phase. Record discrepancies by ID, language and state.
4. Separately exercise the disputed interpretation in each priority row. For example, try `066` in the M020 list editor before revealing the solution. A correct submission alone would never expose the missing guidance.

## Limits and follow-up

W44 covers the published adaptations. It does not reconcile private source files, calibrate difficulty with children or certify native-language fluency. The register is an editorial review. It does not establish that a child recognized a strategy independently or remembered it later. The six [W43 questions](return-and-transfer.md#decision-record) remain open.

Apply [QA43](quality-assurance.md#library-audit-checks) again after edits. For wording changes recheck [protected terms by phase](../src/content/library-recall-words.ts) in previews, questions, figure descriptions, hints and solutions. For figures preserve the owner, order and original on return. Keep independent calculations separate from checking that the browser accepts its own answer key.
