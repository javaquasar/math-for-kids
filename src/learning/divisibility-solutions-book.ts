import { solutionExercise } from "../content/divisibility-solutions";
import type { SolutionExercise } from "../content/divisibility-solutions";
import { workbookRounds } from "./divisibility-workbook";

export type SolutionDraft = {
  values: number[];
  input: string;
  none: boolean;
  checked: boolean;
  worked: boolean;
  adding: boolean;
};

export const blankSolutions: SolutionDraft = {
  values: [], input: "", none: false, checked: false, worked: false, adding: false,
};
export const solutionRounds = workbookRounds(blankSolutions, (seed, index) => {
  const q = solutionExercise(seed, index);
  return JSON.stringify([q.low, q.high, q.digit, [...q.divisors].sort()]);
});

type Bounds = Pick<SolutionExercise, "low" | "high">;

export function entryProblem({ input, values, adding }: SolutionDraft, q: Bounds) {
  if (!input && !adding) return null;
  if (input.length !== 4 || !/^[1-9][0-9]{3}$/.test(input)) return "format";
  const n = Number(input);
  if (n < q.low || n > q.high) return "range";
  return values.includes(n) ? "duplicate" : null;
}

// Check includes the last typed number. Never grade the saved list while an invalid entry is pending.
export function submitNumber(draft: SolutionDraft, action: "add" | "check", q: Bounds): SolutionDraft {
  const submitted = { ...draft, adding: action === "add", checked: true };
  if (entryProblem(submitted, q) || !draft.input) return submitted;
  return { ...draft, values: [...draft.values, Number(draft.input)], input: "", adding: false, checked: action === "check" };
}
