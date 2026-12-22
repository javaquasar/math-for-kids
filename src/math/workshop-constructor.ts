import { checkRule, matchesEvery, type Divisor } from "./divisibility";

export type ConstructorRules = {
  length: number;
  allowed: readonly number[];
  required: readonly number[];
  divisors: readonly Divisor[];
};

export function constructorNumber(digits: readonly number[]) {
  return Number(digits.join(""));
}

export function inspectConstructor(rules: ConstructorRules, digits: readonly number[]) {
  const number = constructorNumber(digits);
  const complete = digits.length === rules.length;
  const permitted = digits.every(digit => rules.allowed.includes(digit));
  const leading = digits[0] === 0;
  const needs = rules.required.filter(digit => !digits.includes(digit));
  const failed = complete && permitted && !leading
    ? rules.divisors.filter(divisor => !checkRule(number, divisor).pass) : [];
  return { number, complete, permitted, leading, needs, failed };
}

export function constructorSolutions(rules: ConstructorRules) {
  const solutions: number[] = [];
  if (rules.length < 1 || !rules.divisors.length) return solutions;
  const allowed = [...new Set(rules.allowed)].sort((a, b) => a - b);
  function visit(digits: number[]) {
    if (digits.length === rules.length) {
      const number = constructorNumber(digits);
      if (rules.required.every(digit => digits.includes(digit)) && matchesEvery(number, rules.divisors)) {
        solutions.push(number);
      }
      return;
    }
    for (const digit of allowed) {
      if (digit || digits.length) visit([...digits, digit]);
    }
  }
  visit([]);
  return solutions;
}

export function constructorWork(rules: ConstructorRules, solutions: readonly number[]) {
  return solutions.map(number => ({ number, tests: rules.divisors.map(divisor => checkRule(number, divisor)) }));
}
