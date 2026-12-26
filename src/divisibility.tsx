import { useLayoutEffect, useRef, useState, type SetStateAction } from "react";
import { useLanguage } from "./language";
import { useProgress, useSaved } from "./learner";
import { Button } from "./ui";
import { pathExercise } from "./content/divisibility-paths";
import { topics, type Level, modes, roundSize, type Exercise, type Mode } from "./content/divisibility";
import { ruleText, wording } from "./content/divisibility-copy";
import { assess, highlightedSuffix, reveal, workedExample, type Draft } from "./learning/divisibility";
import { testsFor } from "./math/divisibility";
import { activeRounds, changeRound, freshRound, question, selectPractice, startBook, swapRounds, type Book } from "./learning/divisibility-rounds";
import { DigitProof } from "./divisibility-digit-proof";
import { Recall } from "./divisibility-recall";
import { recallWords } from "./content/divisibility-recall";
import { Lesson } from "./divisibility-lesson";
import { RoundSettings } from "./divisibility-settings";
import { Digits, Setting } from "./divisibility-controls";
import { Lab, LabPicker } from "./divisibility-lab";
import { useLocation } from "react-router";
import { isPath, savedWorkbook, type View } from "./learning/divisibility-paths";
import { LearningPath } from "./divisibility-path";
import { DivisibilityWorkshop } from "./divisibility-workshop";
import { workshopPath } from "./divisibility-route";
import { Reasoning } from "./divisibility-reasoning";
import { MixedPractice } from "./divisibility-mixed";
import { FullGroups } from "./divisibility-groups";
import { StoryProblems } from "./divisibility-stories";
import { AllSolutions } from "./divisibility-solutions";
import "./divisibility.css";
import "./divisibility-lab.css";
import "./divisibility-reasoning.css";
import "./divisibility-mixed.css";
import "./divisibility-groups.css";
import "./divisibility-solutions.css";
import "./divisibility-stories.css";

function Solution({ q, choices }: { q: Exercise; choices: number[] }) {
  const { locale } = useLanguage();
  const copy = wording(locale);
  const { answers, rows, addition } = workedExample(q, choices);
  const label = (n: number) => q.mode === "decide" ? copy(n ? "yes" : "no") : String(n);
  return <div className="dv-work">
    <p><strong>{copy("answer")} · {answers.map(label).join(", ")}</strong></p>
    {addition && <p>{addition.previous !== null && <>{copy("previous")} · {addition.previous}<br /></>}
      {copy("minimum")} · {addition.equation}</p>}
    {rows.map(({ number, checks, pass }) => <div key={number} className="dv-line">
      <strong>{number} · {copy(pass ? "fits" : "fails")}</strong>
      {checks.map(test => <div key={test.divisor} className="dv-test">
        <b>{copy("test").replace("#", String(test.divisor))}</b>
        <span>{test.work}</span>
        <strong className={test.pass ? "dv-pass" : "dv-fail"}>{copy(test.pass ? "yes" : "no")}</strong>
      </div>)}
    </div>)}
  </div>;
}

const initial: Draft = { choices: [], input: "", phase: "open", hint: false };

function Task({ q, draft, save }: {
  q: Exercise; draft: Draft; save: (change: SetStateAction<Draft>) => void;
}) {
  const { locale } = useLanguage();
  const copy = wording(locale);
  const { choices, phase, hint, input } = draft;
  const done = phase === "right" || phase === "worked";
  const feedback = useRef<HTMLParagraphElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const completed = useRef(done);
  useLayoutEffect(() => {
    if (done && !completed.current) feedback.current?.focus();
    if (!done && completed.current) heading.current?.focus();
    completed.current = done;
  }, [done]);
  const single = q.mode === "one" || q.mode === "decide";
  const rules = [...new Set(q.ds.flatMap(d => [d, ...testsFor(d)]))];
  const target = new Intl.ListFormat(locale).format(q.ds.map(String));
  const ask = copy(`${q.mode}Q`).replace("#", target);
  const linked = q.prompt.indexOf("?") !== q.prompt.lastIndexOf("?");
  const toggle = (n: number) => save(prev => {
    const picked = prev.choices.includes(n);
    return { ...prev, phase: "open", choices: picked ? prev.choices.filter(x => x !== n)
      : single ? [n] : [...prev.choices, n] };
  });
  const result = phase === "empty" && q.mode === "add" ? "number"
    : phase === "wrong" && !single && q.mode !== "add" ? "extra" : phase;
  return <form className="dv-task" onSubmit={event => {
    event.preventDefault();
    if (!done) save(prev => ({ ...prev, phase: assess(q, prev.choices) }));
  }}>
    <h2 id="dv-question" ref={heading} tabIndex={-1}>{ask}</h2>
    {q.ds.length > 1 && <p>{copy("both")}</p>}
    {linked && <p>{copy("same")}</p>}
    {q.prompt.startsWith("?") && <p>{copy("leading")}</p>}
    {q.prompt && <Digits text={q.prompt} selected={q.mode === "one" && choices.length === 1 ? choices[0] : undefined}
      suffix={hint || done ? highlightedSuffix(q) : 0} />}
    {q.mode === "add" ? <label className="dv-add">{copy("zero")}
      <input className="wb-input" inputMode="numeric" autoComplete="off" maxLength={5} value={input} readOnly={done}
        aria-labelledby="dv-question" onChange={event => {
          const value = event.currentTarget.value;
          save(prev => ({ ...prev, input: value, phase: "open", choices: /^\d+$/.test(value) ? [Number(value)] : [] }));
        }} />
    </label> : <div role="group" aria-labelledby="dv-question" className={"dv-choices dv-" + q.mode}>
      {q.options.map(n => <Button key={n} variant="secondary" aria-pressed={choices.includes(n)}
        disabled={done || n === 0 && q.prompt.startsWith("?")} onClick={() => toggle(n)}>
        {q.mode === "decide" ? copy(n ? "yes" : "no") : n}
      </Button>)}
    </div>}
    <div role="status">{result !== "open" && <p ref={feedback} tabIndex={-1} className={done ? "dv-ok" : "dv-retry"}>{copy(result)}</p>}</div>
    {done && q.fixedEnding && <details className="dv-fixed-ending">
      <summary>{copy("whyEvery")}</summary>
      <p>{copy("sameEnding").replace("@", q.fixedEnding).replace("#", target)}</p>
    </details>}
    {done && (q.mode === "all" ? <DigitProof q={q} draft={draft} /> : <Solution q={q} choices={choices} />)}
    <div className="dv-actions">
      {done ? <Button key="repeat" onClick={() => save(initial)}>{copy("again")}</Button> :
        <Button key="check" type="submit">{copy("check")}</Button>}
      {!done && <Button variant="secondary" aria-expanded={hint} aria-controls="dv-hints"
        onClick={() => save(prev => ({ ...prev, hint: !prev.hint }))}>{copy(hint ? "hide" : "rule")}</Button>}
      {!done && <Button variant="quiet" onClick={() => save(prev => reveal(q, prev))}>{copy("show")}</Button>}
    </div>
    <div id="dv-hints" hidden={!hint && !done}>
      {rules.map(d => <div className="dv-rule" key={d}><b>÷ {d}</b><span>{ruleText(d, locale)}</span></div>)}
    </div>
  </form>;
}

export function Divisibility() {
  const { locale } = useLanguage();
  const copy = wording(locale);
  // Earlier clients must only see tabs they know how to open.
  const { profile } = useProgress();
  const [, choose] = useSaved<View | null>("divisibility-view-v6", null);
  const position = savedWorkbook(profile.slices);
  const view = position?.view ?? "practice";
  const { state } = useLocation();
  const path = isPath(state?.workbookPath) ? state.workbookPath : null;
  useLayoutEffect(() => {
    if (!state?.workshopReturn) return;
    const frame = requestAnimationFrame(() => {
      const current = document.activeElement;
      if (current === document.body || current?.id === "dv-title") document.getElementById("dv-activities")?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [state]);
  return <>
    {state?.workbookPath === workshopPath ? <DivisibilityWorkshop />
      : path ? <LearningPath key={path} path={path} position={position} practice={<PathPractice />} /> : <>
      <LabPicker view={view} choose={choose} />
      {view === "practice" && <Practice />}
      {view === "reason" && <Reasoning />}
      {view === "mixed" && <MixedPractice />}
      {view === "groups" && <FullGroups />}
      {view === "solutions" && <AllSolutions />}
      {view === "stories" && <StoryProblems />}
      {(view === "combine" || view === "build") && <Lab key={view} mode={view} />}
    </>}
    <p className="dv-free">{copy("practice")}</p>
  </>;
}

function PathPractice() {
  const [draft, save] = useSaved<Draft>("divisibility-path-v1/work/practice", initial);
  return <Task q={pathExercise()} draft={draft} save={save} />;
}

const earlierBooks = ["divisibility-book-v3", "divisibility-book-v2"] as const;

function Practice() {
  const { locale } = useLanguage();
  const copy = wording(locale);
  const { profile, status } = useProgress();
  const [book, save] = useSaved<Book | null>("divisibility-book-v4", null, earlierBooks);
  const [learning, learn] = useState(false);
  const [recalling, recall] = useState(false);
  const focus = useRef(false);
  useLayoutEffect(() => {
    if (!book && (status === "ready" || status === "stale")) {
      const seed = crypto.getRandomValues(new Uint32Array(1))[0] % 2147483647 + 1;
      save(old => old ?? startBook(profile.slices, seed));
    }
  }, [book, profile.slices, save, status]);
  useLayoutEffect(() => {
    if (!focus.current) return;
    focus.current = false;
    document.getElementById(recalling ? "rc-heading" : learning ? "dv-heading" : "dv-start")?.focus();
  }, [book, learning, recalling]);
  if (!book) return <div role="status">…</div>;
  const { topic, mode, level } = book;
  const { current: { index, drafts }, previous } = activeRounds(book);
  const draft = drafts[index] ?? initial;
  const q = question(book);
  const list = new Intl.ListFormat(locale, { type: "conjunction" });
  const go = (next: Book) => {
    focus.current = true;
    save(next);
  };
  const toggleRecall = () => {
    focus.current = true;
    recall(!recalling);
  };
  if (recalling) return <Recall onReturn={toggleRecall} />;
  const toggleLesson = () => {
    focus.current = true;
    learn(!learning);
  };
  return <>
    <RoundSettings current={{ topic, level, mode }}
      summary={["÷ " + list.format(q.ds.map(String)), copy(mode), copy("level") + " " + level]}
      apply={settings => save(old => old && selectPractice(old, settings))}>
      {({ topic, level, mode }, edit) => <>
        <div className="dv-selectors">
          <Setting label={copy("target")} selected={list.format(topics[topic].map(String))}>
            <select className="wb-input" value={topic} onChange={event =>
              edit({ topic: Number(event.currentTarget.value) })}>
              {(["single", "group"] as const).map(kind => <optgroup key={kind} label={copy(kind)}>
                {topics.map((ds, k) => (ds.length > 1) === (kind === "group") &&
                  <option value={k} key={k}>{list.format(ds.map(String))}</option>)}
              </optgroup>)}
            </select>
          </Setting>
          <Setting label={copy("type")} selected={copy(mode)}>
            <select className="wb-input" value={mode} onChange={event =>
              edit({ mode: event.currentTarget.value as Mode })}>
              {modes.map(m => <option key={m} value={m}>{copy(m)}</option>)}
            </select>
          </Setting>
        </div>
        <Setting label={copy("level")} selected={copy(`level${level}`)}>
          <select className="wb-input" id="dv-level" value={level} onChange={event =>
            edit({ level: Number(event.currentTarget.value) as Level })}>
            {([1, 2, 3] as const).map(n => <option value={n} key={n}>{copy(`level${n}`)}</option>)}
          </select>
        </Setting>
      </>}
    </RoundSettings>
    {learning ? <Lesson key={topic} ds={q.ds} onReturn={toggleLesson} /> : <>
      {previous && <p className="dv-saved">{copy("saved")}</p>}
      <div className="dv-steps" id="dv-start" aria-describedby="dv-question" tabIndex={-1}>
        <strong>{copy("example")} {index + 1} / {roundSize}</strong>
        <span aria-hidden="true">{Array.from({ length: roundSize }, (_, i) =>
          <i key={i} className={i === index ? "dv-active" : undefined} />)}</span>
      </div>
      <Task key={q.id} q={q} draft={draft} save={change => {
        const next = typeof change === "function" ? change(draft) : change;
        save(changeRound(book, { drafts: { ...drafts, [index]: next } }));
      }} />
      <div className="dv-nav">
        <Button variant="quiet" disabled={!index} onClick={() => go(changeRound(book, { index: index - 1 }))}>← {copy("prev")}</Button>
        {index < roundSize - 1
          ? <Button variant="secondary" onClick={() => go(changeRound(book, { index: index + 1 }))}>{copy("next")} →</Button>
          : <Button variant="secondary" onClick={() => go(selectPractice(book, { topic, level, mode: modes[(modes.indexOf(mode) + 1) % modes.length] }))}>
            {copy("newMode")} →</Button>}
      </div>
    </>}
    <div className="dv-tools">
      {!learning && <Button id="dv-recall" variant="secondary" onClick={toggleRecall}>
        {recallWords(locale)("open")}
      </Button>}
      <Button id="dv-learn" variant="secondary" aria-expanded={learning} onClick={toggleLesson}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20" />
        </svg>{copy(learning ? "backToTask" : "learn")}
      </Button>
      {!learning && <Button variant="quiet" id="dv-new" onClick={() => go(freshRound(book))}>
        <span aria-hidden="true">↻ </span>{copy("fresh")}
      </Button>}
      {!learning && previous && <Button id="dv-previous-round" variant="quiet" onClick={() => go(swapRounds(book))}>
        {copy("swap")}
      </Button>}
    </div>
  </>;
}
