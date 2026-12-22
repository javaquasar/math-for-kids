import type { DivisionCase } from "../content/workshop-division";
import { groupFacts } from "../math/divisibility-groups";
import { divisionTotal, reachesMoreDistantTrays } from "../math/workshop-division";
import { workshopWhole } from "./workshop-number";

const groupFields = ["groups", "loose", "remove", "add"] as const;
export type DivisionField = typeof groupFields[number] | "total";
type DivisionAnswers = Record<DivisionField, string>;
type DivisionIssue = DivisionField | "blank" | "format" | "looseBound" | "tooFar" | "noChange";

export type DivisionDraft = {
  answers: DivisionAnswers;
  phase: "open" | "checked" | "worked";
  hint: boolean;
  explore: boolean;
  size: number;
};

export const initialDivision = (size: number): DivisionDraft => ({
  answers: { groups: "", loose: "", remove: "", add: "", total: "" },
  phase: "open", hint: false, explore: false, size,
});

export const divisionFields = (item: DivisionCase): readonly DivisionField[] =>
  item.kind === "group" ? groupFields : ["total"];

export function gradeDivision(item: DivisionCase, answers: DivisionAnswers):
  { kind: "right" } | { kind: DivisionIssue; field: DivisionField } {
  for (const field of divisionFields(item)) {
    if (answers[field] === "") return { kind: "blank", field };
    if (workshopWhole(answers[field]) === null) return { kind: "format", field };
  }
  if (item.kind === "rebuild") {
    return Number(answers.total) === divisionTotal(item.size, item.groups, item.loose)
      ? { kind: "right" } : { kind: "total", field: "total" };
  }
  const facts = groupFacts(item.total, item.size);
  const loose = Number(answers.loose);
  if (loose >= item.size) return { kind: "looseBound", field: "loose" };
  if (Number(answers.groups) !== facts.full) return { kind: "groups", field: "groups" };
  if (loose !== facts.loose) return { kind: "loose", field: "loose" };
  for (const field of ["remove", "add"] as const) {
    const change = Number(answers[field]);
    if (change === facts[field]) continue;
    if (facts.loose === 0) return { kind: "noChange", field };
    if (reachesMoreDistantTrays(item.total, item.size, change, facts[field], field)) {
      return { kind: "tooFar", field };
    }
    return { kind: field, field };
  }
  return { kind: "right" };
}
