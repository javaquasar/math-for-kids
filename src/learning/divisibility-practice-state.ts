import { modes, roundSize, topics, type Level, type Mode } from "../content/divisibility-topics";
import type { Draft } from "./divisibility";

export type Selection = { topic: number; mode: Mode; level: Level };
export type Round = { generator?: 2 | 3 | 4; seed: number; index: number; drafts: Record<number, Draft> };
export type Pair = { current: Round; previous?: Round; latest: number };
export type Book = Selection & { generator?: 3 | 4; seed: number; groups: Record<string, Pair> };

export const key = ({ topic, mode, level }: Selection) => [topics[topic].join("-"), mode, level].join("/");
export const blank = (seed: number, generator?: 2 | 3 | 4): Round => ({ ...(generator && { generator }), seed, index: 0, drafts: {} });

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
  return { generator: 4, topic: 0, mode: "decide", level: 1, ...selection, seed, groups };
}

export function activeRounds(book: Book): Pair {
  return book.groups[key(book)] ?? { current: blank(book.seed, book.generator ?? 2), latest: book.seed };
}
