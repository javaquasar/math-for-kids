import { ruleFollowUp, selectionFollowUp, type FollowUp } from "../content/divisibility-followup";
import type { MixedExercise } from "../content/divisibility-mixed";
import type { Divisor } from "../math/divisibility";
import { numberChecks } from "../math/divisibility-lab";
import { gradeMixed } from "./divisibility-mixed";

export type { FollowUp } from "../content/divisibility-followup";

export function followUpFor(q: MixedExercise, selected: readonly Divisor[], rule: Divisor | null): FollowUp | null {
  if (rule === null || !q.rules.includes(rule)) return null;
  if (new Set(selected).size !== selected.length || selected.some(divisor => !q.options.includes(divisor))) return null;

  const grade = gradeMixed(q, selected, rule);
  if (grade === "missing" || grade === "extra") return selectionFollowUp(q, grade, selected);
  if (grade === "rule") return ruleFollowUp(q, rule);
  return null;
}

export function gradeFollowUp(
  q: FollowUp,
  selected: readonly Divisor[],
  answers: Partial<Record<Divisor, boolean>>,
): "empty" | "missing" | "extra" | "compare" | "right" {
  if (q.kind === "rule") {
    if (q.options.some(divisor => typeof answers[divisor] !== "boolean")) return "empty";
    return numberChecks(q.options, q.number).every(row => answers[row.divisor] === row.pass) ? "right" : "compare";
  }
  if (!selected.length) return "empty";
  const correct = numberChecks(q.options, q.number).filter(row => row.pass).map(row => row.divisor);
  if (new Set(selected).size !== selected.length || selected.some(divisor => !correct.includes(divisor))) return "extra";
  return selected.length === correct.length ? "right" : "missing";
}
