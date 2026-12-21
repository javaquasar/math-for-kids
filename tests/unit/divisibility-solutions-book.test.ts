import { describe, expect, it } from "vitest";
import {
  blankSolutions, solutionRounds, submitNumber, entryProblem, type SolutionDraft,
} from "../../src/learning/divisibility-solutions-book";

describe("all solutions drafts", () => {
  const q = { low: 1300, high: 1460 };
  const withInput = (input: string): SolutionDraft => ({ ...blankSolutions, values: [1404], input });

  it("collects one number at a time and includes the pending entry on Check", () => {
    const start = withInput("1344");
    expect(submitNumber(start, "check", q)).toMatchObject({ input: "", values: [1404, 1344], checked: true });
    expect(submitNumber(start, "add", q)).toMatchObject({ input: "", values: [1404, 1344], checked: false });
    expect(start.values).toEqual([1404]);
    expect(submitNumber(withInput(""), "check", q).values).toEqual([1404]);
    expect(submitNumber({ ...blankSolutions, none: true }, "check", q)).toMatchObject({ none: true, checked: true });
  });

  it("never drops an invalid or repeated pending number, even with a complete list", () => {
    for (const raw of ["1404", " 1404", "1404 ", "1404.0", "01404", "120", "-104", "١٣٤٤", "1344\n", "10000", "0000"]) {
      for (const action of ["add", "check"] as const) {
        const draft = submitNumber(withInput(raw), action, q);
        expect(draft.input).toBe(raw);
        expect(draft.values).toEqual([1404]);
        expect(entryProblem(draft, q)).toBe(raw === "1404" ? "duplicate" : "format");
      }
    }
    const outside = submitNumber(withInput("1464"), "check", q);
    expect(outside).toMatchObject({ input: "1464", values: [1404] });
    expect(entryProblem(outside, q)).toBe("range");
    expect(entryProblem(submitNumber(withInput(""), "add", q), q)).toBe("format");
    expect(entryProblem(submitNumber(withInput(""), "check", q), q)).toBeNull();
  });

  it("keeps the active, prior and replacement rounds separate", () => {
    const { initial, edit, move, read, fresh, swap } = solutionRounds;
    const a = edit(initial(), withInput("13"));
    const b = edit(move(a, 1), { none: true, checked: true });
    expect(read(move(b, 0))).toEqual(withInput("13"));
    expect(read(swap(fresh(b)))).toEqual(read(b));
    expect(read(fresh(b))).toEqual(blankSolutions);
    expect(fresh(swap(fresh(b))).current.seed).toBe(3);
  });
});
