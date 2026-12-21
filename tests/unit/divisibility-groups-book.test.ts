import { describe, expect, it } from "vitest";
import { groupRounds } from "../../src/learning/divisibility-groups-book";

describe("full group rounds", () => {
  const { initial, read, move, edit, fresh, swap } = groupRounds;
  it("keeps all three strings and the disclosure state tied to each question", () => {
    const start = initial();
    const first = edit(start, { loose: "2", remove: "02", add: "4", checked: true });
    const exact = edit(move(first, 1), { worked: true });
    expect(read(exact)).toEqual({ loose: "", remove: "", add: "", worked: true, checked: false });
    expect(read(move(exact, 0))).toEqual(read(first));
    expect(read(edit(first, { remove: "2" })).checked).toBe(false);
    expect(read(first).checked).toBe(true);
    expect(read(start).loose).toBe("");
  });

  it("continues from the highest seed while keeping the open round on a replacement", () => {
    const a = edit(move(initial(), 4), { add: "0" });
    const b = fresh(a);
    expect(read(b).add).toBe("");
    expect(swap(b).current).toEqual(a.current);
    const c = fresh(swap(b));
    expect(c.current.seed).toBe(3);
    expect(c.current.index).toBe(0);
    expect(swap(c).current).toEqual(a.current);
    expect(swap(swap(c))).toEqual(c);
  });
});
