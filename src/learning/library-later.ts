import type { LibraryEdition } from "../content/library";
import { relatedLibraryCase, type LibraryRelatedCase } from "../content/library-related";

export const libraryLaterKey = "library-v1/later";

export function libraryLaterOffer(sourceId: unknown, edition: LibraryEdition | undefined): LibraryRelatedCase | undefined {
  if (typeof sourceId !== "string" || !edition) return undefined;
  const { locale, problems } = edition;
  const relation = relatedLibraryCase(sourceId, locale);
  if (!relation || relation.id === sourceId || relatedLibraryCase(relation.id, locale)?.id !== sourceId) return undefined;
  if (!problems.some(item => item.id === sourceId) || !problems.some(item => item.id === relation.id)) return undefined;
  return relation;
}

export function resolveLibraryLater(saved: unknown, edition: LibraryEdition | undefined): LibraryRelatedCase | undefined {
  if (typeof saved !== "string" || !edition) return undefined;
  const source = relatedLibraryCase(saved, edition.locale)?.id;
  const offer = libraryLaterOffer(source, edition);
  return offer?.id === saved ? offer : undefined;
}

type SaveRequest = { sourceId: string; targetId: string };
export type LibraryLaterAction =
  | ({ kind: "save" } & SaveRequest)
  | ({ kind: "replace"; previousId: string } & SaveRequest)
  | { kind: "remove"; targetId: string };

// Undefined leaves the stored value alone. Null is an explicit removal.
export function editLibraryLater(
  saved: unknown, edition: LibraryEdition | undefined, action: LibraryLaterAction,
): string | null | undefined {
  const currentId = resolveLibraryLater(saved, edition)?.id;
  if (action.kind === "remove") {
    return currentId !== undefined && currentId === action.targetId ? null : undefined;
  }

  const offer = libraryLaterOffer(action.sourceId, edition);
  if (!offer || offer.id !== action.targetId || currentId === offer.id) return undefined;
  if (action.kind === "save") return currentId === undefined ? offer.id : undefined;
  return action.kind === "replace" && currentId !== undefined && currentId === action.previousId ? offer.id : undefined;
}
