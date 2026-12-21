type Round<D> = { seed: number; index: number; drafts: Record<number, D> };
export type Workbook<D> = { current: Round<D>; previous?: Round<D>; latest: number };

// Keep the stored shape of the original mixed rounds. Each activity has its own saved slice.
export function workbookRounds<D extends { checked: boolean }>(empty: D) {
  const round = (seed: number): Round<D> => ({ seed, index: 0, drafts: {} });
  const initial = (): Workbook<D> => ({ current: round(1), latest: 1 });
  const read = ({ current }: Workbook<D>): D => current.drafts[current.index] ?? empty;

  function edit(book: Workbook<D>, changes: Partial<D>): Workbook<D> {
    const { current } = book;
    const draft = { ...read(book), checked: false, ...changes };
    const drafts = { ...current.drafts, [current.index]: draft };
    return { ...book, current: { ...current, drafts } };
  }

  function move(book: Workbook<D>, index: number): Workbook<D> {
    return { ...book, current: { ...book.current, index } };
  }

  function fresh({ latest, current }: Workbook<D>): Workbook<D> {
    const seed = latest === 2147483647 ? 1 : latest + 1;
    return { latest: seed, current: round(seed), previous: current };
  }

  function swap(book: Workbook<D>): Workbook<D> {
    return book.previous ? { ...book, current: book.previous, previous: book.current } : book;
  }
  return { initial, read, edit, move, fresh, swap };
}
