import { expect, test } from "vitest";
import { comparisons, explainFit } from "../../src/learning/contrast";
import { editions, type Edition } from "../../src/content/editions";
import { rectangleKey } from "../../src/learning/model-exposure";
import { practiceCase } from "../../src/review-catalog";
import { blankProfile } from "../../src/storage/learner";
import { contrasts } from "../../src/content/contrasts";

test.each([
  [3, [3]], [4, [4, 0]], [5, [5, 1]], [8, [8, 4, 0]],
] as const)("compare all full rounds for %i loose oranges", (start, remaining) => {
  const item = comparisons.sharing.items.find(example => example.tab === String(start))!;
  expect(item.steps.map(step => step.board.loose)).toEqual(remaining);
  for (const [index, { board, canGive, equation }] of item.steps.entries()) {
    expect(board.plates).toBe(4);
    expect(board.counts).toEqual(Array(4).fill(4 + index));
    expect(board.counts.reduce((sum, n) => sum + n, board.loose)).toBe(board.total);
    expect(canGive).toBe(remaining[index] >= 4);
    expect(equation).toBe(`${start} = ${index} × 4 + ${remaining[index]}`);
  }
  expect(item.steps.at(-1)?.board).toEqual(item.after[0].board);
  expect(item.steps.at(-1)?.canGive).toBe(false);
});

test.each([
  [7, false, true], [8, true, true], [9, true, false],
] as const)("predict both exact-fit conditions for %i tiles", (supply, full, used) => {
  const item = comparisons.arrays.items.find(example => example.tab === String(supply))!;
  expect(explainFit(item, full, undefined)).toBeUndefined();
  expect(explainFit(item, undefined, used)).toBeUndefined();
  for (const spaces of [true, false]) for (const tiles of [true, false]) {
    const result = explainFit(item, spaces, tiles);
    expect(result?.message).toBe(full === spaces && used === tiles ? "contrastRight" : "contrastCompare");
    expect(result?.answer).toEqual(item.choices[item.correct]);
  }
  expect(item.after[0]).toMatchObject({
    filled: Math.min(supply, 8), missing: full ? 0 : 1, spare: used ? 0 : 1,
  });
});

const release = editions();
test.each(["en", "uk", "ru"] as const)("new round views and tray do not supply a scored calculation in %s", locale => {
  const { workbook }: Edition = JSON.parse(release.steps[release.resources[locale].path]);
  const cards = workbook.inventory.cards;
  const profile = blankProfile();
  const { rows, columns, supplies } = contrasts.arrays;
  profile.slices.seen = new Set(supplies.map(supply => rectangleKey(supply, columns, rows)));
  profile.slices.division = { seen: new Set(comparisons.sharing.items.flatMap(item =>
    item.steps.map(({ board }) => board.total + "/" + board.plates))) };
  for (const id of ["C03", "C05", "C10"]) {
    const card = cards.find(card => card.id === id)!;
    for (const index of card.cases.keys()) {
      expect(practiceCase(card, index, workbook, profile).explored, id).toBeFalsy();
    }
  }
});
