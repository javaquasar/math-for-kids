import { createContext, useContext, useLayoutEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react";
import type { Locale, Solution } from "./content/publication";
import { initialSession, reduceSession, type Action, type Session, type ChoiceCase } from "./learning/c04";
import { useLanguage } from "./language";

type Book = { current?: Session; drafts: Record<string, Session> };

function currentView(book: Book, cases: ChoiceCase[], locale: Locale) {
  const prior = book.current;
  if (!prior) return initialSession(cases);
  const draft = book.drafts[locale + prior.caseId] ?? { ...initialSession(cases), caseId: prior.caseId };
  return { ...draft, cases, attempts: prior.attempts, helped: prior.helped, exposed: prior.exposed };
}

function reducer(book: Book, event: { action: Action; cases: ChoiceCase[]; locale: Locale }): Book {
  const state = currentView(book, event.cases, event.locale);
  const current = reduceSession(state, event.action);
  if (current === state) return book;
  return { current, drafts: { ...book.drafts, [event.locale + current.caseId]: current } };
}

type Extras = { replay?: boolean; clue?: string; solution?: Solution };

function useCardState() {
  const { workbook, locale, cases: indices } = useLanguage();
  const cases = useMemo(() => workbook.prompts.map(prompt => prompt.identity), [workbook]);
  const [book, send] = useReducer(reducer, { drafts: {} });
  const state = currentView(book, cases, locale);
  const dispatch = useMemo(() => (action: Action) => send({ action, cases, locale }), [cases, locale]);
  const started = useRef(false);
  const [extras, setExtras] = useState<Record<string, Extras>>({});
  const key = locale + state.caseId;
  const { replay = false, clue, solution } = extras[key] ?? {};
  function update(patch: Extras) {
    setExtras(old => ({ ...old, [key]: { ...old[key], ...patch } }));
  }
  useLayoutEffect(() => {
    indices.set("C04", state.caseId === "A" ? 0 : 1);
  }, [indices, state.caseId]);
  const prompt = workbook.prompts.find(item => item.identity.caseId === state.caseId);
  if (!prompt) throw new Error("Missing C04 prompt");
  return { state, dispatch, started, prompt, replay, clue, solution,
    setReplay: (value: boolean) => update({ replay: value }),
    setSolution: (value: Solution) => update({ solution: value }),
    setClue: (value: string) => update({ clue: value }),
    next: () => dispatch({ type: "next" }) };
}

const Context = createContext<ReturnType<typeof useCardState> | null>(null);

export function CardSession({ children }: { children: ReactNode }) {
  const value = useCardState();
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useCard() {
  const card = useContext(Context);
  if (!card) throw new Error("Missing card session");
  return card;
}
