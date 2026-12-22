import { expect, it } from "vitest";
import { divisionCases } from "../../src/content/workshop-division";
import { gradeDivision, initialDivision } from "../../src/learning/workshop-division";
import { divisionTotal, trayModel } from "../../src/math/workshop-division";

function expected(total: number, size: number) {
  let full = 0;
  let loose = total;
  while (loose >= size) {
    loose -= size;
    full++;
  }
  return { full, loose, remove: loose, add: loose === 0 ? 0 : size - loose };
}

it("D27 packs every counter in every shipped grouping and calculates each change from the original total", () => {
  for (const item of divisionCases) {
    const draft = initialDivision(item.size);
    if (item.kind === "rebuild") {
      const total = Array.from({ length: item.groups }, () => item.size).reduce((a, b) => a + b, item.loose);
      expect(divisionTotal(item.size, item.groups, item.loose)).toBe(total);
      expect(gradeDivision(item, { ...draft.answers, total: String(total) }).kind).toBe("right");
      expect(gradeDivision(item, { ...draft.answers, total: String(total - item.loose) }).kind).toBe("total");
      continue;
    }
    for (const size of item.sizes) {
      const facts = expected(item.total, size);
      const model = trayModel(item.total, size);
      expect(model).toMatchObject(facts);
      expect(model.trays.map(tray => tray.dots.length)).toEqual(Array(facts.full).fill(size));
      expect(model.outside).toHaveLength(facts.loose);
      expect(model.removeEquation).toBe(`${item.total} − ${facts.remove} = ${item.total - facts.remove}`);
      expect(model.addEquation).toBe(`${item.total} + ${facts.add} = ${item.total + facts.add}`);
    }
    const { full, loose, remove, add } = expected(item.total, item.size);
    expect(gradeDivision(item, { ...draft.answers, groups: String(full), loose: String(loose),
      remove: String(remove), add: String(add) }).kind).toBe("right");
  }
});

it("D27 rejects unfinished grouping and nonminimal changes", () => {
  const item = { id: "original", kind: "group", total: 38, size: 7, sizes: [6, 7, 8] } as const;
  const answers = { ...initialDivision(7).answers, groups: "5", loose: "3", remove: "3", add: "4" };
  expect(trayModel(38, 7).equation).toBe("7 × 5 + 3 = 38");
  expect(gradeDivision(item, { ...answers, groups: "4", loose: "10" })).toEqual({ kind: "looseBound", field: "loose" });
  expect(gradeDivision(item, { ...answers, remove: "10" })).toEqual({ kind: "tooFar", field: "remove" });
  expect(gradeDivision(item, { ...answers, add: "11" })).toEqual({ kind: "tooFar", field: "add" });
  expect(gradeDivision(item, { ...answers, add: "-4" })).toEqual({ kind: "format", field: "add" });
});

it("D27 distinguishes exact fill and no complete trays from unanswered fields", () => {
  const answers = { ...initialDivision(7).answers, groups: "5", loose: "0", remove: "0", add: "0" };
  const exact = { id: "exact", kind: "group", total: 35, size: 7, sizes: [7] } as const;
  expect(gradeDivision(exact, answers).kind).toBe("right");
  expect(gradeDivision(exact, { ...answers, add: "" })).toEqual({ kind: "blank", field: "add" });
  expect(gradeDivision(exact, { ...answers, remove: "7" })).toEqual({ kind: "noChange", field: "remove" });
  expect(trayModel(6, 8)).toMatchObject({ full: 0, loose: 6, remove: 6, add: 2, trays: [] });
});
