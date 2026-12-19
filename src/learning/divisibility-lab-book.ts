import { topics, type Level } from "../content/divisibility";
import { splitExercise, buildExercise, type BuildGoal } from "../content/divisibility-lab";

export type LabMode = "combine" | "build";
export type LabDraft = {
  step: number;
  // D3 stores digits, D4 stores tile positions so repeated digits stay distinct.
  selection: number[];
  none: boolean;
  phase: "open" | "checked" | "worked";
};
type Round = { seed: number; index: number; drafts: Record<number, LabDraft> };
type Pair = { current: Round; previous?: Round; latest: number };
export type LabBook = {
  mode: LabMode; topic: number; level: Level; goal: BuildGoal;
  rounds: Record<string, Pair>;
};

export function initialLab(mode: LabMode): LabBook {
  return { mode, topic: topics.findIndex(ds => ds.join("-") === "4-6"), level: 1, goal: "any", rounds: {} };
}

export const blankLabDraft: LabDraft = { step: 0, selection: [], none: false, phase: "open" };
const emptyRound = (seed: number): Round => ({ seed, index: 0, drafts: {} });
const key = (book: LabBook) => [book.mode, topics[book.topic].join("-"), book.level, book.goal].join("/");
const pair = (book: LabBook): Pair => book.rounds[key(book)] ?? { current: emptyRound(1), latest: 1 };

function replace(book: LabBook, value: Pair): LabBook {
  return { ...book, rounds: { ...book.rounds, [key(book)]: value } };
}

export function activeLab(book: LabBook) {
  const { current, previous } = pair(book);
  return { index: current.index, draft: current.drafts[current.index] ?? blankLabDraft, hasPrevious: !!previous };
}

function exercise(book: LabBook, { index, seed }: Round) {
  const ds = topics[book.topic];
  return book.mode === "combine" ? splitExercise(ds, index, book.level, seed)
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
  const signature = (seed: number) => {
    const q = exercise(book, emptyRound(seed));
    return "prompt" in q ? q.prompt : [...q.tiles].sort().join("");
  };
  const seen = new Set([signature(current.seed)]);
  if (previous) seen.add(signature(previous.seed));
  // Keep the generator moving forward when revisiting an older round.
  let seed = latest;
  for (let attempt = 0; attempt < 32; attempt++) {
    seed = seed === 2147483647 ? 1 : seed + 1;
    if (!seen.has(signature(seed))) break;
  }
  return replace(book, { current: emptyRound(seed), previous: current, latest: seed });
}
