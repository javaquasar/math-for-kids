# Math for Kids

Math for Kids is a planned learning site for children roughly 8–12 years old. Learners will explore a mathematical idea through a picture, try it with an interactive model, and practise recalling and applying it. They can study in Ukrainian, Russian, or English and choose their interface language independently.

The first pilot will cover **Divisibility and remainders**. It will track mathematical understanding and vocabulary recall separately so that forgetting an English term brings back the word for review while preserving progress in mathematics.

## Diagrams

- [Learning flow](docs/architecture.md#learning-flow) follows a learner from core concepts to independent practice, review, and challenges.
- [Component diagram](docs/architecture.md#component-diagram) shows how the interface, learning and math engines, content, and storage work together.
- [Pilot diagrams](docs/learning-architecture.md#concept-map) cover prerequisites, [content relationships](docs/learning-architecture.md#content-relationships), the [lesson journey](docs/learning-architecture.md#lesson-journey), [review decisions](docs/learning-architecture.md#review-decisions), and [saving an attempt](docs/learning-architecture.md#recording-an-attempt).
- [Design diagrams](docs/design-system.md#layout-and-focus) show reading order, [help and retry paths](docs/design-system.md#help-and-feedback), and [localized illustrations](docs/design-system.md#languages-and-illustrations).

## Project documents

- [Stage 1 learning architecture](docs/learning-architecture.md) maps the pilot curriculum to assessed skills and follows [one learner across several days](docs/learning-architecture.md#worked-learner-journey).
- [Stage 2 design system](docs/design-system.md) shows a [lesson](docs/design-system.md#lesson), [recall card](docs/design-system.md#recall) and [worked solution](docs/design-system.md#worked-solution) on phone and tablet. See the [visual foundations](docs/design-system.md#visual-foundations) and [rule examples](docs/design-system.md#three-visual-models).
- [Architecture](docs/architecture.md) covers the learning experience, content relationships, visual design, and review model. See [reusable cards and models](docs/architecture.md#reusable-cards-and-models) and [Mathematics in English](docs/architecture.md#mathematics-in-english).
- [Technology stack](docs/technology-stack.md) maps the selected tools to their responsibilities.
- [ADR 0001](docs/adr/0001-pilot-technology-stack.md) explains the pilot stack decision, trade-offs, and reasons to revisit it.
- [Implementation plan](docs/implementation-plan.md) defines nine milestones and their acceptance criteria.
- [Agent instructions](AGENTS.md) record the project-wide rules. Write documentation and plans in English.

The project is in the documentation phase. The analyzed problem collection and its media stay outside this repository until the owner requests a separate import.
