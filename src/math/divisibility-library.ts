import { checkRule, suffixLength, testsFor, type Divisor } from "./divisibility";

type Scene =
  { kind: "ending"; prefix: string; tail: string; unit: number } |
  { kind: "add"; digits: string[] } |
  { kind: "alternating"; first: string[]; other: string[] } |
  { kind: "double"; prefix: string; last: string };

function ruleScene(number: number, divisor: Divisor): Scene {
  const digits = [...String(number)];
  const width = suffixLength(divisor);
  if (width) return {
    kind: "ending", prefix: digits.slice(0, -width).join(""), tail: digits.slice(-width).join(""), unit: 10 ** width,
  };
  if (divisor === 11) return {
    kind: "alternating", first: digits.filter((_, i) => i % 2 === 0), other: digits.filter((_, i) => i % 2 !== 0),
  };
  if (divisor === 7) return { kind: "double", prefix: digits.slice(0, -1).join(""), last: digits.at(-1)! };
  return { kind: "add", digits };
}

export function inspectLibrary(number: number, divisor: Divisor) {
  const tests = testsFor(divisor).map(part => ({
    ...checkRule(number, part),
    scene: ruleScene(number, part),
  }));
  return { number, divisor, pass: tests.every(test => test.pass), tests };
}
