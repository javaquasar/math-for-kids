import { expect, test } from "vitest";
import { pairCases } from "../../src/content/puzzle-pairs";
import { allPairs, pairFamilies, pairKey } from "../../src/math/puzzle-pairs";
import { editPairs, pairDraft, pairView } from "../../src/learning/puzzle-pairs";

const rows = [
  ["roles-badges", ["star", "moon"]],
  ["race-pins", ["fox", "owl", "hare"]],
  ["mural-shapes", ["circle", "triangle", "square", "diamond"]],
  ["picnic-fruit", ["apple", "pear", "peach", "grapes", "plum"]],
] as const;

test.each(rows)("D30 %s enumerates both mathematical sample spaces", (id, objects) => {
  const item = pairCases.find(item => item.id === id);
  expect(item?.objects.map(object => object.id)).toEqual(objects);
  for (const locale of ["uk", "ru", "en"] as const) {
    expect(item?.editions[locale].title).toMatch(/\S/);
    expect(item?.editions[locale].prompt).toMatch(/\S/);
    expect(item?.editions[locale].roles.every(role => role.trim().length > 0)).toBe(true);
    expect(item?.objects.every(object => object.name[locale].trim().length > 0)).toBe(true);
  }

  // Every ordered off-diagonal position in an n×n square is legal.
  const oracle = objects.flatMap(a => objects.filter(b => b !== a).map(b => a + " " + b)).sort();
  const ordered = allPairs(objects, "ordered");
  expect(ordered.map(pair => pair.join(" ")).sort()).toEqual(oracle);

  // The strict upper triangle contains exactly one representative per family.
  const normalize = (pair: readonly string[]) => [...pair].sort().join(" ");
  const unordered = allPairs(objects, "unordered");
  expect(unordered.map(normalize).sort()).toEqual(
    objects.flatMap((a, i) => objects.slice(i + 1).map(b => normalize([a, b]))).sort(),
  );
  expect(ordered).toHaveLength(objects.length * (objects.length - 1));
  expect(ordered).toHaveLength(unordered.length * 2);
  const families = pairFamilies(objects);
  expect(families.flatMap(({ forward, reverse }) => [forward, reverse]).map(pair => pair.join(" ")).sort()).toEqual(oracle);
  for (const { forward, reverse } of families) {
    expect(reverse).toEqual([forward[1], forward[0]]);
    expect(pairKey(forward, "unordered")).toBe(pairKey(reverse, "unordered"));
    expect(pairKey(forward, "ordered")).not.toBe(pairKey(reverse, "ordered"));
  }
});

test("D30 empty and singleton supplies have no pairs", () => {
  for (const objects of [[], ["one"]]) {
    expect(allPairs(objects, "ordered")).toEqual([]);
    expect(allPairs(objects, "unordered")).toEqual([]);
    expect(pairFamilies(objects)).toEqual([]);
  }
});

test("D30 draft never counts blanks, self-pairs, repeats or omissions as completion", () => {
  const objects = ["star", "moon"] as const;
  let draft = pairDraft();
  const act = (action: Parameters<typeof editPairs>[2]) => {
    draft = editPairs(objects, draft, action);
    return pairView(objects, draft);
  };
  const pick = (first: string, second: string) => {
    act({ type: "pick", slot: 0, value: first });
    act({ type: "pick", slot: 1, value: second });
  };

  act({ type: "mode", mode: "ordered" });
  expect(act({ type: "add" }).current.notice).toBe("blank");
  pick("star", "star");
  expect(act({ type: "add" }).current.notice).toBe("same");
  expect(pairView(objects, draft).current.pairs).toEqual([]);
  pick("star", "moon");
  expect(act({ type: "add" }).current.pairs).toEqual([["star", "moon"]]);
  pick("star", "moon");
  expect(act({ type: "add" }).current.notice).toBe("duplicate");
  expect(act({ type: "check" }).current.result).toBe("incomplete");
  expect(act({ type: "hint" }).current.hinted).toBe(true);
  pick("star", "moon");
  expect(act({ type: "swap" }).current.slots).toEqual(["moon", "star"]);
  expect(act({ type: "add" }).current.pairs).toEqual([["star", "moon"], ["moon", "star"]]);
  expect(act({ type: "check" }).current.result).toBe("complete");

  expect(act({ type: "mode", mode: "unordered" }).current.pairs).toEqual([]);
  pick("moon", "star");
  act({ type: "add" });
  pick("star", "moon");
  expect(act({ type: "add" }).current.notice).toBe("duplicate");
  expect(act({ type: "check" }).current.result).toBe("complete");
  expect(act({ type: "retry" }).current.pairs).toEqual([]);
  expect(act({ type: "reveal" }).current.result).toBe("revealed");
  expect(act({ type: "mode", mode: "ordered" }).current.result).toBe("complete");
});
