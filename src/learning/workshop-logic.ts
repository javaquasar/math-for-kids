import type { LogicCase, Reason } from "../content/workshop-logic";
import { implication, implicationChecks, positiveExample } from "../math/workshop-logic";

export type Decision = "always" | "sometimes";
export const decisions: readonly Decision[] = ["always", "sometimes"];

type LogicResult = { kind: "choice" | "change" | "needsReason" | "wrongReason" | "needsNumber" | "matches" }
  | { kind: "hypotheses"; divisors: number[] }
  | { kind: "right"; example?: number };

export type LogicDraft = {
  decision?: Decision;
  reason?: Reason;
  example: string;
  hint: boolean;
  phase: "open" | "checked" | "worked";
};

export const initialLogic: LogicDraft = { example: "", hint: false, phase: "open" };

export function checkLogic(item: LogicCase, draft: LogicDraft): LogicResult {
  const expected = implication(item);
  if (!draft.decision) return { kind: "choice" };
  if (draft.decision === "always") {
    if (!draft.reason || !item.reasons.includes(draft.reason)) return { kind: "needsReason" };
    if (expected.kind !== "always") return { kind: "change" };
    return { kind: draft.reason === item.correctReason ? "right" : "wrongReason" };
  }
  const example = positiveExample(draft.example);
  if (example === null) return { kind: "needsNumber" };
  const checks = implicationChecks(item, example);
  const failed = checks.hypotheses.filter(test => !test.pass).map(test => test.divisor);
  if (failed.length) return { kind: "hypotheses", divisors: failed };
  return checks.conclusion.pass ? { kind: "matches" } : { kind: "right", example };
}
