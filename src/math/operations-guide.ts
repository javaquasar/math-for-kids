import { completeSharing } from "./sharing";
import { divisionTotal } from "./workshop-division";

export const operationIds = ["addition", "subtraction", "multiplication", "division"] as const;
export type Operation = typeof operationIds[number];

export const divisionModes = ["exact", "with-remainder"] as const;
export type DivisionMode = typeof divisionModes[number];

export const operations = {
  addition: { symbol: "+", first: 3, second: 2, result: 3 + 2 },
  subtraction: { symbol: "−", first: 7, second: 3, result: 7 - 3 },
  multiplication: { symbol: "×", first: 3, second: 4, result: 3 * 4 },
} as const;

export function divisionExample(total: number, plates: number) {
  const { each, outside } = completeSharing({ total, plates, each: 0, outside: total });
  return {
    symbol: "÷",
    first: total,
    second: plates,
    result: each,
    remainder: outside,
    rebuilt: divisionTotal(plates, each, outside),
  } as const;
}

export const divisionExamples = {
  exact: divisionExample(12, 3),
  "with-remainder": divisionExample(14, 3),
};

export type BaseRoleSlot = "first" | "second" | "result";
export type RoleSlot = BaseRoleSlot | "remainder";
export type RoleValues = Record<BaseRoleSlot, number>;
