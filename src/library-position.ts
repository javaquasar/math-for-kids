import type { Locale } from "./content/publication";
import { libraryPaths, type LibraryPath } from "./content/library-paths";
import type { useLearner } from "./learner";

export type TrailPlace = { trailId: string | null; stepId: string | null };
export const libraryPlaceKey = "library-v1/place";
export const libraryTrailKey = "library-v1/trail";
export const libraryCreativeKey = "library-v1/creative";

// One in-memory handoff per tab. A write loaded from another tab never owns this object.
export const localBrowseDraft = new WeakMap<ReturnType<typeof useLearner>, unknown>();

export function libraryTrails(locale: Locale, ids: { has: (id: string) => boolean }) {
  return libraryPaths(locale).filter(trail => trail.steps.length > 0 && trail.steps.every(step => ids.has(step.id)));
}

export function hasTrailPlace(place: TrailPlace | null | undefined, trails: readonly LibraryPath[]) {
  return trails.length > 0 && (place?.trailId === null || typeof place?.trailId === "string");
}
