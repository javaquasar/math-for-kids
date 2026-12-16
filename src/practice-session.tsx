import { move, type Move, type Work } from "./division-session";
import { createContext, useContext, useReducer, type Dispatch, type ReactNode } from "react";
import type { Workbook } from "./content/publication";
import type { Prompt, Solution } from "./content/inventory-schema";
import { emptyDraft, grade, type Attempt, type Draft } from "./learning/practice";

export type CardInfo = Workbook["inventory"]["cards"][number];
export type LessonInfo = Workbook["inventory"]["lessons"][number];

type Run = {
  index: number;
  phase: "prompt" | "miss" | "explanation";
  draft: Draft;
  work?: Work;
  marks: number[];
  helped: boolean;
  exposed: boolean;
  attempts: Attempt[];
  solution?: Solution;
  clue?: string;
  clueOpen: boolean;
  replay: boolean;
  feedback?: string;
  outcome?: Attempt["outcome"];
};
type State = Record<string, Run>;
export const initialRun: Run = {
  index: 0, phase: "prompt", draft: emptyDraft, helped: false, exposed: false,
  marks: [], attempts: [], clueOpen: false, replay: false,
};
type Action =
  | { type: "start" | "hide" | "retry" | "next" | "replay" | "consult" }
  | { type: "mark"; position?: number }
  | { type: "work"; initial: Work; change: Move | { type: "reset" } }
  | { type: "edit"; field: keyof Draft; value: string }
  | { type: "hint"; clue: string }
  | { type: "reveal"; solution: Solution }
  | { type: "check"; solution: Solution; prompt: Prompt; eventId: string; explored: boolean };

type Event = { card: CardInfo; index: number; action: Action };
function reduceRun(run: Run, card: CardInfo, action: Action): Run {
  switch (action.type) {
    case "start": return run;
    case "consult": return run.phase === "explanation" || run.helped ? run : { ...run, helped: true };
    case "mark": {
      if (run.phase !== "prompt" || !["C10", "C12"].includes(card.id)) return run;
      const i = action.position;
      const marks = i === undefined ? [] : run.marks.includes(i)
        ? run.marks.filter(n => n !== i) : [...run.marks, i];
      return { ...run, marks };
    }
    case "work": {
      if (run.phase !== "prompt" || card.id !== "C05") return run;
      const work = action.change.type === "reset" ? action.initial : move(run.work ?? action.initial, action.change);
      return { ...run, work };
    }
    case "edit": return run.phase === "prompt" ? { ...run, draft: { ...run.draft, [action.field]: action.value } } : run;
    case "hint": return { ...run, clue: action.clue, clueOpen: true, helped: true };
    case "hide": return { ...run, clueOpen: false };
    case "replay": return run.phase === "explanation" ? { ...run, replay: !run.replay } : run;
    case "reveal": return run.clueOpen || run.phase === "miss"
      ? { ...run, phase: "explanation", exposed: true, clueOpen: false, solution: action.solution } : run;
    case "retry": return run.phase === "prompt" ? run : {
      ...initialRun, index: run.index, attempts: run.attempts, helped: run.helped, exposed: run.exposed,
    };
    case "next": return run.phase === "explanation" && run.index + 1 < card.cases.length
      ? { ...initialRun, index: run.index + 1, attempts: run.attempts } : run;
    case "check": {
      if (run.phase !== "prompt") return run;
      const { caseId, equivalenceId } = card.cases[run.index];
      const result = grade({
        eventId: action.eventId, cardId: card.id, caseId, equivalenceId, revision: card.revision,
        locale: card.locale, method: card.method, draft: run.draft, prompt: action.prompt,
        solution: action.solution, attempts: run.attempts, helped: run.helped, exposed: run.exposed || action.explored,
      });
      if (!result) return run;
      const { attempt, feedback } = result;
      const checked = { ...run, attempts: [...run.attempts, attempt], outcome: attempt.outcome };
      if (attempt.outcome === "miss") return {
        ...checked, phase: "miss", feedback, helped: run.helped || Boolean(feedback),
      };
      return { ...checked, phase: "explanation", solution: action.solution, exposed: true, clueOpen: false };
    }
  }
}

function reducer(state: State, { card, index, action }: Event): State {
  const prior = state[card.id];
  if (!prior && action.type === "consult") return state;
  const run = prior ?? { ...initialRun, index };
  if (index !== run.index) return state;
  const updated = reduceRun(run, card, action);
  return updated === prior ? state : { ...state, [card.id]: updated };
}

const Practice = createContext<{ runs: State; dispatch: Dispatch<Event> } | null>(null);
export function PracticeSession({ children }: { children: ReactNode }) {
  const [runs, dispatch] = useReducer(reducer, {});
  return <Practice.Provider value={{ runs, dispatch }}>{children}</Practice.Provider>;
}

export function usePractice() {
  const session = useContext(Practice);
  if (!session) throw new Error("Missing practice provider");
  return session;
}
