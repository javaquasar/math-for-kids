import { conditionsWork, inspectConditions, type Conditions } from "../math/workshop-conditions";
import { workshopWhole } from "./workshop-number";
import { gradeWorkshopSet } from "./workshop-set";

export type ConditionsDraft = {
  entry: string;
  answers: number[];
  none: boolean;
  phase: "open" | "checked" | "worked";
  hint: boolean;
  notice?: { kind: "enter" | "format" | "repeat" | "added"; value?: number };
};

export const initialConditions: ConditionsDraft = {
  entry: "", answers: [], none: false, phase: "open", hint: false,
};

export const isConditionsSet = (item: Conditions) => item.kind === "divisors" || item.request === "all";

export function addConditionAnswer(draft: ConditionsDraft): ConditionsDraft {
  if (!draft.entry) return { ...draft, notice: { kind: "enter" } };
  const value = workshopWhole(draft.entry);
  if (value === null) return { ...draft, notice: { kind: "format" } };
  if (draft.answers.includes(value)) return { ...draft, notice: { kind: "repeat", value } };
  return {
    ...draft, phase: "open", entry: "", none: false, answers: [...draft.answers, value].sort((a, b) => a - b),
    notice: { kind: "added", value },
  };
}

export function gradeConditions(item: Conditions, draft: ConditionsDraft) {
  const expected = conditionsWork(item).answers;
  if (isConditionsSet(item)) {
    const result = gradeWorkshopSet(expected, draft.answers, draft.none);
    if (draft.entry) return { kind: "pending" } as const;
    return { kind: result.kind, wrongRows: result.extra.map(candidate => inspectConditions(item, candidate)) };
  }
  if (!draft.entry) return { kind: "enter" } as const;
  const value = workshopWhole(draft.entry);
  if (value === null) return { kind: "format" } as const;
  if (expected.includes(value)) return { kind: "right" } as const;
  const row = inspectConditions(item, value);
  return row.passes ? { kind: "extreme" } as const : { kind: "extra", wrongRows: [row] } as const;
}
