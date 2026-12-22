import { groupFacts } from "./divisibility-groups";

type Pair = readonly [number, number];
export type DivisorConditions = { kind: "divisors"; values: Pair };
export type IntervalConditions = {
  kind: "interval";
  sizes: Pair;
  offsets: Pair;
  range: Pair;
  request: "all" | "least" | "greatest";
};
export type Conditions = DivisorConditions | IntervalConditions;

const integers = (start: number, end: number) =>
  Array.from({ length: end - start + 1 }, (_, index) => start + index);

function inspect(total: number, size: number, required: number) {
  const { full, loose } = groupFacts(total, size);
  return {
    size, required, loose, total, passes: loose === required,
    equation: `${total} = ${size} × ${full} + ${loose}`,
  };
}

export function inspectConditions(item: Conditions, candidate: number) {
  if (!Number.isSafeInteger(candidate) || candidate < 0) {
    return { candidate, inRange: false, checks: [], passes: false };
  }
  const inRange = item.kind === "divisors" ? candidate >= 1
    : candidate >= item.range[0] && candidate <= item.range[1];
  const checks = item.kind === "divisors" ? (candidate > 0 ? item.values.map(value => inspect(value, candidate, 0)) : [])
    : item.sizes.map((size, index) => inspect(candidate, size, item.offsets[index]));
  return { candidate, inRange, checks, passes: inRange && checks.every(check => check.passes) };
}

export function conditionsWork(item: Conditions) {
  const [start, end] = item.kind === "divisors" ? [1, Math.min(...item.values)] : item.range;
  const candidates = integers(start, end);
  const rows = candidates.map(candidate => inspectConditions(item, candidate));
  const common = rows.filter(row => row.passes).map(row => row.candidate);
  const answers = item.kind === "divisors" || item.request === "all" ? common
    : item.request === "least" ? common.slice(0, 1) : common.slice(-1);
  // For the interval proof, the first check identifies every possible candidate for the second check.
  const inspection = item.kind === "divisors" ? rows : rows.filter(row => row.checks[0].passes);
  return { answers, common, inspection, divisorBound: item.kind === "divisors" ? end : undefined };
}

export function incompatibleParity(item: Conditions) {
  return item.kind === "interval" && item.sizes.every(size => size % 2 === 0)
    && item.offsets[0] % 2 !== item.offsets[1] % 2;
}
