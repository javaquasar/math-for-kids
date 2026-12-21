import type { GroupInput } from "./divisibility-groups";
import { workbookRounds } from "./divisibility-workbook";

export type GroupDraft = GroupInput & { checked: boolean; worked: boolean };
export const blankGroups: GroupDraft = { loose: "", remove: "", add: "", checked: false, worked: false };
export const groupRounds = workbookRounds(blankGroups);
