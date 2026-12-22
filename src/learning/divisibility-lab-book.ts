import { nextRoundSeed, promptKeys } from "./divisibility-round-seed";
import { topics } from "../content/divisibility-topics";
import { splitExercise, buildExercise } from "../content/divisibility-lab";

import { activeLab, emptyRound, key, pair, type LabBook, type LabDraft, type Pair, type Round } from "./divisibility-lab-state";
export { activeLab, blankLabDraft, initialLab, type LabBook, type LabDraft, type LabMode } from "./divisibility-lab-state";

function replace(book: LabBook, value: Pair): LabBook {
  return { ...book, rounds: { ...book.rounds, [key(book)]: value } };
}

export function selectLab(book: LabBook, selection: Pick<LabBook, "topic" | "level" | "goal">): LabBook {
  const next = { ...replace(book, pair(book)), ...selection };
  if (next.rounds[key(next)]) return next;
  return replace(next, { current: emptyRound(1, next.mode === "combine" ? 2 : 1), latest: 1 });
}

function exercise(book: LabBook, { index, seed, generator }: Round) {
  const ds = topics[book.topic];
  return book.mode === "combine" ? splitExercise(ds, index, book.level, seed, generator ?? 1)
    : buildExercise(ds, book.goal, index, book.level, seed);
}

export function labExercise(book: LabBook) {
  return exercise(book, pair(book).current);
}

export function editLab(book: LabBook, changes: Partial<LabDraft>) {
  const saved = pair(book);
  const { index, draft } = activeLab(book);
  const drafts = { ...saved.current.drafts, [index]: { ...draft, ...changes } };
  return replace(book, { ...saved, current: { ...saved.current, drafts } });
}

export function moveLab(book: LabBook, index: number) {
  const saved = pair(book);
  return replace(book, { ...saved, current: { ...saved.current, index } });
}

export function swapLab(book: LabBook) {
  const saved = pair(book);
  return saved.previous ? replace(book, { ...saved, current: saved.previous, previous: saved.current }) : book;
}

export function newLab(book: LabBook) {
  const { current, previous, latest } = pair(book);
  const fresh = (seed: number) => emptyRound(seed, book.mode === "combine" ? 2 : 1);
  const signature = (round: Round, index: number) => {
    const q = exercise(book, { ...round, index });
    return "prompt" in q ? JSON.stringify([q.ds, q.prompt])
      : JSON.stringify([q.ds, q.goal, [...q.tiles].sort()]);
  };
  const prompts = (round: Round) => promptKeys(index => signature(round, index));
  const seed = nextRoundSeed(latest, prompts(current), candidate => prompts(fresh(candidate)),
    previous && prompts(previous));
  return replace(book, { current: fresh(seed), previous: current, latest: seed });
}
