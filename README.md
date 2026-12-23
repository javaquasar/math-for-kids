# Math for Kids

A free learning site about **divisibility and remainders** for children roughly 8–12 years old. Children look at a picture, try an interactive model, then practise and recall the idea later. The site works in Ukrainian, Russian and English. Each lesson, card and review stays in the one chosen language.

**[Open the site](https://javaquasar.github.io/math-for-kids/)** · [What changed](CHANGELOG.md) · [Releases](https://github.com/javaquasar/math-for-kids/releases)

This is a public pilot. There is no account. Progress stays in the browser on that device, and clearing site data can remove it.

## What is on the site now

| Section | What a child can do there |
| --- | --- |
| [Today](https://javaquasar.github.io/math-for-kids/) | Continue saved work or start a short round of up to six answers with what is due. |
| [Learn](https://javaquasar.github.io/math-for-kids/learn/) | Read three illustrated lessons and use their labs: [share oranges](https://javaquasar.github.io/math-for-kids/learn/sharing/another-round/), [fill a frame with tiles](https://javaquasar.github.io/math-for-kids/learn/arrays/rows-and-tiles/) and [add digits](https://javaquasar.github.io/math-for-kids/learn/digits/adding-digits/). |
| [Review](https://javaquasar.github.io/math-for-kids/review/) | Practise 15 cards, one for each skill. A card comes back on a later day, sooner after a mistake or help. |
| [Practice](https://javaquasar.github.io/math-for-kids/practice/) | Choose an activity from the list below. |
| [Challenges](https://javaquasar.github.io/math-for-kids/challenges/) | Solve the harder Garden club problems and compare an explanation with an example. |
| [My progress](https://javaquasar.github.io/math-for-kids/progress/) | See recent work and the next review date for each skill, with achievements. Only confirmed results count. |
| [Reference](https://javaquasar.github.io/math-for-kids/reference/) | Look up ten terms and five rules. |

### Practice activities

- **[Divisibility tests](docs/problem-practice.md#divisibility-practice)** is a workbook with eight kinds of exercise, from checking one rule to finding every solution in a range. It explains the tests for 16 divisors. It also has two study sessions, [Why does it work?](docs/problem-practice.md#d21--compare-examples) and [Try from memory](docs/problem-practice.md#d22--retrieve-and-apply).
- **[Divisibility workshop](docs/problem-practice.md#divisibility-workshop)** has 28 original puzzles in six topics, such as filling two gaps, proving a claim and packing trays.
- **[Math puzzles](https://javaquasar.github.io/math-for-kids/practice/puzzles/)** has 12 puzzles about [pairs and order, logic grids and cutting shapes](docs/problem-practice.md#math-puzzles).
- **[Garden club](docs/problem-practice.md#garden-club-walkthrough)** has three illustrated problems about sharing and planting seeds.

The workbook, the workshop and the puzzles save drafts but give no grades. They do not change review dates or progress.

## Pilot status

The site is ready to try. What is still missing is evidence from people: observed first visits and later returns, checks on physical devices and with assistive technology, and human language review. The [M5 review](docs/m5-session-review.md) tracks this work.

To watch a child use the site, print the adult guide from a local checkout in [Ukrainian](tools/pilot/uk.html), [Russian](tools/pilot/ru.html) or [English](tools/pilot/en.html), and the [blank observation sheet](docs/pilot-observation.md). The divisibility workbook has [its own guide](docs/divisibility-session-review.md). Keep completed sheets private and outside Git.

## Run locally

Use Node 24.6.0 and npm 11.6.1. From a clean checkout run the following commands.

```sh
npm ci
npx playwright install chromium --only-shell
npm run verify
npm run preview
```

Open `http://127.0.0.1:4173/math-for-kids/`. For live development run `npm run dev` and follow the Vite URL with the project prefix. See [local commands](docs/deployment.md#local-commands) for the individual checks and Linux setup.

Pull requests are only verified. A passing push to `main` publishes the same tested site to GitHub Pages and checks it there. See the [release path](docs/deployment.md#release-path) and [recent runs](https://github.com/javaquasar/math-for-kids/actions/workflows/delivery.yml).

## Documentation

Read the [project instructions](AGENTS.md) and [product vision](docs/product-vision.md) first. The documentation is in English.

| Question | Document |
| --- | --- |
| What is planned and in what order? | [Implementation plan](docs/implementation-plan.md), [roadmap](docs/implementation-roadmap.md) and [readiness review](docs/implementation-readiness.md) |
| How is the site built? | [Architecture](docs/architecture.md), [technology stack](docs/technology-stack.md) and [ADR 0001](docs/adr/0001-pilot-technology-stack.md) |
| What does each skill and card check? | [Learning architecture](docs/learning-architecture.md) and [learning cards](docs/learning-cards.md) |
| How do the lesson models work? | [Interactive models](docs/interactive-models.md) |
| When does a card come back? | [Spaced repetition](docs/spaced-repetition.md) |
| How do languages stay separate? | [Language selection](docs/language-selection.md) |
| How do problems and the workbook work? | [Problem practice](docs/problem-practice.md) and the [workbook plan](docs/divisibility-development-plan.md) |
| What does progress show? | [Progress and motivation](docs/progress-and-motivation.md) |
| Where is each screen, and how should it look? | [Information architecture](docs/information-architecture.md) and [design system](docs/design-system.md) |
| What is stored? | [Data model](docs/data-model.md) |
| How is a change checked and published? | [Quality assurance](docs/quality-assurance.md), [deployment](docs/deployment.md) and [ADR 0002](docs/adr/0002-github-actions-and-pages.md) |
| What did the audits find? | [Experience audit](docs/experience-audit.md), [improvement plan](docs/improvement-plan.md), [teaching audit](docs/methodology-audit.md) and [proposed work](docs/methodology-plan.md) |
| Who does what in team work? | [Project agents](docs/implementation-agents.md) |

The [specification map](docs/architecture.md#how-the-specifications-fit-together) shows how these documents fit together.

The site uses only original material. A separately analyzed problem collection stays outside this repository until the owner requests an import.
