import { expect, test } from "vitest";
import { libraryEdition, readLibrary } from "../../src/content/library-publication";
import { explorationForLibraryProblem, modelForLibraryProblem } from "../../src/content/library-models";
import { blankLibraryDraft, type LibraryDraft } from "../../src/learning/library";
import { libraryWorkAtRisk, type LibraryWorkAtRisk } from "../../src/learning/library-restart";
import { blankLibraryModel, editLibraryModel } from "../../src/learning/library-model";
import { editLibraryExploration } from "../../src/learning/library-exploration";
import { editLibraryJumps } from "../../src/learning/library-jumps";
import { editLibraryArrangement } from "../../src/learning/library-arrangement";
import { editLibraryProducts } from "../../src/learning/library-products";
import { editLibraryBalance } from "../../src/learning/library-balance";
import { editLibraryGeometry } from "../../src/learning/library-geometry";
import { editLibraryGame } from "../../src/learning/library-game";
import { editLibraryGraph } from "../../src/learning/library-graph";
import { editLibraryProbability } from "../../src/learning/library-probability";

const source = readLibrary("content");
const edition = source && libraryEdition(source, "en");
const withLibrary = test.runIf(Boolean(edition));
const item = (id: string) => edition!.problems.find(problem => problem.id === id)!;

function check(id: string, work: Partial<LibraryDraft>, expected: LibraryWorkAtRisk[], examples = false) {
  const ordinary: LibraryDraft = { ...blankLibraryDraft, value: "41", phase: "checked", hint: true };
  expect(libraryWorkAtRisk(item(id), { ...ordinary, ...work }, examples), id).toEqual(expected);
}

withLibrary("only changed boards, a pending tile move or saved layouts need confirmation", () => {
  const moves = modelForLibraryProblem(item("M102"))!;
  const start = blankLibraryModel(moves);
  check("M102", { model: start }, []);
  const select = editLibraryModel(moves, start, { kind: "cell", index: start.cells.indexOf(1) });
  check("M102", { model: select }, ["board"]);
  check("M102", { model: editLibraryModel(moves, select, { kind: "cell", index: start.cells.indexOf(0) }) }, ["board"]);

  const mosaic = modelForLibraryProblem(item("M071"))!;
  const blank = blankLibraryModel(mosaic);
  check("M071", { model: { ...blank, marking: true } }, []);
  const placed = editLibraryModel(mosaic, blank, { kind: "cell", index: 0 });
  const undoneByAnotherEdit = editLibraryModel(mosaic, placed, { kind: "cell", index: 0 });
  check("M071", { model: undoneByAnotherEdit }, ["board"]);
  check("M071", { model: { ...blank, found: [placed.cells] } }, ["layouts"]);

  const lights = modelForLibraryProblem(item("M079"))!;
  const empty = blankLibraryModel(lights);
  const position = lights.kind === "lights" ? lights.clues.indexOf(null) : 0;
  const excluded = editLibraryModel(lights, { ...empty, marking: true }, { kind: "cell", index: position });
  check("M079", { model: empty }, []);
  check("M079", { model: excluded }, ["board"]);
});

withLibrary("snapshot progress or recorded zero and attempted tray placements need confirmation", () => {
  const lamps = explorationForLibraryProblem(item("M104"))!;
  const tray = explorationForLibraryProblem(item("M113"))!;
  check("M104", { exploration: { kind: "snapshots", number: 1, tally: Array(7).fill(null) } }, []);
  check("M104", { exploration: editLibraryExploration(lamps, undefined, { kind: "next" }) }, ["snapshots"]);
  check("M104", { exploration: editLibraryExploration(lamps, undefined, { kind: "mark", value: 0 }) }, ["snapshots"]);
  check("M113", { exploration: { kind: "tray", placements: [], feedback: null } }, []);
  const rejected = editLibraryExploration(tray, undefined, { kind: "place", row: 0, column: 1 });
  check("M113", { exploration: rejected }, ["bars"]);
});

withLibrary("jump counts still available through Undo are work at risk", () => {
  const open = editLibraryJumps(undefined, { kind: "toggle" });
  check("M107", { jumps: open }, []);
  const one = editLibraryJumps(open, { kind: "change", length: 1, step: 1 });
  const zeroAgain = editLibraryJumps(one, { kind: "change", length: 1, step: -1 });
  check("M107", { jumps: one }, ["jumps"]);
  check("M107", { jumps: zeroAgain }, ["jumps"]);
  check("M118", { jumps: one }, []);
});

withLibrary.each(["M020", "M054", "M067"])("an unfinished construction in %s counts, an empty checked form does not", id => {
  check(id, { constructionOpen: true, construction: { value: " ", checked: true } }, []);
  check(id, { constructionOpen: false, construction: { value: "4+", checked: false } }, ["construction"]);
});

withLibrary("arrangement protects a placed number, an assigned zero or the last nonempty board", () => {
  const empty = editLibraryArrangement("square", undefined, { kind: "open" });
  check("M003", { arrangement: editLibraryArrangement("square", empty, { kind: "check" }) }, []);
  const square = editLibraryArrangement("square", empty, { kind: "place", position: 0, value: 2 });
  check("M003", { arrangement: editLibraryArrangement("square", square, { kind: "clear" }) }, ["arrangement"]);
  const letters = editLibraryArrangement("letters", undefined, { kind: "open" });
  check("M038", { arrangement: editLibraryArrangement("letters", letters, { kind: "place", position: 0, value: 0 }) }, ["arrangement"]);
  check("M038", { arrangement: square }, []);
});

withLibrary("product list work includes pending sizes, prime copies and the listed empty product", () => {
  const bags = editLibraryProducts("bags", undefined, { kind: "open" });
  check("M064", { products: editLibraryProducts("bags", bags, { kind: "check" }) }, []);
  const size = editLibraryProducts("bags", bags, { kind: "enterSize", value: "0" });
  check("M064", { products: editLibraryProducts("bags", size, { kind: "close" }) }, ["products"]);
  const primes = editLibraryProducts("primes", undefined, { kind: "open" });
  check("M072", { products: editLibraryProducts("primes", primes, { kind: "check" }) }, []);
  check("M072", { products: editLibraryProducts("primes", primes, { kind: "chooseCopies", position: 0, value: 1 }) }, ["products"]);
  const emptyProduct = editLibraryProducts("primes", primes, { kind: "add" });
  check("M072", { products: emptyProduct }, ["products"]);
  check("M072", { products: editLibraryProducts("primes", emptyProduct, { kind: "clear" }) }, ["products"]);
});

withLibrary("a weighing selection counts even if unfinished and survives in history", () => {
  const empty = editLibraryBalance(undefined, { kind: "open" });
  check("M028", { balance: editLibraryBalance(empty, { kind: "check" }) }, []);
  const chosen = editLibraryBalance(empty, { kind: "setOpening", comparison: "A:B" });
  check("M028", { balance: chosen }, ["balance"]);
  check("M028", { balance: editLibraryBalance(chosen, { kind: "clear" }) }, ["balance"]);
});

withLibrary("geometry protects a cut and recoverable segments while leaving the default pieces alone", () => {
  const assembly = editLibraryGeometry("assembly", undefined, { kind: "open" });
  check("M100", { geometry: editLibraryGeometry("assembly", assembly, { kind: "check" }) }, []);
  const cut = editLibraryGeometry("assembly", assembly, { kind: "cut" });
  check("M100", { geometry: cut }, ["geometry"]);
  check("M100", { geometry: editLibraryGeometry("assembly", cut, { kind: "clear" }) }, ["geometry"]);
  const centre = editLibraryGeometry("centre", undefined, { kind: "open" });
  check("M109", { geometry: centre }, []);
  const spoke = editLibraryGeometry("centre", centre, { kind: "toggleCut", cut: "OA" });
  check("M109", { geometry: spoke }, ["geometry"]);
  check("M109", { geometry: editLibraryGeometry("centre", spoke, { kind: "toggleCut", cut: "OA" }) }, ["geometry"]);
});

withLibrary("games protect a reply without an opening and moves or plans in history", () => {
  const blank = editLibraryGame("last-loses", undefined, { kind: "open" });
  check("M013", { game: editLibraryGame("last-loses", blank, { kind: "check" }) }, []);
  const reply = editLibraryGame("last-loses", blank, { kind: "reply", opponent: 1, amount: 2 });
  check("M013", { game: reply }, ["game"]);
  check("M013", { game: editLibraryGame("last-loses", reply, { kind: "reset" }) }, ["game"]);
  const normal = editLibraryGame("last-wins", undefined, { kind: "open" });
  check("M119", { game: editLibraryGame("last-wins", normal, { kind: "take", amount: 1 }) }, ["game"]);
});

withLibrary("graphs protect a selected endpoint, a hidden note in another edition, and earlier edges", () => {
  const open = editLibraryGraph(undefined, { kind: "open" });
  check("M022", { graph: editLibraryGraph(open, { kind: "check" }) }, []);
  const note = editLibraryGraph(open, { kind: "explain", locale: "ru", value: "Моя заметка" });
  check("M022", { graph: editLibraryGraph(note, { kind: "close" }) }, ["notes"]);
  const endpoint = editLibraryGraph(note, { kind: "select", marker: "A" });
  check("M022", { graph: endpoint }, ["graph", "notes"]);
  const edge = editLibraryGraph(endpoint, { kind: "select", marker: "B" });
  check("M022", { graph: editLibraryGraph(edge, { kind: "reset" }) }, ["graph", "notes"]);
});

withLibrary("probability protects zero percent, a first tile and category-specific Undo work", () => {
  const open = editLibraryProbability(undefined, { kind: "open" });
  check("M118", { probability: editLibraryProbability(open, { kind: "check" }) }, []);
  const pending = editLibraryProbability(open, { kind: "predictionInput", value: "0" });
  check("M118", { probability: pending }, ["prediction"]);
  const saved = editLibraryProbability(pending, { kind: "savePrediction" });
  check("M118", { probability: { ...saved, undo: [], predictionInput: "" } }, ["prediction"]);
  const tile = editLibraryProbability(open, { kind: "choose", position: 0, tile: "1-circle" });
  check("M118", { probability: tile }, ["pairs"]);
  check("M118", { probability: editLibraryProbability(tile, { kind: "reset" }) }, ["pairs"]);
  const trial = editLibraryProbability(open, { kind: "draw", trials: [["1-circle", "2-square"]] });
  check("M118", { probability: trial }, ["draws"]);
});

withLibrary("examples are visit-only and malformed validated drafts are ignored", () => {
  check("M068", {}, [], false);
  check("M068", {}, ["examples"], true);
  check("M075", {}, [], true);
  const open = editLibraryProbability(undefined, { kind: "open" });
  const broken = { ...open, prediction: 101, predictionInput: "1000" };
  check("M118", { probability: broken }, []);
  const graph = editLibraryGraph(undefined, { kind: "open" });
  check("M022", { graph: { ...graph, edges: [["A", "A"]], explanations: { en: "bad saved payload" } } }, []);
});
