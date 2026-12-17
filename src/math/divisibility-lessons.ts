import { checkRule, suffixLength, testsFor, type Divisor } from "./divisibility";
import { illustrations } from "../content/divisibility-lessons";

export function prediction(d: Divisor, index: number) {
  return illustrations[d][1 + index % 4];
}

export function demonstration(d: Divisor) {
  const [number] = illustrations[d];
  const digits = String(number);
  const width = suffixLength(d);
  const [a, b] = testsFor(d);
  const common = { number, checks: testsFor(d).map(test => checkRule(number, test)) };
  const tiles = (labels: string[], split: number) => Array.from(digits, (digit, i) => ({
    digit, label: labels[i], marked: split ? i >= digits.length - split : i % 2 === 1,
  }));

  if (width) {
    const unit = 10 ** width;
    const tail = digits.slice(-width);
    return { ...common, kind: "ending" as const, unit, tail,
      tiles: tiles([], width),
      steps: [`${number} = ${digits.slice(0, -width)} × ${unit} + ${Number(tail)}`, `${unit} = ${unit / d} × ${d}`] };
  }
  if (b) {
    return { ...common, kind: "pair" as const, a, b,
      tiles: tiles([], 4), steps: [`${number} = ${number / a} × ${a}`, `${number} = ${number / b} × ${b}`, `${a} × ${b} = ${d}`] };
  }
  if (d === 7) {
    const last = number % 10;
    const prefix = Math.floor(number / 10);
    const difference = prefix - 2 * last;
    return { ...common, kind: "seven" as const, last, tiles: tiles([], 1),
      steps: [`${number} − 21 × ${last} = ${10 * difference}`,
        `${10 * difference} = 10 × (${prefix} − 2 × ${last})`, `${prefix} − 2 × ${last} = ${difference}`] };
  }
  const alternating = d === 11;
  const labels = Array.from(digits, (_, i) => alternating && i % 2 === 0 ? "−" : "+");
  const steps = labels.slice(0, -1).map((sign, i) => {
    const place = 10 ** (digits.length - i - 1);
    return `${place} = ${place + (sign === "+" ? -1 : 1)} ${sign} 1`;
  });
  return { ...common, kind: alternating ? "eleven" as const : "sum" as const,
    tiles: tiles(labels, alternating ? 0 : 4), steps };
}
