import { useSaved } from "./learner";
import { createContext, useContext, useCallback, type Dispatch, type ReactNode } from "react";
import type { Workbook } from "./content/publication";
import { useLanguage } from "./language";
import { distribute, emptyBoard, giveRound, moveOrange, type Board } from "./math/division";

type Lesson = Workbook["division"];
type Mode = "explore" | "guided" | "manual";
export type Work = { board: Board; selected: boolean };
export type Move = { type: "select" } | { type: "cancel" } | { type: "give" | "take"; plate: number };

export function move(work: Work, action: Move): Work {
  if (action.type === "select") return { ...work, selected: !work.selected && work.board.loose > 0 };
  if (action.type === "cancel") return { ...work, selected: false };
  if (action.type === "give" && !work.selected) return work;
  return { board: moveOrange(work.board, action.plate, action.type), selected: false };
}

type Session = Work & {
  mode: Mode;
  start: Board;
  before?: Board;
  comparison: boolean;
  checked: boolean;
  seen: Set<string>;
  transition: number;
};

type Action = Move | { type: "mode"; mode: Mode }
  | { type: "change"; field: "total" | "plates"; by: -1 | 1 }
  | { type: "shown"; board: Board }
  | { type: "reset" | "round" | "check" | "compare" }
  | { type: "replay"; still: boolean };

function begin(mode: Mode, start: Board, seen: Set<string>): Session {
  return { mode, start, board: start, seen, transition: 0, selected: false, comparison: false, checked: false };
}

function remember(seen: Set<string>, board: Board) {
  const key = board.total + "/" + board.plates;
  return seen.has(key) ? seen : new Set(seen).add(key);
}

export function limits(mode: Mode, lesson: Lesson) {
  return mode === "guided" ? [lesson.guided.total, lesson.guided.end] : [0, 24];
}

function reduce(state: Session, action: Action, lesson: Lesson): Session {
  const { board, mode, seen } = state;
  function change(next: Board): Session {
    if (next === board) return state;
    return {
      ...state, board: next, before: board, transition: state.transition + 1,
      selected: false, checked: false,
    };
  }
  switch (action.type) {
    case "mode": {
      if (mode === action.mode) return state;
      if (action.mode === "manual") return begin("manual", emptyBoard(board.total, board.plates), seen);
      const start = action.mode === "guided" ? lesson.guided : mode === "manual" ? board : lesson.explore;
      const next = distribute(start.total, start.plates);
      return begin(action.mode, next, seen);
    }
    case "change": {
      if (mode === "manual" || (mode === "guided" && action.field === "plates")) return state;
      const total = board.total + (action.field === "total" ? action.by : 0);
      const plates = board.plates + (action.field === "plates" ? action.by : 0);
      const [min, max] = limits(mode, lesson);
      if (total < min || total > max || plates < 1 || plates > 6) return state;
      return change(distribute(total, plates));
    }
    case "shown": {
      const updated = remember(seen, action.board);
      return updated === seen ? state : { ...state, seen: updated };
    }
    case "check": return { ...state, checked: true, selected: false };
    case "round": return change(giveRound(board));
    case "give":
    case "take": return change(move(state, action).board);
    case "select":
    case "cancel": return { ...state, ...move(state, action), checked: false };
    case "compare": return { ...state, comparison: !state.comparison };
    case "replay": return state.before
      ? { ...state, transition: state.transition + 1, comparison: state.comparison || action.still } : state;
    case "reset": return begin(mode, state.start, seen);
  }
}

const Context = createContext<{ lab: Session; send: Dispatch<Action> } | null>(null);
export function DivisionSession({ children }: { children: ReactNode }) {
  const { workbook: { division: lesson } } = useLanguage();
  const [lab, update] = useSaved("division", () =>
    begin("explore", distribute(lesson.explore.total, lesson.explore.plates), new Set()));
  const send = useCallback((action: Action) => update(old => reduce(old, action, lesson)), [update, lesson]);
  return <Context.Provider value={{ lab, send }}>{children}</Context.Provider>;
}

export function useDivision() {
  const context = useContext(Context);
  if (!context) throw new Error("Missing division session");
  return context;
}
