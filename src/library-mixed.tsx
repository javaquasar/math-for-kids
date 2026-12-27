import { useState } from "react";
import { libraryTopics, type LibraryProblem, type LibraryTopic } from "./content/library";
import type { LibraryCopy } from "./content/library-copy";
import { libraryMixedWords } from "./content/library-mixed-copy";
import type { Locale } from "./content/publication";
import { libraryMixedAvailable, libraryMixedPreferred, type LibraryMixed, type LibraryMixedAction } from "./learning/library-mixed";
import { LibraryCase } from "./library-case";
import { Button } from "./ui";
import "./library-mixed.css";

type MixedWords = ReturnType<typeof libraryMixedWords>;
type Change = (action: LibraryMixedAction, focus: string) => void;

function MixedPicker({ copy, words, available, initial, series, recovering, start, cancel, leave }: {
  copy: LibraryCopy;
  words: MixedWords;
  available: readonly LibraryTopic[];
  initial: LibraryTopic[];
  series?: LibraryMixed;
  recovering: boolean;
  start: (topics: LibraryTopic[]) => void;
  cancel: () => void;
  leave: () => void;
}) {
  const [picked, setPicked] = useState(initial);
  const unchanged = series && picked.length === series.topics.length && picked.every(topic => series.topics.includes(topic));
  return <section id="library-mixed-chooser" className="library-mixed" aria-labelledby="library-mixed-heading">
    <h2 id="library-mixed-heading" tabIndex={-1}>{words.title}</h2>
    <p>{series ? words.editing : words.pick}</p>
    {recovering && <p id="library-mixed-recovery" role="status">{words.recover}</p>}
    <fieldset className="library-mixed-topics">
      <legend>{words.choose}</legend>
      <div className="library-mixed-choices">
        {libraryTopics.map(topic => {
          const checked = picked.includes(topic);
          const eligible = available.includes(topic);
          return <label className="library-option" key={topic}>
            <input type="checkbox" name="library-mixed-topic" value={topic} checked={checked}
              disabled={!eligible || !checked && picked.length === 3}
              onChange={() => setPicked(current => current.includes(topic) ? current.filter(item => item !== topic)
                : current.length < 3 ? [...current, topic] : current)} />
            <span>{copy.topics[topic]}{!eligible && <small>{words.unavailableTopic}</small>}</span>
          </label>;
        })}
      </div>
    </fieldset>
    <div className="library-mixed-actions">
      <Button id="library-mixed-start" disabled={picked.length < 2 || unchanged} onClick={() => start(picked)}>
        {series ? words.replace : words.start}
      </Button>
      {series && <Button id="library-mixed-cancel" variant="secondary" onClick={cancel}>{words.cancel}</Button>}
      <Button id="library-mixed-catalogue" variant="quiet" onClick={leave}>{words.catalogue}</Button>
    </div>
  </section>;
}

export function LibraryMixedPractice({ locale, copy, problems, topicMarks, series, saved, choosing, change, choose, cancel, leave }: {
  locale: Locale;
  copy: LibraryCopy;
  problems: readonly LibraryProblem[];
  topicMarks: Readonly<Record<LibraryTopic, string>>;
  series?: LibraryMixed;
  saved: unknown;
  choosing: boolean;
  change: Change;
  choose: () => void;
  cancel: () => void;
  leave: () => void;
}) {
  const words = libraryMixedWords(locale);
  const byId = new Map(problems.map(problem => [problem.id, problem]));
  if (choosing || !series) {
    const available = libraryMixedAvailable(problems);
    const initial = libraryMixedPreferred(saved, available);
    return <MixedPicker copy={copy} words={words} available={available} initial={initial} series={series}
      recovering={!series && saved != null} cancel={cancel} leave={leave}
      start={topics => change({ kind: "start", topics }, "library-mixed-heading")} />;
  }

  const { ids, index, topics } = series;
  const open = (id: string) => change({ kind: "open", id }, "library-question");
  const catalogue = <Button id="library-mixed-catalogue" variant="quiet" onClick={leave}>{words.catalogue}</Button>;
  const active = byId.get(ids[index]);
  if (series.view === "problem" && active) {
    const overview = () => change({ kind: "overview" }, "library-mixed-step-" + active.id);
    return <div className="library-case-shell library-mixed-case">
      <div className="library-mixed-actions">
        <Button id="library-mixed-overview-back" variant="quiet" onClick={overview}>
          {words.overview}
        </Button>
        {catalogue}
      </div>
      <div id="library-mixed-context" className="library-mixed-context">
        <strong>{words.title}</strong>
        <p id="library-mixed-position">{words.position(index + 1, ids.length)}</p>
      </div>
      <article className="library-case" aria-labelledby="library-question">
        <LibraryCase key={active.id + "/" + locale} item={active} copy={copy} locale={locale}
          leave={overview} contextId="library-mixed-context" practiceNote={words.solutionNote} />
      </article>
      <div className="library-mixed-actions library-mixed-page-buttons">
        <Button id="library-mixed-previous" variant="secondary" disabled={!ids[index - 1]} onClick={() => open(ids[index - 1])}>
          <span aria-hidden="true">←</span> {copy.previous}
        </Button>
        <Button id="library-mixed-next" variant="secondary" disabled={!ids[index + 1]} onClick={() => open(ids[index + 1])}>
          {copy.next} <span aria-hidden="true">→</span>
        </Button>
        {!ids[index + 1] && <Button id="library-mixed-overview-end" variant="quiet" onClick={overview}>
          {words.openList}
        </Button>}
      </div>
    </div>;
  }

  const canRotate = topics.every(topic => problems.filter(problem => problem.topic === topic).length >= 4);
  return <section id="library-mixed-overview" className="library-mixed" aria-labelledby="library-mixed-heading">
    <h2 id="library-mixed-heading" tabIndex={-1}>{words.title}</h2>
    <p id="library-mixed-position">{words.current(index + 1, ids.length)}</p>
    <div className="library-mixed-actions">
      <Button id="library-mixed-resume" onClick={() => open(ids[index])}>{words.continueCase(ids[index])}</Button>
      {catalogue}
    </div>
    <ol id="library-mixed-steps" className="library-mixed-steps">
      {ids.map((id, step) => {
        const problem = byId.get(id);
        return problem && <li key={id}>
          <button type="button" className="library-result library-mixed-step" id={"library-mixed-step-" + id}
            aria-current={index === step ? "step" : undefined} onClick={() => open(id)}>
            <span className="library-topic-mark" aria-hidden="true">{topicMarks[problem.topic]}</span>
            <span className="library-mixed-step-body">
              <strong>{copy.topics[problem.topic]}</strong>
              <span className="library-mixed-step-meta">
                <span>{id}</span>
                <span>{copy.level} {problem.level}</span>
                {problem.figure && <span>{copy.illustrated}</span>}
              </span>
            </span>
          </button>
        </li>;
      })}
    </ol>
    <div className="library-mixed-actions">
      <Button id="library-mixed-next-set" variant="secondary" disabled={!canRotate}
        aria-describedby={!canRotate ? "library-mixed-shortage" : undefined}
        onClick={() => change({ kind: "next-set", from: ids }, "library-mixed-heading")}>
        {words.nextSet}
      </Button>
      <Button id="library-mixed-change" variant="quiet" onClick={choose}>{words.change}</Button>
    </div>
    {!canRotate && <p id="library-mixed-shortage">{words.shortage}</p>}
  </section>;
}
