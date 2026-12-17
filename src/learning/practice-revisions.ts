import type { Method } from "../content/inventory-schema";

type PracticeRevision = {
  current: 2 | 3;
  scope: "language" | "mathematics";
  method: Method;
  choices?: readonly string[];
};

// Reviewed wording and layout revisions retain the check, case, response IDs and skill.
const revisions: Readonly<Partial<Record<string, PracticeRevision>>> = {
  C01: { current: 2, scope: "language", method: "choice", choices: ["plates", "loose"] },
  C05: { current: 2, scope: "mathematics", method: "number" },
  C07: { current: 2, scope: "mathematics", method: "choice", choices: ["yes", "no"] },
  C09: { current: 2, scope: "mathematics", method: "choice", choices: ["p", "q"] },
  C10: { current: 2, scope: "mathematics", method: "combined", choices: ["yes", "no"] },
  C11: { current: 3, scope: "language", method: "term" },
  C13: { current: 2, scope: "mathematics", method: "choice", choices: ["left", "right", "both", "neither"] },
  C15: { current: 2, scope: "language", method: "term" },
};

export function practiceRevision(cardId: string) {
  return Object.hasOwn(revisions, cardId) ? revisions[cardId] : undefined;
}

export function canUpgradePractice(cardId: string, previous: unknown, current: number) {
  const rule = practiceRevision(cardId);
  if (!rule) return false;
  if (previous === 1 && current === 2) return true;
  return rule.current === 3 && current === 3 && (previous === 1 || previous === 2);
}
