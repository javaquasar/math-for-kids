import { describe, expect, it } from "vitest";
import { freshMixed, initialMixed, moveMixed, readMixed, swapMixed, updateMixed } from "../../src/learning/divisibility-mixed-book";

describe("mixed round drafts", () => {
  it("isolates unconfirmed, checked and disclosed states across positions", () => {
    const start = initialMixed();
    const first = updateMixed(start, { selected: [2, 3, 6], stage: "explain", rule: 12, checked: true });
    const second = updateMixed(moveMixed(first, 1), { stage: "worked" });
    expect(readMixed(second)).toEqual({ stage: "worked", selected: [], rule: null, checked: false });
    expect(readMixed(moveMixed(second, 0))).toEqual(readMixed(first));
    expect(readMixed(start).stage).toBe("pick");
    expect(readMixed(updateMixed(first, { rule: 6 })).checked).toBe(false);
  });

  it("continues from the highest seed even after switching back", () => {
    const first = updateMixed(moveMixed(initialMixed(), 3), { selected: [5] });
    expect(swapMixed(first)).toBe(first);
    const second = freshMixed(first);
    expect(second.current.seed).toBe(2);
    expect(second.current.index).toBe(0);
    expect(readMixed(second).selected).toEqual([]);
    const reopened = swapMixed(second);
    expect(reopened.current).toEqual(first.current);
    const third = freshMixed(reopened);
    expect(third.current.seed).toBe(3);
    expect(swapMixed(third).current).toEqual(first.current);
    expect(swapMixed(swapMixed(third))).toEqual(third);
    expect(readMixed(third).selected).toEqual([]);
  });
});
