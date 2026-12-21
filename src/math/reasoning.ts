import type { Divisor } from "./divisibility";
import { digitChoices, fillDigits, matchingDigits } from "./divisibility-lab";

// Over a full cycle of d consecutive tens every attainable residue occurs.
// Starting at one ten also covers a final zero without using zero as a witness.
export function classified(last: number, divisor: Divisor) {
  const tests = Array.from({ length: divisor }, (_, i) => (10 * (i + 1) + last) % divisor === 0);
  return tests.every(Boolean) ? 0 : tests.some(Boolean) ? 1 : 2;
}

export function completedDigits(pattern: string, divisor: Divisor) {
  return matchingDigits(pattern, [divisor]);
}

export function auditDigits(pattern: string, divisor: Divisor) {
  return digitChoices.map(digit => {
    const number = fillDigits(pattern, digit);
    return { digit, number, pass: number !== null && number % divisor === 0 };
  });
}

export function divisionLine(n: number, divisor: Divisor) {
  const rest = n % divisor;
  return { pass: rest === 0, number: n, divisor,
    equation: n + " = " + Math.floor(n / divisor) + " × " + divisor + (rest ? " + " + rest : "") };
}
