import type { SolutionExercise } from "../content/divisibility-solutions";
import type { Divisor } from "../math/divisibility";
import { solutionRows } from "../math/divisibility-solutions";

export type SolutionGrade =
  | { status: "right" | "empty" | "missing" | "notEmpty" | "conflict" }
  | { status: "duplicate" | "range" | "ending"; value: number; divisor?: never }
  | { status: "divisor"; value: number; divisor: Divisor };

export function gradeSolutions(q: SolutionExercise, values: readonly number[], none: boolean): SolutionGrade {
  if (none && values.length) return { status: "conflict" };
  if (!none && !values.length) return { status: "empty" };

  const rows = solutionRows(q.low, q.high, q.digit, q.divisors);
  const required = rows.filter(row => row.pass).length;
  if (none) return { status: required === 0 ? "right" : "notEmpty" };

  const seen = new Set<number>();
  for (const value of values) {
    if (seen.has(value)) return { status: "duplicate", value };
    if (!Number.isSafeInteger(value) || value < q.low || value > q.high) return { status: "range", value };
    const row = rows.find(candidate => candidate.number === value);
    if (!row) return { status: "ending", value };
    const failed = row.tests.indexOf(false);
    if (failed >= 0) return { status: "divisor", value, divisor: q.divisors[failed] };
    seen.add(value);
  }
  return { status: seen.size === required ? "right" : "missing" };
}
