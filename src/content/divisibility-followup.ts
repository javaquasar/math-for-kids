import { illustrations } from "./divisibility-lessons";
import type { MixedExercise } from "./divisibility-mixed";
import { matchesEvery, type Divisor } from "../math/divisibility";
import { findFollowUpNumber } from "../math/divisibility-followup";
import { ruleContrast } from "../math/divisibility-mixed";

export type FollowUp = {
  kind: "missing" | "extra" | "rule";
  number: number;
  options: readonly Divisor[];
};

const lessonNumbers = new Set<number>(Object.values(illustrations).flat());

export function selectionFollowUp(q: MixedExercise, kind: "missing" | "extra", selected: readonly Divisor[]): FollowUp | null {
  const original = q.options.filter(divisor => matchesEvery(q.number, [divisor]));
  const wantsMatch = kind === "missing";
  const focus = wantsMatch
    ? original.filter(divisor => !selected.includes(divisor))
    : selected.filter(divisor => !original.includes(divisor));
  const number = findFollowUpNumber(q.number, lessonNumbers, candidate => {
    if (!focus.some(divisor => matchesEvery(candidate, [divisor]) === wantsMatch)) return null;
    const matches = q.options.filter(divisor => matchesEvery(candidate, [divisor]));
    if (!matches.length || matches.length === q.options.length) return null;
    return matches.length !== original.length || matches.some(divisor => !original.includes(divisor))
      ? "preferred"
      : "acceptable";
  });
  return number === null ? null : { kind, number, options: q.options };
}

export function ruleFollowUp(q: MixedExercise, chosen: Divisor): FollowUp | null {
  const options = [q.target, chosen] as const;
  const hint = ruleContrast(...options).number;
  const number = findFollowUpNumber(q.number, lessonNumbers, candidate => {
    if (candidate === hint || matchesEvery(candidate, [q.target]) === matchesEvery(candidate, [chosen])) return null;
    return "preferred";
  });
  return number === null ? null : { kind: "rule", number, options };
}
