# ADR 0002 — GitHub Actions and GitHub Pages for the pilot

**Status** Accepted for implementation

**Date** 2026-12-15

**Scope** Extends [ADR 0001](0001-pilot-technology-stack.md). Replaces its requirement for a host-wide route fallback with static entry files for published routes. The application remains a React Router Framework Mode SPA built with Vite.

## Context

A child may reopen a lesson or review card from a bookmark. Direct visits must work under a repository subpath, and a broken figure must remain distinguishable from a valid page. The pilot has a finite inventory of routes and reviewed content. A single repository should connect a change, its checks and the exact files children receive. Learner progress stays in the browser.

## Decision

Use GitHub Actions for continuous integration and GitHub Pages for continuous deployment of the static client. Adopt the [delivery contract](../deployment.md) starting at W01 when development is authorized.

- Verify every pull request targeting `main` and every push to `main`. A pull request cannot publish. After activation, a passing current main revision deploys automatically. Serialize production releases and skip superseded candidates.
- Test the final client directory under the project prefix. Upload and deploy those same bytes through the `github-pages` environment. A second build during deployment would invalidate the browser evidence.
- Keep the existing clean URL design. Generate an entry from the SPA shell for each published route and concrete content ID. Use a separate recovery page for unknown addresses. Keep resources as ordinary files.
- Treat delivery as complete only after checking the hosted revision and routes. Recover through a reviewed revert or forward fix using the same pipeline. A deployment never rolls back browser storage.
- **W01 owner amendment, 2026-12-15.** The owner explicitly approved making both the repository and pilot public. This supersedes the earlier requirement to keep the repository private. Publish only the verified client. Reassess access and hosting before including any non-public material.

## Alternatives considered

| Alternative | Reason for the decision |
| --- | --- |
| Publish directly from a branch | The pilot needs content validation, a generated route inventory and browser checks on the release artifact. Actions can gate all three without committing built files. |
| Hash routes | They simplify static hosting but would change the approved lesson and review addresses. The pilot inventory is small enough to generate explicit entries. |
| Serve the SPA for every missing path | A broken image must fail as media. Returning a page for missing resources would conceal the error and complicate recovery. |
| Runtime application server | The pilot has no server-side grading or account requirement. Revisit hosting if those requirements change. |

## Consequences

The build owns route enumeration, base paths and case-sensitive media checks. Every publication needs an identifiable revision. A failed post-deployment check can leave a faulty release visible until recovery. The team must retain the previous verified revision and test compatibility with stored progress.

Revisit this decision if arbitrary runtime routes, restricted access, server-only data, a new origin or a substantially larger collection makes the static approach unsuitable. An approved change needs a superseding decision and an updated [implementation plan](../implementation-plan.md#decisions-for-implementation).

## References

- [GitHub Pages availability and project URLs](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
- [Publishing source and site visibility](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [React Router SPA mode](https://reactrouter.com/how-to/spa)
- [Vite public base path](https://vite.dev/guide/build.html#public-base-path)
