import { DivisibilityLink, DivisibilityPracticeLink } from "./divisibility-entry";
import { PuzzlesLink } from "./puzzles-page";
import { TerminologyLink } from "./terminology-link";
import { LibraryLink, useLibraryReturn } from "./library-entry";
import { useLayoutEffect } from "react";
import type { ProblemCatalogue, ProblemPrompt, ProblemSummary } from "./content/problem-schema";
import { findProblems, selectChallenge, type ProblemFilters } from "./learning/problems";
import { caseAssistance } from "./learning/review";
import { useLanguage } from "./language";
import { useProgress, useSaved, readSlice } from "./learner";
import { Pause } from "./card";
import { Button } from "./ui";
import { PageLink } from "./navigation";
import { Step } from "./step";
import { Reference, VisibleWords } from "./reference";
import { GardenLink, setPath, useGardenFocus, useTrail } from "./problem-navigation";
import { chooseCase, draftKey, problemCase, problemIndex, useProblem, type Work } from "./problem-session";
import { ProblemBlocks, useFigures } from "./problem-figures";
import { ProblemActivity } from "./problem-activity";
import { WorkbookIcon } from "./workbook-layout";
import "./practice-goals.css";

const empty: ProblemFilters = { query: "", topic: "", collectionId: "", pictures: "any" };
const methods = { number: "gardenNumber", combined: "gardenFit", "self-assessment": "gardenReason" };

function useFilters() {
  const { locale } = useLanguage();
  const [values, save] = useSaved("garden-filters", { ...empty, queries: {} as Record<string, string> });
  const filters = { ...values, query: values.queries[locale] ?? "" };
  function update(patch: Partial<ProblemFilters>) {
    const { query, ...rest } = patch;
    save(old => ({ ...old, ...rest, queries: query === undefined ? old.queries : { ...old.queries, [locale]: query } }));
  }
  return { filters, update };
}

function Search({ catalogue }: { catalogue: ProblemCatalogue }) {
  const { filters, update } = useFilters();
  const { t, workbook } = useLanguage();
  const { collection, problems } = catalogue;
  useGardenFocus(true, true);
  const topics = workbook.inventory.lessons.filter(l => problems.some(p => p.topic === l.id));
  const results = findProblems(catalogue, filters, Object.fromEntries(topics.map(l => [l.id, l.title])));
  function reset(all: boolean) {
    update(all ? empty : { query: "" });
    document.getElementById("problem-search")?.focus();
  }
  return <>
    <div className="garden-banner">
      <div><h2>{collection.title}</h2><p>{collection.intro}</p></div>
      <GardenLink to={setPath} id="full-set" variant="primary">{t("gardenFull")}</GardenLink>
    </div>
    <div className="garden-filters">
      <div className="wb-field"><label htmlFor="problem-search">{t("gardenSearch")}</label>
        <span className="garden-search">
          <input type="search" autoComplete="off" className="wb-input" id="problem-search" value={filters.query}
            onChange={e => update({ query: e.target.value })} />
          {filters.query && <Button id="problem-clear" variant="quiet" aria-label={t("gardenClear")}
            onClick={() => reset(false)}>×</Button>}
        </span>
      </div>
      <label className="wb-field"><span>{t("gardenTopic")}</span>
        <select id="problem-topic" className="wb-input" value={filters.topic} onChange={e => update({ topic: e.target.value })}>
          <option value="">{t("gardenAnyTopic")}</option>
          {topics.map(topic => <option key={topic.id} value={topic.id}>{topic.title}</option>)}
        </select>
      </label>
      <label className="wb-field"><span>{t("gardenSet")}</span>
        <select id="problem-set" className="wb-input" value={filters.collectionId} onChange={e => update({ collectionId: e.target.value })}>
          <option value="">{t("gardenAnySet")}</option><option value={collection.id}>{collection.title}</option>
        </select>
      </label>
      <label className="wb-field"><span>{t("gardenPictures")}</span>
        <select id="problem-pictures" className="wb-input" value={filters.pictures}
          onChange={e => update({ pictures: e.target.value as ProblemFilters["pictures"] })}>
          <option value="any">{t("gardenAny")}</option><option value="with">{t("gardenWith")}</option>
          <option value="without">{t("gardenWithout")}</option>
        </select>
      </label>
    </div>
    <p className="garden-count" role="status">{t("gardenCount", { n: results.length })}</p>
    {!results.length && <div className="garden-actions"><p>{t("gardenEmpty")}</p>
      <Button variant="secondary" onClick={() => reset(true)}>{t("gardenReset")}</Button></div>}
    <div className="garden-list">{results.map(problem =>
      <Tile key={problem.id} problem={problem} kind="problem" />)}</div>
  </>;
}

function Tile({ problem, kind, n, entry, recommended }: {
  problem: ProblemSummary; kind: "problem" | "entry" | "challenge"; n?: number; entry?: string; recommended?: boolean;
}) {
  const { t, locale, workbook } = useLanguage();
  const { profile } = useProgress();
  const index = problemIndex(profile, problem);
  const draft = readSlice<Work | null>(profile, draftKey(problem, index, locale), null);
  const item = problemCase(profile, workbook, problem, index, locale);
  const assisted = !caseAssistance(profile.review, item, draft?.frozen?.id).fresh;
  const attempted = Object.values(profile.review.events).some(e => e.submission.case.cardId === problem.id);
  const badge = draft && draft.phase !== "result" ? "gardenStarted" : attempted ? "gardenVisited" :
    assisted ? "gardenAgain" : recommended ? "gardenTry" : "";
  return <GardenLink className="garden-tile" to={problem.path} id={kind + "-" + problem.id}
    entryId={entry} revision={entry ? 1 : undefined}>
    <span className="garden-token" aria-hidden={n ? undefined : true}>{n ?? (problem.id === "P01" ? "?" : problem.id === "P02" ? "…" : "×")}</span>
    <span><small>{t(methods[problem.method])}</small>
      <strong>{problem.title}</strong>{problem.description}
      {badge && <em>{t(badge)}</em>}
    </span>
    <span className="garden-arrow" aria-hidden="true">→</span>
  </GardenLink>;
}

function SetSummary({ catalogue }: { catalogue: ProblemCatalogue }) {
  const { profile } = useProgress();
  const { t } = useLanguage();
  const { entries } = catalogue.collection;
  const attempted = new Set(Object.values(profile.review.events).map(e => e.submission.case.cardId));
  const done = entries.filter(entry => attempted.has(entry.problemId)).length;
  return <p className="garden-count">{t("gardenProgress", { done, left: entries.length - done })}</p>;
}

function ListHeader({ title, set = false, challenges = false, practice = false }: {
  title: string; set?: boolean; challenges?: boolean; practice?: boolean;
}) {
  const { t } = useLanguage();
  return <>
    <div className="card-tools">
      {set ? <GardenLink to="/practice" back id="back" className="journey-back"><span aria-hidden="true">←</span> {t("gardenBack")}</GardenLink>
        : <PageLink to="/" id="back" className="journey-back"><span aria-hidden="true">←</span> {t("Back to {{place}}", { place: t("cover") })}</PageLink>}
      {!set && <PageLink to={challenges ? "/practice" : "/challenges"} id="more-problems" className="journey-back">
        {t(challenges ? "gardenPractice" : "gardenChallenges")} →</PageLink>}
    </div>
    <div className={practice ? "journey-title practice-title" : "journey-title"}>{!practice && <p>{set ? t("gardenPractice") : t("Workbook")}</p>}
      <h1 tabIndex={-1}>{title}</h1></div>
  </>;
}

function List({ catalogue, path }: { catalogue: ProblemCatalogue; path: string }) {
  const { t, locale, workbook } = useLanguage();
  const { profile } = useProgress();
  const { filters } = useFilters();
  const { collection, problems } = catalogue;
  const set = path === setPath;
  const unfinished = problems.filter(p => p.challenge).flatMap(problem => {
    return problem.cases.flatMap((item, index) => {
      const draft = readSlice<Work | null>(profile, draftKey(problem, index, locale), null);
      return draft && draft.phase !== "result" ? [{ problemId: problem.id, caseId: item.caseId,
        lastEdit: draft.lastEdit ?? "" }] : [];
    });
  }).sort((a, b) => b.lastEdit.localeCompare(a.lastEdit))[0];
  const recommendation = selectChallenge(catalogue, { review: profile.review, unfinished, topic: filters.topic,
    available: (p, index) => !problemCase(profile, workbook, p, index, locale).explored });
  const options = problems.filter(p => p.challenge).sort((a, b) =>
    Number(b.id === recommendation?.problem.id) - Number(a.id === recommendation?.problem.id));
  useGardenFocus();
  return <>
    <ListHeader title={set ? collection.title : t("gardenChallenges")} set={set} challenges={!set} />
    {set ? <>
      <p className="study-intro">{collection.intro}</p>
      <SetSummary catalogue={catalogue} />
      <ol className="garden-list">{collection.entries.map((entry, i) => {
        const problem = problems.find(p => p.id === entry.problemId);
        return <li key={entry.id}>{problem ? <Tile kind="entry" n={i + 1} problem={problem} entry={entry.id} /> :
          <p>{i + 1} · {t("gardenUnavailable")}</p>}</li>;
      })}</ol>
    </> : <div className="garden-list">
      {options.map(problem => <section key={problem.id}>
        <Tile problem={problem} kind="challenge" recommended={recommendation?.problem.id === problem.id &&
          recommendation.caseIndex === problemIndex(profile, problem)} />
        {recommendation?.problem.id === problem.id && recommendation.caseIndex !== problemIndex(profile, problem) &&
          <GardenLink to={problem.path} id={"suggest-" + problem.id} variant="secondary"
            choose={old => chooseCase(old, problem, recommendation.caseIndex)}>
            {t(unfinished?.problemId === problem.id ? "gardenResume" : "gardenFresh")}
          </GardenLink>}
        <PageLink to={workbook.inventory.lessons.find(l => l.id === problem.topic)!.path}
          id={"warm-" + problem.id} className="journey-back">{t("gardenWarmUp")} →</PageLink>
      </section>)}
    </div>}
  </>;
}

function RuleReady({ problem, prompt }: { problem: ProblemSummary; prompt?: ProblemPrompt }) {
  const { act } = useProblem(problem, true);
  const { t } = useLanguage();
  const blocks = prompt?.blocks ?? noBlocks;
  const pictures = useFigures(blocks);
  useGardenFocus(pictures.ready);
  useLayoutEffect(() => { if (pictures.ready) act({ type: "rule" }); }, [pictures.ready, act]);
  if (prompt && !pictures.ready) return pictures.failed ?
    <div role="alert"><p>{t("The picture didn’t load.")}</p>
      <Button onClick={pictures.retry}>{t("Try loading again")}</Button></div> : <p role="status">{t("Loading…")}</p>;
  return prompt ? <>
    <VisibleWords ids="C06" />
    <div className="journey-title"><p>{t("gardenExample")}</p><h1 tabIndex={-1}>{t("The remainder rule")}</h1></div>
    <ProblemBlocks blocks={blocks} pictures={pictures} />
    <p className="study-note">{prompt.question}</p>
  </> : null;
}
const noBlocks: ProblemPrompt["blocks"] = [];

function Screen({ catalogue, path }: { catalogue: ProblemCatalogue; path: string }) {
  const { t } = useLanguage();
  const trail = useTrail();
  const rule = path.startsWith("/reference/");
  const problem = catalogue.problems.find(p => p.path === (rule ? trail?.path : path));
  if (path === setPath || path === "/challenges") return <List path={path} catalogue={catalogue} />;
  if (!problem) return <><h1 tabIndex={-1}>{t("gardenUnavailable")}</h1>
    <PageLink id="back" to="/practice" className="journey-back">{t("gardenBack")}</PageLink></>;
  const parent = trail?.path;
  return <>
    <div className="card-tools">
      <GardenLink to="/practice" id="back" className="journey-back" back><span aria-hidden="true">←</span> {t(rule ? "gardenBackProblem" :
        parent === setPath ? "gardenBackSet" : parent === "/challenges" ? "gardenBackChallenges" : "gardenBack")}</GardenLink>
      {!rule && <Pause />}
    </div>
    {rule ? <Reference path={path} deferWords
      cancel={<GardenLink id="keep-trying" back to={problem.path} variant="primary">{t("Keep trying")}</GardenLink>}
      onDisplayed={problem.id === "P03" ? <RuleReady problem={problem} /> : undefined}>
      {problem.id !== "P03" && <Step<ProblemPrompt> file={catalogue.rule}>{prompt =>
        <RuleReady prompt={prompt} problem={problem} />}</Step>}
    </Reference> : <ProblemActivity key={problem.id} problem={problem} catalogue={catalogue} summary={<SetSummary catalogue={catalogue} />} />}
  </>;
}

function Practice() {
  const { t } = useLanguage();
  const libraryReturn = useLibraryReturn();
  useGardenFocus();

  function jumpToSearch() {
    const section = document.getElementById("garden-search-section");
    const target = section?.querySelector<HTMLElement>("#problem-search, .picture-error button") ?? section;
    target?.focus();
  }

  return <>
    <ListHeader title={t("gardenPractice")} practice />
    <nav id="practice-goals" aria-labelledby="practice-goals-heading"
      data-library-return-pending={libraryReturn.checking || undefined}>
      <h2 id="practice-goals-heading">{t("practiceGoals")}</h2>
      <LibraryLink browseRevision={libraryReturn.browseRevision} rememberBrowse={libraryReturn.rememberBrowse} />
      <PuzzlesLink />
      <TerminologyLink compact />
      <DivisibilityPracticeLink />
      <Button id="garden-search-jump" className="practice-choice" variant="secondary"
        aria-controls="garden-search-section" onClick={jumpToSearch}>
        <span className="practice-search-icon"><WorkbookIcon name="search" /></span>
        <span><strong>{t("gardenSearchJump")}</strong></span>
        <span aria-hidden="true">↓</span>
      </Button>
    </nav>
    {libraryReturn.link}
    <DivisibilityLink pathsOnly />
  </>;
}

export function ProblemArea({ path }: { path: string }) {
  const { locale, problems, t } = useLanguage();
  const practice = path === "/practice";
  const unavailable = t("gardenCatalogueUnavailable");
  const content = <Step<ProblemCatalogue> file={problems} failureMessage={unavailable}
    loadingFocusId={practice ? "garden-search-section" : undefined}
    retryFocusId={practice ? "problem-search" : undefined}>{catalogue =>
      catalogue.locale !== locale ? <p role="alert">{unavailable}</p>
        : practice ? <Search catalogue={catalogue} /> : <Screen path={path} catalogue={catalogue} />
    }</Step>;
  return <div className="garden">
    {practice ? <>
      <Practice />
      <section id="garden-search-section" tabIndex={-1} aria-label={t("gardenSearch")}>{content}</section>
    </> : content}
  </div>;
}
