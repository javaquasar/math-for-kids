import type { PredictionCase, MissingOperationCase } from "../content/workshop-operations";
import { missingOperationWork, predictLoose } from "../math/workshop-operations";
import { workshopWhole } from "./workshop-number";
import { gradeWorkshopSet } from "./workshop-set";

export const predictionFields = ["intermediate", "outside"] as const;
type PredictionField = typeof predictionFields[number];

export type OperationsDraft = {
  prediction: Record<PredictionField, string>;
  selected: number[];
  none: boolean;
  phase: "open" | "checked" | "worked";
  hint: boolean;
};

export const initialOperations: OperationsDraft = {
  prediction: { intermediate: "", outside: "" }, selected: [], none: false, phase: "open", hint: false,
};

export function gradePrediction(item: PredictionCase, prediction: OperationsDraft["prediction"]) {
  const work = predictLoose(item.operation, item.left, item.right, item.size).outside;
  for (const field of predictionFields) {
    if (prediction[field] === "") return { kind: "blank", field } as const;
    if (workshopWhole(prediction[field]) === null) return { kind: "format", field } as const;
  }
  if (Number(prediction.intermediate) !== work.value) {
    return { kind: "intermediate", field: "intermediate" } as const;
  }
  const outside = Number(prediction.outside);
  if (outside >= item.size) return { kind: "canGroup", field: "outside" } as const;
  if (outside !== work.loose) return { kind: "outside", field: "outside" } as const;
  return { kind: "right" } as const;
}

export function gradeMissingOperation(item: MissingOperationCase, draft: Pick<OperationsDraft, "selected" | "none">) {
  const work = missingOperationWork(item.operation, item.left, item.size, item.target);
  const expected = work.filter(row => row.fits).map(row => row.candidate);
  const result = gradeWorkshopSet(expected, draft.selected, draft.none);
  return { ...result, wrongRows: work.filter(row => result.extra.includes(row.candidate)) };
}
