export type ImplicationRules = {
  hypotheses: readonly number[];
  conclusion: number;
};

function greatestSharedDivisor(a: number, b: number): number {
  while (b) [a, b] = [b, a % b];
  return a;
}

function sharedStep(numbers: readonly number[]) {
  return numbers.reduce((a, b) => a / greatestSharedDivisor(a, b) * b, 1);
}

export function implication(item: ImplicationRules) {
  const period = sharedStep(item.hypotheses);
  const witness = sharedStep([period, item.conclusion]);
  const counterexample = witness === period ? null : period;
  return { kind: counterexample === null ? "always" as const : "sometimes" as const, period, witness, counterexample };
}

export function positiveExample(value: string) {
  const text = value.trim();
  if (!/^\d+$/.test(text)) return null;
  const number = Number(text);
  return number > 0 && Number.isSafeInteger(number) ? number : null;
}

export function implicationChecks(item: ImplicationRules, number: number) {
  const check = (divisor: number) => {
    const quotient = Math.floor(number / divisor);
    const difference = number - quotient * divisor;
    return {
      divisor, pass: difference === 0,
      equation: number + " = " + quotient + " × " + divisor + (difference ? " + " + difference : ""),
    };
  };
  return { hypotheses: item.hypotheses.map(check), conclusion: check(item.conclusion) };
}
