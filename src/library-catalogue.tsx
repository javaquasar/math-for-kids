import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { libraryLevels, libraryTopics, type LibraryEdition, type LibraryProblem, type LibraryTopic } from "./content/library";
import type { LibraryCopy } from "./content/library-copy";
import { libraryQuestionPreview } from "./content/library-recall-words";
import { libraryCreativeWords } from "./content/library-creative-copy";
import { libraryMixedWords } from "./content/library-mixed-copy";
import { libraryModelWords, type LibraryModelCopy } from "./content/library-model-copy";
import { isInteractiveLibraryProblem } from "./content/library-models";
import { isFoundationLibraryProblem, relatedLibraryCase } from "./content/library-related";
import { strategyCardForPath } from "./content/library-strategy-cards";
import type { Locale } from "./content/publication";
import { libraryPathWords, type LibraryPath } from "./content/library-paths";
import { blankLibraryFilters, clearLibraryFilters, searchLibraryCatalogue, type LibraryFilters } from "./content/find-library";
import { librarySubjects, librarySubjectWords, readLibrarySubject } from "./content/library-subjects";
import { useLearner, useProgress, useSaved } from "./learner";
import { editLibraryLater, libraryLaterKey, libraryLaterOffer, resolveLibraryLater, type LibraryLaterAction } from "./learning/library-later";
import { LibraryCase } from "./library-case";
import { editLibraryMixed, libraryMixedKey, libraryMixedView, readLibraryMixed, type LibraryMixedAction } from "./learning/library-mixed";
import { LibraryMixedPractice } from "./library-mixed";
import { LibraryCreative, type CreativePlace } from "./library-creative";
import { LibraryLaterCard, LibraryLaterOptions } from "./library-later";
import { LibraryPicker } from "./library-picker";
import { LibraryRelatedBack, LibraryRelatedCaseView } from "./library-related";
import { LibraryStrategyCardView } from "./library-strategy-card";
import { hasTrailPlace, libraryCreativeKey, libraryPlaceKey, libraryTrailKey, libraryTrails, localBrowseDraft, type TrailPlace } from "./library-position";
import { Button } from "./ui";
import "./library.css";

const pageSize = 8;
const mixedHeadings = { problem: "library-question", overview: "library-mixed-heading" };

const topicMarks: Record<LibraryTopic, string> = {
  patterns: "◆", numbers: "#", divisibility: "÷", counting: "+",
  logic: "?", geometry: "△", games: "✦", motion: "→",
};

const trailMarks: Record<string, string> = {
  reverse: "↶", pairs: "••", remainders: "□·", always: "?", boards: "▦", cuts: "◫",
};

function FilterControls({ copy, modelCopy, locale, filters, query, update, clear }: {
  copy: LibraryCopy; modelCopy: LibraryModelCopy; locale: Locale; filters: LibraryFilters; query: string;
  update: (patch: Partial<LibraryFilters>, text?: string) => void; clear?: () => void;
}) {
  const pictureCaption = filters.pictures === "with" ? copy.withPictures
    : filters.pictures === "without" ? copy.withoutPictures : copy.anyPictures;
  const activity = filters.activity === "interactive" || filters.activity === "foundation" ? filters.activity : "";
  const subject = readLibrarySubject(filters.subject);
  const subjectCopy = librarySubjectWords(locale);
  return <div className="library-filters">
    <label className="wb-field library-search">{copy.search}
      <input id="library-search" className="wb-input" value={query} type="search" autoComplete="off"
        onChange={event => update({}, event.target.value)} />
    </label>
    <label className="wb-field">{copy.topic}
      <LibraryPicker caption={filters.topic ? copy.topics[filters.topic] : copy.anyTopic}>
        <select className="wb-input" value={filters.topic}
          onChange={event => update({ topic: event.target.value as LibraryFilters["topic"] })}>
          <option value="">{copy.anyTopic}</option>
          {libraryTopics.map(topic => <option key={topic} value={topic}>{copy.topics[topic]}</option>)}
        </select>
      </LibraryPicker>
    </label>
    <label className="wb-field">{copy.level}
      <LibraryPicker caption={filters.level ? copy.level + " " + filters.level : copy.anyLevel}>
        <select className="wb-input" value={filters.level} onChange={event =>
          update({ level: (Number(event.target.value) || "") as LibraryFilters["level"] })}>
          <option value="">{copy.anyLevel}</option>
          {libraryLevels.map(level => <option key={level} value={level}>{copy.level} {level}</option>)}
        </select>
      </LibraryPicker>
    </label>
    <label className="wb-field">{copy.pictures}
      <LibraryPicker caption={pictureCaption}>
        <select className="wb-input" value={filters.pictures}
          onChange={event => update({ pictures: event.target.value as LibraryFilters["pictures"] })}>
          <option value="">{copy.anyPictures}</option>
          <option value="with">{copy.withPictures}</option>
          <option value="without">{copy.withoutPictures}</option>
        </select>
      </LibraryPicker>
    </label>
    <label className="wb-field library-activity">{modelCopy.activity}
      <LibraryPicker caption={activity ? modelCopy[activity] : modelCopy.anyActivity}>
        <select id="library-activity" className="wb-input" value={activity} onChange={event => {
          const value = event.target.value;
          update({ activity: value === "interactive" || value === "foundation" ? value : "" });
        }}>
          <option value="">{modelCopy.anyActivity}</option>
          <option value="interactive">{modelCopy.interactive}</option>
          <option value="foundation">{modelCopy.foundation}</option>
        </select>
      </LibraryPicker>
    </label>
    <label className="wb-field library-subject">{subjectCopy.subject}
      <LibraryPicker caption={subject ? subjectCopy.subjects[subject] : subjectCopy.anySubject}>
        <select id="library-subject" className="wb-input" value={subject}
          onChange={event => update({ subject: readLibrarySubject(event.target.value) })}>
          <option value="">{subjectCopy.anySubject}</option>
          {librarySubjects.map(key => <option key={key} value={key}>{subjectCopy.subjects[key]}</option>)}
        </select>
      </LibraryPicker>
    </label>
    {clear && (query || filters.topic || filters.level || filters.pictures || filters.activity || subject) &&
      <Button className="library-clear" variant="quiet" onClick={clear}>{copy.clear}</Button>}
  </div>;
}

function ResultCard({ item, copy, modelCopy, locale, open, trailPrompt }: {
  item: LibraryProblem; copy: LibraryCopy; modelCopy: LibraryModelCopy; locale: Locale;
  open: () => void; trailPrompt?: string;
}) {
  const id = (trailPrompt === undefined ? "library-item-" : "library-path-step-") + item.id;
  const preview = trailPrompt ?? libraryQuestionPreview(item.id, locale, item.question);
  return <li>
    <button className="library-result" id={id} type="button" onClick={open}>
      <span className="library-topic-mark" aria-hidden="true">{topicMarks[item.topic]}</span>
      <span className="library-result-body">
        <span className="library-meta">
          <strong>{item.id}</strong> {copy.topics[item.topic]} <span>{copy.level} {item.level}</span>
          {item.figure && <span>{copy.illustrated}</span>}
          {isInteractiveLibraryProblem(item) && <span className="library-interactive-badge">{modelCopy.interactive}</span>}
          {isFoundationLibraryProblem(item.id) && <span className="library-foundation-badge">{modelCopy.foundation}</span>}
        </span>
        {preview && <span className="library-preview">{preview}</span>}
      </span>
      <span className="library-arrow" aria-hidden="true">→</span>
    </button>
  </li>;
}

function TrailChooser({ trails, active, locale, words, copy, modelCopy, problems, select, open, back }: {
  trails: readonly LibraryPath[]; active?: LibraryPath; locale: Locale; words: ReturnType<typeof libraryPathWords>;
  copy: LibraryCopy; modelCopy: LibraryModelCopy; problems: ReadonlyMap<string, LibraryProblem>;
  select: (id: string) => void; open: (id: string) => void; back: () => void;
}) {
  const strategy = active && strategyCardForPath(active.id, locale);
  return <section className="library-paths" aria-labelledby="library-paths-heading">
    <div className="library-section-header">
      <h2 id="library-paths-heading" tabIndex={-1}>{words.title}</h2>
      <Button id="library-path-catalogue" variant="quiet" onClick={back}>
        <span aria-hidden="true">←</span> {words.backToCatalogue}
      </Button>
    </div>
    <ul className="library-path-choices" role="list">
      {trails.map(trail => <li key={trail.id}>
        <button id={"library-path-choice-" + trail.id} type="button" className="library-result library-path-choice"
          aria-labelledby={"library-path-title-" + trail.id} aria-describedby={"library-path-goal-" + trail.id}
          aria-current={trail.id === active?.id || undefined} onClick={() => select(trail.id)}>
          <strong id={"library-path-title-" + trail.id}>
            {trailMarks[trail.id] && <span className="library-path-mark" data-trail={trail.id} aria-hidden="true">
              {trailMarks[trail.id]}
            </span>}
            <span>{trail.title}</span>
            {trail.id === active?.id && <span className="library-path-selected-arrow" aria-hidden="true">→</span>}
          </strong>
          <span id={"library-path-goal-" + trail.id}>{trail.goal}</span>
        </button>
      </li>)}
    </ul>
    {active && <section className="library-path-steps" aria-labelledby="library-path-heading">
      <h3 id="library-path-heading" tabIndex={-1} aria-describedby={"library-path-goal-" + active.id}>{active.title}</h3>
      {strategy && <LibraryStrategyCardView key={strategy.id + "/" + locale} card={strategy} locale={locale} trail />}
      <ol id="library-path-steps">
        {active.steps.map(step => {
          const item = problems.get(step.id);
          return item && <ResultCard key={step.id} item={item} copy={copy} modelCopy={modelCopy} locale={locale} trailPrompt={step.prompt}
            open={() => open(step.id)} />;
        })}
      </ol>
    </section>}
  </section>;
}

export function LibraryCatalogue({ edition, copy }: { edition: LibraryEdition; copy: LibraryCopy }) {
  const { locale, problems } = edition;
  const location = useLocation();
  const navigate = useNavigate();
  const learner = useLearner();
  const { confirmedProfile, status: saveStatus } = useProgress();
  const browseRevision = location.state?.libraryBrowseRevision;
  const browsing = typeof browseRevision === "number";
  const modelCopy = libraryModelWords(locale);
  const [position, setPosition] = useSaved<string | null>(libraryPlaceKey, null);
  const [filters, setFilters] = useSaved("library-v1/filters", blankLibraryFilters);
  const [page, setPage] = useSaved("library-v1/page", 0);
  const [trailPlace, setTrailPlace] = useSaved<TrailPlace | null>(libraryTrailKey, null);
  const [comparisonSource, setComparisonSource] = useSaved<string | null>("library-v1/comparison", null);
  const [creative, setCreative] = useSaved<CreativePlace>(libraryCreativeKey, { open: false, activity: "cuts" });
  const [savedLater, setSavedLater] = useSaved<string | null>(libraryLaterKey, null);
  const [savedMixed, setSavedMixed] = useSaved<unknown>(libraryMixedKey, null);
  const [choosingMixed, setChoosingMixed] = useState(false);
  const mixed = readLibraryMixed(savedMixed, problems);
  const mixedView = libraryMixedView(savedMixed);
  const mixedWords = libraryMixedWords(locale);
  const later = resolveLibraryLater(savedLater, edition)?.id;
  const pending = useRef<string | null>(null);
  const byId = new Map(problems.map(item => [item.id, item]));
  const words = libraryPathWords(locale);
  const trails = libraryTrails(locale, byId);
  const inTrails = hasTrailPlace(trailPlace, trails);
  const trail = trails.find(trail => trail.id === trailPlace?.trailId);
  const trailIndex = trail?.steps.findIndex(step => step.id === trailPlace?.stepId) ?? -1;
  const trailStep = trail?.steps[trailIndex];
  const catalogueCase = byId.get(position ?? "");
  // A comparison belongs to the catalogue problem that opened it.
  const comparison = !inTrails && catalogueCase && catalogueCase.id === comparisonSource
    ? relatedLibraryCase(catalogueCase.id, locale) : undefined;
  const compared = comparison ? byId.get(comparison.id) : undefined;
  const current = inTrails ? byId.get(trailStep?.id ?? "") : compared ?? catalogueCase;
  const { results, firstWithoutActivity } = searchLibraryCatalogue(problems, filters, copy.topics, locale);
  const query = filters.queries[locale] ?? "";
  const pages = Math.ceil(results.length / pageSize);
  const savedPage = Number.isSafeInteger(page) && page >= 0 ? page : 0;
  const shown = Math.min(savedPage, Math.max(0, pages - 1));
  const start = shown * pageSize;
  const legacyView = Boolean(current || inTrails || creative.open);
  const confirmedView = libraryMixedView(confirmedProfile.slices[libraryMixedKey]);
  const settled = saveStatus === "ready" || saveStatus === "stale";

  const finishBrowsing = useCallback(() => {
    if (!browsing) return;
    localBrowseDraft.delete(learner);
    void navigate(location.pathname, {
      replace: true, state: { ...location.state, libraryBrowseRevision: undefined, libraryBrowseCleared: true },
    });
  }, [browsing, learner, location.pathname, location.state, navigate]);

  useEffect(() => {
    if (!browsing || legacyView || !settled || !confirmedView || confirmedView === "catalogue") return;
    let here = true;
    // The intent survives waiting for the edition. Only park the confirmed position that the caller saw.
    void learner.refresh().then(() => {
      if (!here) return;
      const { confirmedProfile: latest, status } = learner.read();
      if (status !== "ready" && status !== "stale") return;
      if (latest.revision !== browseRevision && latest.slices[libraryMixedKey] !== localBrowseDraft.get(learner)) return;
      learner.edit(profile => {
        if (profile !== latest) return profile;
        const saved = profile.slices[libraryMixedKey];
        const series = readLibraryMixed(saved, problems);
        if (!series || series.view === "catalogue") return profile;
        return { ...profile, slices: { ...profile.slices, [libraryMixedKey]: { ...series, view: "catalogue" } } };
      });
    });
    return () => { here = false; };
  }, [browsing, browseRevision, confirmedView, learner, legacyView, problems, settled]);

  useEffect(() => {
    if (browsing && settled && (legacyView || !confirmedView || confirmedView === "catalogue")) finishBrowsing();
  }, [browsing, confirmedView, legacyView, finishBrowsing, settled]);

  const resumeTarget = location.state?.libraryResume && !legacyView && mixed && mixed.view !== "catalogue"
    ? mixedHeadings[mixed.view] : undefined;
  useEffect(() => {
    if (!resumeTarget) return;
    const frame = requestAnimationFrame(() => {
      const current = document.activeElement;
      if (current === document.body || current?.id === "library-heading") document.getElementById(resumeTarget)?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [location.key, resumeTarget]);

  useLayoutEffect(() => {
    if (!pending.current) return;
    const target = document.getElementById(pending.current);
    if (target) {
      pending.current = null;
      target.focus();
    }
  }, [position, filters, shown, trailPlace, comparisonSource, creative, savedLater, savedMixed, choosingMixed, browsing]);

  function changeMixed(action: LibraryMixedAction, focus: string) {
    if (editLibraryMixed(savedMixed, problems, action) === undefined) return;
    pending.current = focus;
    setSavedMixed((old: unknown) => {
      const next = editLibraryMixed(old, problems, action);
      return next === undefined ? old : next;
    });
    if (action.kind === "start") setChoosingMixed(false);
  }

  function parkMixedAfterLegacy() {
    if (mixedView !== "overview" && mixedView !== "problem") return;
    setSavedMixed((old: unknown) => {
      const next = editLibraryMixed(old, problems, { kind: "leave" });
      return next === undefined ? old : next;
    });
  }

  function chooseMixed() {
    pending.current = "library-mixed-heading";
    setChoosingMixed(true);
  }

  function leaveMixed() {
    pending.current = "library-mixed-entry";
    changeMixed({ kind: "leave" }, "library-mixed-entry");
    setChoosingMixed(false);
  }

  function changeLater(action: LibraryLaterAction, focus: string) {
    if (editLibraryLater(savedLater, edition, action) === undefined) return;
    pending.current = focus;
    setSavedLater(old => {
      const next = editLibraryLater(old, edition, action);
      return next === undefined ? old : next;
    });
  }

  function update(patch: Partial<LibraryFilters>, text?: string) {
    setFilters(old => ({
      ...old, ...patch,
      queries: text === undefined ? old.queries : { ...old.queries, [locale]: text },
    }));
    setPage(0);
  }

  function clearFilters() {
    setFilters(old => clearLibraryFilters(old, locale));
    setPage(0);
    document.getElementById("library-search")?.focus();
  }

  function showAllActivities() {
    if (!firstWithoutActivity) return;
    let updated = false;
    setFilters(old => {
      if (old !== filters) return old;
      pending.current = "library-item-" + firstWithoutActivity.id;
      updated = true;
      return { ...old, activity: "" };
    });
    if (updated) setPage(0);
  }

  function show(id: string) {
    pending.current = "library-question";
    if (trail) setTrailPlace({ trailId: trail.id, stepId: id });
    else {
      setComparisonSource(null);
      setPosition(id);
    }
  }

  function backToCatalogue() {
    pending.current = catalogueCase ? "library-question" : "library-paths-entry";
    parkMixedAfterLegacy();
    setTrailPlace(null);
  }

  if (creative.open && !current && !inTrails) {
    return <LibraryCreative locale={locale} activity={creative.activity} select={activity => {
      pending.current = "library-creative-lab-heading";
      setCreative(previous => ({ ...previous, activity }));
    }} back={() => {
      pending.current = "library-creative-entry";
      parkMixedAfterLegacy();
      setCreative(previous => ({ ...previous, open: false }));
    }} />;
  }

  if (current) {
    const previous = trail ? trail.steps[trailIndex - 1]?.id : results.findLast(item => item.id < current.id)?.id;
    const next = trail ? trail.steps[trailIndex + 1]?.id : results.find(item => item.id > current.id)?.id;
    const candidate = !inTrails ? relatedLibraryCase(current.id, locale) : undefined;
    const related = candidate && byId.has(candidate.id) ? candidate : undefined;
    const offer = related && libraryLaterOffer(current.id, edition);
    const source = compared ? catalogueCase : undefined;
    function backToList() {
      const origin = catalogueCase?.id;
      const index = results.findIndex(item => item.id === origin);
      setPage(index >= 0 ? Math.floor(index / pageSize) : shown);
      pending.current = index >= 0 ? "library-item-" + origin
        : later && origin === later ? "library-later-open" : "library-list-heading";
      parkMixedAfterLegacy();
      setComparisonSource(null);
      setPosition(null);
    }
    function backToTrail() {
      if (!trail || !trailStep) return;
      pending.current = "library-path-step-" + trailStep.id;
      setTrailPlace({ trailId: trail.id, stepId: null });
    }
    function backFromComparison() {
      pending.current = "library-related-open";
      setComparisonSource(null);
    }
    function openComparison(id: string) {
      pending.current = "library-question";
      setComparisonSource(id);
    }
    const listReturn = <Button className="library-list-return" variant="quiet" onClick={backToList}>
      <span aria-hidden="true">←</span> {copy.backToList}
    </Button>;
    return <div className="library-case-shell">
      {trail && trailStep ? <>
        <div className="library-path-returns">
          <Button id="library-path-back" variant="quiet" onClick={backToTrail}>
            <span aria-hidden="true">←</span> {words.backToTrail}
          </Button>
          <Button id="library-path-catalogue" variant="quiet" onClick={backToCatalogue}>{words.backToCatalogue}</Button>
        </div>
        <div id="library-path-context" className="library-path-context">
          <strong>{trail.title}</strong>
          <p id="library-path-position">{words.position(trailIndex + 1, trail.steps.length)}</p>
        </div>
      </> : source ? <div className="library-related-returns">
        <LibraryRelatedBack locale={locale} id={source.id} onClick={backFromComparison} />
        {listReturn}
      </div> : listReturn}
      <article className="library-case" aria-labelledby="library-question">
        <LibraryCase key={current.id + "/" + locale} item={current} copy={copy} locale={locale}
          leave={trailStep ? backToTrail : source ? backFromComparison : backToList}
          contextId={trailStep ? "library-path-context" : undefined} />
        {related && <LibraryRelatedCaseView related={related} locale={locale} comparing={Boolean(source)}
          onClick={source ? backFromComparison : () => openComparison(current.id)}
          laterOptions={offer && <LibraryLaterOptions locale={locale} target={offer.id} saved={later}
            save={() => {
              const selection = { sourceId: current.id, targetId: offer.id };
              changeLater(later ? { kind: "replace", previousId: later, ...selection } : { kind: "save", ...selection },
                "library-later-case-remove");
            }}
            remove={targetId => changeLater({ kind: "remove", targetId }, "library-later-save")} />} />}
        {trailStep && <section id="library-path-reflection" aria-labelledby="library-path-reflection-heading">
          <h3 id="library-path-reflection-heading">{words.reflection}</h3>
          <p>{trailStep.prompt}</p>
        </section>}
      </article>
      {!source && <div className="library-pager">
        <Button variant="secondary" disabled={!previous} onClick={() => previous && show(previous)}>
          <span aria-hidden="true">←</span> {copy.previous}
        </Button>
        <Button variant="secondary" disabled={!next} onClick={() => next && show(next)}>
          {copy.next} <span aria-hidden="true">→</span>
        </Button>
      </div>}
    </div>;
  }

  if (inTrails) return <TrailChooser trails={trails} active={trail} locale={locale} words={words} copy={copy} modelCopy={modelCopy}
    problems={byId} select={id => {
      pending.current = "library-path-heading";
      setTrailPlace({ trailId: id, stepId: null });
    }} open={show} back={backToCatalogue} />;

  if (choosingMixed || !browsing && (mixedView === "overview" || mixedView === "problem")) {
    return <LibraryMixedPractice locale={locale} copy={copy} problems={problems} topicMarks={topicMarks} series={mixed} saved={savedMixed}
      choosing={choosingMixed} change={changeMixed} choose={chooseMixed} leave={leaveMixed} cancel={() => {
        pending.current = "library-mixed-change";
        setChoosingMixed(false);
      }} />;
  }

  return <section className="library-list" aria-labelledby="library-list-heading">
    <div className="library-section-header">
      <h2 id="library-list-heading" tabIndex={-1}>{copy.list}</h2>
      <div className="library-entry-actions">
        {trails.length > 0 && <Button id="library-paths-entry" variant="secondary" onClick={() => {
          pending.current = "library-paths-heading";
          setTrailPlace({ trailId: null, stepId: null });
        }}>{words.title} <span aria-hidden="true">→</span></Button>}
        <Button id="library-creative-entry" variant="secondary" onClick={() => {
          pending.current = "library-creative-heading";
          setCreative(previous => ({ ...previous, open: true }));
        }}>{libraryCreativeWords(locale).title} <span aria-hidden="true">→</span></Button>
        <Button id="library-mixed-entry" variant="secondary" onClick={() => {
          finishBrowsing();
          if (mixed) {
            if (mixed.view === "overview") pending.current = "library-mixed-heading";
            else changeMixed({ kind: "overview" }, "library-mixed-heading");
          } else chooseMixed();
        }}>
          {mixed ? mixedWords.resume : mixedWords.title} <span aria-hidden="true">→</span>
        </Button>
      </div>
    </div>
    {later && <LibraryLaterCard locale={locale} id={later} open={() => show(later)}
      remove={() => changeLater({ kind: "remove", targetId: later }, "library-list-heading")} />}
    <FilterControls copy={copy} modelCopy={modelCopy} locale={locale} filters={filters} query={query} update={update}
      clear={results.length ? clearFilters : undefined} />
    <p className="library-count" role="status">
      {results.length ? <>{copy.results} <strong>{results.length}</strong></>
        : firstWithoutActivity ? <span id="library-activity-discovery">{modelCopy.activityDiscovery}</span> : copy.noResults}
    </p>
    {!results.length && <div className="library-empty-actions">
      {firstWithoutActivity && <Button id="library-show-all-activities" variant="secondary" onClick={showAllActivities}>
        {modelCopy.showAllActivities}
      </Button>}
      <Button className="library-clear" variant={firstWithoutActivity ? "quiet" : "secondary"} onClick={clearFilters}>
        {copy.clear}
      </Button>
    </div>}
    {results.length > 0 && <ul className="library-results">
      {results.slice(start, start + pageSize).map(item =>
        <ResultCard key={item.id} item={item} copy={copy} modelCopy={modelCopy} locale={locale} open={() => show(item.id)} />)}
    </ul>}
    {pages > 1 && <div className="library-pager">
      <Button variant="secondary" disabled={shown === 0} onClick={() => {
        pending.current = "library-item-" + results[start - pageSize].id;
        setPage(shown - 1);
      }}><span aria-hidden="true">←</span> {copy.previousPage}</Button>
      <p>{copy.page} {shown + 1} / {pages}</p>
      <Button variant="secondary" disabled={shown === pages - 1} onClick={() => {
        pending.current = "library-item-" + results[start + pageSize].id;
        setPage(shown + 1);
      }}>{copy.nextPage} <span aria-hidden="true">→</span></Button>
    </div>}
  </section>;
}
