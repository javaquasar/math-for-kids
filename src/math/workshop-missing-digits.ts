import { checkRule, matchesEvery, type Divisor } from "./divisibility";

const digit = /^\d$/;
const template = /^(?=[1-9?])\d*\?\d*\?\d*$/;

export const startsWithBlank = (mask: string) => mask.startsWith("?");

export function candidateWithBlanks(mask: string, first: string, second: string): number | null {
  if (!template.test(mask) || !digit.test(first) || !digit.test(second) ||
      (startsWithBlank(mask) && first === "0")) return null;
  const number = Number(mask.replace("?", first).replace("?", second));
  return Number.isSafeInteger(number) ? number : null;
}

export function missingDigitSolutions(mask: string, divisors: readonly Divisor[]) {
  const solutions: number[] = [];
  if (!template.test(mask) || !divisors.length) return solutions;
  for (let first = Number(startsWithBlank(mask)); first <= 9; first += 1) {
    for (let second = 0; second <= 9; second += 1) {
      const number = candidateWithBlanks(mask, String(first), String(second));
      if (number !== null && matchesEvery(number, divisors)) solutions.push(number);
    }
  }
  return solutions;
}

export function missingDigitWork(mask: string, divisors: readonly Divisor[]) {
  return missingDigitSolutions(mask, divisors).map(number => ({
    number,
    tests: divisors.map(divisor => checkRule(number, divisor)),
  }));
}
