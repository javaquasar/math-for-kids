import { exercise, generateExercise, modes, roundSize, topics, type Level, type Mode } from "../content/divisibility";
import type { Draft } from "./divisibility";

type Selection = { topic: number; mode: Mode; level: Level };
type Round = { seed: number; index: number; drafts: Record<number, Draft> };
type Pair = { current: Round; previous?: Round; latest: number };
export type Book = Selection & { seed: number; groups: Record<string, Pair> };

const key = ({ topic, mode, level }: Selection) => [topics[topic].join("-"), mode, level].join("/");
const blank = (seed: number): Round => ({ seed, index: 0, drafts: {} });

export function startBook(slices: Record<string, unknown>, seed: number): Book {
  const position = slices["divisibility-position-v1"] as { topic: number; mode: Mode; index: number } | undefined;
  const groups: Book["groups"] = {};
  let selection: Selection | undefined;
  // Seed zero always replays the original fixed bank. Never apply an old
  // response to a generated prompt, even if the two positions coincide.
  if (position || Object.keys(slices).some(k => k.startsWith("divisibility-v1/"))) {
    for (const [topic, ds] of topics.entries()) for (const mode of modes) {
      const here = { topic, mode, level: 1 } as const;
      const current = blank(0);
      const active = position?.topic === topic && position.mode === mode;
      for (let i = 0; i < roundSize; i++) {
        const draft = slices[`divisibility-v1/${ds.join("-")}/${mode}/${i}`] as Draft | undefined;
        if (draft) current.drafts[i] = draft;
      }
      const first = Object.keys(current.drafts)[0];
      if (!active && first === undefined) continue;
      current.index = active ? position.index : Number(first);
      groups[key(here)] = { current, latest: seed };
      if (active || !selection) selection = here;
    }
  }
  return { topic: 0, mode: "decide", level: 1, ...selection, seed, groups };
}

export function activeRounds(book: Book): Pair {
  return book.groups[key(book)] ?? { current: blank(book.seed), latest: book.seed };
}

function update(book: Book, pair: Pair): Book {
  return { ...book, groups: { ...book.groups, [key(book)]: pair } };
}

export function changeRound(book: Book, change: Partial<Pick<Round, "index" | "drafts">>) {
  const pair = activeRounds(book);
  return update(book, { ...pair, current: { ...pair.current, ...change } });
}

export function question(book: Book) {
  const { seed, index } = activeRounds(book).current;
  const ds = topics[book.topic];
  return seed === 0 ? exercise(ds, book.mode, index) : generateExercise(ds, book.mode, index, book.level, seed);
}

export function freshRound(book: Book) {
  const { current, latest } = activeRounds(book);
  // Neighbouring seeds use different ranges. Swapping back must not rewind
  // the generator or repeat the first prompt of the restored round.
  let seed = latest === 2147483647 ? 2 : latest + 1;
  // V1 first prompts always start below 5000, like even seeds.
  if (seed % 2 === current.seed % 2) seed = seed === 2147483647 ? 2 : seed + 1;
  return update(book, { current: blank(seed), previous: current, latest: seed });
}

export function swapRounds(book: Book) {
  const pair = activeRounds(book);
  return pair.previous ? update(book, { ...pair, current: pair.previous, previous: pair.current }) : book;
}
