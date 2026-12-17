import { expect, test } from "vitest";
import { changedAddend, sceneTotal } from "../../src/math/static";

test("the marked quantities rebuild the two reference totals", () => {
  expect(sceneTotal({ kind: "sharing", plates: 3, each: 4, outside: 2 })).toBe(14);
  expect(sceneTotal({ kind: "array", rows: 4, columns: 3, spare: 0 })).toBe(12);
});

test("the second 1 in 115 is the changed addend", () => {
  expect(changedAddend("105", "115")).toEqual({ index: 1, before: 0, after: 1, from: 6, to: 7 });
  for (const other of ["105", "116", "15"]) expect(() => changedAddend("105", other)).toThrow();
});
