# Library access checks

**[W48 reached Pages](deployment.md#w48-publication-record). Physical sessions remain open.** Use this sheet with [QA47](quality-assurance.md#checking-library-access) to check whether a child can read the original, answer and return to the same work. The baseline is the [W47 Pages release](deployment.md#w47-publication-record) at `75b0c52838245ed4ea157b895274f776f25513eb`. Open the [public library](https://javaquasar.github.io/math-for-kids/practice/library/) for a hosted session. Check the [served revision](https://javaquasar.github.io/math-for-kids/revision.txt) before and after each session. If the revision changes, repeat on one build. Keep local candidate results separate.

## Hands-on sessions

Use one fresh test profile per language. Choose the study language on the cover, open Practice, then the problem library. Use invented work. Leave personal progress and browser settings intact. For each device record the actual viewport if known, the OS text setting and any separate browser zoom. Keep results for Ukrainian, Russian and English separate.

| Device and input | Ukrainian | Russian | English | What needs a human check |
| --- | --- | --- | --- | --- |
| Small Android phone, Chrome and TalkBack | Open | Open | Open | Swipe in both directions. Open the number keyboard, enter a draft, close the keyboard and find the next control. |
| iPhone, Safari and VoiceOver | Open | Open | Open | Explore by touch, activate the original, edit with the software keyboard and follow focus after leaving the problem. |
| Tablet, touch, portrait and landscape | Open | Open | Open | Turn the tablet with the original expanded and a draft in progress. Compare marks and controls in both orientations. |
| Desktop, keyboard and screen reader | Open | Open | Open | Use Tab, Shift+Tab, Enter, Space and the reader's navigation commands. Compare spoken order with visible order. |

**Open** means no qualifying observation yet. Mark **Pass** only for completed journeys on the named device and revision. Record **Fail** at the first reproducible barrier. Keep any untested journeys open. To close a failure, repeat the same steps on the repaired revision and retain both results.

### Session card

First check ordinary text and then enlarged text. At each step inspect the visible focus, reach the next action without losing the question and listen to the active language where speech is available. Look for an answer or clue exposed before it was requested. Stop and record a defect if the wrong figure, response or language appears.

| Visit | Action | What to look or listen for |
| --- | --- | --- |
| Catalogue → M020 | Filter to one ID. Enter 07 using the software keyboard. Check it, open a hint and return to the list. Reopen the result. | The prompt, field and check action can be reached with the keyboard open. Feedback invites comparison. The checked entry and help return to M020. |
| M066 | Read the drawing and move between Yes and No. Ask for the hint, then review the selection before checking. | Hear the group condition and both choices. Requesting help leaves the decision to the learner. |
| M065 and M067 | Follow the letters and symbols into their captions. | One accessible description per figure. The two quotients in M067 may differ. Division by 24 remains a question. |
| M091 | Count the individual squares in the three printer rows. Repeat at enlarged text and compare with the description. | A, B and C have two, three and five separate squares. Each square represents one label per minute. No row looks like a continuous bar. |
| M102 | Open the original, move one tile on the trial and compare the original again. Enlarge the text, rotate where possible, then reload and reopen the original. | Distinguish both [fixed patterns](#comparing-the-tile-boards) without relying on color. The trial keeps its move. Reach undo and the answer separately. |
| M104 | Record zero on one picture, leave the next blank and advance again. Compare the original with the current picture. Move back and correct one entry. | Hear the picture index and each mark separately. The original, previous and current picture keep their roles. No total is supplied. |
| M107 | Open the jump model and choose one jump of four, three of two and one of one. Undo the last change. | The stops include 10 before 11. After undo the robot ends at 10. The answer stays independent. |
| M114 | Follow the line through both flags, read the ruler and locate the unknown. | Match the given marks at 10 and 14 to their rows. The unknown stays unlabeled by any answer. |
| M045 | Request a worked step and return to the original multiplication. Check a response or request the solution, then open a related example. | Retain digit positions and the carry argument. The child can distinguish the parent from the new example and return to the parent response. |
| Mixed set | Pause on an illustrated problem with a draft and help. Reload, reopen through Practice and return to the list. | Compare the position, ID, draft, picture, help and focus with the [return contract](quality-assurance.md#return-to-a-library-set). |

### Recording a result

Copy one row per journey into a private session record. Include the step that led to a failure, expected and observed behavior, then a matching retest. Use no names, recordings, real responses, device identifiers or personal screenshots in the repository.

| Revision and date | Device class, OS, browser and reader versions | Language, text, orientation and input | Case and step | What was visible, spoken and focused | Outcome and retest |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

## Comparing the tile boards

The [W44 audit](library-quality-audit.md) flagged tight spacing at 320 CSS px. In M102 read each board from top to bottom. In both, the middle row is full. The starting board also has a tile in the top left and bottom right. The target instead has a tile in the middle of the top and bottom rows. An empty square has an outline. A filled square has a solid mark. The direction must remain clear even when the layout changes.

### Reproduction and retest

On Windows Chromium, open M102 through the catalogue, expand the original under the movable board and set a 320 × 680 CSS px viewport. Compare ordinary and 200% root text. The W47 marks were intact, but the white square almost touched the inside of the dark cell. The same issue appeared in Ukrainian, Russian and English. The new [M102 regression](../tests/e2e/library-tile-access.spec.ts) failed on all three editions of the baseline.

| Rendering | Cell width × height in CSS px | Solid mark width | Approximate horizontal room per side |
| --- | ---: | ---: | ---: |
| W47 and local W48 at 100% | 32.05 × 32.05 | 13 | 8.52 |
| W47 at 200% | 22.95 × 34.53 | 20 | 0.48 |
| Local W48 at 200% | 26.34 × 26.34 | 14 | 5.17 |

Keep the boards side by side. Bound the arrow by the available space and size each mark against its own board. This preserves the direction of the move while leaving room around each solid or hollow square. The change applies only to the reference drawing. Interactive cells still need 44 × 44 CSS px.

For the comparison, subtract the borders and measured ink width from the cell width and halve the remainder. The regression checks for at least four CSS px of total clearance on each axis and compares the centers of the solid and hollow glyphs. This is a local regression threshold for these marks. Visual inspection and a screen reader session answer different questions.

## Counting the printer marks

In M091 the learner counts labels printed in one minute. At 320 CSS px the adjacent solid squares on W47 formed a bar in each row. Counting characters in the source still returned two, three and five. The visual check therefore measures the horizontal distance between consecutive marks and subtracts the ink width of one square in the rendered font.

| Windows Chromium, three editions | 100% text | 200% text |
| --- | ---: | ---: |
| W47 overlap | 2.13 px | 1.86 px |
| Local W48 gap | 2.63 px | 3.59 px |

The Ukrainian baseline failed the new spacing assertion. W48 adds spacing only to this diagram and allows for it in the size calculation. The three lines, accessible description and mathematical task stay the same. The retest requires at least two CSS px between marks in both settings and checks that every row fits. Inspect the gaps again on each device because the available fonts can differ.

## Browser evidence

Use an isolated packaged build under the Pages prefix. Run `npm run build` and `npm run test:e2e -- --grep W48` with the library present. Keep the [full verification](deployment.md) as a separate check. Compare the visible drawing with its localized description. An accessible name alone cannot establish geometry, audible output or physical reachability.

### Compact originals

The [figure access sweep](../tests/e2e/library-figure-access.spec.ts) opens one filtered case at a time, reads the question, expands the original where required and returns to the same catalogue item. It compares aligned text, grid cells or drawing labels with the expected givens. It also checks the diagonal in M093, the center of M109 and the straight line in M114. A separate [M102 check](../tests/e2e/library-tile-access.spec.ts) tests the two patterns through a keyboard move, resize and reload.

On the published W47 source in local Chromium at 320 × 640 CSS px with 200% root text, all 111 original presentations matched their owners and accessible descriptions. The five disclosures per language opened by keyboard and touch and measured at least 44 × 44 CSS px. Catalogue focus returned to the selected item. Three deliberate faults in an isolated M114 copy confirmed the checks could detect the wrong name, an off-screen SVG label or an early solution.

Manual inspection of the same captures identified two issues that a check of overall width would miss. In M102 the marks nearly touched the cell edges. In M091 the squares touched each other. In hands-on sessions also inspect the small fixed-width lettering in M049, M056 and M065 for readability. No essential label was observed outside the drawing bounds. The local W48 retest passed the full sweep and the three M102 move and recovery scenarios with both spacing checks in place.

### Interaction matrix

For each of Ukrainian, Russian and English, exercise 320, 360, 768 and 944 CSS px at 100% and 200% root text. The 24 browser profiles cover M020, M066, M104, M114, M045, M102, M065, M067 and M107. Add M091 at 320 px with double text. Keep a mixed set return in every profile and check a separate illustrated return in each language.

The packaged W47 baseline and the local W48 candidate each completed 219 problem visits and 24 mixed returns. In each run the focused element intersected the viewport at all 582 focus checks. All 714 target measurements, including repeated visits and the Yes and No labels, were at least 44 × 44 CSS px. No horizontal overflow was detected in the sampled pages or widgets. The separate visual checks above caught both spacing issues. A shortened 320 × 420 viewport with the answer field focused and a change from 768 × 1024 to 1024 × 768 and back are simulations.

For the illustrated return, open a four-problem set from Practice using patterns and geometry. On M102 at position four, open the original and a hint, type 031 and immediately use the return control. Reload Practice and resume the set. All three editions recovered the position, draft with its leading zero, hint, language and focus on both builds. Reopening the original restored access to the same fixed patterns and description.
