import { nextRoundSeed, promptKeys } from "./divisibility-round-seed";
import { exercise, generateExercise, topics } from "../content/divisibility";

import { activeRounds, blank, key, type Book, type Pair, type Round, type Selection } from "./divisibility-practice-state";
export { activeRounds, startBook, type Book } from "./divisibility-practice-state";

function update(book: Book, pair: Pair): Book {
  return { ...book, groups: { ...book.groups, [key(book)]: pair } };
}

// Old settings could point at a round that had no saved edit yet. Pin that
// exact prompt before navigating away, then version each newly issued group.
export function selectPractice(book: Book, selection: Selection): Book {
  const pinned = update(book, activeRounds(book));
  const next = { ...pinned, ...selection };
  return next.groups[key(next)] ? next : update(next, { current: blank(book.seed, 4), latest: book.seed });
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
  const seed = nextRoundSeed(latest, prompts(current), candidate => prompts(blank(candidate, 4)),
    previous && prompts(previous));
  return update(book, { current: blank(seed, 4), previous: current, latest: seed });
}

export function swapRounds(book: Book) {
  const pair = activeRounds(book);
  return pair.previous ? update(book, { ...pair, current: pair.previous, previous: pair.current }) : book;
}
