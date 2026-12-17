import { matchesChoiceResult } from "./learning/worked-history";
import { useLearner, useProgress, useSaved, readSlice, writeSlice } from "./learner";
import { reviewCase } from "./review-catalog";
import { setPlace, submission, type Profile, type Submission } from "./storage/learner";
import { recordExposure, recordWorkedResult, studyClock, repeatReview } from "./learning/review";
import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import type { Locale, Solution } from "./content/publication";
import { initialSession, reduceSession, type Action, type Session, type ChoiceCase } from "./learning/c04";
import { useLanguage } from "./language";

type Book = { current?: Session; drafts: Record<string, Session> };

function currentView(book: Book, cases: ChoiceCase[], locale: Locale) {
  const prior = book.current;
  if (!prior) return initialSession(cases);
  function matches(run: Session) {
    const saved = run.cases.find(c => c.caseId === run.caseId);
    return saved && cases.some(c => c.caseId === saved.caseId && c.revision === saved.revision &&
      c.equivalenceId === saved.equivalenceId && c.checkId === saved.checkId && c.skillId === saved.skillId);
  }
  if (!matches(prior)) return { ...initialSession(cases), attempts: prior.attempts };
  const existing = book.drafts[locale + prior.caseId];
  const draft = existing && matches(existing) ? existing : { ...initialSession(cases), caseId: prior.caseId };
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
  const { profile } = useProgress();
  const agent = useLearner();
  const book = readSlice<Book>(profile, "choice", { drafts: {} });
  const state = currentView(book, cases, locale);
  const dispatch = useMemo(() => (action: Action) => {
    let pending: Submission | undefined;
    agent.edit(old => {
      const current = readSlice<Book>(old, "choice", { drafts: {} });
      const next = reducer(current, { action, cases, locale });
      if (next === current || !next.current) return old;
      const run = next.current;
      const card = workbook.inventory.cards.find(c => c.id === "C04")!;
      const item = reviewCase(card, cases.findIndex(c => c.caseId === run.caseId), workbook);
      if (action.type === "check" && run.attempts.at(-1)?.eventId === action.eventId) {
        pending = submission(old, "choice", next, run.attempts.at(-1)!, item, run.selected, true);
        return old;
      }
      let review = old.review;
      if (action.type === "retry" && review.round?.lastEventId && review.round.lastEventId === run.attempts.at(-1)?.eventId) {
        review = repeatReview(review, locale, [item]);
      }
      if (run.helped) review = recordExposure(review, {
        case: item, clock: studyClock(), helped: true,
      });
      const updated = writeSlice({ ...old, review }, "choice", next);
      return setPlace(updated, locale, run.phase === "prompt" ? { path: card.path } : undefined);
    }, () => pending);
  }, [agent, cases, locale, workbook]);
  const started = useRef(!!book.current);
  const [extras, setExtras] = useSaved<Record<string, Extras>>("choiceExtras", {});
  const identity = cases.find(item => item.caseId === state.caseId)!;
  const key = [locale, identity.caseId, identity.revision, identity.checkId, identity.equivalenceId].join("/");
  const { replay = false, clue, solution: saved } = extras[key] ?? {};
  const solution = matchesChoiceResult(identity.equivalenceId, saved) ? saved : undefined;
  function update(patch: Extras) {
    setExtras(old => ({ ...old, [key]: { ...old[key], ...patch } }));
  }
  useLayoutEffect(() => {
    indices.set("C04", cases.findIndex(c => c.caseId === state.caseId));
  }, [indices, state.caseId, cases]);
  const worked = useCallback(() => agent.edit(old => {
    const card = workbook.inventory.cards.find(c => c.id === "C04")!;
    const item = reviewCase(card, cases.findIndex(entry => entry.caseId === identity.caseId), workbook);
    const clock = studyClock();
    const exposed = recordExposure(old.review, { case: item, clock, exposed: true });
    const review = recordWorkedResult(exposed, { case: item, clock });
    return review === old.review ? old : { ...old, review };
  }), [agent, cases, identity, workbook]);
  const prompt = workbook.prompts.find(item => item.identity.caseId === state.caseId);
  if (!prompt) throw new Error("Missing C04 prompt");
  return { state, dispatch, started, prompt, replay, clue, solution, worked,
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

export function chooseSharing(old: Profile, cases: ChoiceCase[], index: number, locale: Locale) {
  const book = readSlice<Book>(old, "choice", { drafts: {} });
  const { caseId } = cases[index];
  const current = book.current?.caseId === caseId ? book.current : {
    ...initialSession(cases), caseId, attempts: book.current?.attempts ?? [],
  };
  const draft = currentView({ ...book, current }, cases, locale);
  return writeSlice(old, "choice", { current: draft, drafts: { ...book.drafts, [locale + caseId]: draft } });
}
