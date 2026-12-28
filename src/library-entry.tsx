import { useEffect, useState } from "react";
import type { LibraryEdition } from "./content/library";
import { libraryWords } from "./content/library-copy";
import { libraryMixedWords } from "./content/library-mixed-copy";
import { cachedStep, readStep } from "./content/read-step";
import { useLanguage } from "./language";
import { useLearner, useProfileRefresh, useProgress } from "./learner";
import { libraryMixedKey, libraryMixedView, parseLibraryMixed, readLibraryMixed } from "./learning/library-mixed";
import type { CreativePlace } from "./library-creative";
import { hasTrailPlace, libraryCreativeKey, libraryPlaceKey, libraryTrailKey, libraryTrails, localBrowseDraft, type TrailPlace } from "./library-position";
import { libraryMixedReturnId, libraryPath } from "./library-route";
import { PageLink } from "./navigation";
import "./library-entry.css";

export function LibraryMark() {
  return <span className="library-mark" aria-hidden="true"><b>◆</b><b>+</b><b>?</b></span>;
}

export function useLibraryReturn() {
  const { library, locale } = useLanguage();
  const learner = useLearner();
  const { profile, confirmedProfile } = useProgress();
  const [checked, setChecked] = useState<string>();
  useProfileRefresh(Boolean(library));
  const { slices } = confirmedProfile;
  const saved = slices[libraryMixedKey];
  const local = profile.slices[libraryMixedKey];
  const unsettled = local !== saved;
  const candidate = parseLibraryMixed(saved);
  const view = libraryMixedView(local) ?? libraryMixedView(saved);
  const creative = slices[libraryCreativeKey] as CreativePlace | undefined;
  const resource = !unsettled && candidate && candidate.view !== "catalogue" && !creative?.open ? library : undefined;
  const browseRevision = library && view && view !== "catalogue" ? confirmedProfile.revision : undefined;
  const edition = resource && cachedStep<LibraryEdition>(resource);
  const checking = Boolean(resource && !edition && checked !== resource.sha256);
  const rememberBrowse = () => {
    const localSet = learner.read().profile.slices[libraryMixedKey];
    if (browseRevision !== undefined && localSet) localBrowseDraft.set(learner, localSet);
    else localBrowseDraft.delete(learner);
  };
  const entry = { checking: checking || Boolean(library && unsettled), browseRevision, rememberBrowse, link: undefined };

  useEffect(() => {
    if (!resource || !checking) return;
    const controller = new AbortController();
    const finish = () => { if (!controller.signal.aborted) setChecked(resource.sha256); };
    void readStep<LibraryEdition>(resource, controller.signal).then(finish, finish);
    return () => controller.abort();
  }, [resource, checking]);

  if (edition?.locale !== locale) return entry;
  const mixed = readLibraryMixed(saved, edition.problems);
  const ids = new Set(edition.problems.map(({ id }) => id));
  const place = slices[libraryPlaceKey];
  if (!mixed || typeof place === "string" && ids.has(place) ||
      hasTrailPlace(slices[libraryTrailKey] as TrailPlace | null, libraryTrails(locale, ids))) return entry;

  const words = libraryMixedWords(locale);
  return {
    ...entry,
    link: <PageLink to={libraryPath} id={libraryMixedReturnId} className="practice-library-return wb-button" data-variant="secondary" libraryResume>
      <strong>{words.practiceReturn}</strong>
      <span>{words.position(mixed.index + 1, mixed.ids.length)} <span aria-hidden="true">→</span></span>
    </PageLink>,
  };
}

export function LibraryLink({ browseRevision, rememberBrowse }: { browseRevision?: number; rememberBrowse: () => void }) {
  const { locale, library } = useLanguage();
  if (!library) return null;
  const copy = libraryWords(locale);
  return <PageLink to={libraryPath} id="library-link" className="library-link practice-choice"
    aria-labelledby="library-link-title" libraryBrowseRevision={browseRevision} onFollow={rememberBrowse}>
    <LibraryMark />
    <span><strong id="library-link-title">{copy.title}</strong></span>
    <span aria-hidden="true">→</span>
  </PageLink>;
}
