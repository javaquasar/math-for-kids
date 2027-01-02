# Site development plan after W65

**W66–W68 are implemented locally. W69–W76 remain proposals.** The [site audit](site-audit-w65.md) describes the [W65 release](deployment.md#w65-publication-record). The checks below specify acceptance criteria. Publication and evidence from learners are separate decisions.

## Sequence and dependencies

Protect recall and the meaning of a correct answer first. Then make it safer to continue practice and easier to move between a rule and a fresh example. W66 and W67 can be reviewed independently. Reuse the W66 disclosure checks in W69 and W70. W68 informs the wording and focus decisions in W69. Each activity keeps its own draft rules. Align Today and Settings with saved state before changing narrow navigation and loading recovery. Measure delivery after these changes. Real device and learner checks can run in parallel. See the [roadmap](implementation-roadmap.md#after-w65) and [QA65–QA75](quality-assurance.md#checks-after-w65).

Keep the current curriculum, 15 assessed skills, scoring, scheduling, achievements and storage format. Separate any proposal to change them. Use reviewed Ukrainian, Russian and English content. Check each interactive change by keyboard and touch, including visible focus, accessible names and status messages, 44 px controls, 320 CSS px width and 200% text. Compare the saved state before and after reload, changing language and returning. Use synthetic profiles and the [project checks](deployment.md#local-commands). Report local, hosted and human evidence separately.

## W66

**Explain the scope of glossary help.** In [A1](site-audit-w65.md#a1), one approval could affect three answers. The [local glossary](language-selection.md#glossary-and-term-practice) explains that possibility before showing any result.

- On the Terms and rules list, explain before disclosure that it may show answers to several unfinished word cards. Offer a safe return. Keep the single-word lookup specific. Before consent, a search hit and a miss must give no clue about the protected word through text, accessibility output, counts or a change in the warning.
- Explain the scope of consent for the whole list, including changing or clearing filters. Bind it to this visit, language and the protected cases present at approval. Recording help for a subset must not trigger another warning for the remaining approved cases. Ask again when a new unfinished case falls outside the approved set. Use the confirmed filters for results. Test a new draft in another tab before clearing a filter.
- Start partial C06, C11 and C15 answers. Compare cancellation, a failed load, an empty list, English `remainder`, clearing the search and an unfiltered visit. The first three paths give no help. English `remainder` shows two titles and supplies just C06. Clearing the search can supply the other two. The unfiltered list can help all three. Preserve typed answers and [W33 cue history](quality-assurance.md#recall-across-activities) even when no draft exists. Verify once-only help, return focus, no new attempt on opening and the correct outcome and date after submission. Repeat with local terms, aliases, topic and type filters, a foreign draft and the [visual guides](quality-assurance.md#visual-guide-checks).

## W67

**Ask for the meaning of factor and multiple on C09.** In [A2](site-audit-w65.md#a2) the question alone predicted the correct position in all 18 presentations. The [local card](learning-cards.md#early-contrasts) asks the same question across all six cases in each language.

- Use one neutral question per language and a stable, reviewed display order for each case. Both claims still begin with the same factor on A, C and E and the same product on B, D and F. Use both correct positions within each trio and three of each across the six. Avoid strict alternation in the delivered order A, B, D, C, E, F.
- Keep the order fixed once a choice is made. Preserve the meaning of `p` and `q` within each case, the multiplication facts, equivalence groups and help history. Check the reviewed order and both relationships in [M2 coverage](quality-assurance.md#early-contrast-checks). Never key the answer or a saved selection by its screen position.
- Recalculate each product and check both statements independently in each edition. Replay the old question-only rule, a constant position, alternation and a choice based on whether the first number is the product. None should solve all six. Check the visible and spoken order, a wrong choice, correction, a saved earlier selection, reload, language return and [review order](quality-assurance.md#experience-regressions). Keep the C11 recall guard.

## W68

**Let a learner correct a Math puzzle without starting over.** In [A3](site-audit-w65.md#a3) **Try again** cleared a list the feedback asked the learner to keep. The [local puzzles](problem-practice.md#math-puzzles) offer correction and a separate confirmed restart.

- After an incomplete or wrong check, make continuing the existing work the obvious action. When the learner chooses to continue, focus the relevant editable control. Label a separate restart by its scope, such as **Clear this list**. Before discarding work, offer a way to keep it. Cancel and Escape preserve the work and return focus. A deliberate restart clears only the named puzzle or pair mode. Keep ordinary edits, removal and Undo cut available under their existing rules.
- In `picnic-fruit` with different roles, save two pairs, check, add a third, cancel restart and reload. Expect three pairs. Confirm restart and reload for zero. Repeat near completion with 19 of 20, with the opposite mode populated, and after a worked answer. Test grid marks, a cut, placement, preview and undoing the cut in [D30–D32](quality-assurance.md#math-puzzle-checks).
- The three puzzles now use `PuzzleResponse` with the shared `WorkshopResponse` controls. Check the original retry action in D27, both D28 forms and D29. D24–D26 have separate buttons using shared wording. Retest [the workbook](quality-assurance.md#workshop-checks) for unintended changes. Keep the [W61 problem restart](quality-assurance.md#checking-a-problem-restart) independent.

## W69

**Make replacing an Arithmetic words round an explicit choice.** [A4](site-audit-w65.md#a4) shows why a child returning to a half-finished round needs to know which work will continue.

- Show the saved scope and question position alongside **Resume**. Keep the proposed scope distinct. Explain that starting another round replaces the unfinished one in this language, including when the same scope is selected. Make it possible to back out before replacement. Changing the selection, returning from a guide and resuming must keep the original prompt, partial answer and help state.
- Try Mixed → Division → Mixed. Compare resuming, cancelling and deliberately starting again. A switch of scope can repeat the initial examples. Keep one round per language and the existing sequence rules. Check six questions in Mixed, seven in Division, replay after completion, a first visit without a draft, reload and return to an earlier saved equation.
- Retest [both question directions](quality-assurance.md#arithmetic-terminology-checks), [W39 number contrasts](quality-assurance.md#varying-number-size-in-terminology) and protected C06 and C11 words. Merely choosing a scope supplies no answer and earns no credit.

## W70

**Go from a divisibility rule to practice and back.** [A5](site-audit-w65.md#a5) identifies a gap between reading a rule, testing a number and using the rule independently.

- Distinguish the guide from the trainer in their page titles and main headings. Open both in separate tabs in each language. Verify that a learner can identify the purpose of each tab from its title alone, including after a direct reload.
- Let each of the eight group labels select that exact group in the explorer and focus the number field. Show how to open the corresponding practice topic and how to return. Match all eight groups and 16 supported single divisors by mathematical identity. Keep 1 available in the guide only. The introductory example with 13 must not silently open a different rule.
- Ask whether a number is divisible by both 4 and 6. 36 and 48 pass both tests, although 36 fails division by 24. A learner trying 18 should see that it passes 6 but fails 4. Check each result against independent division, including zero and invalid input.
- Compare a clean start with an unfinished workbook and a saved lesson path. Leave the existing question, answer and settings intact unless the learner explicitly chooses a change. Check return focus, direct entry and reload. Retain the [visual guide](quality-assurance.md#visual-guide-checks) disclosure rules and [workbook recovery](quality-assurance.md#workbook-recovery-and-layout). A displayed model cannot count as fresh independent evidence. These routes add no graded attempt.

## W71

**Tell the learner what was just saved and why a card returns.** [A6](site-audit-w65.md#a6) records a previous round appearing at the end of an empty visit.

- Show counts for the round that the learner just ended. Count distinct cards and confirmed answers separately. **Finish for today** without an open round must not repeat the last closed round. A failed or pending save cannot support an “Answers saved” claim.
- With a controlled clock, finish C12-A independently on 1 May. Expect one card and one saved answer. On 2 May, submit nothing and finish from My progress, then repeat from Today. Expect no new counts, unchanged history and a 4 May return. Compare a resumed round, two answers on one card, Back, reload and a language switch.
- Use wording such as **After help** when the [review decision](quality-assurance.md#review-and-recovery) includes assistance beyond a hint. Compare an actual clue, an approved word lookup, independent work and a miss. Check labels against [My progress](quality-assurance.md#my-progress) without changing dates or exposing a recall answer.

## W72

**Explain the saved motion preference.** [A7](site-audit-w65.md#a7) shows why the current promise of a reset can make it hard to predict how a lab will move.

- Explain that **Still steps** stays in this browser profile after a successful save. The device’s reduced-motion preference can also turn off transitions. If saving is unavailable, explain that the current choice may be temporary. Keep the existing preference and save recovery.
- With device reduction off, select and save, reload, change language and reopen Settings. Check the box and replay a change in [Sharing](quality-assurance.md#division-audit) and [Arrays or Digits](quality-assurance.md#arrays-and-digits-audit). Clear it and repeat. With device reduction on, steps stay still even when the box is clear. Test an unsuccessful write and retry. Open Language from Settings, cancel, then apply a change on a second visit. Check keyboard dismissal, return focus and the saved motion choice.

## W73

**Put a useful action within reach on narrow screens.** [A8](site-audit-w65.md#a8) measures how far a learner must scroll through navigation to reach a lesson or Practice.

- Use the [compact Practice menu](quality-assurance.md#choosing-an-activity-on-practice) as a precedent. Make one clear route to Sharing easy to reach from Learn. Keep Terms and rules and the visual guides easy to find. On Home, preserve Today’s first lesson, resume and review actions and shorten the route to Practice.
- Measure from the document origin after fonts settle. Compare W65 and the candidate at 320 × 680 in each language. Record the Learn heading, first lesson action, Today’s resume button and Home route to Practice. Aim for each route’s first useful control to end within 680 px at ordinary size and 1,360 px with doubled text. Verify that opening a menu actually reaches the destination. Check tablet and desktop layouts too.
- Keep visible focus, meaningful labels, selected-page state, menu expansion, Escape and Back. Test language and Settings access, a returning profile and [the existing entry checks](quality-assurance.md#stage-3-entry-and-layout-checks). Keep illustrations, readable labels and touch targets throughout.
- On [Challenges](quality-assurance.md#practice-and-challenges), distinguish the two **Explore the lesson first** links even when read outside their cards. Name Sharing for `warm-P02` and Arrays for `warm-P03` in the active language. Check the visible label, accessible name, destination, return focus and original draft for each.

## W74

**Offer a safe way forward during a slow load.** [A9](site-audit-w65.md#a9) distinguishes a request that stays pending from a failed request with working recovery.

- Explain the wait in the selected language. Allow safe retry during a prolonged wait. At startup offer language selection. On library entry keep Back to Practice available. Respect the saved destination. Keep the current edition usable during a switch. Avoid a forced reload or a deadline that treats a slow connection as failure.
- On a local package, hold `steps/edition-en.json` on entry to Practice with English saved. Separately hold `steps/library-en.json` on library entry. Observe both at ten seconds, then test delayed success, a 503 followed by retry, Back while waiting, language change and a superseded response arriving last. A new request must own its result. A late reply cannot steal focus or replace newer work.
- Check [Garden isolation](quality-assurance.md#practice-during-an-outage), [library recovery](quality-assurance.md#library-delivery-checks) and [an open tab across releases](quality-assurance.md#return-across-releases). Retain verified content, protect pending saves and restore confirmed drafts. Recovery must never submit, disclose protected content or clear progress.

## W75

**Decide whether library delivery needs a change.** [A10](site-audit-w65.md#a10) reports more encoded JavaScript on library entry than in W42. Byte growth alone does not establish a slower experience.

- After the relevant interface changes settle, repeat the [W42 paired comparison](library-delivery.md#repeat-the-comparison) on fixed builds. Keep a same-build control. Compare Learn, Review, Practice, direct library entry and M045 via search. Record requests, encoded bytes and the range of times to a usable control. Compare catalogue entry with opening the actual problem. Measure confirmed saves and reopening with 0, 100 and 1,000 synthetic events.
- Identify a reproducible cost before proposing a narrowly scoped experiment. Keep a change only if its benefit exceeds measured variation and [recovery, access and saved work](quality-assurance.md#library-delivery-checks) still pass. An inconclusive comparison supports retaining current delivery. Any change to profile storage requires a separate decision.

## W76

**Decide what still needs direct observation.** [A11](site-audit-w65.md#a11) leaves physical access and learning after a break open. These checks can proceed alongside independent fixes on an identified revision.

- Follow the [W48 session card](library-access.md#session-card) for real touch, software keyboard and spoken output. Record the device, language, route, obstruction and retest. Keep combinations without an actual session open.
- Choose one relevant [W43 comparison](return-and-transfer.md#choose-a-question) or [pilot question](pilot-observation.md) per opportunity. Use existing materials and two genuine visits. Record finding the activity, the first reason on an unfamiliar example and later help separately. Exclude prior or uncertain exposure from claims of fresh reasoning. Keep raw notes private.
- Apply the [decision record](return-and-transfer.md#decision-record) and [two-visit checks](quality-assurance.md#two-visit-comparison-checks). Report eligible opportunities and unresolved gaps for each question. With no eligible returns, leave the decision open. Browser checks and rehearsals cannot establish retention or sign off the pilot.
