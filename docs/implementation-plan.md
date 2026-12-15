# Implementation plan

## 0. Repository foundation

- Establish the repository, English documentation, and root agent instructions.
- Record the domain boundaries, planned folder structure, and rules for languages and media.
- Keep the analyzed collection outside the repository.

**Completion criteria:** The repository contains the English README, agent instructions, architecture, and plan. The initial commit contains documentation only.

## 1. Application skeleton and synthetic content

- Select the frontend framework and build tooling, and record the decision in English.
- Add the practice, topics, collections, and problem views.
- Implement a small content loader with ID, locale, and media reference validation.
- Author a few synthetic fixtures that cover a shared diagram, a text-bearing illustration, an unavailable locale, a numeric answer, and an open response.

**Completion criteria:** A developer can run the app locally. A learner can open a fixture, see the correct illustration, and switch between available problem languages without changing problem IDs.

## 2. Practice and repetition

- Add hint reveal, numeric evaluation, worked-solution display, and self-assessment.
- Persist attempts and review state on the same device.
- Add a queue for problems due today and a limited number of new problems. Keep the scheduling rules configurable and cover the core transitions with tests.

**Completion criteria:** A learner can complete a practice session, reload the site, and resume with the expected review state. Switching the problem language preserves their progress.

## 3. English practice pilot

- Add independent interface and problem language selectors.
- Prepare a proposed pilot for divisibility and combinatorics. Work toward 12–15 reviewed cards across the two topics once suitable content is authorized.
- Review mathematical language, hints, worked solutions, image text, and missing-translation behavior. Add optional vocabulary help to a sample of the cards.

**Completion criteria:** A learner can complete and revisit a short English-language session. Each published English variant has a reviewed condition, any required diagrams, and an answer or worked solution.

## 4. Collection import

Start this milestone after a separate owner request that identifies the collection and scope. Agree on the source mapping, provenance, asset packaging, and review approach before moving content. Verify that every required illustration resolves to the intended problem and locale, and retain the original numbering in collection views.

## Decisions for implementation

| Decision | Resolve before |
| --- | --- |
| Frontend framework and toolchain | Application skeleton |
| Review intervals, default session size, and answer normalization | Practice and repetition |
| English glossary scope and translation review criteria | English pilot |
| Hosting and any need for accounts or synchronization | Deployment |
