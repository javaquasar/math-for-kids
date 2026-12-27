import { canUpgradePractice, practiceRevision } from "./learning/practice-revisions";
import { useLearner, useProgress, useSaved, readSlice, writeSlice } from "./learner";
import { currentDelivery, hintTerms, nextPracticeCase, practiceEntry, reviewCase, type PracticeDelivery } from "./review-catalog";
import { setPlace, submission, type Profile, type Submission } from "./storage/learner";
import { hasCueEvent, isRecent, recordCue, recordExposure, studyClock, repeatReview, type ReviewCase } from "./learning/review";
import { useLanguage } from "./language";
import type { Locale } from "./content/publication";
import { move, type Move, type Work } from "./division-session";
import { createContext, useContext, useLayoutEffect, useMemo, useCallback, useRef, type Dispatch, type SetStateAction, type ReactNode } from "react";
import type { Workbook } from "./content/publication";
import type { Prompt, Solution } from "./content/inventory-schema";
import { emptyDraft, grade, type Attempt, type Draft } from "./learning/practice";

export type CardInfo = Workbook["inventory"]["cards"][number];
export type LessonInfo = Workbook["inventory"]["lessons"][number];

type Run = {
  index: number;
  guided?: boolean;
  revision?: number;
  deliveryVersion?: PracticeDelivery;
  identity?: string;
  check?: string;
  phase: "prompt" | "miss" | "explanation";
  draft: Draft;
  work?: Work;
  marks: number[];
  helped: boolean;
  lookedUp?: boolean;
  hinted?: boolean;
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
  index: 0, deliveryVersion: currentDelivery, phase: "prompt", draft: emptyDraft, helped: false, exposed: false,
  marks: [], attempts: [], clueOpen: false, replay: false,
};
type Action =
  | { type: "start"; freshEntry?: boolean; supported?: boolean }
  | { type: "choose" | "hide" | "retry" | "next" | "replay" | "consult" }
  | { type: "mark"; position?: number }
  | { type: "work"; initial: Work; change: Move | { type: "reset" } }
  | { type: "edit"; field: keyof Draft; value: string }
  | { type: "hint"; clue: string }
  | { type: "reveal"; solution: Solution }
  | { type: "check"; solution: Solution; prompt: Prompt; eventId: string; explored: boolean };

type Event = { card: CardInfo; index: number; action: Action };
function reduceRun(run: Run, card: CardInfo, action: Action, nextIndex?: number): Run {
  switch (action.type) {
    case "choose": return run;
    case "start": return action.supported && !run.guided ? { ...run, guided: true } : run;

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
    case "hint": return { ...run, clue: action.clue, clueOpen: true, hinted: true, helped: true };
    case "hide": return { ...run, clueOpen: false };
    case "replay": return run.phase === "explanation" ? { ...run, replay: !run.replay } : run;
    case "reveal": return run.clueOpen || run.phase === "miss"
      ? { ...run, phase: "explanation", exposed: true, clueOpen: false, solution: action.solution } : run;
    case "retry": return run.phase === "prompt" ? run : {
      ...initialRun, index: run.index, deliveryVersion: run.deliveryVersion, guided: run.guided, hinted: run.hinted, attempts: run.attempts, helped: run.helped, exposed: run.exposed, lookedUp: run.lookedUp,
    };
    case "next": {
      if (run.phase !== "explanation" || nextIndex === undefined) return run;
      const deliveryVersion = run.deliveryVersion ?? (run.index === 2 ? undefined : 2);
      return { ...initialRun, index: nextIndex, deliveryVersion, attempts: run.attempts,
        guided: card.method === "term" ? undefined : run.guided };
    }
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

function compatible(book: Book, cards: CardInfo[]) {
  function restore(state: State, drafts: boolean) {
    const restored: State = {};
    for (const [key, run] of Object.entries(state)) {
      const [locale, id, index] = drafts ? key.split("/") : [undefined, key];
      const card = cards.find(c => c.id === id);
      if (!card || run.check !== id + "-check" || !run.identity ||
          card.cases[run.index]?.equivalenceId !== run.identity) continue;
      if (drafts && (!locale || !["en", "uk", "ru"].includes(locale) || index !== String(run.index))) continue;
      if (run.revision === card.revision) {
        restored[key] = run;
        continue;
      }
      const revision = practiceRevision(id);
      if (!revision || card.method !== revision.method || !canUpgradePractice(id, run.revision, card.revision) ||
          (revision.choices && run.draft.choice && !revision.choices.includes(run.draft.choice))) continue;

      const sharing = run.identity === "C05-B";
      const enCache = !drafts || locale === "en";
      const caseId = card.cases[run.index].caseId;
      // C, E and all three contrast cases (G–I) reuse A's clue.
      const fitClue = id === "C10" && (enCache || ["A", "C", "E", "G", "H", "I"].includes(caseId));
      const fitSolution = id === "C10" && caseId !== "H" && (caseId !== "B" || enCache);
      const oldFactorClue = id === "C11" && run.revision === 1 && enCache &&
        ["C11-A", "C11-C", "C11-E"].includes(run.identity);
      const digitSumClue = id === "C15" && ["A", "C", "E"].includes(caseId);
      const clueChanged = sharing || fitClue || oldFactorClue || run.identity === "C07-F" || digitSumClue;
      restored[key] = {
        ...run,
        revision: card.revision,
        ...(clueChanged ? { clue: undefined, clueOpen: false } : {}),
        ...(sharing || fitSolution ? { solution: undefined } : {}),
      };
    }
    return restored;
  }
  return { current: restore(book.current, false), drafts: restore(book.drafts, true) };
}

function localRun(book: Book, id: string, locale: Locale, index: number) {
  const prior = book.current[id];
  const local = book.drafts[[locale, id, index].join("/")] ?? { ...initialRun, index };
  if (!prior || prior.index !== index) return local;
  // A language switch keeps the route, never the other edition's selected answer.
  const selected = { ...local, deliveryVersion: prior.deliveryVersion };
  if (wordCards.includes(id)) return selected;
  return { ...selected, guided: prior.guided ?? local.guided, work: prior.work, marks: prior.marks, attempts: prior.attempts,
    helped: prior.helped || local.helped, exposed: prior.exposed || local.exposed };
}

function reducer(book: Book, { card, index, action }: Event, nextIndex?: number): Book {
  const { id, locale } = card;
  const prior = book.current[id];
  if (!prior && action.type === "consult") return book;
  if (action.type !== "choose" && prior && prior.index !== index) return book;
  const cached = localRun(book, id, locale, index);
  const run = cached.revision && (cached.revision !== card.revision || cached.identity !== card.cases[index].equivalenceId)
    ? { ...initialRun, index } : cached;
  const updated = reduceRun(run, card, action, nextIndex);
  if (action.type === "next" && updated === run) return book;
  const key = [locale, id, updated.index].join("/");
  if (action.type !== "choose" && action.type !== "next" && updated === run && book.drafts[key]?.revision === card.revision && !(action.type === "start" && run.guided)) return book;
  return { ...book, drafts: { ...book.drafts, [key]: updated },
    current: { ...book.current, [id]: updated } };
}

type WordPresentation = {
  term: string; locale: Locale; clock: ReturnType<typeof studyClock>; eventId: string;
  draft?: { key: string; card: CardInfo; item: ReviewCase };
};

function rememberPresentedWord(profile: Profile, presentation: WordPresentation): Profile {
  const review = recordCue(profile.review, presentation);
  if (review === profile.review) return profile;
  const { draft, clock } = presentation;
  const recorded = { ...profile, review };
  if (!draft) return recorded;
  const { key, card, item } = draft;
  const book = readSlice(profile, "practice", initialBook);
  const cached = book.drafts[key];
  if (!cached) return recorded;
  const run = compatible({ current: {}, drafts: { [key]: cached } }, [card]).drafts[key];
  // Another tab may have checked this case or selected a different case. Only the exact
  // unfinished response that existed when the word appeared may receive help.
  if (!run || run.revision !== item.revision || run.identity !== item.equivalenceId || run.check !== item.checkId ||
      run.phase === "explanation" || run.lookedUp) return recorded;
  const helped = { ...run, helped: true, lookedUp: true };
  return writeSlice({
    ...profile,
    review: recordExposure(review, { case: item, clock, helped: true }),
  }, "practice", { ...book, drafts: { ...book.drafts, [key]: helped } });
}

type Filters = Record<string, { topic: string; kind: string; search: string }>;
const Practice = createContext<{
  runs: State; dispatch: Dispatch<Event>; filters: Filters; setFilters: Dispatch<SetStateAction<Filters>>;
  presentWords: (ids: readonly string[]) => void; recent: (id: string) => boolean;
} | null>(null);
export function PracticeSession({ children }: { children: ReactNode }) {
  const { locale, cases, workbook } = useLanguage();
  const agent = useLearner();
  const { profile } = useProgress();
  const stored = readSlice(profile, "practice", initialBook);
  const book = useMemo(() => compatible(stored, workbook.inventory.cards), [stored, workbook]);
  const [filters, setFilters] = useSaved<Filters>("filters", {});
  const presentations = useRef<WordPresentation[]>([]);
  const savePresentations = useCallback(() => {
    const { confirmedProfile, status } = agent.read();
    presentations.current = presentations.current.filter(({ term, locale, eventId }) =>
      !hasCueEvent(confirmedProfile.review, term, locale, eventId));
    if (!presentations.current.length || !["ready", "saving", "stale"].includes(status)) return;
    agent.edit(old => presentations.current.reduce(rememberPresentedWord, old));
  }, [agent]);
  useLayoutEffect(() => agent.subscribe(() => {
    const { status } = agent.read();
    if (status === "ready" || status === "stale") savePresentations();
  }), [agent, savePresentations]);
  const presentWords = useCallback((ids: readonly string[]) => {
    const { profile } = agent.read();
    const current = compatible(readSlice(profile, "practice", initialBook), workbook.inventory.cards);
    const clock = studyClock();
    for (const term of ids) {
      const card = workbook.inventory.cards.find(card => card.id === term);
      const index = current.current[term]?.index;
      const key = [locale, term, index].join("/");
      const run = current.drafts[key];
      const draft = card && index !== undefined && run && run.phase !== "explanation" && !run.lookedUp
        ? { key, card, item: reviewCase(card, index, workbook) } : undefined;
      presentations.current.push({ term, locale, clock, eventId: crypto.randomUUID(), draft });
    }
    savePresentations();
  }, [agent, locale, savePresentations, workbook]);
  const recent = (id: string) => isRecent(profile.review, id, locale, studyClock());
  const dispatch = useCallback((event: Event) => {
    const { card, action, index } = event;
    let pending: Submission | undefined;
    agent.edit(old => {
      const current = compatible(readSlice(old, "practice", initialBook), workbook.inventory.cards);
      const running = current.current[card.id];
      const entry = action.type === "start" && action.freshEntry ? practiceEntry(card, workbook, old, running?.index) : undefined;
      const selected: Event = entry
        ? { card, index: entry.index, action: { type: "start", supported: entry.mode === "supported" } }
        : event;
      const nextIndex = action.type === "next" ? nextPracticeCase(card, index, running?.deliveryVersion, workbook, old) : undefined;
      const next = reducer(current, selected, nextIndex);
      if (current === next) return old;
      const run = next.current[card.id];
      const item = reviewCase(card, run.index, workbook);
      const clock = studyClock();
      const entered = action.type === "start" || action.type === "next";
      const guarded = !!item.recallTerm && isRecent(old.review, item.recallTerm, card.locale, clock);
      const unguardedReturn = item.recallTerm && run.guided && entered && !guarded && !run.helped && !run.exposed;
      const guided = unguardedReturn ? false : run.guided ?? guarded;
      const saved = { ...run, guided, revision: card.revision, identity: item.equivalenceId, check: item.checkId };
      const key = [card.locale, card.id, run.index].join("/");
      const value = { current: { ...next.current, [card.id]: saved }, drafts: { ...next.drafts, [key]: saved } };
      if (action.type === "check") {
        const attempt = run.attempts.at(-1);
        if (!attempt || attempt.eventId !== action.eventId) return old;
        if (!guided) {
          if (run.hinted) item.suppliesTerms = [...(item.suppliesTerms ?? []), ...hintTerms(card, run.index)];
          pending = submission(old, "practice", value, attempt, item, run.draft, true);
          return old;
        }
        // A guarded word or exhausted lab offers feedback without a receipt, date change or round slot.
        saved.attempts = run.attempts.slice(0, -1);
        saved.helped = true;
      }
      let review = old.review;
      if (action.type === "retry" && review.round?.lastEventId === run.attempts.at(-1)?.eventId && review.round?.lastEventId) {
        review = repeatReview(review, card.locale, [item]);
      }
      // The explanation can still fail to mount. Its visible result records the reveal.
      const exposed = saved.exposed && action.type !== "reveal" && action.type !== "check";
      if (saved.helped || exposed) {
        review = recordExposure(review, { case: item, clock, helped: saved.helped, exposed });
      }
      const updated = writeSlice({ ...old, review }, "practice", value);
      if (action.type === "consult" || action.type === "replay") return updated;
      if (saved.phase !== "prompt") return setPlace(updated, card.locale);
      if (entered && index === saved.index && old.places[card.locale]?.path === card.path) return updated;
      return setPlace(updated, card.locale, { path: card.path });
    }, () => pending);
  }, [agent, workbook]);
  const runs = useMemo(() => Object.fromEntries(Object.entries(book.current).map(([id, run]) =>
    [id, localRun(book, id, locale, run.index)])), [book, locale]);
  useLayoutEffect(() => {
    for (const [id, run] of Object.entries(runs)) cases.set(id, run.index);
  }, [cases, runs]);
  return <Practice.Provider value={{ runs, dispatch, filters, setFilters, presentWords, recent }}>{children}</Practice.Provider>;
}

export function choosePractice(old: Profile, card: CardInfo, index: number) {
  const book = readSlice(old, "practice", initialBook);
  const selected = compatible(book, [card]);
  const next = reducer(selected, { card, index, action: { type: "choose" } });
  const item = card.cases[index];
  const run = { ...next.current[card.id], guided: false, revision: card.revision,
    identity: item.equivalenceId, check: card.id + "-check" };
  const key = [card.locale, card.id, index].join("/");
  return writeSlice(old, "practice", { current: { ...book.current, [card.id]: run }, drafts: { ...book.drafts, [key]: run } });
}

export function usePractice() {
  const session = useContext(Practice);
  if (!session) throw new Error("Missing practice provider");
  return session;
}
