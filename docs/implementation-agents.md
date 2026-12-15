# Implementation agents

Use these four [project agents](https://learn.chatgpt.com/docs/agent-configuration/subagents) from a trusted checkout of Math for Kids in a Codex client that supports custom agents. Each file defines its own name, purpose, model and reasoning effort. No personal configuration changes are required. The roles inherit the parent session's permissions. File ownership and read-only review are working agreements. They do not create an operating-system sandbox.

## Responsibilities

| Role and configuration | Model and effort | What the role delivers |
| --- | --- | --- |
| [math-architect](../.codex/agents/math-architect.toml) | GPT-6.3 Astra · high | Resolves cross-stage design conflicts, updates the English plan, diagrams and acceptance criteria, and identifies decisions requiring the owner. |
| [math-developer](../.codex/agents/math-developer.toml) | GPT-6.2 Sol · high | Implements the assigned vertical slice using the accepted stack, accessible visual studies and learning contracts. Reports results and visible states. |
| [math-tester](../.codex/agents/math-tester.toml) | GPT-6.2 Sol · medium | Derives independent expectations, owns assigned tests and supplies reproducible evidence for the relevant QA rows. |
| [math-reviewer](../.codex/agents/math-reviewer.toml) | GPT-6.3 Astra · high | Reviews the diff, learner journey and evidence independently. Reports release risks and unresolved decisions without editing the work. |

These are initial choices based on [OpenAI model selection guidance](https://developers.openai.com/api/docs/guides/model-selection). Use Astra for cross-document reasoning and independent scrutiny, Sol for frequent implementation and verification cycles. The developer gets more reasoning budget for combined UI and domain state. Evaluate quality, time and repeat failures on the first reviewed slice. Model access depends on the client and account. If an assigned model or role is unavailable, state the limitation and agree on a supported substitute before claiming a role ran. A single-agent walkthrough must be labeled as such.

## How to run a change

The parent chat coordinates scope, working tree, evidence and publication. Start from the [roadmap](implementation-roadmap.md) and [readiness checks](implementation-readiness.md). Request specialists explicitly for the current task. Use only the roles needed. The files alone do not start a team or authorize development. If a specialist is blocked, the coordinator records the missing evidence and assigns a bounded follow-up. Do not have a reviewer silently fix the change being reviewed.

```mermaid
flowchart TD
    Scope[Owner request and W item] --> Plan{Contract clear?}
    Plan -->|No| A[Architect resolves plan conflict]
    A --> Decision{Owner decision required?}
    Decision -->|Yes| Owner[Obtain decision on changed scope]
    Owner --> A
    Decision -->|No| Plan
    Plan -->|Yes| D[Developer implements the slice]
    D --> T[Tester verifies the same revision]
    T -->|Defect| D
    T -->|Specification conflict| A
    T -->|Evidence ready| R[Reviewer inspects result]
    R -->|Defect| D
    R -->|Missing evidence| T
    R -->|Plan conflict| A
    R -->|No blocker| Report[Coordinator reports evidence and residual risks]
```

1. **Brief.** Supply the owner's scope, base revision, one W item, prerequisites, QA IDs, permitted files, out-of-scope work, selected locale and expected learner action. Give each path one writer. The tester may design cases while the developer works. Run verification on a stable revision.
2. **Plan changes.** The architect can repair inconsistent references, steps and tests inside the approved intent. Record the counterexample, prior and revised expectation and affected items in the plan or relevant specification. Escalate a change in pedagogy, product scope or accepted architecture to the owner. Never redefine success to hide a failure.
3. **Evidence.** Hand over the exact revision or scoped diff, file list, commands, results, recordings or screenshots, locale and device coverage, open risks and skipped checks. A changed diff invalidates affected results. Recheck fixes before review.
4. **Disposition.** Report blockers first. Missing evidence remains open. The coordinator handles any requested commit and push. W14 requires actual observation. W15 requires separately authorized sources.

## Delivery responsibilities

Use [ADR 0002](adr/0002-github-actions-and-pages.md), the [deployment contract](deployment.md) and [delivery checks](quality-assurance.md#delivery-checks). Keep work within the requested phase. No specialist changes repository visibility, enables Pages, publishes manually or pushes a correction independently.

| Role | Before release | When delivery fails |
| --- | --- | --- |
| math-architect | Maintain the branch, base path, generated route inventory, activation decisions and rollout gates in the plan. | Distinguish an unsupported hosting assumption from an implementation defect. Assess data compatibility before recommending recovery. |
| math-developer | When implementation is authorized, build the Actions pipeline and static package. Keep PR verification separate from main deployment and publish the tested bytes only. | Reproduce the failing stage. Prepare a scoped repair, compatible revert or forward fix for the coordinator. |
| math-tester | Verify the final artifact under the project prefix, negative cases, hosted routes, image decoding and the served revision. | Provide the run, SHA, URL, expected and actual responses and a regression check. Repeat on the recovered revision. |
| math-reviewer | Independently compare the diff, permitted files, checks, artifact identity and release evidence. | Flag unintended publication, stale deployment, hidden media errors and risks to prior progress. Return a release recommendation and open evidence. |

The coordinator confirms the audience and authorization before activation, records CI, deployment and hosted checks separately, and coordinates any approved recovery. After activation a push to main can publish the site automatically. Report this effect in the handoff.

## Example briefs

- **Plan only.** “Use math-architect to reconcile the W05 help flow with QA06 and math-reviewer to inspect the resulting documents. No application changes.”
- **After implementation is authorized.** “For W05, use math-developer for Sharing and C04, math-tester for QA05 and QA06 A, and math-reviewer for the final diff and phone view. Involve math-architect if the acceptance criteria conflict. Keep state in memory.”
- **Review only.** “Use math-reviewer to compare the P01 failure trace with QA12. Report any lost picture, lost draft or incorrect credit. Do not edit files.”

To check discovery in a fresh project chat, explicitly request the named roles to identify their assignment and read the W05 brief without modifying files. Verify the actual role and model shown by the client when available. Parsing TOML alone cannot establish runtime availability.
