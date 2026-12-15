# Architecture

## Product structure

| Area | Purpose |
| --- | --- |
| Practice | Resume with problems due for review and start a small set of new problems. |
| Topics | Learn one concept at a time through an ordered progression of problems. |
| Collections | Browse problems in the order of a worksheet or competition round. |
| Problem card | Read the condition with its illustrations, request hints, submit an answer or write a solution, and review the explanation. |

The initial implementation should run as a browser application with versioned content and local progress storage. Accounts, a server, and cross-device synchronization are later decisions. Choose the framework and build tooling when implementation begins.

## Repository layout

```text
math-for-kids/
  README.md
  AGENTS.md
  docs/
    architecture.md
    implementation-plan.md
  src/                    # Planned application code
    learning/             # Attempt evaluation and review scheduling
    content/              # Content loading, validation, and locale resolution
    routes/               # Practice, topic, collection, and problem views
    ui/                   # Shared interface components and interface translations
  content/                # Planned content packages and their relative media
  tests/                  # Planned tests and newly authored fixtures
```

The root files and `docs/` exist at this milestone. Add the planned directories when their first implementation files are ready.

## Content model

| Record | Responsibilities |
| --- | --- |
| Problem | Stable ID, topic IDs, collection references and positions, and difficulty when reviewed. |
| Localized variant | Locale, translation status, ordered condition blocks, hints, worked solution, and source references. |
| Media asset | Stable reference, relative path, alternative text, source page or provenance, and locale information when the image contains words. |
| Answer definition | Evaluation mode and accepted values or a self-assessment rubric. Keep locale-specific input parsing in the evaluation layer. |
| Attempt | Problem ID, attempted locale, timestamp, outcome or self-assessment, and hint use. |
| Review state | Next due date and review history for the problem ID. Derive scheduling decisions in the learning layer. |

Condition blocks can contain text, mathematical notation, tables, or media references. Keep media references in reading order. Shared diagrams can appear in multiple variants. Diagrams with embedded words need a localized asset or a visible translation tied to the original. Preserve provenance and credit through any future import.

A future content validation step should enforce unique IDs, valid cross-references, resolvable media files, and supported locale codes. It should report missing translations and distinguish authored content from generated or imported files.

## Language handling

- Support Ukrainian (`uk`), Russian (`ru`), and English (`en`) as problem locales. Store the interface preference independently.
- Switch problem languages on the current card and keep the active problem ID. Store an attempt's locale for future language-specific practice.
- Make missing versions visible and offer available locales explicitly. Show English translations to learners after review.
- Keep mathematical notation consistent across languages. Use short optional glossaries for English terms in selected practice sets.
- Review whether materially different editions describe the same problem before assigning shared progress.

## Practice and review

1. Show due problems before new ones in the practice queue.
2. Keep the condition and illustrations visible together. Reveal hints on request and record their use.
3. Check supported numeric answers with defined normalization rules. Use a worked solution and self-assessment for proofs, drawings, and other open responses.
4. Schedule a sooner revisit after an incorrect answer or a hint-assisted solution, and increase the interval after independent success. Keep the rule deterministic and testable.
5. Store attempts and review state locally across reloads. Define synchronization if account support is approved later.
