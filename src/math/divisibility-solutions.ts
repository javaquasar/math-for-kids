import { divisors, type Divisor } from "./divisibility";

export type SolutionRow = { number: number; tests: boolean[]; pass: boolean };

export function solutionRows(low: number, high: number, digit: number, selected: readonly Divisor[]): SolutionRow[] {
  if (!Number.isSafeInteger(low) || !Number.isSafeInteger(high) || low < 0 || high < low || high > 9999 ||
    !Number.isInteger(digit) || digit < 0 || digit > 9 || !selected.length ||
    new Set(selected).size !== selected.length || selected.some(divisor => !divisors.includes(divisor))) {
    throw new RangeError("Unknown interval, ending or divisibility tests");
  }
  const first = low + (digit - low % 10 + 10) % 10;
  const rows: SolutionRow[] = [];
  for (let number = first; number <= high; number += 10) {
    const tests = selected.map(divisor => number % divisor === 0);
    rows.push({ number, tests, pass: tests.every(Boolean) });
  }
  return rows;
}

/** Compare the divisor tests alone. A required last digit can impose further restrictions. */
export function testRelation(selected: readonly Divisor[]) {
  for (const stronger of selected) {
    const implied = selected.find(d => d !== stronger && stronger % d === 0);
    if (implied) return { kind: "overlap" as const, stronger, implied, times: stronger / implied };
  }
  return { kind: "independent" as const };
}
