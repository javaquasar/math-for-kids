// Fixed properties of published cases. A case ID keeps its wording and task for good.
export const addedCaseIds = ["K", "L", "M", "N", "O", "P"] as const;

// These cases reuse the wording, choice order and claim direction reviewed for case B.
export function usesSecondWording(caseId: string) {
  return ["B", "D", "F", "L", "M", "P"].includes(caseId);
}

// Some C01 cases ask for the oranges outside the remainder, so one place is not always right.
export function recognizesShared(caseId: string) {
  return ["L", "N", "P"].includes(caseId);
}

export type SharingTask = "left" | "remove" | "add";

// C05 also asks for the smallest change that makes an equal share possible.
export function sharingTask(caseId: string): SharingTask {
  if (["K", "M"].includes(caseId)) return "remove";
  return ["L", "N", "P"].includes(caseId) ? "add" : "left";
}

export function sharingAnswer(task: SharingTask, { plates, outside }: { plates: number; outside: number }) {
  return task === "add" ? (plates - outside) % plates : outside;
}
