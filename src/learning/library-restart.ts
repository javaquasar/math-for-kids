import type { LibraryProblem } from "../content/library";
import { explorationForLibraryProblem, hasLibraryJumpModel, modelForLibraryProblem } from "../content/library-models";
import { blankLibraryModel, type LibraryModelDraft } from "./library-model";
import { viewLibraryExploration } from "./library-exploration";
import { readLibraryJumps } from "./library-jumps";
import { constructionForLibraryProblem } from "./library-construction";
import { arrangementForLibraryProblem, readLibraryArrangement } from "./library-arrangement";
import { productsForLibraryProblem, readLibraryProducts } from "./library-products";
import { balanceForLibraryProblem, readLibraryBalance } from "./library-balance";
import { geometryForLibraryProblem, readLibraryGeometry } from "./library-geometry";
import { gameForLibraryProblem, readLibraryGame } from "./library-game";
import { graphForLibraryProblem, readLibraryGraph } from "./library-graph";
import { probabilityForLibraryProblem, readLibraryProbability } from "./library-probability";
import type { LibraryDraft } from "./library";

export type LibraryWorkAtRisk =
  | "board" | "layouts" | "snapshots" | "bars" | "jumps" | "construction" | "arrangement"
  | "products" | "balance" | "geometry" | "game" | "graph" | "notes" | "prediction" | "draws" | "pairs" | "examples";

function hasText(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

function boardWork(item: LibraryProblem, saved: LibraryModelDraft): LibraryWorkAtRisk[] {
  const model = modelForLibraryProblem(item);
  if (!model) return [];
  const start = blankLibraryModel(model).cells;
  const changed = (cells: unknown) => Array.isArray(cells) && cells.length === start.length &&
    cells.every(cell => cell === 0 || cell === 1 || cell === 2) && cells.some((cell, index) => cell !== start[index]);
  const selected = model.kind === "moves" && typeof saved.selected === "number" && Number.isInteger(saved.selected) &&
    Array.isArray(saved.cells) && saved.cells[saved.selected] === 1;
  const work: LibraryWorkAtRisk[] = [];
  if (selected || changed(saved.cells) || (Array.isArray(saved.history) && saved.history.some(changed))) work.push("board");
  if (Array.isArray(saved.found) && saved.found.some(changed)) work.push("layouts");
  return work;
}

/** Report only work the current problem owns and can show or recover. */
export function libraryWorkAtRisk(item: LibraryProblem, draft: LibraryDraft, exampleAnswers: boolean): LibraryWorkAtRisk[] {
  const work = draft.model ? boardWork(item, draft.model) : [];
  const { id } = item;

  if (draft.exploration) {
    const model = explorationForLibraryProblem(item);
    const saved = draft.exploration;
    if (model?.kind === "snapshots" && saved.kind === "snapshots") {
      const view = viewLibraryExploration(model, saved);
      if (view.kind === "snapshots" && (view.canUndo || view.tally.some(value => value !== null))) work.push("snapshots");
    }
    if (model?.kind === "tray" && saved.kind === "tray" &&
      ((Array.isArray(saved.placements) && saved.placements.length > 0) || saved.feedback)) work.push("bars");
  }
  if (draft.jumps && hasLibraryJumpModel(item)) {
    const { counts, history } = readLibraryJumps(draft.jumps);
    if ([counts, ...history].some(counts => counts[1] > 0 || counts[2] > 0 || counts[4] > 0)) work.push("jumps");
  }
  if (constructionForLibraryProblem(id) && hasText(draft.construction?.value)) work.push("construction");

  const arrangement = arrangementForLibraryProblem(id);
  if (arrangement && draft.arrangement) {
    const { values, undo } = readLibraryArrangement(arrangement, draft.arrangement);
    if ([values, ...undo].some(values => values.some(value => value !== null))) work.push("arrangement");
  }
  const products = productsForLibraryProblem(id);
  if (products && draft.products) {
    const saved = readLibraryProducts(products, draft.products);
    const started = saved.kind === "bags"
      ? [saved, ...saved.undo].some(({ input, entries, editing }) => hasText(input) || entries.length > 0 || editing !== null)
      : [saved, ...saved.undo].some(({ input, entries }) => entries.length > 0 || input.some(count => count > 0));
    if (started) work.push("products");
  }
  if (draft.balance && balanceForLibraryProblem(id)) {
    const { plan, undo } = readLibraryBalance(draft.balance);
    if ([plan, ...undo].some(plan => plan.opening !== null)) work.push("balance");
  }
  const geometry = geometryForLibraryProblem(item);
  if (geometry && draft.geometry) {
    const saved = readLibraryGeometry(geometry, draft.geometry);
    // The assembly reader accepts placement and measurement work only after a cut.
    const started = saved.kind === "assembly" ? [saved, ...saved.undo].some(value => value.cut)
      : [saved, ...saved.undo].some(value => value.cuts.length > 0);
    if (started) work.push("geometry");
  }
  const game = gameForLibraryProblem(id);
  if (game && draft.game) {
    const saved = readLibraryGame(game, draft.game);
    if ([saved, ...saved.undo].some(({ moves, plan }) =>
      moves.length > 0 || plan.opening !== null || Object.keys(plan.replies).length > 0)) work.push("game");
  }
  if (draft.graph && graphForLibraryProblem(id)) {
    const { selected, edges, undo, explanations } = readLibraryGraph(draft.graph);
    if (selected !== null || [edges, ...undo].some(edges => edges.length > 0)) work.push("graph");
    if (Object.values(explanations).some(hasText)) work.push("notes");
  }
  if (draft.probability && probabilityForLibraryProblem(item)) {
    const saved = readLibraryProbability(draft.probability);
    const history = [saved, ...saved.undo];
    if (history.some(({ prediction, predictionInput }) => prediction !== null || hasText(predictionInput))) work.push("prediction");
    if (history.some(({ trials }) => trials.total > 0)) work.push("draws");
    if (history.some(({ input, pairs }) => input.some(tile => tile !== null) || pairs.length > 0)) work.push("pairs");
  }
  if (item.variants && exampleAnswers) work.push("examples");
  return work;
}
