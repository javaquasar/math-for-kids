# Learning experience audit

**17 December 2026 · W14 · Ages 8–12**

[Improvement plan](improvement-plan.md) · [Design criteria](design-system.md#review-checklist) · [Learning objectives](learning-architecture.md#card-coverage) · [Pilot record](pilot-readiness.md)

**Decision.** Correct the misleading C07 choice, hidden keyboard focus and conflicting review information before using this build to evaluate independent learning. Keep the existing visual language. Test a shorter route from picture to answer and clearer help for words before changing the curriculum.

## Evidence and limits

We served the [W14 release](https://github.com/javaquasar/math-for-kids/commit/c5efabd1a2012eb47d535185b55aee0fd246a2ec) from the [Pages artifact](https://github.com/javaquasar/math-for-kids/actions/runs/49912684914) on loopback under `/math-for-kids/`. Its 987-file client SHA-256 was `3c80e7c7adf673ba6eab94c6f822112537400a7fba1dff35f12a5e9942661fe3`. The local build used for additional walkthroughs matched all files except the revision marker. The [earlier readiness report](pilot-readiness.md) describes the W13 candidate.

- **Geometry.** Chromium, reduced motion and touch emulation. One fresh profile per route and language, with a saved preference. We opened 32 routes in Ukrainian, Russian and English separately. At 320 × 640, 360 × 744, 768 × 944 and 944 × 720 CSS px, we measured each loaded page at 100% and 200% root text size after fonts and layout settled. This gives 768 measurements. The routes were Today, Learn, the topic, three lessons, the reference list, remainder and R2, Review, C01–C15, Practice, the Garden club set, P01–P03, Challenges and My progress.
- **Walkthroughs.** Separate profiles covered first language confirmation, keyboard use, help and return, incorrect answers, a second tab and simulated May 2026 dates in UTC. We inspected screenshots, focus rectangles, published prompts and explanations, and the code that selects the next activity. The 768 measurements cover initial states only.
- **Limits.** These are browser observations and content checks. An opportunity to guess does not establish that a child guessed. A scroll distance cannot establish confusion. No physical mobile device session, real screen reader, native editorial sign-off or child observation is claimed. [QA13 B](quality-assurance.md#phased-evidence) remains open.

## What to preserve

- The [language picker](assets/audit/language.png) gives the selected option a filled radio dot and a visible focus ring. Choosing one edition controls the lesson and its terms. The document language matched the selection in all 768 measurements.
- The [Digits lab](assets/audit/digits.png) links the selected place, highlighted addend and control. A border and underline reinforce color. The [remainder entry](assets/audit/term.png) separates the three groups from the two loose objects and repeats the relationship in words.
- No measured page exceeded the viewport width. The sampled buttons, links, fields, selectors, summaries and radio or checkbox labels met the 44 × 44 CSS px target in those initial states. This does not establish visibility in dialogs.
- At 320 × 480 with doubled text, visiting R2 and returning preserved the selected C04 choice and clue, or the P01 draft and focused field, in all three languages. Preserve this behavior during layout changes.

**Visual sample.** On English C07 at 360 × 744, Chromium reported Nunito Variable at 29 px for the question, 18 px for choices and 16 px for actions. Using the computed solid colors, question text against paper measured 13.65∶1, the Check label 7.87∶1 and the heading focus ring 5.57∶1. The idle choice border against its white fill measured only 1.36∶1. The native radio remains visible, and selection adds a blue edge and a 3 px keyboard focus ring when focused. Check whether the whole row looks tappable in grayscale. This sample covers one card against the [design targets](design-system.md#color-and-emphasis).

## Reproduced behavior

### A1 · The same skill has two next dates

In English, solve P01 A independently on 1 May with 2 seeds left. On 2 May, open C05 A, request a hint and submit 3. Reopen P01 and then `/progress/skills/s05/`. The saved problem calls 4 May the next review. C05 and the skill detail now say 3 May. The [problem result](../src/problem-activity.tsx) reads the old decision's due date. The earlier attempt and its achievement still belong to 1 May. The conflicting label concerns the current schedule.

| P01 reopened after the new answer | The same skill in My progress |
| --- | --- |
| ![Saved problem showing May 4 as the next review](assets/audit/date-problem.png) | ![Skill detail showing May 3 and the two attempts](assets/audit/date-skill.png) |

### A2 · Today and Review can miss saved work

Leave Today open in tab A of an empty English profile. In tab B of the same profile, confirm C05 A with 3 on 1 May. Close B, set the clock to 4 May and focus A. Today still suggests a first lesson. Repeat with Review open in A and it says nothing is due. Reloading either page shows C05 due. My progress updates on focus without a reload. Compare the [queue hook](../src/use-queue.ts) with the [progress refresh](../src/my-progress.tsx). The stored attempt survives.

### A3 · A lesson round can change subjects

In English on 1 May, answer C05 A with 3 and C12 A with 5. On 4 May start **Review ready skills** inside Sharing in My progress. Submit 0 on C05 B. The card offers **End this round** with no next card. Go home without ending it. [Today](assets/audit/round.png) now offers **Start review** and **End this round** together. Starting opens C12 in Digits. The [card continuation](../src/today.tsx) and [general start](../src/use-queue.ts) apply different lesson filters. The global due count is useful. The unexplained change of scope conflicts with the [lesson review contract](progress-and-motivation.md#review-and-return).

### A4 · A draft in one language interrupts another glossary

Start English C06, type a partial word, go to Learn, select Russian and open Terms and rules. No Russian C06 has been started. The [warning](assets/audit/glossary.png) appears anyway. Choosing the option to keep trying opens a blank Russian C06. No English response was displayed. The problem is which activity controls the warning and return destination. Compare [reference routing](../src/reference.tsx) with [local draft resolution](../src/practice-session.tsx).

A separate safeguard worked. After opening the unfiltered English index, immediate visits to C06, C11 and C15 were marked practice only. Keep the [recent word rule](spaced-repetition.md#protecting-recall) when a term is actually supplied.

### A5 · The first focused control can be invisible

Open P01 at 320 × 480 with 200% root text. Type 3 and press Enter on **Show why**. The scrollable [confirmation](../src/problem-activity.tsx) spans y=16–464. Focus lands on Cancel. Its top and bottom are 456–538 in English, 619–701 in Ukrainian and 559–641 in Russian. At most eight pixels are visible. [Ukrainian initial view](assets/audit/focus.png). Escape restores the trigger and draft. English Settings has the same failure on the Still steps checkbox at 547–587. Pause on C04 and P01 figure zoom kept initial focus visible in the comparison walkthrough.

## Visual hierarchy and navigation

The following measurements identify design opportunities. The proposed changes need comparison with learners.

### A6 · The working picture and response separate on phones

At default size, the Check button starts below the initial viewport on **41 of 45** card and language combinations at 360 × 744, compared with **5 of 45** at 944 × 720. Scrolling is supported. The stronger concern is losing the reference picture while working.

| Direct entry at 360 × 744 | English | Ukrainian | Russian |
| --- | ---: | ---: | ---: |
| Card heading starts, px from page top | 329 | 385 | 385 |
| Cards with Check starting below the viewport | 12 / 15 | 14 / 15 | 15 / 15 |
| C05 response field starts, px | 1,488 | 1,635 | 1,615 |
| C05 Check starts, px | 1,549 | 1,696 | 1,676 |
| Sharing lesson page height, px | 3,052 | 3,333 | 3,362 |

In [Ukrainian C05](assets/audit/mobile.png), the board ends at y=850. Orange selection, instructions and four plate controls separate it from the field by another 785 px. After a tap in the field the bottom of the board is 209 px above the viewport. In the [wide English layout](assets/audit/wide.png) the response sits beside the board. The field begins at y=351. The bottom of that board still extends below the 720 px viewport. Actual mobile keyboard behavior remains untested.

### A7 · Several entry points compete

- On the [first visit](assets/audit/first.png), Today and the cover each have a filled primary action. **All cards** opens [Review](assets/audit/review.png), where **Finish for today** is the strongest action before the first attempt. In all three editions the first lesson opens Sharing, but its in-page Back leads to a topic screen the learner has not visited.
- In the [Russian Sharing lesson](assets/audit/sharing.png), the lab's first primary link leads to C05. A later **Try one** leads to C04. The practice list repeats C05 and skips number 04. In the separate Ukrainian measurement at 360 × 744, those links start at y=1,369, 1,987 and 3,137. The [lesson renderer](../src/routes/workbook.tsx) separates the activities, but generic labels conceal the difference between practising a calculation and explaining a decision.
- Terms and rules starts at y=986 in English and y=1,003 in Ukrainian and Russian on the 360 px Learn page. A child returning for a definition must pass the topic and three lessons. Test whether a neutral, earlier entry makes lookup easier without exposing an answer.

## Teaching and assessment

### A8 · C07 rewards a position and misstates a quantity

We compared the published ordered choices to the keyed answer for A–F in every edition. C07's first option is correct **6/6 in each language**. The [case builder](../src/content/review-cases.ts) uses one answer order for exact arrays and another for arrays with spares. The [renderer](../src/practice-card.tsx) preserves that order. The two examples show the switch.

| A · Ten tiles fit | B · Two tiles remain outside |
| --- | --- |
| ![Yes is first for two full rows of five](assets/audit/exact.png) | ![No is first for three rows of four and two spare tiles](assets/audit/spare.png) |

In F, the scene and explanation show **4 × 3 + 1 = 13**. The keyed Ukrainian and Russian choices say that several tiles remain. The English choice also uses plural wording. This is a material mismatch between the answer text and the picture. The keyed decision that the tiles do not fit is correct. The alternating positions on C01, C09 and the choice part of C10 merit a similar check for predictable patterns.

### A9 · Some distinctions have too little independent evidence

| Skill | Verified coverage | What current success cannot establish |
| --- | --- | --- |
| Sharing | All six assessed C04 cases require exactly one more round. [Case B](../src/content/sharing.ts) already covers equality with three loose oranges and three plates. Both P02 self-checks also require one round and leave two. See [C04 variants](../src/content/sharing-review.ts) and [problem data](../src/content/problem-publication.ts). | Whether the learner distinguishes equality from one fewer and recognizes an already valid stopping point without guidance. C04 deliberately targets an oversized remainder. Preserve that objective. |
| Arrays | The lab handles 17, 18 and 19 for an 18-cell frame. C10 A–F alternate one spare and an exact fit. The [case validator](../src/math/static.ts) excludes negative differences. P03 shares C10 A and B. | Whether the child distinguishes a gap from a spare. A reused picture contributes no additional independent case. |
| Digits | C12 always includes a zero. All 12 C13/C14 pairs have exactly one number divisible by three. Garden club covers Sharing and Arrays. | Whether the rule transfers to both or neither number, three nonzero digits or a new context. Targeted exercises should keep their original purpose. |

### A10 · A clue can suggest a different term

English C11 A asks for a multiplication term but prompts for the name of a number that divides the total exactly. **Divisor** is a plausible reading. The key accepts **factor**. Ukrainian and Russian A already point to row count times row length. Check [the base examples](../content/inventory.json) and derived cases. In English C05 A, entering 2 for 11 oranges on four plates produces a generic retry. Two is the amount per plate. A prompt contrasting one plate with what stays outside could help, without assuming why the learner entered it.

[Open the sequenced improvement plan](improvement-plan.md)
