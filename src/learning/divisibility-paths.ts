import { activeLab, type LabBook } from "./divisibility-lab-state";
import { activeRounds, startBook, type Book } from "./divisibility-practice-state";
import type { MixedBook } from "./divisibility-mixed-book";

export const views = ["practice", "combine", "build", "reason", "mixed", "groups", "solutions", "stories"] as const;
export type View = typeof views[number];

export const paths = ["digits", "arrays", "sharing"] as const;
export type Path = typeof paths[number];
export const isPath = (value: unknown): value is Path => paths.some(path => path === value);
export const steps = {
  digits: ["intro", "practice", "mixed", "transfer"],
  arrays: ["intro", "combine", "build", "transfer"],
  sharing: ["intro", "groups", "stories", "transfer"],
} as const;
export type Step = typeof steps[Path][number];

export type SavedPosition = { view: View; index: number; extra?: boolean };

// Match the regular workbook's fallback order without creating a round on entry.
export function savedWorkbook(slices: Record<string, unknown>): SavedPosition | null {
  const selected = [6, 5, 4, 3, 2, 1].map(version => slices["divisibility-view-v" + version])
    .find((value): value is View => views.some(view => view === value));
  const view = selected ?? "practice";
  if (view === "practice") {
    const book = (slices["divisibility-book-v4"] ?? slices["divisibility-book-v3"] ?? slices["divisibility-book-v2"]) as Book | undefined;
    if (!selected && !book && !slices["divisibility-position-v1"] &&
      !Object.keys(slices).some(key => key.startsWith("divisibility-v1/"))) return null;
    return { view, index: activeRounds(book ?? startBook(slices, 1)).current.index };
  }
  if (view === "combine" || view === "build") {
    const lab = (slices["divisibility-lab-v2/" + view] ?? slices["divisibility-lab-v1/" + view]) as LabBook | undefined;
    return { view, index: lab ? activeLab(lab).index : 0 };
  }
  if (view === "reason") {
    const book = (slices["divisibility-reasoning-v2"] ?? slices["divisibility-reasoning-v1"]) as
      { mode: string; positions: Record<string, number> } | undefined;
    return { view, index: book?.positions[book.mode] ?? 0 };
  }
  const book = slices["divisibility-" + view + "-v1"] as Pick<MixedBook, "current" | "followUp"> | undefined;
  return { view, index: book?.current.index ?? 0, extra: view === "mixed" && !!book?.followUp?.active };
}
