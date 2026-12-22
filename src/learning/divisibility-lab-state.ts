import { topics, type Level } from "../content/divisibility-topics";
import type { BuildGoal } from "../content/divisibility-lab";

export type LabMode = "combine" | "build";
export type LabDraft = {
  step: number;
  // D3 stores digits, D4 stores tile positions so repeated digits stay distinct.
  selection: number[];
  none: boolean;
  phase: "open" | "checked" | "worked";
};
export type Round = { generator?: 1 | 2; seed: number; index: number; drafts: Record<number, LabDraft> };
export type Pair = { current: Round; previous?: Round; latest: number };
export type LabBook = {
  generator?: 1 | 2;
  mode: LabMode; topic: number; level: Level; goal: BuildGoal;
  rounds: Record<string, Pair>;
};

export function initialLab(mode: LabMode): LabBook {
  return { mode, generator: mode === "combine" ? 2 : 1, topic: topics.findIndex(ds => ds.join("-") === "4-6"), level: 1, goal: "any", rounds: {} };
}

export const blankLabDraft: LabDraft = { step: 0, selection: [], none: false, phase: "open" };
export const emptyRound = (seed: number, generator: 1 | 2): Round => ({ generator, seed, index: 0, drafts: {} });
export const key = (book: LabBook) => [book.mode, topics[book.topic].join("-"), book.level, book.goal].join("/");
export const pair = (book: LabBook): Pair => book.rounds[key(book)] ?? { current: emptyRound(1, book.generator ?? 1), latest: 1 };

export function activeLab(book: LabBook) {
  const { current, previous } = pair(book);
  return { index: current.index, draft: current.drafts[current.index] ?? blankLabDraft, hasPrevious: !!previous };
}
