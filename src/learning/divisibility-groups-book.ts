import { groupExercise } from "../content/divisibility-groups";
import type { GroupInput } from "./divisibility-groups";
import { workbookRounds } from "./divisibility-workbook";

export type GroupDraft = GroupInput & { checked: boolean; worked: boolean };
export const blankGroups: GroupDraft = { loose: "", remove: "", add: "", checked: false, worked: false };
export const groupRounds = workbookRounds(blankGroups, (seed, index) => {
  const q = groupExercise(seed, index);
  return JSON.stringify([q.total, q.size]);
});
