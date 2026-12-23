import type { Locale, Solution, Workbook } from "./publication.ts";
import type { Resource } from "./read-step.ts";
import { reviewCopy } from "./review-copy.ts";
import { sharingDiagram, sharingDiagramSize } from "./sharing-diagram.ts";
import { addedCaseIds } from "../math/case-tasks.ts";
import { completeSharing, type Arrangement } from "../math/sharing.ts";

// The original guided lesson already owns C04 case C.
const sharingReviewIds = ["D", "E", "F", "G", ...addedCaseIds] as const;
const proposals: Arrangement[] = [
  { total: 13, plates: 3, each: 3, outside: 4 },
  { total: 15, plates: 4, each: 2, outside: 7 },
  { total: 18, plates: 5, each: 2, outside: 8 },
  { total: 21, plates: 5, each: 3, outside: 6 },
  // From K, half of the pictures are finished, so "keep sharing" is not always right.
  { total: 14, plates: 5, each: 2, outside: 4 },
  { total: 12, plates: 5, each: 1, outside: 7 },
  { total: 19, plates: 4, each: 4, outside: 3 },
  { total: 7, plates: 2, each: 2, outside: 3 },
  { total: 23, plates: 5, each: 3, outside: 8 },
  { total: 11, plates: 3, each: 3, outside: 2 },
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
    const caseId = sharingReviewIds[index];
    const added = addedCaseIds.some(id => id === caseId);
    const rounds = final.each - proposal.each;
    if (known.has(group) || (rounds !== 1 && !(added && rounds === 0))) {
      throw new Error("Review C04 requires a fresh sharing group with at most one more round");
    }
    known.add(group);
    const path = "media/c04-" + caseId.toLowerCase();
    const prefix = "steps/" + (locale === "en" ? "" : locale + "-") + caseId;
    const before = picture(path + ".svg", proposal);
    const after = rounds ? picture(path + "-final.svg", final) : before;
    // The original "equal" option gives a reason that never justifies stopping.
    const round = first.choices.find(choice => choice.id === firstSolution.expectedOptionId)!;
    const conclusions = [round, { id: "stop", label: reviewCopy(locale, "stopChoice", {}) }];
    const choices = added ? (caseId === "M" || caseId === "N" ? conclusions.reverse() : conclusions)
      : index % 2 ? [...first.choices].reverse() : first.choices;
    const solution: Solution = {
      expectedOptionId: rounds ? firstSolution.expectedOptionId : "stop",
      reason: reviewCopy(locale, rounds ? "C04" : "stopReason", proposal),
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
