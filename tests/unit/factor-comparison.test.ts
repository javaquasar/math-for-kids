import { expect, test } from "vitest";
import { editions, type Edition } from "../../src/content/editions";
import {
  compareFactors, factorRowWidths, factorTotals, type FactorRowWidth, type FactorTotal,
} from "../../src/math/factor-comparison";

const layouts = [
  { total: 6, width: 2, fullRows: 3, grouped: 6, loose: 0, even: true, exact: true },
  { total: 6, width: 3, fullRows: 2, grouped: 6, loose: 0, even: true, exact: true },
  { total: 7, width: 2, fullRows: 3, grouped: 6, loose: 1, even: false, exact: false },
  { total: 7, width: 3, fullRows: 2, grouped: 6, loose: 1, even: false, exact: false },
  { total: 27, width: 2, fullRows: 13, grouped: 26, loose: 1, even: false, exact: false },
  { total: 27, width: 3, fullRows: 9, grouped: 27, loose: 0, even: false, exact: true },
] as const;

test("W28 offers exactly the six reviewed states", () => {
  expect(factorTotals.flatMap(total => factorRowWidths.map(width => [total, width])))
    .toEqual(layouts.map(({ total, width }) => [total, width]));
});

test.each(layouts)("W28 accounts for all $total tiles in rows of $width", ({ exact, ...expected }) => {
  const { total, width, fullRows, grouped, loose } = expected;
  const comparison = compareFactors(total, width);
  expect(comparison).toEqual({
    ...expected, rowTiles: Array(fullRows).fill(width),
    isFactor: exact, isMultiple: exact, reversedIsFactor: false, reversedIsMultiple: false,
  });
  const tilesInRows = comparison.rowTiles.reduce((sum, size) => sum + size, 0);
  expect(tilesInRows).toBe(grouped);
  expect(tilesInRows + loose).toBe(total);
  expect(loose).toBeLessThan(width);
  expect(comparison.isFactor).toBe(loose === 0);
});

test("W28 distinguishes an odd exact fit from an even exact fit and keeps both roles directed", () => {
  const sixInPairs = compareFactors(6, 2);
  const twentySevenInPairs = compareFactors(27, 2);
  const twentySevenInThrees = compareFactors(27, 3);
  expect(sixInPairs).toMatchObject({ even: true, isFactor: true, isMultiple: true, loose: 0 });
  expect(twentySevenInPairs).toMatchObject({ even: false, isFactor: false, isMultiple: false, loose: 1 });
  expect(twentySevenInThrees).toMatchObject({ even: false, isFactor: true, isMultiple: true, loose: 0 });
  expect(twentySevenInThrees).toMatchObject({ reversedIsFactor: false, reversedIsMultiple: false });
});

test.each([[9, 3], [0, 3], [6, 0], [6, 1], [6, 2.5], [Infinity, 2]])(
  "W28 rejects unsupported selections %s and %s",
  (total, width) => expect(() => compareFactors(total as FactorTotal, width as FactorRowWidth)).toThrow(RangeError),
);

test("W28 layouts avoid assessed rectangles and facts in the actual published inventory in all editions", () => {
  const release = editions();
  const keys = new Set(layouts.map(({ total, width }) => {
    const { fullRows } = compareFactors(total, width);
    return fullRows < width ? `rectangle/${total}/${fullRows}/${width}` : `rectangle/${total}/${width}/${fullRows}`;
  }));
  for (const locale of ["en", "uk", "ru"] as const) {
    const { workbook } = JSON.parse(release.steps[release.resources[locale].path]) as Edition;
    const cases = workbook.inventory.cards.flatMap(card => card.cases);
    expect(cases.find(item => item.equivalenceId === "C08-D")?.modelKeys).toContain("rectangle/9/3/3");
    expect(cases.find(item => item.equivalenceId === "C09-A")?.modelKeys).toContain("rectangle/21/3/7");
    const collisions = cases.filter(item => item.modelKeys?.some(key => keys.has(key)));
    expect(collisions.map(item => item.equivalenceId), locale).toEqual([]);
  }
});
