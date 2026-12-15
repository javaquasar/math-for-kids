import { expect, test } from "vitest";
import { completed, distribute, emptyBoard, giveRound, inspect, moveOrange, type Board } from "../../src/math/division";
import { completeSharing } from "../../src/math/sharing";

const domain = Array.from({ length: 25 }, (_, total) =>
  Array.from({ length: 6 }, (_, index) => [total, index + 1] as const),
).flat();

test.each(domain)("shares %i oranges among %i plates", (total, plates) => {
  const answer = completeSharing({ total, plates, each: 0, outside: total });
  const automatic = distribute(total, plates);
  expect(automatic.counts).toEqual(Array(plates).fill(answer.each));
  expect(automatic.loose).toBe(answer.outside);
  expect(automatic.loose).toBeLessThan(plates);
  expect(automatic.counts.reduce((sum, count) => sum + count, automatic.loose)).toBe(total);
  expect(inspect(automatic)).toBe("complete");

  const start = emptyBoard(total, plates);
  expect(start).toEqual({ total, plates, counts: Array(plates).fill(0), loose: total });
  expect(completed(start)).toEqual(answer);
  let byRound = start;
  for (let round = 0; round < answer.each; round++) {
    expect(inspect(byRound)).toBe("round");
    byRound = giveRound(byRound);
  }
  expect(byRound).toEqual(automatic);
  expect(giveRound(byRound)).toBe(byRound);
});

test("the guided sequence changes the loose count before and after the complete round", () => {
  expect([12, 13, 14, 15, 16].map((total) => distribute(total, 3))).toEqual([
    { total: 12, plates: 3, counts: [4, 4, 4], loose: 0 },
    { total: 13, plates: 3, counts: [4, 4, 4], loose: 1 },
    { total: 14, plates: 3, counts: [4, 4, 4], loose: 2 },
    { total: 15, plates: 3, counts: [5, 5, 5], loose: 0 },
    { total: 16, plates: 3, counts: [5, 5, 5], loose: 1 },
  ]);
  const waiting: Board = { total: 15, plates: 3, counts: [4, 4, 4], loose: 3 };
  expect(inspect(waiting)).toBe("round");
  expect(giveRound(waiting)).toEqual(distribute(15, 3));
  expect(waiting).toEqual({ total: 15, plates: 3, counts: [4, 4, 4], loose: 3 });
});

test("manual giving and taking preserves the actual uneven board and its total", () => {
  const start = emptyBoard(8, 3);
  const first = moveOrange(start, 0, "give");
  const second = moveOrange(first, 1, "give");
  expect(start.counts).toEqual([0, 0, 0]);
  expect(first).toEqual({ total: 8, plates: 3, counts: [1, 0, 0], loose: 7 });
  expect(second).toEqual({ total: 8, plates: 3, counts: [1, 1, 0], loose: 6 });
  expect(inspect(second)).toBe("unequal");
  expect(giveRound(second)).toBe(second);
  expect(moveOrange(second, 2, "take")).toBe(second);
  expect(moveOrange(second, 1, "take")).toEqual(first);
  expect(completed(second)).toEqual({ total: 8, plates: 3, each: 2, outside: 2 });
  const equal = moveOrange(second, 2, "give");
  expect(inspect(equal)).toBe("round");
  expect(giveRound(equal)).toEqual({ total: 8, plates: 3, counts: [2, 2, 2], loose: 2 });
});

test("unavailable single moves keep the identical board", () => {
  const zero = emptyBoard(0, 6);
  expect(moveOrange(zero, 0, "give")).toBe(zero);
  expect(moveOrange(zero, 5, "take")).toBe(zero);
  expect(inspect(zero)).toBe("complete");
  const full = distribute(24, 1);
  expect(full.counts).toEqual([24]);
  expect(moveOrange(full, 0, "give")).toBe(full);
  expect(moveOrange(full, 0, "take")).toEqual({ total: 24, plates: 1, counts: [23], loose: 1 });
  expect(distribute(2, 5)).toEqual({ total: 2, plates: 5, counts: [0, 0, 0, 0, 0], loose: 2 });
});

test.each([[-1, 3], [25, 3], [3.5, 3], [Number.NaN, 3], [3, 0], [3, 7], [3, 2.5], [3, Infinity]])(
  "rejects an invalid total %s or plate count %s",
  (total, plates) => {
    expect(() => distribute(total, plates)).toThrow(/range/);
    expect(() => emptyBoard(total, plates)).toThrow(/range/);
  },
);

test.each([-1, 3, 0.5, Number.NaN])("rejects an invalid target index %s", (plateIndex) => {
  expect(() => moveOrange(emptyBoard(12, 3), plateIndex, "give")).toThrow(/plate index/);
});

const brokenBoards: [Board, RegExp][] = [
  [{ total: 5, plates: 3, counts: [1, 2], loose: 2 }, /one count for each plate/],
  [{ total: 5, plates: 3, counts: [-1, 2, 2], loose: 2 }, /on a plate/],
  [{ total: 5, plates: 3, counts: [0.5, 0.5, 2], loose: 2 }, /on a plate/],
  [{ total: 5, plates: 3, counts: Array<number>(3), loose: 5 }, /on a plate/],
  [{ total: 5, plates: 3, counts: [1, 2, 2], loose: -1 }, /loose orange count/],
  [{ total: 5, plates: 3, counts: [1, 2, 2], loose: 1 }, /add up to the board total/],
  [{ total: 5, plates: 3, counts: [1, 1, 1], loose: 1 }, /add up to the board total/],
];

test.each(brokenBoards)("rejects an invalid board %o before inspecting or moving it", (board, expected) => {
  expect(() => inspect(board)).toThrow(expected);
  expect(() => completed(board)).toThrow(expected);
  expect(() => giveRound(board)).toThrow(expected);
  expect(() => moveOrange(board, 0, "take")).toThrow(expected);
});
