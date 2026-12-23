# Changelog

What reached the public site, newest first. Dates are when each change was merged to `main`. Letters such as D14 or W11 are the names used in the [implementation plan](docs/implementation-plan.md). For what the site offers now, see the [README](README.md).

## [0.3.0](https://github.com/javaquasar/math-for-kids/releases/tag/v0.3.0) — 2026-12-22

- **D30–D32 · [Math puzzles](docs/problem-practice.md#math-puzzles).** Twelve puzzles. Compare pairs and roles, solve logic grids, and cut a figure into two pieces that fill a new outline. [PR 44](https://github.com/javaquasar/math-for-kids/pull/44), [plan](docs/divisibility-development-plan.md#math-workshop)

## [0.2.0](https://github.com/javaquasar/math-for-kids/releases/tag/v0.2.0) — 2026-12-22

- **D24–D29 · [Divisibility workshop](docs/problem-practice.md#divisibility-workshop).** 28 original puzzles in six topics, each with a hint, a worked solution and a saved draft. [PR 43](https://github.com/javaquasar/math-for-kids/pull/43), [plan](docs/divisibility-development-plan.md#workbook-expansion)

## [0.1.0](https://github.com/javaquasar/math-for-kids/releases/tag/v0.1.0) — 2026-12-22

The first tagged release. It includes everything below.

### Divisibility workbook

- **D18–D23 · Study sessions and checks** (2026-12-22). [Why does it work?](docs/problem-practice.md#d21--compare-examples) compares 36 examples across 16 divisors. [Try from memory](docs/problem-practice.md#d22--retrieve-and-apply) asks for a rule before using it. Also a [generator audit](docs/divisibility-generators.md), [edition checks](docs/divisibility-editorial.md), [mobile coverage](docs/quality-assurance.md#d20-mobile-access) and a [design for a possible import](docs/divisibility-import-design.md). [PR 42](https://github.com/javaquasar/math-for-kids/pull/42)
- **D17 · Faster loading** (2026-12-22). Practice, Digits and Review open without loading the workbook exercises. [PR 41](https://github.com/javaquasar/math-for-kids/pull/41), [comparison](docs/divisibility-delivery.md)
- **D16 · Materials for adults** (2026-12-21). A [session guide](docs/divisibility-session-review.md) and printable observation sheets. [PR 40](https://github.com/javaquasar/math-for-kids/pull/40)
- **D15 · Lesson paths** (2026-12-21). Try a lesson idea in a [new setting](docs/problem-practice.md#lesson-paths) with recordings, lamps or lanterns. [PR 39](https://github.com/javaquasar/math-for-kids/pull/39), [release checks](docs/quality-assurance.md#d14-and-d15-publication)
- **D14 · Better rounds** (2026-12-21). [More varied gaps and choices](docs/divisibility-development-plan.md#d14-better-rounds) without repeated questions. Saved rounds keep their original questions. [PR 38](https://github.com/javaquasar/math-for-kids/pull/38)
- **D13 · Learn from an answer** (2026-12-21). The first prediction [stays visible](docs/divisibility-development-plan.md#d13-learn-from-an-answer) next to the result. The site explains why some tiles have no solution. [PR 37](https://github.com/javaquasar/math-for-kids/pull/37), [release checks](docs/quality-assurance.md#d13-publication)
- **D11–D12 · Drafts and layout** (2026-12-21). Reliable draft recovery and a [shorter way to the first question](docs/problem-practice.md#choosing-an-activity-and-returning). [PR 36](https://github.com/javaquasar/math-for-kids/pull/36), [release checks](docs/quality-assurance.md#d11-and-d12-publication)
- **D10 · [Practice after a mistake](docs/problem-practice.md#d10--practice-after-a-mistake)** (2026-12-21). One optional example in Mixed practice. [PR 35](https://github.com/javaquasar/math-for-kids/pull/35)
- **D9 · [Story problems](docs/problem-practice.md#d9--story-problems)** (2026-12-21). Find the smallest change that makes one supply fit two layouts. [PR 34](https://github.com/javaquasar/math-for-kids/pull/34)
- **D8 · [All solutions](docs/problem-practice.md#d8--all-solutions)** (2026-12-21). Find every number in a range that passes all the tests. [PR 33](https://github.com/javaquasar/math-for-kids/pull/33)
- **D7 · [Full groups](docs/problem-practice.md#d7--full-groups)** (2026-12-21). Find the fewest objects to remove or add. [PR 32](https://github.com/javaquasar/math-for-kids/pull/32)
- **D6 · [Mixed practice](docs/problem-practice.md#d6--mixed-practice)** (2026-12-21). Choose every divisor that works and explain one test. [PR 31](https://github.com/javaquasar/math-for-kids/pull/31)
- **D5 · [Reasoning](docs/problem-practice.md#d5--reasoning)** (2026-12-21). Find a mistake, give a counterexample or choose a reason that covers every case. [PR 30](https://github.com/javaquasar/math-for-kids/pull/30)
- **D3–D4 · Combine tests and Build a number** (2026-12-19). Find digits that pass several rules, or arrange tiles into a number. [PR 29](https://github.com/javaquasar/math-for-kids/pull/29)
- **D1–D2 · [Divisibility tests](docs/problem-practice.md#divisibility-practice)** (2026-12-17). Three levels of practice and explanations for 16 divisors. [PR 27](https://github.com/javaquasar/math-for-kids/pull/27), [PR 28](https://github.com/javaquasar/math-for-kids/pull/28)

### Teaching improvements

- **M1–M4** (2026-12-17). Worked answers count as help on later cards, contrasting cases come earlier, prompts are clearer, and lessons ask for a prediction first. [PR 21](https://github.com/javaquasar/math-for-kids/pull/21), [22](https://github.com/javaquasar/math-for-kids/pull/22), [23](https://github.com/javaquasar/math-for-kids/pull/23), [24](https://github.com/javaquasar/math-for-kids/pull/24) and [25](https://github.com/javaquasar/math-for-kids/pull/25), [plan](docs/methodology-plan.md)
- **M5 materials** (2026-12-17). Guides for observing a first visit and a delayed review. The [observations themselves](docs/m5-session-review.md) are still open. [PR 26](https://github.com/javaquasar/math-for-kids/pull/26)
- **Experience improvements** (2026-12-17). Corrected C07 choices, visible keyboard focus, consistent returns, better lesson entry and mobile practice, and contrast cases, based on an [audit](docs/experience-audit.md). [PR 14](https://github.com/javaquasar/math-for-kids/pull/14), [PR 15](https://github.com/javaquasar/math-for-kids/pull/15) to [PR 20](https://github.com/javaquasar/math-for-kids/pull/20), [plan](docs/improvement-plan.md)

### First pilot

- **W14 · Pilot review** (2026-12-16). A [readiness report](docs/pilot-readiness.md) and a rehearsal of release recovery. The review itself is still open. [PR 13](https://github.com/javaquasar/math-for-kids/pull/13)
- **W13 · [My progress](docs/progress-and-motivation.md#my-progress)** (2026-12-16). Progress for 15 skills and [achievements](docs/progress-and-motivation.md#achievements). [PR 12](https://github.com/javaquasar/math-for-kids/pull/12)
- **W12 · [Practice and Challenges](docs/problem-practice.md#garden-club-walkthrough)** (2026-12-16). The Garden club problems. [PR 11](https://github.com/javaquasar/math-for-kids/pull/11), [checks](docs/quality-assurance.md#practice-and-challenges)
- **W11 · [Scheduled review](docs/spaced-repetition.md#today)** (2026-12-16). Today, saved drafts and recovery after a failed save. [PR 11](https://github.com/javaquasar/math-for-kids/pull/11), [checks](docs/quality-assurance.md#review-and-recovery)
- **W10 · [Ukrainian, Russian and English](docs/language-selection.md#working-language-selection)** (2026-12-16). Language choice and the reference library. [PR 10](https://github.com/javaquasar/math-for-kids/pull/10), [checks](docs/quality-assurance.md#language-audit)
- **W09 · [Arrays and Digits labs](docs/interactive-models.md#working-arrays-and-digits-labs)** (2026-12-16). [PR 9](https://github.com/javaquasar/math-for-kids/pull/9), [checks](docs/quality-assurance.md#arrays-and-digits-audit)
- **W08 · [Sharing lab](docs/interactive-models.md#working-sharing-lab)** (2026-12-15). [PR 8](https://github.com/javaquasar/math-for-kids/pull/8)
- **W01–W07 · First lessons and 15 cards** (2026-12-15). The site shell, the first lesson with card C04, and English practice across three lessons. [PR 1](https://github.com/javaquasar/math-for-kids/pull/1) to [PR 7](https://github.com/javaquasar/math-for-kids/pull/7), [first-lesson audit](docs/quality-assurance.md#first-lesson-audit)
