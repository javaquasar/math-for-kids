import { expect, test } from "vitest";
import { editLibraryDraft, libraryResult } from "../../src/learning/library";
import {
  editLibraryGraph, graphForLibraryProblem, libraryGraphExplanationLimit, readLibraryGraph, viewLibraryGraph,
  type LibraryGraphAction,
} from "../../src/learning/library-graph";
import { checkLibraryGraph, isLibraryGraphEdges, libraryGraphCounts, type LibraryGraphEdge } from "../../src/math/library-graph";

const triangleAndPairs = [
  ["A", "B"], ["B", "C"], ["A", "C"], ["D", "E"], ["F", "G"], ["H", "I"],
] satisfies LibraryGraphEdge[];
const threeChains = [
  ["A", "B"], ["B", "C"], ["D", "E"], ["E", "F"], ["G", "H"], ["H", "I"],
] satisfies LibraryGraphEdge[];
const cycle = [
  ["A", "B"], ["B", "C"], ["C", "D"], ["D", "E"], ["E", "F"], ["F", "G"], ["G", "H"], ["H", "I"], ["A", "I"],
] satisfies LibraryGraphEdge[];
const star = [
  ["A", "B"], ["A", "C"], ["A", "D"], ["A", "E"], ["A", "F"], ["A", "G"], ["A", "H"], ["A", "I"],
] satisfies LibraryGraphEdge[];

test("checks coverage before minimization and accepts distinct optimal networks", () => {
  expect(graphForLibraryProblem("M022")).toBe(true);
  expect(graphForLibraryProblem("M013")).toBe(false);

  const first = libraryGraphCounts(triangleAndPairs);
  expect(first).toEqual({
    degrees: { A: 2, B: 2, C: 2, D: 1, E: 1, F: 1, G: 1, H: 1, I: 1 }, isolated: [], evenCount: 3,
  });
  expect(checkLibraryGraph(first)).toBe("minimum");
  expect(checkLibraryGraph(libraryGraphCounts(threeChains))).toBe("minimum");
  expect(checkLibraryGraph(libraryGraphCounts(triangleAndPairs.slice(0, 3)))).toBe("isolated");
  expect(libraryGraphCounts(star).evenCount).toBe(1);
  expect(checkLibraryGraph(libraryGraphCounts(star))).toBe("too-few");
  expect(libraryGraphCounts(cycle).evenCount).toBe(9);
  expect(checkLibraryGraph(libraryGraphCounts(cycle))).toBe("too-many");

  for (const network of [triangleAndPairs, threeChains, cycle, star]) {
    const counts = Object.values(libraryGraphCounts(network).degrees);
    expect(counts.reduce((sum, degree) => sum + degree, 0)).toBe(2 * network.length);
    expect(counts.filter(degree => degree % 2).length % 2).toBe(0);
  }
  expect(isLibraryGraphEdges([["A", "A"]])).toBe(false);
  expect(isLibraryGraphEdges([["A", "B"], ["B", "A"]])).toBe(false);
  expect(isLibraryGraphEdges([["A", "B"], ["A", "B"]])).toBe(false);
});

test("protects the graph from invalid paths and recovers drawing and edition-specific notes", () => {
  let draft = readLibraryGraph(undefined);
  const act = (action: LibraryGraphAction) => { draft = editLibraryGraph(draft, action); };
  act({ kind: "open" });
  for (const [first, second] of triangleAndPairs) {
    act({ kind: "select", marker: second });
    act({ kind: "select", marker: first });
  }
  expect(draft.edges).toEqual(triangleAndPairs);

  act({ kind: "select", marker: "A" });
  act({ kind: "select", marker: "A" });
  expect(draft.notice).toBe("self");
  act({ kind: "select", marker: "B" });
  act({ kind: "select", marker: "A" });
  expect(draft.notice).toBe("duplicate");
  expect(draft.edges).toEqual(triangleAndPairs);
  expect(viewLibraryGraph(draft).result).toBeUndefined();

  act({ kind: "check" });
  expect(viewLibraryGraph(draft).result).toBe("minimum");
  act({ kind: "explain", locale: "en", value: "My attempt" });
  act({ kind: "explain", locale: "uk", value: "Моя спроба" });
  act({ kind: "explain", locale: "ru", value: "А".repeat(libraryGraphExplanationLimit + 1) });
  expect(draft.explanations).toMatchObject({ en: "My attempt", uk: "Моя спроба" });
  expect(draft.explanations.ru?.length).toBe(libraryGraphExplanationLimit);
  expect(viewLibraryGraph(draft).result).toBe("minimum");

  act({ kind: "close" });
  draft = readLibraryGraph(JSON.parse(JSON.stringify(draft)));
  act({ kind: "open" });
  expect(draft.checked).toBe(true);
  act({ kind: "remove", edge: ["H", "I"] });
  expect(viewLibraryGraph(draft)).toMatchObject({ isolated: ["H", "I"], result: undefined });
  act({ kind: "check" });
  expect(viewLibraryGraph(draft).result).toBe("isolated");
  act({ kind: "undo" });
  expect(draft.edges).toEqual(triangleAndPairs);

  act({ kind: "reset" });
  expect(draft.edges).toEqual([]);
  expect(draft.explanations).toMatchObject({ en: "My attempt", uk: "Моя спроба" });
  act({ kind: "undo" });
  expect(draft.edges).toEqual(triangleAndPairs);
  expect(readLibraryGraph({ ...draft, edges: [["A", "A"]] })).toEqual(readLibraryGraph(undefined));

  const caseDraft = { value: "3", phase: "editing", invalid: false, hint: true, graph: draft } as const;
  expect(libraryResult(3, caseDraft)).toBeNull();
  expect(editLibraryDraft(3, caseDraft, { kind: "retry" })).toEqual({
    value: null, phase: "editing", invalid: false, hint: false,
  });
});

test("rejects invalid saved paths in history and caps new history", () => {
  const empty = readLibraryGraph(undefined);
  const opened = editLibraryGraph(empty, { kind: "open" });
  expect(readLibraryGraph({ ...opened, undo: [[["B", "A"]]] })).toEqual(empty);
  expect(readLibraryGraph({ ...opened, undo: Array(21).fill([]) })).toEqual(empty);

  let edited = opened;
  for (let index = 0; index < 12; index++) {
    edited = editLibraryGraph(edited, { kind: "select", marker: "A" });
    edited = editLibraryGraph(edited, { kind: "select", marker: "B" });
    edited = editLibraryGraph(edited, { kind: "remove", edge: ["A", "B"] });
  }
  expect(edited.undo).toHaveLength(20);
  expect(readLibraryGraph(JSON.parse(JSON.stringify(edited)))).toEqual(edited);
});
