import type { Divisor } from "./divisibility";
import { legalAssignments } from "./divisibility-lab";

type Side = { digits: number[]; sum: number };
type Pair = [Side, Side];
type ProofGroup = { key: string; numbers: number[] } & (
  { kind: "eleven"; sides: Pair; difference: number } |
  { kind: "seven"; remainder: number } |
  { kind: "rule"; divisor: Divisor }
);

function alternatingSides(number: number): Pair {
  const digits = [...String(number)].map(Number);
  const side = (parity: number): Side => {
    const places = digits.filter((_, i) => i % 2 === parity).sort((a, b) => a - b);
    return { digits: places, sum: places.reduce((sum, digit) => sum + digit, 0) };
  };
  const first = side(0);
  const second = side(1);
  // Swapping the two place groups can only change the sign of their difference.
  return first.sum > second.sum || first.sum === second.sum && first.digits.join() > second.digits.join()
    ? [first, second]
    : [second, first];
}

function classify(number: number, ds: readonly Divisor[]): ProofGroup {
  const failed = ds.find(divisor => number % divisor !== 0);
  if (failed === undefined) throw new RangeError("The tiles have a solution");
  if (ds.length === 1 && failed === 11) {
    const sides = alternatingSides(number);
    const difference = sides[0].sum - sides[1].sum;
    return { kind: "eleven", key: sides.map(side => side.digits.join()).join("|"), sides, difference, numbers: [] };
  }
  if (ds.length === 1 && failed === 7) {
    const remainder = number % 7;
    return { kind: "seven", key: String(remainder), remainder, numbers: [] };
  }
  return { kind: "rule", key: String(failed), divisor: failed, numbers: [] };
}

export function inspectImpossibleBuild(tiles: readonly number[], ds: readonly Divisor[]) {
  const groups = new Map<string, ProofGroup>();
  for (const number of legalAssignments(tiles)) {
    const entry = classify(number, ds);
    const existing = groups.get(entry.key);
    if (existing) existing.numbers.push(number);
    else {
      entry.numbers.push(number);
      groups.set(entry.key, entry);
    }
  }
  const rank = (group: ProofGroup) => group.kind === "eleven" ? -group.difference
    : group.kind === "seven" ? group.remainder : ds.indexOf(group.divisor);
  return [...groups.values()].sort((a, b) => rank(a) - rank(b));
}
