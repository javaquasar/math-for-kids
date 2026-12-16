# Technology stack

The [pilot stack decision](adr/0001-pilot-technology-stack.md) is accepted for the browser-based pilot. This document maps each choice to a responsibility. The [architecture](architecture.md#runtime-and-project-layout) defines the boundaries between them. The [implementation plan](implementation-plan.md) sets the order of adoption.

## Selected technologies

| Area | Choice | Responsibility |
| --- | --- | --- |
| Application | React and TypeScript | Build reusable lesson cards and accessible controls. Give activities, skills, media references, and learner events explicit types. |
| Routing and build | React Router in Framework Mode, Vite | Build a single-page application (SPA), split routes, and support direct links to lessons and review sessions. |
| Design system | Tailwind CSS and Radix UI Primitives | Define shared color, type, spacing, and focus styles. Use native controls for simple interactions and Radix primitives for composite controls such as dialogs. |
| Mathematical views | React and SVG | Render diagrams, labels, and controls from the same mathematical state. Preserve each model's input when the study language changes. |
| Animation | Motion for React | Explain changes through short, replayable transitions. Provide an equivalent reduced-motion view. |
| Formulas | KaTeX | Render mathematical notation alongside accessible explanations. Check notation during content validation. |
| Localization | i18next and react-i18next | Use a single locale for interface strings, plural forms and reviewed activity variants. Keep glossary entries, accepted terms and media in that locale. Disable cross-language fallback. |
| Content | Versioned JSON, relative media paths, and Zod | Validate record shapes at the content boundary. Check references, prerequisite cycles, and media files across the package before publication. |
| Progress | IndexedDB through Dexie | Persist attempts, mastery, schedules, session state, and preferences in the current browser profile. Apply each submitted attempt once. |
| Unit tests | Vitest | Exercise arithmetic, answer evaluation, scheduling, and content validation using deterministic inputs. |
| Browser tests | Playwright | Check navigation, language switching, touch and keyboard use, reduced motion, reloads, and recovery after interrupted writes. |
| Delivery | GitHub Actions and GitHub Pages | Verify pull requests and main pushes. Automatically deploy the tested static client from eligible main pushes and check the served revision. |

## Adoption and delivery

Introduce dependencies as their features enter the [implementation plan](implementation-plan.md). W01 pins the current toolchain in [package.json](../package.json) and [package-lock.json](../package-lock.json). W08 adds Motion for React for SVG movement and KaTeX for validated integer equations. The [Sharing lab](interactive-models.md#working-sharing-lab) renders native MathML with a single accessible label and uses the workbook and device motion preferences. W10 adds i18next and react-i18next. Each confirmed edition gets an isolated instance with cross-language fallback disabled. W11 adds Dexie for [browser-local learner records](data-model.md#w11-browser-store). Only the static client is deployed. The React Router Node adapter prepares HTML at build time.

[ADR 0002](adr/0002-github-actions-and-pages.md) selects GitHub Actions and GitHub Pages. W01 establishes the locked install, ESLint, type checks, Vitest, static build and Playwright verification. Follow [deployment](deployment.md) for activation and release evidence. Generate [static entries](deployment.md#paths-and-direct-visits) for all published routes under the project prefix. Serve assets at their actual paths and verify missing files remain missing. Initialize browser storage after the app reaches the browser because React Router renders the root route during the build.

Only newly authored material belongs in pilot fixtures. The existing analyzed collection requires a separate owner request before import.

## Later options

| Trigger | Option to evaluate |
| --- | --- |
| Learners need a complete session without connectivity | PWA installation and offline caching, with a policy for updating content and media together. |
| A model reaches measured rendering limits with SVG | PixiJS for that model, retaining keyboard controls and a static alternative. |
| Families need accounts, a parent dashboard, or cross-device progress | A Java and Spring Boot API backed by PostgreSQL, with an explicit synchronization and conflict policy. |
| Editors need to manage lessons, translations, and illustrations through the site | A content management interface with draft previews and review before publication. |

These options require a separate decision when the corresponding need arises.
