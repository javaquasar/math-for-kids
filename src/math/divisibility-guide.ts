import type { Divisor } from "./divisibility-divisors";
import { suffixLength } from "./divisibility";
import { groupFacts } from "./divisibility-groups";
import { numberChecks } from "./divisibility-lab";

export type GuideDivisor = Divisor | 1;

export function parseGuideNumber(input: string) {
  const clean = input.trim();
  return /^\d{1,12}$/.test(clean) ? Number(clean) : null;
}

type DigitGroup = "plain" | "first" | "second";
type HighlightMethod = "plain" | "ending" | "sum" | "seven" | "eleven";

function digitView(number: number, divisor: GuideDivisor) {
  const width = divisor === 1 ? 0 : suffixLength(divisor);
  const digits = String(number).padStart(width, "0");
  const method: HighlightMethod = width ? "ending" : divisor === 7 && number >= 100 ? "seven" : divisor === 11 ? "eleven"
    : divisor === 3 || divisor === 9 ? "sum" : "plain";

  function group(position: number): DigitGroup {
    switch (method) {
      case "ending": return position >= digits.length - width ? "first" : "plain";
      case "sum": return "first";
      case "seven": return position === digits.length - 1 ? "first" : "plain";
      case "eleven": return position % 2 === 0 ? "first" : "second";
      case "plain": return "plain";
    }
  }

  return { method, tiles: Array.from(digits, (digit, position) => ({ digit, group: group(position) })) };
}

export function guideExactDivision(number: number, divisor: number) {
  const { full, loose } = groupFacts(number, divisor);
  return { work: `${number} = ${full} × ${divisor} + ${loose}`, pass: loose === 0 };
}

export function guideProof(number: number, divisor: GuideDivisor) {
  if (divisor === 1) {
    const test = { divisor, ...guideExactDivision(number, divisor), digits: digitView(number, divisor) };
    return { divisor, pass: test.pass, checks: [test] };
  }
  const [result] = numberChecks([divisor], number);
  return { ...result, checks: result.checks.map(test => ({ ...test, digits: digitView(number, test.divisor) })) };
}

export type GuideProof = ReturnType<typeof guideProof>;

export function guideShownDivision(number: number, check: GuideProof["checks"][number]) {
  const { divisor, digits } = check;
  if (divisor > 6) return null;
  // The worked equation divides the displayed suffix or digit sum, when used.
  const total = digits.method === "ending" ? Number(digits.tiles.filter(tile => tile.group === "first")
    .map(tile => tile.digit).join(""))
    : digits.method === "sum" ? digits.tiles.reduce((sum, tile) => sum + Number(tile.digit), 0)
      : number;
  return total <= 24 ? { total, plates: divisor } : null;
}

export function guideSelection(number: number, divisors: readonly GuideDivisor[]) {
  const proofs = divisors.map(divisor => guideProof(number, divisor));
  return {
    proofs,
    pass: proofs.every(proof => proof.pass),
    showsDigitSum: proofs.some(proof => proof.checks.some(check => check.digits.method === "sum")),
  };
}
