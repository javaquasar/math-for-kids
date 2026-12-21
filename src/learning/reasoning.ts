import { classifications, completions, counters, type Counter, type ReasonMode } from "../content/reasoning";
import { classified, completedDigits } from "../math/reasoning";
import { matchesEvery } from "../math/divisibility";
import { assessArgument, argumentAnswer } from "./reasoning-arguments";

export type Response = { choice: number | null; reason: number | null; digits: number[]; input: string };
export const initialResponse: Response = { choice: null, reason: null, digits: [], input: "" };

export function counterVerdict(q: Counter, input: string) {
  if (!input) return "empty";
  if (!/^[1-9][0-9]{0,5}$/.test(input)) return "format";
  const n = Number(input);
  if (!matchesEvery(n, q.given)) return "premise";
  return matchesEvery(n, [q.claim]) ? "confirms" : "right";
}

export function solvedResponse(mode: ReasonMode, i: number): Response {
  if (mode === "counter") return { ...initialResponse, input: String(counters[i].example) };
  if (mode === "complete") {
    const { pattern, divisor, reason } = completions[i];
    return { ...initialResponse, digits: completedDigits(pattern, divisor), reason };
  }
  if (mode === "classify") {
    const { last, divisor, order } = classifications[i];
    const choice = classified(last, divisor);
    return { ...initialResponse, choice, reason: order.indexOf(choice === 1 ? "testPair" : "testTen") };
  }
  return { ...initialResponse, ...argumentAnswer(mode, i) };
}

export function gradeReason(mode: ReasonMode, i: number, response: Response) {
  const { choice, reason, digits, input } = response;
  if (mode === "counter") return counterVerdict(counters[i], input);
  if (reason === null) return "empty";
  if (mode === "mistake" || mode === "method") return assessArgument(mode, i, choice, reason);
  const expected = solvedResponse(mode, i);
  if (mode === "classify") {
    if (choice === null) return "empty";
    if (choice !== expected.choice) return "choice";
  } else {
    if (!digits.length) return "empty";
    if (new Set(digits).size !== digits.length || digits.some(n => !expected.digits.includes(n))) return "extra";
    if (digits.length !== expected.digits.length) return "missing";
  }
  return reason === expected.reason ? "right" : "reason";
}
