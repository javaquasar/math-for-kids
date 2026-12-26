import { useLayoutEffect, useRef, useState } from "react";
import { libraryLevels, libraryTopics, type LibraryEdition, type LibraryProblem, type LibraryTopic } from "./content/library";
import { libraryWords, type LibraryCopy } from "./content/library-copy";
import { blankLibraryFilters, findLibraryProblems, type LibraryFilters } from "./content/find-library";
import { useLanguage } from "./language";
import { useProgress, useSaved } from "./learner";
import { LibraryCase } from "./library-case";
import { libraryPath } from "./library-route";
import { PageLink } from "./navigation";
import { Step } from "./step";
import { Button } from "./ui";
import "./library.css";
import "./learner-saving.css";

const pageSize = 8;
const topicMarks: Record<LibraryTopic, string> = {
  patterns: "◆", numbers: "#", divisibility: "÷", counting: "+",
  logic: "?", geometry: "△", games: "✦", motion: "→",
};

function LibraryMark() {
  return <span className="library-mark" aria-hidden="true"><b>◆</b><b>+</b><b>?</b></span>;
}

export function LibraryLink() {
  const { locale, library } = useLanguage();
  if (!library) return null;
  const copy = libraryWords(locale);
  return <PageLink to={libraryPath} id="library-link" className="library-link" aria-labelledby="library-link-title">
    <LibraryMark />
    <span><strong id="library-link-title">{copy.title}</strong>{copy.intro}</span>
    <span aria-hidden="true">→</span>
  </PageLink>;
}

function FilterControls({ copy, filters, query, update, clear }: {
  copy: LibraryCopy; filters: LibraryFilters; query: string;
  update: (patch: Partial<LibraryFilters>, text?: string) => void; clear: () => void;
}) {
  return <div className="library-filters">
    <label className="wb-field library-search">{copy.search}
      <input id="library-search" className="wb-input" value={query} type="search" autoComplete="off"
        onChange={event => update({}, event.target.value)} />
    </label>
    <label className="wb-field">{copy.topic}
      <select className="wb-input" value={filters.topic}
        onChange={event => update({ topic: event.target.value as LibraryFilters["topic"] })}>
        <option value="">{copy.anyTopic}</option>
        {libraryTopics.map(topic => <option key={topic} value={topic}>{copy.topics[topic]}</option>)}
      </select>
    </label>
    <label className="wb-field">{copy.level}
      <select className="wb-input" value={filters.level} onChange={event =>
        update({ level: (Number(event.target.value) || "") as LibraryFilters["level"] })}>
        <option value="">{copy.anyLevel}</option>
        {libraryLevels.map(level => <option key={level} value={level}>{copy.level} {level}</option>)}
      </select>
    </label>
    <label className="wb-field">{copy.pictures}
      <select className="wb-input" value={filters.pictures}
        onChange={event => update({ pictures: event.target.value as LibraryFilters["pictures"] })}>
        <option value="">{copy.anyPictures}</option>
        <option value="with">{copy.withPictures}</option>
        <option value="without">{copy.withoutPictures}</option>
      </select>
    </label>
    {(query || filters.topic || filters.level || filters.pictures) &&
      <Button className="library-clear" variant="quiet" onClick={clear}>{copy.clear}</Button>}
  </div>;
}

function ResultCard({ item, copy, open }: { item: LibraryProblem; copy: LibraryCopy; open: () => void }) {
  return <li>
    <button className="library-result" id={"library-item-" + item.id} type="button" onClick={open}>
      <span className="library-topic-mark" aria-hidden="true">{topicMarks[item.topic]}</span>
      <span className="library-result-body">
        <span className="library-meta">
          <strong>{item.id}</strong> {copy.topics[item.topic]} <span>{copy.level} {item.level}</span>
          {item.figure && <span>{copy.illustrated}</span>}
        </span>
        <span className="library-preview">{item.question}</span>
      </span>
      <span className="library-arrow" aria-hidden="true">→</span>
    </button>
  </li>;
}

function LibraryCatalogue({ edition, copy }: { edition: LibraryEdition; copy: LibraryCopy }) {
  const { locale, problems } = edition;
  const [position, setPosition] = useSaved<string | null>("library-v1/place", null);
  const [filters, setFilters] = useSaved("library-v1/filters", blankLibraryFilters);
  const [page, setPage] = useState(0);
  const pending = useRef<string | null>(null);
  const current = problems.find(item => item.id === position);
  const results = findLibraryProblems(problems, filters, copy.topics, locale);
  const query = filters.queries[locale] ?? "";
  const pages = Math.ceil(results.length / pageSize);
  const shown = Math.min(page, Math.max(0, pages - 1));
  const start = shown * pageSize;

  useLayoutEffect(() => {
    if (!pending.current) return;
    const target = document.getElementById(pending.current);
    if (target) {
      pending.current = null;
      target.focus();
    }
  }, [position, shown]);

  function update(patch: Partial<LibraryFilters>, text?: string) {
    setFilters(old => ({
      ...old, ...patch,
      queries: text === undefined ? old.queries : { ...old.queries, [locale]: text },
    }));
    setPage(0);
  }

  function show(item: LibraryProblem) {
    pending.current = "library-question";
    setPosition(item.id);
  }

  if (current) {
    const previous = results.findLast(item => item.id < current.id);
    const next = results.find(item => item.id > current.id);
    function backToList() {
      const index = results.findIndex(item => item.id === current?.id);
      setPage(index >= 0 ? Math.floor(index / pageSize) : shown);
      pending.current = index >= 0 && current ? "library-item-" + current.id : "library-list-heading";
      setPosition(null);
    }
    return <div className="library-case-shell">
      <Button className="library-list-return" variant="quiet" onClick={backToList}>
        <span aria-hidden="true">←</span> {copy.backToList}
      </Button>
      <article className="library-case" aria-labelledby="library-question">
        <LibraryCase key={current.id + "/" + locale} item={current} copy={copy} />
      </article>
      <div className="library-pager">
        <Button variant="secondary" disabled={!previous} onClick={() => previous && show(previous)}>
          <span aria-hidden="true">←</span> {copy.previous}
        </Button>
        <Button variant="secondary" disabled={!next} onClick={() => next && show(next)}>
          {copy.next} <span aria-hidden="true">→</span>
        </Button>
      </div>
    </div>;
  }

  return <section className="library-list" aria-labelledby="library-list-heading">
    <h2 id="library-list-heading" tabIndex={-1}>{copy.list}</h2>
    <FilterControls copy={copy} filters={filters} query={query} update={update} clear={() => {
      update({ topic: "", level: "", pictures: "" }, "");
      document.getElementById("library-search")?.focus();
    }} />
    <p className="library-count" role="status">{results.length ? <>{copy.results} <strong>{results.length}</strong></> : copy.noResults}</p>
    {results.length > 0 && <ul className="library-results">
      {results.slice(start, start + pageSize).map(item =>
        <ResultCard key={item.id} item={item} copy={copy} open={() => show(item)} />)}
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

export function LibraryPage() {
  const { locale, library, t } = useLanguage();
  const { status } = useProgress();
  const copy = libraryWords(locale);
  return <div className="problem-library">
    <div role="status" className="learner-save-status" id="save-working">
      {status === "saving" && <span>{t("saveWorking")}</span>}
    </div>
    <PageLink id="library-back" className="journey-back" to="/practice" back>
      <span aria-hidden="true">←</span><span>{copy.back}</span>
    </PageLink>
    <header className="library-hero">
      <div>
        <h1 id="library-heading" tabIndex={-1}>{copy.title}</h1>
        <p>{copy.intro}</p>
      </div>
      <LibraryMark />
    </header>
    {library ? <Step<LibraryEdition> file={library}>{edition =>
      edition.locale === locale ? <LibraryCatalogue edition={edition} copy={copy} />
        : <p className="library-unavailable" role="alert">{copy.unavailable}</p>
    }</Step> : <p className="library-unavailable">{copy.unavailable}</p>}
  </div>;
}
