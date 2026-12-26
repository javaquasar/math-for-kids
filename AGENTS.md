# Project instructions

## Start with the requested scope

1. Read [the project overview](README.md), [product vision](docs/product-vision.md), [architecture](docs/architecture.md) and [implementation plan](docs/implementation-plan.md). Check the current branch and working tree. Preserve unrelated work.
2. Identify the requested milestone and deliverable. For implementation, find the relevant [roadmap item](docs/implementation-roadmap.md), its dependencies and the [verification scenarios](docs/quality-assurance.md#verification-matrix). An unimplemented milestone is not authorization to start it.
3. Read the relevant specifications below before changing behavior. Treat diagrams and examples as explanations of the written requirements. Report a material conflict and resolve it against the current owner request, project constraints and the applicable decision or specification. Keep affected documents consistent.

| Question | Authoritative reference |
| --- | --- |
| What belongs in the pilot and when? | [Product vision](docs/product-vision.md) and [implementation plan](docs/implementation-plan.md) |
| What may depend on what? | [Architecture](docs/architecture.md#module-boundaries), [technology stack](docs/technology-stack.md) and [accepted ADR](docs/adr/0001-pilot-technology-stack.md) |
| What does each check assess? | [Learning architecture](docs/learning-architecture.md) |
| What returns next and how does a failed save recover? | [Spaced repetition](docs/spaced-repetition.md), [pilot settings](docs/spaced-repetition.md#pilot-settings) and [saving and recovery](docs/spaced-repetition.md#saving-and-recovery) |
| Where does a learner go and what survives a return? | [Information architecture](docs/information-architecture.md) and [data model](docs/data-model.md) |
| What may a child see or change? | [Design system](docs/design-system.md), [learning cards](docs/learning-cards.md) and [interactive models](docs/interactive-models.md) |
| How should a switch, missing edition or glossary lookup behave? | [Language selection](docs/language-selection.md) and [evidence after a change](docs/language-selection.md#evidence-after-a-change) |
| How should a problem keep its place, illustrations and assessment method? | [Problem practice](docs/problem-practice.md), [figure ownership](docs/problem-practice.md#figure-ownership-and-recovery) and [self-assessment](docs/problem-practice.md#comparing-an-explanation) |
| How should progress reflect evidence and support the next visit? | [Progress and motivation](docs/progress-and-motivation.md), [achievement rules](docs/progress-and-motivation.md#achievements) and [pilot observation](docs/progress-and-motivation.md#pilot-observation) |
| How is the tested client published and recovered? | [Deployment](docs/deployment.md), [ADR 0002](docs/adr/0002-github-actions-and-pages.md) and [delivery checks](docs/quality-assurance.md#delivery-checks) |
| What proves the change works? | [Quality assurance](docs/quality-assurance.md) |

## Project implementation roles

Use the [readiness contract](docs/implementation-readiness.md) and [role handoffs](docs/implementation-agents.md). When the owner requests team execution, use the relevant repository roles in `.codex/agents/`. The parent chat owns scope, integration and any authorized publication. Give each path one writer and identify the revision under test.

- `math-architect` maintains the plan, specifications, diagrams and QA mapping when evidence reveals a conflict. Record the reason and affected work. Escalate changes to accepted scope or architecture.
- `math-developer` implements the assigned slice within the accepted stack. Preserve the teaching goal, accurate diagrams, language isolation and truthful assessment.
- `math-tester` derives independent checks, owns assigned tests and reports reproducible results and gaps.
- `math-reviewer` independently inspects the final diff and learner-visible evidence without editing it. Return defects for repair and retest.

Do not silently substitute models or claim a specialist ran without evidence. Role configuration authorizes no feature work, imports or publication by itself.

## Scope and language

- Write documentation, plans, decision records and acceptance criteria in English. A documentation task changes documentation and its authorized illustrations only. Keep application code, dependencies, scaffolding, executable fixtures and generators out of such changes.
- Use Ukrainian (`uk`), Russian (`ru`) and English (`en`) as separate study options. One selected language governs controls, prompts, terms, definitions, examples, diagrams, accessible descriptions, hints, answers and feedback.
- Teach and review terminology only in that language. Do not introduce translation exercises, bilingual glossaries, a separate answer language or fallback to another locale. Keep term drafts, evidence and queues separate. Share mathematical outcomes only across equivalent reviewed variants. See [term practice](docs/architecture.md#term-practice).

## Architecture rules

- Follow the accepted stack. Record any approved change to an architectural boundary or stack choice in a new or superseding ADR and update the impacted documents. Do not replace a technology silently.
- Keep mathematical calculations in the Math Engine and assessment and scheduling in the Learning Engine. UI components render the approved view and emit actions. Never duplicate calculations or grading in the UI.
- Keep teaching material in reviewed content records outside React components. Use the same values for drawings, notation and spoken descriptions. Apply the [card visibility rules](docs/interactive-models.md#card-visibility) before exposing any channel.
- Use the PNG studies as visual references. Build real accessible controls and localized diagrams when implementation is requested. Never present a screenshot as a working interface.
- Preserve published semantic IDs across revisions, translations and collection positions. Keep the attempted locale on every attempt. Deduplicate delivery retries by event ID. Follow the [data model](docs/data-model.md) for revisions, drafts and writes.
- Derive progress and achievements from confirmed evidence. Preserve the assessment method and language scope. Keep recall answers out of progress labels, links, illustrations and speech. Do not claim a child understood a skill from a completion count.

## Local verification

Use Node from `.nvmrc` and the npm lockfile. Run `npm ci`, `npx playwright install chromium --only-shell` and `npm run verify`. This checks documentation, ESLint, TypeScript, unit tests and the packaged client in Chromium. See [local commands](docs/deployment.md#local-commands) for individual steps. Keep generated output outside Git.

## Continuous delivery

- Follow [delivery responsibilities](docs/implementation-agents.md#delivery-responsibilities). The architect maintains rollout decisions, the developer owns the authorized workflow and packaging, the tester verifies the artifact and served SHA, and the reviewer independently checks release evidence.
- GitHub Actions and GitHub Pages are the accepted delivery path. Documentation work does not enable Pages or add executable workflows. The owner explicitly approved a public repository and public pilot on GitHub Pages. Keep all commits and artifacts suitable for public access. Never publish collection material or learner data.
- Once activated, pull requests verify only. A passing current push to `main` automatically deploys the same tested client. Treat main pushes as publication actions. Keep project-prefixed route entries separate from media and never package collection sources or learner data.
- Report verification, deployment and hosted smoke checks separately. A failed hosted check needs recovery evidence. Never erase local progress to recover a deployment.

## Problem collection

- W15 authorizes the [adapted library](docs/implementation-roadmap.md#separate-collection-import) only. Keep the analyzed originals, extracted wording, crops, translations of source text, provenance records and private review files outside Git and the build. Further source sets require a separate request.
- Write a fresh problem with changed givens or constraints, verify the answer and explanation, and draw any needed figures anew. Keep the same public identity across equivalent editions. Reconcile against the local editorial map under [QA14](docs/quality-assurance.md#problem-library-checks) without adding a source dependency.
- Bind every figure to the appropriate owner revision, step, case, language, phase and position. Track provenance and review embedded wording. A missing required illustration blocks grading of the affected case.

## Before finishing

- Check the applicable acceptance criteria. For documentation verify links, anchors, diagrams, referenced images and the changed file list. For implementation run the relevant documented checks and inspect visible states. Never claim a test or learner observation that has not happened.
- Update the relevant specifications and plan with approved changes. Record unresolved product and technical decisions in the [decision list](docs/implementation-plan.md#decisions-for-implementation). Keep design, implementation and verification status distinct.
- Review the scoped diff before committing. Report the work completed, checks and outcomes, remaining limitations and any decisions made without explicit guidance. Include commit and remote status when publication was requested.
