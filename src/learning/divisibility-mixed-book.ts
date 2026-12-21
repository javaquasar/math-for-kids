import type { Divisor } from "../math/divisibility";

export type MixedDraft = {
  selected: Divisor[];
  rule: Divisor | null;
  stage: "pick" | "explain" | "worked";
  checked: boolean;
};
type Round = { seed: number; index: number; drafts: Record<number, MixedDraft> };
export type MixedBook = { current: Round; previous?: Round; latest: number };
export const blankMixed: MixedDraft = { selected: [], rule: null, stage: "pick", checked: false };

const round = (seed: number): Round => ({ seed, index: 0, drafts: {} });
export const initialMixed = (): MixedBook => ({ current: round(1), latest: 1 });
export const readMixed = ({ current }: MixedBook) => current.drafts[current.index] ?? blankMixed;

export function updateMixed(book: MixedBook, changes: Partial<MixedDraft>): MixedBook {
  const { current } = book;
  const draft = { ...readMixed(book), checked: false, ...changes };
  const drafts = { ...current.drafts, [current.index]: draft };
  return { ...book, current: { ...current, drafts } };
}

export function moveMixed(book: MixedBook, index: number): MixedBook {
  return { ...book, current: { ...book.current, index } };
}

export function freshMixed({ latest, current }: MixedBook): MixedBook {
  const seed = latest === 2147483647 ? 1 : latest + 1;
  return { latest: seed, current: round(seed), previous: current };
}

export function swapMixed(book: MixedBook): MixedBook {
  return book.previous ? { ...book, current: book.previous, previous: book.current } : book;
}
