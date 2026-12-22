import type { ConstructorCase } from "../content/workshop-constructor";
import { constructorSolutions, inspectConstructor } from "../math/workshop-constructor";
import type { Divisor } from "../math/divisibility";

type Notice = { kind: "leading" | "full" | "incomplete" } | { kind: "added" | "duplicate"; number: number };
type Result = { kind: "incomplete" | "leading" | "emptyList" | "pending" | "missing" | "smaller" | "larger" | "right" }
  | { kind: "needs" | "failed"; values: number[] }
  | { kind: "others"; rejected: RejectedNumber[] };
type RejectedNumber = { number: number; needs: number[]; failed: Divisor[]; complete: boolean; permitted: boolean };
export type ConstructorDraft = {
  digits: number[];
  answers: number[];
  phase: "open" | "checked" | "worked";
  hint: boolean;
  notice?: Notice;
};
export const initialConstructor: ConstructorDraft = { digits: [], answers: [], phase: "open", hint: false };

export function pressConstructorDigit(item: ConstructorCase, draft: ConstructorDraft, digit: number): ConstructorDraft {
  if (!item.allowed.includes(digit)) return draft;
  if (!draft.digits.length && digit === 0) return { ...draft, notice: { kind: "leading" } };
  if (draft.digits.length === item.length) return { ...draft, notice: { kind: "full" } };
  return { ...draft, digits: [...draft.digits, digit], phase: "open", notice: undefined };
}

export function undoConstructor(draft: ConstructorDraft): ConstructorDraft {
  return { ...draft, digits: draft.digits.slice(0, -1), phase: "open", notice: undefined };
}

export function addConstructorNumber(item: ConstructorCase, draft: ConstructorDraft): ConstructorDraft {
  const inspected = inspectConstructor(item, draft.digits);
  if (!inspected.complete || !inspected.permitted || inspected.leading) return { ...draft, notice: { kind: "incomplete" } };
  const { number } = inspected;
  if (draft.answers.includes(number)) return { ...draft, notice: { kind: "duplicate", number } };
  return {
    ...draft, digits: [], answers: [...draft.answers, number].sort((a, b) => a - b),
    phase: "open", notice: { kind: "added", number },
  };
}

export function checkConstructor(item: ConstructorCase, draft: ConstructorDraft): Result {
  const solutions = constructorSolutions(item);
  if (item.goal === "all") {
    if (draft.digits.length) return { kind: "pending" };
    if (!draft.answers.length) return { kind: "emptyList" };
    const excluded = draft.answers.filter(number => !solutions.includes(number));
    if (excluded.length) return {
      kind: "others",
      rejected: excluded.map(number => {
        const { needs, failed, complete, permitted } = inspectConstructor(item, [...String(number)].map(Number));
        return { number, needs, failed, complete, permitted };
      }),
    };
    return { kind: solutions.some(number => !draft.answers.includes(number)) ? "missing" : "right" };
  }
  const { number, complete, permitted, leading, needs, failed } = inspectConstructor(item, draft.digits);
  if (leading) return { kind: "leading" };
  if (!complete || !permitted) return { kind: "incomplete" };
  if (needs.length) return { kind: "needs", values: needs };
  if (failed.length) return { kind: "failed", values: failed };
  if (item.goal === "smallest") return { kind: number === solutions[0] ? "right" : "smaller" };
  return { kind: number === solutions.at(-1) ? "right" : "larger" };
}
