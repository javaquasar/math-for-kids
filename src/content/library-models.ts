import type { LibraryProblem } from "./library";
import { readLibraryModel, type LibraryModelKind } from "../math/library-model";
import { readLibrarySnapshots, readLibraryTray, type LibraryExploration } from "../math/library-exploration";

const models: Partial<Record<string, LibraryModelKind>> = {
  M102: "moves",
  M071: "mosaic",
  M079: "lights",
};

export function modelForLibraryProblem(item: LibraryProblem) {
  const kind = models[item.id];
  return kind && item.figure ? readLibraryModel(kind, item.figure.rows) : null;
}

export function explorationForLibraryProblem(item: LibraryProblem): LibraryExploration | null {
  if (item.id === "M104" && item.figure?.kind === "grid") return readLibrarySnapshots(item.figure.rows);
  if (item.id === "M113" && item.figure?.kind === "diagram") return readLibraryTray(item.figure.rows);
  return null;
}

export function hasLibraryJumpModel(item: Pick<LibraryProblem, "id">) {
  return item.id === "M107";
}

export function isInteractiveLibraryProblem(item: LibraryProblem) {
  return hasLibraryJumpModel(item) || Boolean(modelForLibraryProblem(item) || explorationForLibraryProblem(item));
}
