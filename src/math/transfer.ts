import type { Example } from "../content/inventory-schema.ts";
import { completed, type Board } from "./division.ts";
import { digits } from "./digits.ts";

export const transferOptions = ["both", "left", "neither", "right"] as const;
export type Decision = typeof transferOptions[number];

export function compareThrees(a: number, b: number) {
  const left = digits(a);
  const right = digits(b);
  const decision: Decision = left.divisible ? (right.divisible ? "both" : "left")
    : right.divisible ? "right" : "neither";
  return { left, right, decision };
}

// A–F retain their single-winner contract. Only the ticket cases use four outcomes.
export function validateTransfer(example: Example) {
  const [a, b] = example.scenes;
  if (a.kind !== "digits" || b.kind !== "digits") throw new Error("Missing pair of ticket counts");
  const { left, right, decision } = compareThrees(Number(a.numeral), Number(b.numeral));
  const options = new Set(example.choices.map(option => option.id));
  if (left.ones !== right.ones || left.value === right.value || example.answer !== decision ||
    example.choices.length !== transferOptions.length || !transferOptions.every(id => options.has(id))) {
    throw new Error("Invalid grouping decision or choices");
  }
}

export function finishRounds(plates: number, each: number, loose: number) {
  const total = plates * each + loose;
  const before: Board = { total, plates, counts: Array(plates).fill(each), loose };
  const final = completed(before);
  const after: Board = { total, plates, counts: Array(plates).fill(final.each), loose: final.outside };
  return { before, after, rounds: final.each - each };
}

// The other two choices omit one digit each.
export function sumPredictions(value: number) {
  const { hundreds, tens, ones, sum } = digits(value);
  return [hundreds + ones, sum, tens + ones];
}
