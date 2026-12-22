import type { MissingDigitsCase } from "../content/workshop-missing-digits";
import { checkRule } from "../math/divisibility";
import { candidateWithBlanks, missingDigitSolutions, startsWithBlank } from "../math/workshop-missing-digits";

type Notice = { kind: "both" | "leading" | "pending" } | { kind: "repeated" | "added"; number: number };
type MissingDigitsResult = { kind: "open" | "missing" | "extra" | "right"; missing: number; excluded: number[] };
export type MissingDigitsDraft = {
  first: string;
  second: string;
  answers: number[];
  empty: boolean;
  hint: boolean;
  phase: "open" | "checked" | "worked";
  notice?: Notice;
};

export const initialMissingDigits: MissingDigitsDraft = {
  first: "", second: "", answers: [], empty: false, hint: false, phase: "open",
};

export function addMissingDigits(item: MissingDigitsCase, draft: MissingDigitsDraft): MissingDigitsDraft {
  if (startsWithBlank(item.mask) && draft.first === "0") return { ...draft, notice: { kind: "leading" } };
  const number = candidateWithBlanks(item.mask, draft.first, draft.second);
  if (number === null) return { ...draft, notice: { kind: "both" } };
  if (draft.answers.includes(number)) return { ...draft, notice: { kind: "repeated", number } };
  return {
    ...draft, first: "", second: "", phase: "open", empty: false,
    answers: [...draft.answers, number].sort((a, b) => a - b),
    notice: { kind: "added", number },
  };
}

export function submitMissingDigits(draft: MissingDigitsDraft): MissingDigitsDraft {
  if (draft.first || draft.second) return { ...draft, phase: "open", notice: { kind: "pending" } };
  return { ...draft, phase: "checked", notice: undefined };
}

export function checkMissingDigits(item: MissingDigitsCase, draft: Pick<MissingDigitsDraft, "answers" | "empty">): MissingDigitsResult {
  const solutions = missingDigitSolutions(item.mask, item.divisors);
  const excluded = draft.answers.filter(number => !solutions.includes(number));
  const missing = solutions.filter(number => !draft.answers.includes(number)).length;
  const kind = !draft.answers.length && !draft.empty ? "open"
    : excluded.length ? "extra" : missing ? "missing" : "right";
  return { kind, missing, excluded };
}

export function missingDigitsFailures(item: MissingDigitsCase, excluded: readonly number[]) {
  return excluded.map(number => ({
    number,
    divisors: item.divisors.filter(divisor => !checkRule(number, divisor).pass),
  }));
}
