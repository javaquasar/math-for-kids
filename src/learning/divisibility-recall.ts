import { pencilTotal, type Groups } from "../math/divisibility-recall";

// The slots have a fixed order: full boxes, number per box, loose pencils.
// Accept common keyboard and handwriting substitutes in all three editions.
export function checkSigns(first: string, second: string) {
  if (!first.trim() || !second.trim()) return "blank";
  return /^[*×xх·⋅]$/iu.test(first.trim()) && second.trim() === "+" ? "right" : "miss";
}

export function checkTotal(input: string, group: Groups) {
  if (!/^\d+$/.test(input.trim())) return "enter";
  return Number(input) === pencilTotal(group) ? "right" : "fix";
}
