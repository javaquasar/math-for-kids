import { testsFor, throughNextMultiple, type Divisor } from "./divisibility";

// A nearby multiple or one passing part of a compound rule can look convincing.
export function isNearMiss(number: number, divisor: Divisor) {
  const rest = number % divisor;
  return rest !== 0 && (rest === 1 || rest === divisor - 1 || testsFor(divisor).some(test => number % test === 0));
}

export function ruleContrast(target: Divisor, other: Divisor) {
  if (target === other) throw new RangeError("Choose two different divisibility rules");
  const [passes, fails] = target < other ? [target, other] : [other, target];
  // Rule 8 needs a three-digit ending. Four-digit witnesses stay separate from the assessed cards.
  const minimum = target === 8 || other === 8 ? 1000 : 10;
  const first = throughNextMultiple(minimum, [passes]);
  // The larger divisor cannot divide two multiples that differ by the smaller divisor.
  return { number: first % fails === 0 ? first + passes : first, passes, fails };
}
