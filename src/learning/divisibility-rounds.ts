import { nextRoundSeed, promptKeys } from "./divisibility-round-seed";
import { exercise, generateExercise, modes, roundSize, topics, type Level, type Mode } from "../content/divisibility";
import type { Draft } from "./divisibility";

type Selection = { topic: number; mode: Mode; level: Level };
type Round = { generator?: 2 | 3; seed: number; index: number; drafts: Record<number, Draft> };
type Pair = { current: Round; previous?: Round; latest: number };
export type Book = Selection & { generator?: 3; seed: number; groups: Record<string, Pair> };

const key = ({ topic, mode, level }: Selection) => [topics[topic].join("-"), mode, level].join("/");
const blank = (seed: number, generator?: 2 | 3): Round => ({ ...(generator && { generator }), seed, index: 0, drafts: {} });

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
  return { generator: 3, topic: 0, mode: "decide", level: 1, ...selection, seed, groups };
}

export function activeRounds(book: Book): Pair {
  return book.groups[key(book)] ?? { current: blank(book.seed, book.generator ?? 2), latest: book.seed };
}

function update(book: Book, pair: Pair): Book {
  return { ...book, groups: { ...book.groups, [key(book)]: pair } };
}

// Old settings could point at a round that had no saved edit yet. Pin that
// exact prompt before navigating away, then version each newly issued group.
export function selectPractice(book: Book, selection: Selection): Book {
  const pinned = update(book, activeRounds(book));
  const next = { ...pinned, ...selection };
  return next.groups[key(next)] ? next : update(next, { current: blank(book.seed, 3), latest: book.seed });
}

export function changeRound(book: Book, change: Partial<Pick<Round, "index" | "drafts">>) {
  const pair = activeRounds(book);
  return update(book, { ...pair, current: { ...pair.current, ...change } });
}

function exerciseAt(book: Book, { seed, generator }: Round, index: number) {
  const ds = topics[book.topic];
  return seed === 0 ? exercise(ds, book.mode, index)
    : generateExercise(ds, book.mode, index, book.level, seed, generator ?? 2);
}

export function question(book: Book) {
  const { current } = activeRounds(book);
  return exerciseAt(book, current, current.index);
}

export function freshRound(book: Book) {
  const { current, previous, latest } = activeRounds(book);
  const prompts = (round: Round) => promptKeys(index => {
    const q = exerciseAt(book, round, index);
    // A pick task is the same collection in any display order.
    return JSON.stringify([q.ds, q.mode, q.prompt || [...q.options].sort()]);
  });
  const seed = nextRoundSeed(latest, prompts(current), candidate => prompts(blank(candidate, 3)),
    previous && prompts(previous));
  return update(book, { current: blank(seed, 3), previous: current, latest: seed });
}

export function swapRounds(book: Book) {
  const pair = activeRounds(book);
  return pair.previous ? update(book, { ...pair, current: pair.previous, previous: pair.current }) : book;
}
