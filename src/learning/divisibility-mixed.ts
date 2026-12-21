import type { MixedExercise } from "../content/divisibility-mixed";
import { numberChecks } from "../math/divisibility-lab";

export { ruleContrast } from "../math/divisibility-mixed";

export function mixedRows(q: MixedExercise) {
  return numberChecks(q.options, q.number);
}

export function gradeMixed(q: MixedExercise, selected: readonly number[], rule: number | null) {
  if (!selected.length) return "empty";
  const correct = new Set<number>(mixedRows(q).filter(row => row.pass).map(row => row.divisor));
  if (new Set(selected).size !== selected.length || selected.some(divisor => !correct.has(divisor))) return "extra";
  if (selected.length !== correct.size) return "missing";
  return rule === q.target ? "right" : "rule";
}
