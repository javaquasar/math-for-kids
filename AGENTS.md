# Project instructions

## Documentation

- Write project documentation and plans in English. This applies to the README, architecture notes, decision records, implementation plans, and acceptance criteria.
- Read [the architecture](docs/architecture.md) and [the implementation plan](docs/implementation-plan.md) before changing the project structure, data model, or learning flow. Update the relevant document when an approved change affects it.
- Treat Ukrainian (`uk`), Russian (`ru`), and English (`en`) as content locales. The language used in project documentation does not limit the languages supported by the product.

## Problem collection

- Keep the existing analyzed collection outside this repository until the owner explicitly requests an import. This includes source PDFs, extracted problem text, page crops, illustrations, data exports, and translations derived from that collection.
- Use only newly authored fixtures for development and tests before the import is authorized.
- Preserve a stable problem ID across language variants. Save learner progress by problem ID and record the attempted language separately.
- Keep each illustration linked to the problem version that uses it. Track provenance and handle images containing localized text explicitly.

## Working scope

- Follow the requested milestone. The initial milestone is the repository structure, architecture, and plan.
- Document unresolved product and technical decisions in the plan so they can be resolved when the relevant implementation begins.
