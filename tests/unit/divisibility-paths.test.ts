import { expect, test } from "vitest";
import { pathExercise, tileLayouts, beadTrays } from "../../src/content/divisibility-paths";
import { mixedExercise } from "../../src/content/divisibility-mixed";
import { groupExercise } from "../../src/content/divisibility-groups";
import { storyExercise } from "../../src/content/divisibility-stories";
import { groupRounds } from "../../src/learning/divisibility-groups-book";
import { initialLab, labExercise, moveLab } from "../../src/learning/divisibility-lab-book";
import { savedWorkbook } from "../../src/learning/divisibility-paths";
import { startBook, changeRound } from "../../src/learning/divisibility-rounds";
import { blankProfile } from "../../src/storage/learner";
import { canReapplyGroupEdit, groupFieldDraft, groupsKey, guidedGroupsKey } from "../../src/divisibility-groups-recovery";

test("the three paths keep their intended first questions and drawings", () => {
  const digits = pathExercise();
  expect(digits).toMatchObject({ ds: [3], mode: "all", prompt: "514?" });
  expect(digits.options.filter(d => (5140 + d) % 3 === 0)).toEqual([2, 5, 8]);
  expect(mixedExercise(1, 0).number).toBe(4314);
  for (const { columns, total, equation } of tileLayouts) {
    expect(total).toBe(12);
    expect(equation).toBe(`${total / columns} × ${columns} = ${total}`);
  }
  expect(labExercise(initialLab("combine"))).toMatchObject({ prompt: "24?2", ds: [4, 6] });
  const choices = digits.options.filter(d => [4, 6].every(n => (2402 + d * 10) % n === 0));
  expect(choices).toEqual([1, 7]);
  expect(labExercise(initialLab("build"))).toMatchObject({ tiles: [7, 3, 6, 5], ds: [4, 6] });
  expect([4, 6].every(n => 5736 % n === 0)).toBe(true);
  expect(beadTrays.each * beadTrays.count).toBe(20);
  expect(groupExercise(1, 0)).toMatchObject({ total: 50, size: 6 });
  for (const [i, direction] of ["add", "remove"].entries()) {
    expect(storyExercise(1, i)).toMatchObject({ start: 50, sizes: [4, 6], direction });
    const delta = Array.from({ length: 12 }, (_, j) => j).find(j =>
      [4, 6].every(n => (50 + (i ? -j : j)) % n === 0));
    expect(delta).toBe(i ? 2 : 10);
  }
});

test("path-only work cannot create or change the resume position", () => {
  const only = { "divisibility-path-v1/digits": "practice", "divisibility-path-v1/work/groups": groupRounds.initial() };
  expect(savedWorkbook(only)).toBeNull();
  const book = changeRound(startBook({}, 55), { index: 4 });
  for (const version of [2, 3]) {
    expect(savedWorkbook({ ...only, ["divisibility-book-v" + version]: book })).toEqual({ view: "practice", index: 4 });
  }
  expect(savedWorkbook({ "divisibility-position-v1": { topic: 0, mode: "one", index: 3 } })?.index).toBe(3);
  expect(savedWorkbook({ "divisibility-v1/2/all/5": { choices: [2] } })?.index).toBe(5);
});

test("resume reads the active activity, including old settings, without changing its draft", () => {
  for (const mode of ["combine", "build"] as const) {
    const slices = { "divisibility-view-v1": mode, ["divisibility-lab-v1/" + mode]: moveLab(initialLab(mode), 2) };
    expect(savedWorkbook(slices)).toEqual({ view: mode, index: 2 });
    expect(savedWorkbook({ ...slices, "divisibility-lab-v2/combine": moveLab(initialLab("combine"), 3) })?.index)
      .toBe(mode === "combine" ? 3 : 2);
  }
  for (const version of [1, 2]) {
    expect(savedWorkbook({ "divisibility-view-v3": "reason", ["divisibility-reasoning-v" + version]:
      { mode: "mistake", positions: { mistake: 5 } } })).toEqual({ view: "reason", index: 5 });
  }
  for (const view of ["stories", "mixed", "solutions", "groups"]) {
    const slices = { "divisibility-view-v6": view, "divisibility-view-v5": "practice",
      ["divisibility-" + view + "-v1"]: { current: { index: 3 }, followUp: { active: true } } };
    const before = structuredClone(slices);
    expect(savedWorkbook(slices)).toEqual({ view, index: 3, extra: view === "mixed" });
    expect(slices).toEqual(before);
  }
});

test("D11 conflict recovery separates identical regular and path questions", () => {
  const profile = blankProfile();
  const id = groupExercise(1, 0).id;
  profile.slices[groupsKey] = groupRounds.edit(groupRounds.initial(), { loose: "2" });
  profile.slices[guidedGroupsKey] = groupRounds.edit(groupRounds.initial(), { loose: "3" });
  expect(groupFieldDraft(profile, id)?.key).toBe(groupsKey);
  expect(groupFieldDraft(profile, "path/" + id)?.key).toBe(guidedGroupsKey);
  const edit = { locale: "en", field: "loose", before: "3", value: "1" } as const;
  expect(canReapplyGroupEdit(profile, { ...edit, caseId: id })).toBe(false);
  expect(canReapplyGroupEdit(profile, { ...edit, caseId: "path/" + id })).toBe(true);
});
