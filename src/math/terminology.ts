import { groupFacts } from "./divisibility-groups";
import { operations, type RoleSlot } from "./operations-guide";

export const terminologyFamilies = ["addition", "subtraction", "multiplication", "exact-division", "division-with-remainder"] as const;
export type TerminologyFamily = typeof terminologyFamilies[number];

export type ArithmeticToken =
  | { kind: "number"; slot: RoleSlot; value: number }
  | { kind: "symbol"; text: string };

export const terminologySlots = {
  addition: ["first", "second", "result"],
  subtraction: ["first", "second", "result"],
  multiplication: ["first", "second", "result"],
  "exact-division": ["first", "second", "result"],
  "division-with-remainder": ["first", "second", "result", "remainder"],
} as const satisfies Record<TerminologyFamily, readonly RoleSlot[]>;

export function terminologyEquation(family: TerminologyFamily, first: number, second: number): readonly ArithmeticToken[] {
  let operator: string;
  let result: number;
  let remainder = 0;
  switch (family) {
    case "addition":
      operator = operations.addition.symbol;
      result = first + second;
      break;
    case "subtraction":
      operator = operations.subtraction.symbol;
      result = first - second;
      break;
    case "multiplication":
      operator = operations.multiplication.symbol;
      result = first * second;
      break;
    case "exact-division":
    case "division-with-remainder": {
      operator = "÷";
      const { full, loose } = groupFacts(first, second);
      result = full;
      remainder = loose;
      if ((family === "exact-division") !== (remainder === 0)) {
        throw new RangeError("Division example does not match its practice family");
      }
      break;
    }
  }

  const values = family === "division-with-remainder" ? [first, second, result, remainder] : [first, second, result];
  if (new Set(values).size !== values.length || values.some(value => !Number.isSafeInteger(value) || value < 0)) {
    throw new RangeError("Practice needs distinct nonnegative whole numbers");
  }

  const equation: ArithmeticToken[] = [
    { kind: "number", slot: "first", value: first },
    { kind: "symbol", text: operator },
    { kind: "number", slot: "second", value: second },
    { kind: "symbol", text: family === "division-with-remainder" ? "→" : "=" },
    { kind: "number", slot: "result", value: result },
  ];
  if (family === "division-with-remainder") {
    equation.push({ kind: "symbol", text: "…" }, { kind: "number", slot: "remainder", value: remainder });
  }
  return equation;
}
