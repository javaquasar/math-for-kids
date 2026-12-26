import type { LibraryProblem } from "./library";
import { readLibraryModel, type LibraryModelKind } from "../math/library-model";

const models: Partial<Record<string, LibraryModelKind>> = {
  M102: "moves",
  M071: "mosaic",
  M079: "lights",
};

export function modelForLibraryProblem(item: LibraryProblem) {
  const kind = models[item.id];
  return kind && item.figure ? readLibraryModel(kind, item.figure.rows) : null;
}
