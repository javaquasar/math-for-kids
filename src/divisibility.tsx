import { useLayoutEffect, useRef } from "react";
import { useLanguage } from "./language";
import { useSaved } from "./learner";
import { PageLink, useOrigin } from "./navigation";
import { Button } from "./ui";
import { topics, exercise, modes, roundSize, type Exercise, type Mode } from "./content/divisibility";
import { ruleText, wording } from "./content/divisibility-copy";
import { assess, highlightedSuffix, reveal, workedExample, type Draft } from "./learning/divisibility";
import { testsFor } from "./math/divisibility";
import "./divisibility.css";

export const divisibilityPath = "/practice/divisibility";

export function DivisibilityLink() {
  const { locale } = useLanguage();
  const copy = wording(locale);
  return <PageLink to={divisibilityPath} id="divisibility-link" className="dv-entry">
    <span className="dv-icon" aria-hidden="true"><b>2</b><b>3</b><b>5</b></span>
    <span><strong>{copy("title")}</strong>{copy("intro")}</span>
    <span aria-hidden="true">→</span>
  </PageLink>;
}

function Digits({ text, selected, suffix }: { text: string; selected?: number; suffix: number }) {
  const { locale } = useLanguage();
  const gap = wording(locale)("gap");
  const tiles = Array.from(text, c => c === "?" ? String(selected ?? gap) : c);
  return <div className="dv-numeral" role="img" aria-label={tiles.join(" ")}>
    {Array.from(text, (c, i) => <span key={i} aria-hidden="true"
      className={c === "?" ? "dv-slot" : i >= text.length - suffix ? "dv-tail" : undefined}>
      {c === "?" ? selected ?? "?" : c}</span>)}
  </div>;
}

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

function Task({ q }: { q: Exercise }) {
  const { locale } = useLanguage();
  const copy = wording(locale);
  const [draft, save] = useSaved<Draft>("divisibility-v1/" + q.id, initial);
  const { choices, phase, hint, input } = draft;
  const done = phase === "right" || phase === "worked";
  const feedback = useRef<HTMLParagraphElement>(null);
  const completed = useRef(done);
  useLayoutEffect(() => {
    if (done && !completed.current) feedback.current?.focus();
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
    <h2 id="dv-question">{ask}</h2>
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
    {done && <Solution q={q} choices={choices} />}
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

type Position = { topic: number; mode: Mode; index: number };
export function Divisibility() {
  const { locale, workbook, t } = useLanguage();
  const origin = useOrigin();
  const lesson = workbook.inventory.lessons.find(l => l.id === "digits" && l.path === origin);
  const copy = wording(locale);
  const [position, save] = useSaved<Position>("divisibility-position-v1", { topic: 0, mode: "decide", index: 0 });
  const { topic, mode, index } = position;
  const q = exercise(topics[topic], mode, index);
  const list = new Intl.ListFormat(locale, { type: "conjunction" });
  const go = (change: Partial<Position>) => {
    save({ ...position, ...change });
    document.getElementById("dv-start")?.focus();
  };
  return <div className="dv">
    <PageLink to={lesson?.path ?? "/practice"} id="back" className="journey-back" back>
      ← {lesson?.title ?? t("gardenPractice")}
    </PageLink>
    <div className="journey-title"><p>{copy("practice")}</p><h1 tabIndex={-1}>{copy("title")}</h1></div>
    <div className="dv-selectors">
      <label>{copy("target")}
        <select className="wb-input" value={topic} onChange={event =>
          save({ topic: Number(event.currentTarget.value), mode, index: 0 })}>
          {(["single", "group"] as const).map(kind => <optgroup key={kind} label={copy(kind)}>
            {topics.map((ds, k) => (ds.length > 1) === (kind === "group") &&
              <option value={k} key={k}>{list.format(ds.map(String))}</option>)}
          </optgroup>)}
        </select>
      </label>
      <label>{copy("type")}
        <select className="wb-input" value={mode} onChange={event =>
          save({ topic, mode: event.currentTarget.value as Mode, index: 0 })}>
          {modes.map(m => <option key={m} value={m}>{copy(m)}</option>)}
        </select>
      </label>
    </div>
    <div className="dv-steps" id="dv-start" aria-describedby="dv-question" tabIndex={-1}>
      <strong>{copy("example")} {index + 1} / {roundSize}</strong>
      <span aria-hidden="true">{Array.from({ length: roundSize }, (_, i) =>
        <i key={i} className={i === index ? "dv-active" : undefined} />)}</span>
    </div>
    <Task key={q.id} q={q} />
    <div className="dv-nav">
      <Button variant="quiet" disabled={!index} onClick={() => go({ index: index - 1 })}>← {copy("prev")}</Button>
      {index < roundSize - 1
        ? <Button variant="secondary" onClick={() => go({ index: index + 1 })}>{copy("next")} →</Button>
        : <Button variant="secondary" onClick={() => go({ mode: modes[(modes.indexOf(mode) + 1) % modes.length], index: 0 })}>
          {copy("newMode")} →</Button>}
    </div>
  </div>;
}
