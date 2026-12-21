import { splitAnswer } from "./divisibility-lab";
import type { Exercise } from "../content/divisibility";
import { checkRule, suffixLength, testsFor, matchesEvery, throughNextMultiple } from "../math/divisibility";

export function completed(q: Exercise, choice: number) {
  if (q.mode === "pick") return choice;
  if (q.mode === "add") return Number(q.prompt) + choice;
  return Number(q.prompt.replaceAll("?", String(choice)));
}

export function solutions(q: Exercise): number[] {
  const n = Number(q.prompt);
  if (q.mode === "add") return [throughNextMultiple(n, q.ds) - n];
  if (q.mode === "decide") return [Number(matchesEvery(n, q.ds))];
  return q.options.filter(k => !(k === 0 && q.prompt.startsWith("?")) && matchesEvery(completed(q, k), q.ds));
}

export function assess(q: Exercise, choices: number[]) {
  if (!choices.length) return "empty";
  if (new Set(choices).size !== choices.length) return "wrong";
  const valid = solutions(q);
  if (choices.some(k => !valid.includes(k))) return "wrong";
  if (q.mode === "one") return choices.length === 1 ? "right" : "wrong";
  return choices.length === valid.length ? "right" : "missing";
}

export type Draft = {
  choices: number[];
  originalChoices?: number[];
  input: string;
  hint: boolean;
  phase: "open" | "worked" | ReturnType<typeof assess>;
};

export function highlightedSuffix(q: Exercise) {
  const tests = q.ds.flatMap(testsFor);
  return Math.max(...tests.map(suffixLength));
}

export function workedExample(q: Exercise, choices: number[]) {
  const answers = solutions(q);
  const number = completed(q, q.mode === "one" && answers.includes(choices[0]) ? choices[0] : answers[0]);
  const ds = [...new Set(q.ds.flatMap(testsFor))];
  const numbers = q.mode === "pick" ? q.options : q.mode === "all" ? answers.map(k => completed(q, k)) : [number];
  const rows = numbers.map(number => ({
    number, pass: matchesEvery(number, q.ds), checks: ds.map(d => checkRule(number, d)),
  }));
  const addition = q.mode === "add" ? {
    previous: answers[0] ? number - throughNextMultiple(1, q.ds) : null,
    equation: q.prompt + " + " + answers[0] + " = " + number,
  } : null;
  return { answers, rows, addition };
}

export function reveal(q: Exercise, prev: Draft): Draft {
  if (prev.phase === "worked") return prev;
  const valid = solutions(q);
  // Older clients display the revealed set from choices. Keep the child's set separately.
  if (q.mode === "all") return { ...prev, phase: "worked", choices: valid, originalChoices: [...prev.choices] };
  return { ...prev, phase: "worked", choices: valid,
    input: q.mode === "add" ? String(valid[0]) : "" };
}

export function digitProof(q: Exercise, draft: Draft) {
  const { rows, joint, sets } = splitAnswer(q);
  // An old reveal contains only the solution. A recorded empty selection is different.
  const source = draft.phase === "worked" ? draft.originalChoices : draft.choices;
  const original = source && rows.filter(row => source.includes(row.digit)).map(row => row.digit);
  const legalCount = rows.filter(row => row.number !== null).length;
  return {
    original,
    valid: joint,
    invariant: sets.find(set => set.digits.length === legalCount)?.divisor,
    missing: original?.length ? joint.filter(d => !original.includes(d)) : [],
    extra: original?.filter(d => !joint.includes(d)) ?? [],
    rows: rows.map(row => ({
      ...row,
      chosen: original?.includes(row.digit),
      outcome: row.number === null ? "leading" : joint.includes(row.digit) ? "pass" : "fail",
    })),
  };
}
