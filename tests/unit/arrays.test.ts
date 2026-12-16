import { expect, test } from "vitest";
import { arrange, factorPairs, frame, maxColumns, rowCounts, turn } from "../../src/math/arrays";
import { exactFit } from "../../src/math/static";

const domain = Array.from({ length: 36 }, (_, index) => {
  const supply = index + 1;
  return Array.from({ length: supply }, (_, row) => [supply, row + 1] as const);
}).flat();

test.each(domain)("arranges %i tiles in %i equal rows", (supply, rows) => {
  const result = arrange(supply, rows);
  expect(result).toMatchObject({ supply, rows, columns: Math.floor(supply / rows), missing: 0 });
  expect(result.product).toBe(result.columns * rows);
  expect(result.product + result.spare).toBe(supply);
  expect(result.spare).toBeLessThan(rows);
  expect(result.exact).toBe(supply % rows === 0);
  expect(frame(supply, rows, result.columns)).toEqual(result);
  expect(rowCounts(result)).toEqual(Array(rows).fill({ tiles: result.columns, empty: 0 }));
  if (result.exact) {
    const turned = turn(result);
    expect(turned).toEqual({ ...result, rows: result.columns, columns: result.rows });
    expect(turn(turned)).toEqual(result);
  } else {
    expect(turn(result)).toBe(result);
  }
});

test.each([[17, 0, 1, "no"], [18, 0, 0, "yes"], [19, 1, 0, "no"]] as const)(
  "keeps a proposed 3 × 6 frame fixed with %i supplied tiles",
  (supply, spare, missing, optionId) => {
    const result = frame(supply, 3, 6);
    expect(result).toEqual({ supply, rows: 3, columns: 6, product: 18, spare, missing, exact: optionId === "yes" });
    expect(exactFit(3, 6, supply)).toEqual({ product: 18, difference: spare - missing, optionId });
    if (missing > 0) {
      expect(turn(result)).toBe(result);
      expect(arrange(supply, 3)).toEqual({
        supply, rows: 3, columns: 5, product: 15, spare: 2, missing: 0, exact: false,
      });
    }
  },
);

test("lists sorted pairs for one tile, a prime, an even supply and a square", () => {
  expect(factorPairs(1)).toEqual([[1, 1]]);
  expect(factorPairs(13)).toEqual([[1, 13]]);
  expect(factorPairs(18)).toEqual([[1, 18], [2, 9], [3, 6]]);
  expect(factorPairs(36)).toEqual([[1, 36], [2, 18], [3, 12], [4, 9], [6, 6]]);
  expect(frame(36, 1, 36)).toEqual(turn(frame(36, 36, 1)));
  expect(turn(frame(36, 6, 6))).toEqual(frame(36, 6, 6));
});

test.each([0, -1, 37, 1.5, Number.NaN, Infinity])("rejects invalid supply %s in each path", (supply) => {
  expect(() => arrange(supply, 1)).toThrow(/supply/);
  expect(() => frame(supply, 1, 1)).toThrow(/supply/);
  expect(() => factorPairs(supply)).toThrow(/supply/);
});

test.each([0, -1, 2.5, 37, Number.NaN])("rejects invalid requested row count %s", (rows) => {
  expect(() => arrange(36, rows)).toThrow(/Row count/);
});

test.each([[0, 3], [3, -1], [1.5, 4], [6, 7], [1, 37], [Infinity, 2]] as const)(
  "rejects a frame with sides %s and %s outside its domain",
  (rows, columns) => {
    expect(() => frame(18, rows, columns)).toThrow(/Frame sides/);
  },
);

test("rejects inconsistent rectangle counts before turning", () => {
  expect(() => turn({ ...frame(17, 3, 6), missing: 0, exact: true })).toThrow(/counts/);
});

test.each([[1, 36], [3, 12], [5, 7], [6, 6], [36, 1]] as const)(
  "gives the largest available column count for %i rows",
  (rows, columns) => {
    expect(maxColumns(rows)).toBe(columns);
    expect(frame(18, rows, columns).product).toBeLessThanOrEqual(36);
    expect(() => frame(18, rows, columns + 1)).toThrow(/Frame sides/);
  },
);

test.each(Array.from({ length: 36 }, (_, index) => index + 1))(
  "counts each row of a 36-place frame with %i supplied tiles",
  (supply) => {
    const rows = rowCounts(frame(supply, 6, 6));
    expect(rows).toHaveLength(6);
    expect(rows.every(({ tiles, empty }) => tiles + empty === 6)).toBe(true);
    expect(rows.reduce((sum, { tiles }) => sum + tiles, 0)).toBe(supply);
    expect(rows.reduce((sum, { empty }) => sum + empty, 0)).toBe(36 - supply);
    const fullRows = Math.floor(supply / 6);
    expect(rows.slice(0, fullRows).every(({ tiles }) => tiles === 6)).toBe(true);
    if (fullRows < 6) expect(rows[fullRows].tiles).toBe(supply % 6);
    expect(rows.slice(fullRows + 1).every(({ tiles }) => tiles === 0)).toBe(true);
  },
);

test("counts a missing last place and preserves completely empty rows", () => {
  expect(rowCounts(frame(17, 3, 6))).toEqual([
    { tiles: 6, empty: 0 }, { tiles: 6, empty: 0 }, { tiles: 5, empty: 1 },
  ]);
  expect(rowCounts(frame(8, 4, 3))).toEqual([
    { tiles: 3, empty: 0 }, { tiles: 3, empty: 0 }, { tiles: 2, empty: 1 }, { tiles: 0, empty: 3 },
  ]);
  expect(rowCounts(frame(1, 36, 1))).toEqual([{ tiles: 1, empty: 0 }, ...Array(35).fill({ tiles: 0, empty: 1 })]);
});

test("leaves spare tiles outside the frame counts and rejects inconsistent input", () => {
  const result = frame(19, 3, 6);
  expect(result.spare).toBe(1);
  expect(rowCounts(result)).toEqual(Array(3).fill({ tiles: 6, empty: 0 }));
  expect(rowCounts(frame(36, 1, 36))).toEqual([{ tiles: 36, empty: 0 }]);
  expect(() => rowCounts({ ...result, spare: 0 })).toThrow(/counts/);
});
