import {
  checkLibraryGamePlan, isLibraryGameAmount, libraryGameAmounts, libraryGameLine,
  type LibraryGameAmount, type LibraryGamePlan, type LibraryGameRule,
} from "../math/library-game";

export { libraryGameAmounts, libraryGameStart } from "../math/library-game";
export type { LibraryGameAmount, LibraryGameMove, LibraryGamePlayer, LibraryGameResult, LibraryGameRule } from "../math/library-game";

export function gameForLibraryProblem(id: string): LibraryGameRule | undefined {
  if (id === "M013") return "last-loses";
  if (id === "M119") return "last-wins";
}

type GameWork = {
  moves: readonly LibraryGameAmount[];
  plan: LibraryGamePlan;
};

export type LibraryGameDraft = GameWork & {
  open: boolean;
  checked: boolean;
  undo: readonly GameWork[];
};

export type LibraryGameAction =
  | { kind: "open" | "close" | "check" | "undo" | "reset" | "newLine" }
  | { kind: "take"; amount: LibraryGameAmount }
  | { kind: "opening"; amount: LibraryGameAmount | null }
  | { kind: "reply"; opponent: LibraryGameAmount; amount: LibraryGameAmount | null };

const undoLimit = 20;

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function isPlan(value: unknown): value is LibraryGamePlan {
  return isRecord(value) && (value.opening === null || isLibraryGameAmount(value.opening)) && isRecord(value.replies) &&
    Object.entries(value.replies).every(([take, reply]) =>
      libraryGameAmounts.some(amount => String(amount) === take) && isLibraryGameAmount(reply),
    );
}

function isGameWork(rule: LibraryGameRule, value: unknown): value is GameWork {
  return isRecord(value) && isPlan(value.plan) && Array.isArray(value.moves) &&
    !!libraryGameLine(rule, value.moves);
}

function blankGameWork(): GameWork {
  return { moves: [], plan: { opening: null, replies: {} } };
}

export function readLibraryGame(rule: LibraryGameRule, saved: unknown): LibraryGameDraft {
  if (isRecord(saved)) {
    const { open, checked, undo } = saved;
    if (typeof open === "boolean" && typeof checked === "boolean" &&
      Array.isArray(undo) && undo.length <= undoLimit && isGameWork(rule, saved)) {
      const history: unknown[] = Array.from(undo);
      if (history.every((work): work is GameWork => isGameWork(rule, work))) {
        return { open, checked, moves: saved.moves, plan: saved.plan,
          undo: history.map(({ moves, plan }) => ({ moves, plan })),
        };
      }
    }
  }
  return { open: false, checked: false, ...blankGameWork(), undo: [] };
}

function samePlan(left: LibraryGamePlan, right: LibraryGamePlan) {
  return left.opening === right.opening && libraryGameAmounts.every(amount => left.replies[amount] === right.replies[amount]);
}

export function editLibraryGame(rule: LibraryGameRule, saved: unknown, action: LibraryGameAction): LibraryGameDraft {
  const draft = readLibraryGame(rule, saved);
  if (action.kind === "open") return { ...draft, open: true };
  if (!draft.open) return draft;

  function record(work: GameWork) {
    return {
      ...draft, ...work,
      checked: draft.checked && samePlan(work.plan, draft.plan),
      undo: [...draft.undo.slice(1 - undoLimit), { moves: draft.moves, plan: draft.plan }],
    };
  }

  switch (action.kind) {
    case "close": return { ...draft, open: false };
    case "check": return { ...draft, checked: true };
    case "newLine": return draft.moves.length ? record({ moves: [], plan: draft.plan }) : draft;
    case "reset": {
      const editable = draft.moves.length || draft.plan.opening !== null || Object.keys(draft.plan.replies).length;
      return { ...(editable ? record(blankGameWork()) : draft), checked: false };
    }
    case "undo": {
      const work = draft.undo.at(-1);
      return work ? {
        ...draft, ...work, checked: draft.checked && samePlan(work.plan, draft.plan), undo: draft.undo.slice(0, -1),
      } : draft;
    }
    case "take": {
      const line = libraryGameLine(rule, draft.moves);
      return line?.legal.includes(action.amount) ? record({ moves: [...draft.moves, action.amount], plan: draft.plan }) : draft;
    }
    case "opening":
      return (action.amount === null || isLibraryGameAmount(action.amount)) && draft.plan.opening !== action.amount
        ? record({ moves: draft.moves, plan: { ...draft.plan, opening: action.amount } }) : draft;
    case "reply": {
      if (!isLibraryGameAmount(action.opponent) || (action.amount !== null && !isLibraryGameAmount(action.amount)) ||
        (draft.plan.replies[action.opponent] ?? null) === action.amount) return draft;
      const replies = { ...draft.plan.replies };
      if (action.amount === null) delete replies[action.opponent];
      else replies[action.opponent] = action.amount;
      return record({ moves: draft.moves, plan: { ...draft.plan, replies } });
    }
  }
}

export function viewLibraryGame(rule: LibraryGameRule, draft: LibraryGameDraft) {
  return {
    line: libraryGameLine(rule, draft.moves),
    result: draft.open && draft.checked ? checkLibraryGamePlan(rule, draft.plan) : undefined,
    canReset: draft.checked || draft.moves.length > 0 || !samePlan(draft.plan, blankGameWork().plan),
  };
}
