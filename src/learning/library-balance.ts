import {
  checkLibraryBalancePlan, isLibraryBalancePlan, libraryBalanceBranches, libraryBalanceComparison,
  type LibraryBalanceOutcome, type LibraryBalancePlan, type LibraryBalanceResult,
} from "../math/library-balance";

export { libraryBalanceBranches, libraryBalanceComparison, libraryBalanceComparisons } from "../math/library-balance";
export type {
  LibraryBalanceCandidate, LibraryBalanceComparison, LibraryBalanceOutcome, LibraryBalancePlan,
  LibraryBalanceResult, LibraryBalanceTile,
} from "../math/library-balance";

export function balanceForLibraryProblem(id: string): boolean {
  return id === "M028";
}

export type LibraryBalanceDraft = {
  open: boolean;
  checked: boolean;
  plan: LibraryBalancePlan;
  undo: readonly LibraryBalancePlan[];
};

export type LibraryBalanceAction =
  | { kind: "open" | "close" | "check" | "undo" | "clear" }
  | { kind: "setOpening"; comparison: string | null }
  | { kind: "setFollowUp"; outcome: LibraryBalanceOutcome; comparison: string | null };

const undoLimit = 20;

function emptyPlan(): LibraryBalancePlan {
  return { opening: null, followUps: {} };
}

function copyPlan({ opening, followUps }: LibraryBalancePlan): LibraryBalancePlan {
  return { opening, followUps: { ...followUps } };
}

export function readLibraryBalance(saved: unknown): LibraryBalanceDraft {
  if (saved && typeof saved === "object" && !Array.isArray(saved)) {
    const { open, checked, plan, undo } = saved as Partial<LibraryBalanceDraft>;
    if (typeof open === "boolean" && typeof checked === "boolean" && isLibraryBalancePlan(plan) &&
      Array.isArray(undo) && undo.length <= undoLimit) {
      const history: unknown[] = Array.from(undo);
      if (history.every(isLibraryBalancePlan)) {
        return { open, checked, plan: copyPlan(plan), undo: history.map(copyPlan) };
      }
    }
  }
  return { open: false, checked: false, plan: emptyPlan(), undo: [] };
}

function recordPlan(draft: LibraryBalanceDraft, plan: LibraryBalancePlan): LibraryBalanceDraft {
  return { ...draft, plan, checked: false, undo: [...draft.undo.slice(1 - undoLimit), draft.plan] };
}

export function editLibraryBalance(saved: unknown, action: LibraryBalanceAction): LibraryBalanceDraft {
  const draft = readLibraryBalance(saved);
  if (action.kind === "open") return { ...draft, open: true };
  if (!draft.open) return draft;
  switch (action.kind) {
    case "close": return { ...draft, open: false };
    case "check": return { ...draft, checked: true };
    case "clear":
      return draft.plan.opening !== null ? recordPlan(draft, emptyPlan()) : { ...draft, checked: false };
    case "undo": {
      const plan = draft.undo.at(-1);
      return plan ? { ...draft, plan, checked: false, undo: draft.undo.slice(0, -1) } : draft;
    }
    case "setOpening": {
      const { comparison } = action;
      if (comparison === draft.plan.opening || (comparison !== null && !libraryBalanceComparison(comparison))) return draft;
      return recordPlan(draft, { opening: comparison, followUps: {} });
    }
    case "setFollowUp": {
      const { comparison, outcome } = action;
      if (!libraryBalanceBranches(draft.plan.opening).includes(outcome) ||
        (comparison !== null && !libraryBalanceComparison(comparison))) return draft;
      if (comparison === (draft.plan.followUps[outcome] ?? null)) return draft;
      const followUps = { ...draft.plan.followUps };
      if (comparison === null) delete followUps[outcome];
      else followUps[outcome] = comparison;
      return recordPlan(draft, { opening: draft.plan.opening, followUps });
    }
  }
}

export function libraryBalanceResult(draft: LibraryBalanceDraft): LibraryBalanceResult | undefined {
  return draft.open && draft.checked ? checkLibraryBalancePlan(draft.plan) : undefined;
}
