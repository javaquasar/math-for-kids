import type { BuildExercise, SplitExercise } from "../content/divisibility-lab";
import { matchesEvery, type Divisor } from "../math/divisibility";
import { digitChoices, fillDigits, inspectAssignments, inspectOrder, matchingDigits, numberChecks } from "../math/divisibility-lab";

export { numberChecks };

export function splitAnswer(q: SplitExercise) {
  const rows = digitChoices.map(digit => {
    const number = fillDigits(q.prompt, digit);
    const sets = number === null ? q.ds.map(divisor => ({ divisor, pass: false, checks: [] })) : numberChecks(q.ds, number);
    return { digit, number, sets };
  });
  const sets = q.ds.map((divisor, index) => ({ divisor, digits: rows.filter(row => row.sets[index].pass).map(row => row.digit) }));
  const joint = rows.filter(row => row.number !== null && row.sets.every(set => set.pass)).map(row => row.digit);
  return { sets, joint, rows };
}

export function assessSplit(q: SplitExercise, selected: readonly number[], divisor?: Divisor) {
  if (divisor !== undefined && !q.ds.includes(divisor)) return "invalid";
  if (!selected.length) return "empty";
  if (new Set(selected).size !== selected.length || selected.some(digit => !digitChoices.includes(digit))) return "invalid";
  const matches = matchingDigits(q.prompt, divisor === undefined ? q.ds : [divisor]);
  if (selected.some(digit => !matches.includes(digit))) return "extra";
  return selected.length === matches.length ? "right" : "missing";
}

export function buildAnswer(q: BuildExercise) {
  const answer = inspectAssignments(q.tiles, q.ds);
  return { ...answer, witness: q.goal === "largest" ? answer.maximum : answer.minimum };
}

export function buildChecks(q: BuildExercise, order: readonly number[]) {
  const placement = inspectOrder(q.tiles, order);
  return placement.kind === "complete" ? numberChecks(q.ds, placement.number) : null;
}

export function assessBuild(q: BuildExercise, order: readonly number[], impossible = false) {
  if (impossible) return buildAnswer(q).passing === 0 ? "right" : "possible";
  const placement = inspectOrder(q.tiles, order);
  if (placement.kind !== "complete") return placement.kind;
  if (!matchesEvery(placement.number, q.ds)) return "wrong";
  if (q.goal === "any") return "right";
  return placement.number === buildAnswer(q).witness ? "right" : "not-extreme";
}
