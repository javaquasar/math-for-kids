import { transferCases } from "../content/divisibility-transfer";
import { checkRule } from "./divisibility";
import { storyFacts, type StoryDirection } from "./divisibility-stories";

export function digitTransfer() {
  const { size, folders } = transferCases.digits;
  return folders.map(number => ({ number, ...checkRule(number, size) }));
}

function scan(start: number, sizes: readonly [number, number], direction: StoryDirection) {
  const result = storyFacts(start, sizes, direction);
  const rows = result.checks.map(({ value, pass }) => {
    const quotient = Math.floor(value / result.other);
    const left = value % result.other;
    const equation = value + " = " + quotient + " × " + result.other + (left ? " + " + left : "");
    return { value, pass, equation };
  });
  return { ...result, rows, equations: sizes.map((size, index) => result.total + " = " + result.groups[index] + " × " + size) };
}

export function arrayTransfer() {
  const { sizes } = transferCases.arrays;
  const facts = scan(1, sizes, "add");
  const product = sizes[0] * sizes[1];
  return { ...facts, product, common: product / facts.total };
}

export function sharingTransfer() {
  const { stock, sizes, newStockAvailable } = transferCases.sharing;
  const direction = newStockAvailable ? "add" : "remove";
  const facts = scan(stock, sizes, direction);
  const equation = stock + (direction === "add" ? " + " : " − ") + facts.change + " = " + facts.total;
  return { direction, ...facts, equation,
    unavailable: newStockAvailable ? null : storyFacts(stock, sizes, "add") };
}
