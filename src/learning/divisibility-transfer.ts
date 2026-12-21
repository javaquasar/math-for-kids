import { transferCases, type TransferPath } from "../content/divisibility-transfer";
import { arrayTransfer, digitTransfer, sharingTransfer } from "../math/divisibility-transfer";
import { matchingPlans, type StoryDirection } from "../math/divisibility-stories";

type Phase = "open" | "checked" | "worked";
type Common = { phase: Phase; repeated: boolean };
type Rule = typeof transferCases.digits.options[number];
export type TransferDraft = Common & (
  { path: "digits"; rule: Rule | null; folder: number | null } |
  { path: "arrays"; tests: number[]; size: number | null } |
  { path: "sharing"; direction: StoryDirection | null; change: string; total: string }
);

export function blankTransfer(path: TransferPath, repeated = false): TransferDraft {
  const common = { phase: "open", repeated } as const;
  if (path === "digits") return { ...common, path, rule: null, folder: null };
  if (path === "arrays") return { ...common, path, tests: [], size: null };
  return { ...common, path, direction: null, change: "", total: "" };
}

export function transferKey(path: TransferPath) {
  return "divisibility-transfer-v1/" + path;
}

export function gradeTransfer(draft: TransferDraft) {
  if (draft.path === "digits") {
    if (draft.rule === null || draft.folder === null) return "blank";
    if (draft.rule !== "add") return "ruleMiss";
    return digitTransfer().some(item => item.number === draft.folder && item.pass) ? "right" : "folderMiss";
  }
  if (draft.path === "arrays") {
    const { sizes, totals } = transferCases.arrays;
    if (draft.tests.length < sizes.length || draft.size === null) return "blank";
    if (draft.tests.length !== sizes.length || !sizes.every(size => draft.tests.includes(size))) return "testsMiss";
    if (!totals.some(choice => choice === draft.size) || matchingPlans(draft.size, sizes) !== sizes.length) return "sizeMiss";
    return draft.size === arrayTransfer().total ? "right" : "smaller";
  }
  if (draft.direction === null || draft.change === "" || draft.total === "") return "blank";
  const { stock, sizes } = transferCases.sharing;
  const correct = sharingTransfer();
  const valid = (text: string) => /^[0-9]{1,3}/.exec(text)?.[0] === text;
  if (!valid(draft.change) || !valid(draft.total)) return "format";
  if (draft.direction !== correct.direction) return "directionMiss";
  const change = Number(draft.change);
  const total = Number(draft.total);
  const adjusted = draft.direction === "add" ? stock + change : stock - change;
  if (adjusted !== total) return "arithmetic";
  if (total === 0) return "noLanterns";
  if (matchingPlans(total, sizes) !== sizes.length) return "fitMiss";
  return change === correct.change ? "right" : "closer";
}
