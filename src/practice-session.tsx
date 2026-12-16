import { useLanguage } from "./language";
import type { Locale } from "./content/publication";
import { move, type Move, type Work } from "./division-session";
import { createContext, useContext, useLayoutEffect, useMemo, useReducer, useState, useCallback, type Dispatch, type SetStateAction, type ReactNode } from "react";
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
  lookedUp?: boolean;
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
  | { type: "start" | "hide" | "retry" | "next" | "replay" | "consult" | "lookup" }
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
    case "lookup": return run.lookedUp ? run : { ...run, helped: true, lookedUp: true };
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
      ...initialRun, index: run.index, attempts: run.attempts, helped: run.helped, exposed: run.exposed, lookedUp: run.lookedUp,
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

type Book = {
  drafts: State;
  current: State;
};
const wordCards = ["C01", "C06", "C08", "C11", "C15"];
const initialBook: Book = { drafts: {}, current: {} };

function localRun(book: Book, id: string, locale: Locale, index: number) {
  const prior = book.current[id];
  const local = book.drafts[[locale, id, index].join("/")] ?? { ...initialRun, index };
  if (!prior || prior.index !== index) return local;
  if (wordCards.includes(id)) return local;
  return { ...local, work: prior.work, marks: prior.marks, attempts: prior.attempts,
    helped: prior.helped || local.helped, exposed: prior.exposed || local.exposed };
}

function reducer(book: Book, { card, index, action }: Event): Book {
  const { id, locale } = card;
  const prior = book.current[id];
  if (!prior && action.type === "consult") return book;
  if (prior && prior.index !== index) return book;
  const run = localRun(book, id, locale, index);
  const updated = reduceRun(run, card, action);
  const key = [locale, id, updated.index].join("/");
  if (action.type !== "next" && updated === run && book.drafts[key]) return book;
  return { ...book, drafts: { ...book.drafts, [key]: updated },
    current: { ...book.current, [id]: updated } };
}

type Filters = Record<string, { topic: string; kind: string; search: string }>;
const Practice = createContext<{
  runs: State; dispatch: Dispatch<Event>; filters: Filters; setFilters: Dispatch<SetStateAction<Filters>>;
  cue: (id: string) => void; recent: (id: string) => boolean;
} | null>(null);
export function PracticeSession({ children }: { children: ReactNode }) {
  const { locale, cases } = useLanguage();
  const [book, send] = useReducer(reducer, initialBook);
  const [filters, setFilters] = useState<Filters>({});
  const [cues, setCues] = useState<Record<string, string[]>>({});
  const cue = useCallback((id: string) => {
    setCues(old => ({ ...old, [locale + id]: [] }));
  }, [locale]);
  const recent = (id: string) => (cues[locale + id]?.length ?? 2) < 2;
  const dispatch = useCallback((event: Event) => {
    send(event);
    const { card, action } = event;
    if (action.type === "check") {
      const skill = action.solution.skillId;
      setCues(old => Object.fromEntries(Object.entries(old).map(([key, skills]) =>
        [key, key.startsWith(card.locale) && key !== card.locale + card.id && !skills.includes(skill)
          ? [...skills, skill] : skills])));
    }
  }, []);
  const runs = useMemo(() => Object.fromEntries(Object.entries(book.current).map(([id, run]) =>
    [id, localRun(book, id, locale, run.index)])), [book, locale]);
  useLayoutEffect(() => {
    for (const [id, run] of Object.entries(runs)) cases.set(id, run.index);
  }, [cases, runs]);
  return <Practice.Provider value={{ runs, dispatch, filters, setFilters, cue, recent }}>{children}</Practice.Provider>;
}

export function usePractice() {
  const session = useContext(Practice);
  if (!session) throw new Error("Missing practice provider");
  return session;
}
