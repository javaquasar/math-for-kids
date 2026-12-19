import { checkRule, matchesEvery, suffixLength, testsFor, type Divisor } from "./divisibility";

export const digitChoices = Array.from({ length: 10 }, (_, digit) => digit);

export function numberChecks(ds: readonly Divisor[], number: number) {
  return ds.map(divisor => {
    const checks = testsFor(divisor).map(test => checkRule(number, test));
    return { divisor, pass: checks.every(check => check.pass), checks };
  });
}

export function fillDigits(prompt: string, digit: number) {
  return prompt.startsWith("?") && digit === 0 ? null : Number(prompt.replaceAll("?", String(digit)));
}

export function matchingDigits(prompt: string, ds: readonly Divisor[]) {
  return digitChoices.filter(digit => {
    const number = fillDigits(prompt, digit);
    return number !== null && matchesEvery(number, ds);
  });
}

// A depth-first walk in digit order lists each distinct number once and skips leading zero.
export function* legalAssignments(tiles: readonly number[]) {
  if (tiles.length < 4 || tiles.length > 6 || tiles.some(digit => !digitChoices.includes(digit))) {
    throw new RangeError("Use four to six digit tiles");
  }
  const counts = digitChoices.map(() => 0);
  for (const digit of tiles) counts[digit]++;
  function* walk(remaining: number, number: number): Generator<number> {
    if (!remaining) {
      yield number;
      return;
    }
    for (let digit = remaining === tiles.length ? 1 : 0; digit < counts.length; digit++) {
      if (!counts[digit]) continue;
      counts[digit]--;
      yield* walk(remaining - 1, number * 10 + digit);
      counts[digit]++;
    }
  }
  yield* walk(tiles.length, 0);
}

export function hasAssignment(tiles: readonly number[], ds: readonly Divisor[]) {
  for (const number of legalAssignments(tiles)) {
    if (matchesEvery(number, ds)) return true;
  }
  return false;
}

export function inspectAssignments(tiles: readonly number[], ds: readonly Divisor[]) {
  const legal = [...legalAssignments(tiles)];
  let passing = legal;
  const filters = ds.map(divisor => {
    passing = passing.filter(number => number % divisor === 0);
    return { divisor, passing: passing.length };
  });
  const endings = [...new Set(tiles)].sort((a, b) => a - b).map(digit => ({
    digit,
    legal: legal.filter(number => number % 10 === digit).length,
    passing: passing.filter(number => number % 10 === digit).length,
  }));
  return { legal: legal.length, passing: passing.length, filters, endings,
    minimum: passing[0] ?? null, maximum: passing.at(-1) ?? null };
}

export function inspectOrder(tiles: readonly number[], order: readonly number[]) {
  if (!order.length) return { kind: "empty" } as const;
  if (order.length > tiles.length || order.some(index => !Number.isInteger(index) || index < 0 || index >= tiles.length)) {
    return { kind: "invalid" } as const;
  }
  if (new Set(order).size !== order.length) return { kind: "duplicate" } as const;
  if (tiles[order[0]] === 0) return { kind: "leading-zero" } as const;
  if (order.length < tiles.length) return { kind: "partial" } as const;
  return { kind: "complete", number: order.reduce((value, index) => value * 10 + tiles[index], 0) } as const;
}

// Short reasons for impossible tasks. Do not blame an individual test when
// each could pass separately and only the combination fails.
export function blockingRule(tiles: readonly number[], ds: readonly Divisor[]) {
  const tests = [...new Set(ds.flatMap(testsFor))];
  const total = tiles.reduce((a, b) => a + b, 0);
  for (const divisor of tests) {
    if ((divisor === 3 || divisor === 9) && total % divisor !== 0) {
      return { kind: "total" as const, divisor, work: tiles.join(" + ") + " = " + total };
    }
  }
  for (const divisor of tests) {
    const width = suffixLength(divisor);
    if (!width || hasAssignment(tiles, [divisor])) continue;
    const tails = new Set<string>();
    for (const n of legalAssignments(tiles)) tails.add(String(n).slice(-width));
    return { kind: "ending" as const, divisor, work: tails.size <= 12 ? [...tails].sort().join(", ") : "" };
  }
  return null;
}
