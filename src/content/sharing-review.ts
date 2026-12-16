import type { Locale, Solution, Workbook } from "./publication.ts";
import type { Resource } from "./read-step.ts";
import { reviewCopy } from "./review-copy.ts";
import { sharingDiagram, sharingDiagramSize } from "./sharing-diagram.ts";
import { completeSharing, type Arrangement } from "../math/sharing.ts";

// The original guided lesson already owns C04 case C.
const sharingReviewIds = ["D", "E", "F", "G"] as const;
const proposals: Arrangement[] = [
  { total: 13, plates: 3, each: 3, outside: 4 },
  { total: 15, plates: 4, each: 2, outside: 7 },
  { total: 18, plates: 5, each: 2, outside: 8 },
  { total: 21, plates: 5, each: 3, outside: 6 },
];

export function appendSharingReview(
  book: Workbook, locale: Locale, steps: Record<string, string>, media: Record<string, string>,
  defer: (path: string, value: unknown) => Resource,
) {
  const [first, second] = book.prompts;
  const before = [first, second].map(prompt => (JSON.parse(steps[prompt.solution.path]) as Solution).before.values);
  const known = new Set(before.map(value => [value.total, value.plates].join("/")));
  const firstSolution: Solution = JSON.parse(steps[first.solution.path]);
  const clue: string = JSON.parse(steps[first.clue.path]);

  function picture(path: string, values: Arrangement) {
    if (!Object.hasOwn(media, path)) media[path] = sharingDiagram(values);
    return { relativePath: path, description: reviewCopy(locale, "proposal", values), ...sharingDiagramSize };
  }

  for (const [index, proposal] of proposals.entries()) {
    const final = completeSharing(proposal);
    const group = [proposal.total, proposal.plates].join("/");
    if (known.has(group) || final.each - proposal.each !== 1) {
      throw new Error("Review C04 requires a fresh sharing group with one more round");
    }
    known.add(group);
    const caseId = sharingReviewIds[index];
    const path = "media/c04-" + caseId.toLowerCase();
    const prefix = "steps/" + (locale === "en" ? "" : locale + "-") + caseId;
    const before = picture(path + ".svg", proposal);
    const after = picture(path + "-final.svg", final);
    const choices = index % 2 ? [...first.choices].reverse() : first.choices;
    const solution: Solution = {
      expectedOptionId: firstSolution.expectedOptionId,
      reason: reviewCopy(locale, "C04", proposal),
      stoppingReason: firstSolution.stoppingReason,
      before: { picture: before, values: proposal },
      after: { picture: after, values: final },
    };
    book.prompts.push({
      identity: { ...first.identity, caseId, equivalenceId: "C04-" + caseId, optionIds: choices.map(c => c.id) },
      question: reviewCopy(locale, "sharingProposalQuestion", proposal),
      choices, picture: before, clue: defer(prefix + "-clue.json", clue),
      solution: defer(prefix + "-explanation.json", solution),
    });
  }
}
