export const divisors = [2, 5, 10, 3, 9, 4, 25, 50, 100, 8, 6, 12, 15, 20, 7, 11] as const;
export type Divisor = typeof divisors[number];

export function matchesEvery(n: number, ds: readonly Divisor[]) {
  return ds.every(d => n % d === 0);
}

const parts: Partial<Record<Divisor, Divisor[]>> = { 6: [2, 3], 12: [3, 4], 15: [3, 5], 20: [4, 5] };
export function testsFor(d: Divisor) {
  return parts[d] ?? [d];
}

export function suffixLength(divisor: Divisor) {
  if (divisor === 8) return 3;
  if ([2, 5, 10].includes(divisor)) return 1;
  return [4, 25, 50, 100].includes(divisor) ? 2 : 0;
}

export type RuleCheck = { divisor: Divisor; work: string; pass: boolean };

export function checkRule(n: number, divisor: Divisor): RuleCheck {
  if (!Number.isSafeInteger(n) || n < 0 || !divisors.includes(divisor)) throw new RangeError("Invalid divisibility check");
  const factors = parts[divisor];
  if (factors) {
    const checks = factors.map(d => checkRule(n, d));
    return { divisor, work: checks.map(c => c.work).join(" · "), pass: checks.every(c => c.pass) };
  }
  const figures = Array.from(String(n), Number);
  const check = (value: number, step: string) => {
    const rest = value % divisor;
    const equality = value + " = " + Math.floor(value / divisor) + " × " + divisor + (rest ? " + " + rest : "");
    const work = step === String(value) ? equality : step + " → " + equality;
    return { divisor, work, pass: rest === 0 };
  };
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
  if (divisor === 3 || divisor === 9) {
    const total = sum(figures);
    return check(total, figures.join(" + ") + " = " + total);
  }
  if (divisor === 11) {
    const a = figures.filter((_, i) => i % 2 === 0);
    const b = figures.filter((_, i) => i % 2 === 1);
    const delta = Math.abs(sum(a) - sum(b));
    const groups = sum(a) >= sum(b) ? [a, b] : [b, a];
    return check(delta, groups.map(xs => "(" + (xs.join(" + ") || "0") + ")").join(" − ") + " = " + delta);
  }
  if (divisor === 7) {
    const steps: string[] = [];
    let value = n;
    while (value >= 100) {
      const prefix = Math.floor(value / 10);
      const last = value % 10;
      value = Math.abs(prefix - 2 * last);
      const doubled = "2 × " + last;
      const difference = prefix >= 2 * last ? prefix + " − " + doubled : doubled + " − " + prefix;
      steps.push(difference + " = " + value);
    }
    return check(value, steps.join(" → ") || String(value));
  }
  const length = suffixLength(divisor);
  const tail = String(n).slice(-length);
  return check(Number(tail), tail);
}

export function throughNextMultiple(n: number, ds: readonly Divisor[]) {
  if (!Number.isSafeInteger(n) || n < 0 || !ds.length || ds.some(d => !divisors.includes(d))) {
    throw new RangeError("Invalid multiple search");
  }
  let target = n;
  while (!matchesEvery(target, ds)) {
    if (!Number.isSafeInteger(++target)) throw new RangeError("Multiple out of range");
  }
  return target;
}
