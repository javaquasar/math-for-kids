# Project instructions

## Documentation

- Write project documentation and plans in English. This applies to the README, architecture notes, decision records, implementation plans, and acceptance criteria.
- Read [the architecture](docs/architecture.md) and [the implementation plan](docs/implementation-plan.md) before changing the project structure, data model, or learning flow. Update the relevant document when an approved change affects it.
- Support Ukrainian (`uk`), Russian (`ru`) and English (`en`) as separate study options. Use one selected language for the entire learning experience, including controls, prompts, terms, definitions, examples, diagrams, accessible descriptions, hints, answers and feedback. Keep project documentation in English.
- Teach and review terminology only in the selected language. Do not introduce translation exercises, bilingual glossaries, a separate answer language or fallback text from another locale. Keep term drafts, evidence and review queues separate by locale. See [term practice](docs/architecture.md#term-practice).

## Problem collection

- Keep the existing analyzed collection outside this repository until the owner explicitly requests an import. This includes source PDFs, extracted problem text, page crops, illustrations, data exports, and translations derived from that collection.
- Use only newly authored fixtures for development and tests before the import is authorized.
- Preserve a stable problem ID across language variants. Save learner progress by problem ID and record the attempted language separately.
- Keep each illustration linked to the problem version that uses it. Track provenance and handle images containing localized text explicitly.

## Working scope

- Follow the requested milestone. The initial milestone is the repository structure, architecture, and plan.
- Document unresolved product and technical decisions in the plan so they can be resolved when the relevant implementation begins.
