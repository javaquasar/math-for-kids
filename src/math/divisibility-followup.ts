import { suffixLength } from "./divisibility";
import { divisionLine } from "./reasoning";
import type { numberChecks } from "./divisibility-lab";

export function findFollowUpNumber(
  source: number,
  excluded: ReadonlySet<number>,
  assess: (candidate: number) => "acceptable" | "preferred" | null,
) {
  let fallback: number | null = null;
  // D6 rounds stop below the 9xxx band, so it is the first place to look for a new example.
  for (const [low, count] of [[9000, 1000], [1000, 8000]]) {
    const start = (source * 31 + 17) % count;
    for (let offset = 0; offset < count; offset++) {
      const candidate = low + (start + offset) % count;
      if (candidate === source || excluded.has(candidate)) continue;
      const fit = assess(candidate);
      if (fit === "preferred") return candidate;
      if (fit === "acceptable") fallback ??= candidate;
    }
  }
  return fallback;
}

// A rule comparison always has one passing and one failing test. Highlight the
// condition that separates them, including when one rule contains the other.
export function contrastChecks(number: number, rows: ReturnType<typeof numberChecks>) {
  const [a, b] = rows;
  const shared = a.checks.find(test => b.checks.some(other => other.divisor === test.divisor));
  const decisions = rows.map(row => {
    const failed = row.checks.find(test => !test.pass);
    const distinct = row.checks.filter(test => test.divisor !== shared?.divisor);
    const needed = failed ? [failed] : distinct.length ? distinct : row.checks;
    const reasons = needed.map(test => {
      const width = suffixLength(test.divisor);
      return {
        test,
        value: width ? String(number).slice(-width) : String(number),
        equation: width ? undefined : divisionLine(number, test.divisor).equation,
      };
    });
    return { ...row, reasons };
  });
  return { shared, decisions };
}
