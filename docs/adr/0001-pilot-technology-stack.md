# ADR 0001 — Technology stack for the learning pilot

**Status** Accepted. [ADR 0002](0002-github-actions-and-pages.md) supersedes the host fallback requirement below and defines static delivery.

**Date** 2026-12-15

## Context

The first release focuses on short visual lessons and practice in Ukrainian, Russian, and English. A learner may change language while manipulating a diagram, look up a term, and return to an unfinished answer. The experience must work on a tablet and retain progress across visits in the same browser.

The pilot needs predictable math and review behavior, simple static deployment, and a way to check that each explanation includes its intended illustrations. Accounts and cross-device synchronization are future product decisions.

## Decision

Adopt the [technology stack](../technology-stack.md) for the pilot.

- Use React and TypeScript with React Router in Framework Mode and Vite. Build in SPA mode and deploy static assets.
- Keep the Math Engine and Learning Engine in plain TypeScript. Pass in values, timestamps, and policy settings so the same inputs produce the same results in a lesson, a check, or a test.
- Build the illustrated workbook UI with Tailwind CSS, Radix UI Primitives, React-rendered SVG, Motion for React, and KaTeX. Give each interactive explanation an equivalent static view.
- Use i18next and react-i18next for interface localization. Keep reviewed lesson variants in versioned JSON with explicit media references. Validate them with Zod and package-level integrity checks.
- Use Dexie over IndexedDB for on-device progress. Commit an attempt, its mastery update, and the next review date in one transaction. Deduplicate retries by event ID.
- Use Vitest for the engines and content validation, and Playwright for browser workflows.

## Alternatives considered

| Alternative | Trade-off for this pilot |
| --- | --- |
| React with Vite and manually configured routing | A small starting point. Framework Mode provides route conventions, typed route modules, and automatic code splitting for the six learner areas. |
| Next.js with static export | A viable choice for a publication-oriented site with HTML generated for each route. The pilot centers on an interactive session whose state lives in the browser. A single SPA entry point fits that deployment model. |
| Vue with Nuxt or SvelteKit | Both support component-based interactive lessons and static deployment. The team would need to select equivalents for the planned React bindings, controls, and animation components. The chosen React stack covers these needs with a consistent set of tools. |
| An API and shared database from the first release | Supports accounts and synchronization immediately. It would also require identity, hosting, and conflict handling before the learning flow has been tested. |

## Consequences

- [ADR 0002](0002-github-actions-and-pages.md) replaces the original host fallback assumption with generated static entries for published routes. Browser-only resources must be opened on the client because the build pre-renders the root route.
- Learner history belongs to one browser profile and origin. Clearing site data can remove it. Moving between devices requires a future transfer or synchronization design.
- Published content can be inspected by the browser. The pilot supports practice and self-assessment. A competition requiring confidential answers would need separate delivery and grading decisions.
- The UI and storage adapters can change independently of the learning rules. This boundary requires explicit tests for engine behavior, persistence, and transitions between screens.

## When to revisit

Revisit rendering if individually indexed public lessons become a primary requirement. Revisit persistence if learners need durable backups, multiple devices, or shared family access. Evaluate offline caching and advanced graphics separately using the triggers in the [stack guide](../technology-stack.md#later-options).

## Technical references

- [React Router modes](https://reactrouter.com/start/modes)
- [React Router SPA deployment and pre-rendering](https://reactrouter.com/how-to/spa)
- [Dexie transactions](https://dexie.org/docs/Dexie/Dexie.transaction())
- [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports)
