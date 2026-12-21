import { workbookRounds, type Workbook } from "./divisibility-workbook";
import type { Divisor } from "../math/divisibility";

export type MixedDraft = {
  selected: Divisor[];
  rule: Divisor | null;
  stage: "pick" | "explain" | "worked";
  checked: boolean;
};
export type MixedBook = Workbook<MixedDraft>;
export const blankMixed: MixedDraft = { selected: [], rule: null, stage: "pick", checked: false };

export const {
  initial: initialMixed, read: readMixed, edit: updateMixed,
  move: moveMixed, fresh: freshMixed, swap: swapMixed,
} = workbookRounds(blankMixed);
