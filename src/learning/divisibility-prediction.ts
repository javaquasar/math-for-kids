import { checkRule, testsFor, type Divisor } from "../math/divisibility";

export function explain(number: number, d: Divisor, answer: boolean) {
  const checks = testsFor(d).map(test => checkRule(number, test));
  const pass = checks.every(c => c.pass);
  return { checks, pass, correct: answer === pass };
}
