# Library development plan for W45–W50

**[W45](deployment.md#w45-publication-record), [W46](deployment.md#w46-publication-record), [W47](deployment.md#w47-publication-record) and [W48](deployment.md#w48-publication-record) reached Pages.** The [register](library-audit-register.md) preserves the W44 audit baseline. [Physical checks](library-access.md#hands-on-sessions) remain open. [W49 reached Pages](deployment.md#w49-publication-record). [W50 reached Pages](deployment.md#w50-publication-record). Imports, publication and learner observations are separate decisions. Track delivery in the [roadmap](implementation-roadmap.md#library-quality-and-coverage).

## Order of work

1. Correct wording that changes the set of valid answers first. Give each repair its own example that fails before the edit. Keep the 123 published identities stable.
2. Use the resulting skill map to choose a few high-value hints and visual trials. Check the existing interface on real hardware as soon as devices are available. Repeat those checks for changed interactions.
3. Rehearse future content review using already published examples. Bring the checks built during W45–W49 together in W50. Add each regression check in the stage that corrects the defect.

Each stage needs an owner decision. The architect records the learning goal and affected surfaces, the developer owns the agreed change, the tester independently derives expected results, and the reviewer inspects the final diff and visible evidence. Use the [project handoffs](implementation-agents.md). Keep a separate record of open [W43 comparisons](return-and-transfer.md#decision-record). Desk review can establish whether a question is well specified. Only observed work can show how a child reasons after a delay.

### Routing the findings

| W44 evidence | First action | How to close it |
| --- | --- | --- |
| Seven Fix rows, 17 affected prompt editions | W45 resolves the ambiguous rule and updates linked feedback. | Record the original counterexample, corrected reading and matching control behavior for each ID. |
| Five early hints, nine unclear conventions and nine missing reasoning steps | W46 reviews the 23 editorial suggestions by ID. | Keep an edition-specific decision and compare the first hint with the final explanation. |
| M065 and M067 symbols | W47 compares visible legends with the descriptions before adding interaction. | A reader can interpret the symbols in either channel without being given the answer. |
| M102 tile contrast at enlarged text | W48 checks the compact original on real devices. | Compare both sizes and record the smallest effective presentation change or a reason to retain the original. |
| Six related examples and two changed-rule pairs | W49 rehearses admission decisions. | Confirm which examples have separate IDs, which share a parent and which answers persist. |
| 123 IDs, 369 base presentations and 111 illustrated presentations | W50 automates stable checks. | Demonstrate a passing package and a rejected fault for every new rule. |

## W45

**Clarify the rules and map the mathematical skills.** Begin with the [priority corrections](library-quality-audit.md#priority-corrections). An editor must be able to explain what counts as one answer and what constraints rule out a competing reading.

- Resolve each **Fix** row in the affected editions. Check the other editions for equivalence. Follow the wording into the catalogue, accessible descriptions, original picture, model, trail, hint, invalid response and solution wherever they refer to the same rule. Recheck protected recall words. Record what changed and which drafts remain equivalent under the [data model](data-model.md). If a change would alter the actual mathematical task, stop for a revision decision.
- For each ID record one primary mathematical action, prerequisite ideas, the unit of the answer, a short reason for the level, and the existing supports. Allow secondary actions. Use typed links for simpler entry, changed constraint, shared strategy and optional practice. Give each link a mathematical reason. Leave the field empty when no defensible neighbour exists.
- Reconcile the six [trails](../src/content/library-paths.ts) and five [pairs](../src/content/library-related.ts) before proposing a new link. For example, M121 → M046 moves from ordering three robots to proving which boats must precede A. M051 → M052 changes from assigning distinct roles to choosing an unordered pair. M050 ↔ M120 changes the parity restriction. A contrast can go both ways. A prerequisite chain must have an entry point and no cycle.

**Accept** when the map has 123 distinct IDs, eight topics and no unresolved target or prerequisite cycle. Verify the repaired examples independently in all three languages, including one excluded case and one allowed boundary where applicable. Open both ends of each affected existing link with a draft. Preserve the 15 assessed skills, saved choices, mixed sets and due dates. The initial map is an editorial aid. A new recommendation system needs a separate decision. Use QA43 for the register, QA09 and QA32 for language and protected terms, QA16 for the M043 and M095 trails, QA19 and QA20 for constructions and snapshots, and QA22, QA23, QA25 and QA31 for related and mixed practice.

### W45 implementation

The [map](library-skill-map.md) describes the published tasks and their relationships for editors. The learner still chooses a problem using the existing catalogue, trails or related links. The [seven W44 findings](library-quality-audit.md#priority-corrections) led to 17 prompt edits. [QA44](quality-assurance.md#library-clarification-and-map-checks) records the contrasting examples and expected results.

| Problems | Revised editions | What the learner can now tell |
| --- | --- | --- |
| M020 | All three | A ticket must start with a nonzero digit. The list error includes the same rule as the question. |
| M043 and M060 | All three | A move replaces a single basket and leaves the others untouched. The printer can use only the three named digits. |
| M095 | English and Ukrainian prompts, Ukrainian preview and all three solutions | The operation adds a number from 0 to 9. The explanation distinguishes the sum from its remainder. |
| M104 and M107 | Ukrainian and Russian for M104, English for M107 | Add the number of lit lamps in each snapshot. Apply a separate upper bound to each jump size. |
| M114 | All three prompts and solutions | Give the ruler position when the flags align. |

Existing answers, diagrams, help states and [revision 1 drafts](data-model.md#problem-library-drafts) keep their meaning. In M020 the [parser](../src/math/library-construction.ts) already rejected a leading zero. Its error message now explains that constraint. In M095 the Ukrainian preview can describe the addition without disclosing the protected remainder term. The six [W43 comparisons](return-and-transfer.md#decision-record) remain open.

## W46

**Help the learner examine a possible mistake.** The four cases below were selected for the mathematical decision each leaves open. Possible interpretations guide the editor. They are never presented to the learner as a diagnosis. See the [editorial decisions](#w46-editorial-decisions) for the full set of changes.

| Case | What a response might mean | First question to try | What the full explanation must establish |
| --- | --- | --- | --- |
| M020 | A ticket was counted twice or the first digit was ignored. The same total can hide different lists. | Which tickets can be made from both ends? | Check the first digit and count a repeated result once. |
| M054 | The learner might still be choosing which two numbers to combine. | What could you do with two of the fours first? | Use all three fours separately and show why the parentheses work. |
| M066 | A claim about the total might have been applied to one pack. | What quantity is shared among the children? | One counterexample is enough to disprove a universal claim. |
| M104 | The response might count pictures or distinct lamps. | What does one mark in your tally stand for? | Add the number lit in each picture. Explain why consecutive pictures pair up. |

**Accept** a bounded first batch with at least one construction, one yes/no item and one numeric total. For numeric entry compare a correct value, a plausible wrong number, an unrelated number and an empty draft. For M066 check unanswered, Yes, No and changing the selection. Offer its clue on request without diagnosing a mistake from a binary answer. For M020 and M054 test the optional list or expression separately from the short answer, including invalid syntax and a valid construction. Use neutral prompts when the cause is uncertain. A requested clue leaves a decision for the learner. The full explanation stays separately available. Check localized controls, speech text, focus, returning with help open and the ability to try again. Inspect the related trail as well as direct entry. Keep assistance separate from assessed evidence. Use QA17–QA19, QA21, QA28, QA39 and QA43. W46 retained the original three W40 reviews. The later [W58 decision](library-development-plan.md#w58) covers three more cases. Wider adoption remains subject to W43.

### W46 editorial decisions

The [W44 register](library-audit-register.md) records 26 suggestions. Three concern visual access and stay with W47 and W48. For the other 23, the table below distinguishes two requested-hint trials from 21 wording changes. M020 and M104 are additional trials from the earlier **Fix** group. In total W46 touches 25 existing problems and one explanation inside a related example.

| ID | Decision | What to look for |
| --- | --- | --- |
| M054 | Requested hint | Ask about a first operation on two fours. The learner still chooses the operation and grouping. |
| M066 | Requested hint | Distinguish the quantity shared from the size of one pack. Leave the counterexample for the learner. |
| M013 | Hint | Start with the one-shell position and work backwards. Save the five-shell reply rule for the solution. |
| M024 | Hint | Compare what each possible opening leaves. Let the learner discover the value of equal piles. |
| M077 | Hint | Use the tray capacity to reason about leftovers. Leave the relation between the two counts to the learner. |
| M001 | English question | Make the four values cumulative totals at the end of each day. |
| M023 | Solution | Read the binary record from the largest box to the smallest. |
| M031 | English hint | Locate place values from the right without referring to a missing picture. |
| M041 | English question | Each cut turns one piece into two. |
| M064 | Ukrainian and Russian question and preview | Count possible numbers of rolls per bag while using at least two bags. Keep the protected word out of the preview. |
| M069 | English question | A matching set contains five stamps with the same picture. |
| M086 | Question and solution | Draw without replacement and check the recovered color counts against the three thresholds. |
| M112 | Question | Define a square number before asking for the digits. |
| M117 | Question | Use the shown arrangement of rods. The border dimensions matter. |
| M021 | Solution | Explain the divisibility test and label the groups by their remainders. |
| M032 | Ukrainian and Russian solution | The total starts at 13 and each move adds two. Its parity stays fixed. |
| M081 | Solution | Explain why the group sizes multiply and which smaller candidates fail the strict lower bound. |
| M082 | Solution | Justify 36 by checking successive multiples of 9 against 4 and 6. |
| M089 | Solution | Remove the carry before finding the tens digit. |
| M090 | Solution and first related example | Explain why counting factors of the prime 5 works. Allow a listed multiple to contribute more than once. |
| M103 | Solution | Four symbols in 0338 represent the three-digit value 338. |
| M115 | Solution | Locate the two half-sides that form the right angle of a corner triangle. |
| M116 | Hint and solution | Count partners for a player who actually participates. Verify the proposed trios cover each pair exactly once. |

The two numeric trials use the existing checked-value rule. A checked 7 on M020 asks for a comparison of the ticket lists. A checked 7 on M104 asks what a tally mark represents when one lamp appears in two pictures. Another incorrect response keeps the ordinary message. These are possible checks the learner can try. The value alone cannot identify how the learner counted.

Use [QA45](quality-assurance.md#checking-library-prompts) to compare direct, assisted and restored work. Keep the 15 assessed skills and the three W40 method reviews unchanged. No observations of learning or transfer are claimed.

## W47

**Test whether one visual action makes the mathematics easier to inspect.** Use W45 to choose a case. Use W46 to name what should remain for the learner to discover. First inspect the existing M104 snapshot tool with the clarified question. Let the learner compare consecutive states and make a tally without displaying the seven-picture total automatically.

**Published design.** Use visible keys for M065 and M067. Each symbol has a fixed meaning, so these two problems require no extra interaction. For M104 add a blank tally that the learner can fill in and correct independently. For M107 offer an optional table of jump counts with a number line. The [comparison of three selections](interactive-models.md#trying-jumps-in-m107) shows how a robot can pass through 10 and still finish beyond it. The model displays one trial and leaves the search for all possible selections to the learner. [QA46](quality-assurance.md#checking-library-visuals) covers these changes. Real device use and observations of learning remain separate.

**Accept** only if a stated action adds information beyond the static version. Check all 36 triples of counts for M107 against an independent enumeration. Exactly four reach the target. Include zero counts, the maximum selection, overshoot, undo and reset. The trial must never fill the answer or reveal the number of successful selections. For M104 verify the initial snapshot, six changes and the original grid after a return. Keep calculations and bounds in the Math Engine, draft transitions and undo in the Learning Engine, and rendering in React. M104 retains its accessible original grid. M107 retains a complete text-only problem. Either activity must work without the trial. Use QA07, QA20, QA31 and QA43. Defer a model if the static presentation suffices.

## W48

**Verify access on physical devices.** Use the [W48 access record](library-access.md) and [QA47](quality-assurance.md#checking-library-access). The first documented browser baseline for this stage uses the published W47 interactions. Repeat each affected check after a change. Exercise the catalogue, one filtered result, the original picture, optional help, answer, feedback, exit and recovery. Include an input with the software keyboard open, a yes/no question, an interactive original, a worked example and a mixed set.

- Cover a small Android phone with Chrome and TalkBack, an iPhone with Safari and VoiceOver, a tablet in both orientations and a desktop keyboard with a screen reader. Record actual device class, browser and OS versions, input, text setting, language and revision. Keep emulation results separate. Record unavailable combinations as open.
- In every language cover M020, M066, M104, M114 and M045. Compare the M102 original at 320 px with ordinary and doubled text. Require the two states to remain distinct by shape as well as color, with no cropped marks. Check both boards against their descriptions and preserve the original while resizing. Add any new trial. Inspect all 37 illustrated cases in a repeatable compact browser pass. Compare spoken reading order, labels, visual givens, target size, focus return and recovery. Use the existing QA02 viewport and enlargement matrix.

**Accept** the tested matrix when a learner can reach every required control, hear the givens in the selected language, keep the question and original available, and recover the same draft. No hidden target, clipped essential label, answer in pre-solve speech or wrong owner. Log a minimal reproduction and a matching retest for every failure. Missing physical checks remain open. Use QA02, QA03, QA06, QA31, QA40 and QA43.

## W49

**Rehearse how to admit a future adaptation or generated example.** Use the [admission worksheet and decisions](library-admission.md) and [QA48](quality-assurance.md#checking-library-admission). Use the W45 map, W46 clue criteria and W47 figure contract. Rehearse on existing material only. Compare two pairs with the six related examples under M045, M081 and M090. M013 and M119 reverse the effect of taking the last piece. M050 and M120 change which final digits are allowed. Explain which changes preserve the mathematical strategy, which create a new case and which would invalidate an existing parent draft. M050 and M120 have separate saved work. The six [temporary examples](data-model.md) add 18 localized presentations outside the 369 base presentations. Switching examples or closing the panel keeps the two responses during the same visit. Leaving or retrying the parent, switching language or reloading discards both responses.

Require a learning goal, changed givens or constraints, explicit domain, independent answer check, complete solution, staged assistance where appropriate, three reviewed editions and figure ownership by case, revision, phase and position. Match the proof to the question. Require a witness for existence, a counterexample to disprove a universal claim, a bound and an attaining example for an optimum, exhaustive reasoning without duplicates for a count, and a proof for impossibility or a guarantee. For example, 20285 is one valid M050 number. To justify nine, count all six valid numbers starting with 2 and all three starting with 8.

For a proposed generator specify allowed parameters, finite bounds, reproducibility, duplicate detection and rejection of degenerate cases. Keep any future source reconciliation private under [QA14](quality-assurance.md#problem-library-checks).

**Accept** a completed paper review of the existing examples and a rejection table covering a duplicate, a missing bound, a changed answer with a stale explanation, a swapped illustration and an incomplete edition. Require a second reviewer to reproduce each decision. Keep the live count at 123. A generator, a source import or public expansion requires its own scope. Use QA14 for the boundary and QA22, QA29 and QA43 for the rehearsal.

## W50

**Make repeatable content checks part of release verification.** Follow the [check inventory and run order](library-release-checks.md) and [QA49](quality-assurance.md#checking-library-releases). Build on [current validation](../src/content/library-publication.ts) and [delivery](deployment.md). Inventory what already fails before adding a check. Run focused regressions from each earlier stage as soon as the relevant content changes.

| Check | Isolated negative example | Evidence required |
| --- | --- | --- |
| Identity and relationships | Duplicate an ID or leave a broken map edge. | Identify the owner and target. Distinguish prerequisites from reversible contrasts. |
| Answers and reasoning | Remove the nonzero condition from M020 guidance, allow 066 in its parser or count a jump selection twice on M107. | A wording check catches the first change. Independent domain checks reject the others. Track which IDs have a mathematical oracle and which depend on editorial proof. |
| Language and disclosure | Drop one hint, expose a protected term in a preview or replace one edition with another. | Detect structural failures and known regressions. Route meaning and naturalness to a named editorial review. |
| Visual ownership | Drop a grid, swap descriptions or pair an old model state with a changed original. | Identify the case, locale and phase. Check the packaged rendering alongside the data. |
| Publication | Omit a problem from the built client or add a private fixture. | Compare the release inventory with the approved set and verify the project-prefixed route. |

For a normal release require the full approved library. Reject a partial enabled pack. Preserve the [QA36 rehearsal](quality-assurance.md#checking-newer-activities) of a separate build with the optional library entirely absent. Use `npm run check:content` and `npm test -- tests/unit/library` for focused checks. Follow a fresh `npm run build` with the library browser checks and finish with `npm run verify` for the integrated candidate.

**Accept** when each automated rule passes on the approved baseline and rejects its isolated faulty fixture with a useful ID, field and locale where relevant. Include all 369 presentations, 111 original figure presentations and the six separate variants in the appropriate checks. Measure run time and split fast checks from the browser sweep without dropping either from release verification. Require review of wording, solution quality and diagram meaning even on a green build. Verify PR isolation, deployment of the same tested artifact from main and a served revision check. Keep audit files, private notes and synthetic faults outside client assets. An implementation request must explicitly cover any workflow change.
