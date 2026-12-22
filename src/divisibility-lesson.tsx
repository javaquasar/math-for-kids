import { useLayoutEffect, useRef, useState } from "react";
import { useLanguage } from "./language";
import { ruleText, wording } from "./content/divisibility-copy";
import type { Divisor, RuleCheck } from "./math/divisibility";
import { demonstration, prediction } from "./math/divisibility-lessons";
import { explain } from "./learning/divisibility-prediction";
import { Button } from "./ui";
import { VisualLibrary } from "./divisibility-library";
import { libraryWording } from "./content/divisibility-library";

function Checks({ checks }: { checks: RuleCheck[] }) {
  const { locale } = useLanguage();
  const copy = wording(locale);
  return checks.map(c => <div key={c.divisor} className="dv-test">
    <b>{copy("test").replace("#", String(c.divisor))}</b>
    <span>{c.work}</span>
    <strong className={c.pass ? "dv-pass" : "dv-fail"}>{copy(c.pass ? "yes" : "no")}</strong>
  </div>);
}

function Predict({ d }: { d: Divisor }) {
  const { locale } = useLanguage();
  const copy = wording(locale);
  const [index, setIndex] = useState<number | null>(null);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const outcome = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (answer === null) heading.current?.focus();
    else outcome.current?.focus();
  }, [index, answer]);
  if (index === null) return <Button id="dv-try" onClick={() =>
    setIndex(crypto.getRandomValues(new Uint8Array(1))[0] % 4)}>{copy("tryIt")} →</Button>;
  const number = prediction(d, index);
  const result = answer === null ? null : explain(number, d, answer);
  return <section className="dv-predict">
    <h3 ref={heading} tabIndex={-1}>{copy("decideQ").replace("#", String(d))}</h3>
    <strong className="dv-predict-number">{number}</strong>
    <div className="dv-actions">
      {(["yes", "no"] as const).map(key =>
        <Button id={"dv-" + key} key={key} variant="secondary" aria-pressed={answer === (key === "yes")}
          disabled={answer !== null} onClick={() => setAnswer(key === "yes")}>{copy(key)}</Button>)}
    </div>
    {result && <div className="dv-outcome" ref={outcome} tabIndex={-1} data-correct={result.correct}>
      <strong>{copy(result.correct ? "right" : "think")}</strong>
      <p>{copy("prediction")} · <b>{copy(answer ? "yes" : "no")}</b></p>
      <p>{copy("result")} · <b>{copy(result.pass ? "yes" : "no")}</b></p>
      <Checks checks={result.checks} />
    </div>}
    {result && <Button id="dv-another" variant="secondary" onClick={() => {
      setAnswer(null);
      setIndex(index + 1);
    }}>{copy("another")} →</Button>}
  </section>;
}

function Proof({ d }: { d: Divisor }) {
  const { locale } = useLanguage();
  const copy = wording(locale);
  const demo = demonstration(d);
  const [show, setShow] = useState(false);
  let why = copy(demo.kind).replace("#", String(d));
  if (demo.kind === "ending") why = why.replace("@", String(demo.unit)).replace("%", demo.tail);
  if (demo.kind === "pair") why = why.replace("@", String(demo.a)).replace("%", String(demo.b));
  if (demo.kind === "seven") why = why.replace("@", String(demo.last));
  return <>
    <div className="dv-rule"><b>÷ {d}</b><span>{ruleText(d, locale)}</span></div>
    <div className="dv-proof">
      <div className="dv-diagram">
        <div className="dv-proof-number" data-kind={demo.kind} role="img" aria-label={demo.number + " · " +
          demo.tiles.map(t => (t.label ?? "") + t.digit).join(" ")}>
          {demo.tiles.map((t, i) => <span key={i} aria-hidden="true" data-marked={t.marked}>
            {t.digit}{t.label && <small>{t.label}</small>}
          </span>)}
        </div>
        <div className={"dv-steps-math dv-" + demo.kind}>
          {demo.steps.map(step => <b key={step}>{step}</b>)}
        </div>
      </div>
      <p>{why}</p>
    </div>
    <Button id="dv-example" variant="secondary" aria-expanded={show} aria-controls="dv-worked"
      onClick={() => setShow(!show)}>{copy(show ? "closeStep" : "workedStep")} {show ? "−" : "+"}</Button>
    <div id="dv-worked" className="dv-example" hidden={!show}>
      <Checks checks={demo.checks} />
      <strong>{demo.number} · {copy("test").replace("#", String(d))} {copy("yes")}</strong>
    </div>
    <Predict d={d} />
  </>;
}

export function Lesson({ ds, onReturn }: { ds: readonly Divisor[]; onReturn?: () => void }) {
  const { locale } = useLanguage();
  const copy = wording(locale);
  const [d, select] = useState(ds[0]);
  const [library, showLibrary] = useState(false);
  const comparison = libraryWording(locale);
  return <section className="dv-lesson" data-divisor={library ? undefined : d}>
    <h2 id="dv-heading" tabIndex={-1}>{copy("learn")} {!library && <span>· ÷ {d}</span>}</h2>
    {onReturn && <Button id="dv-visual-library" variant="secondary" aria-expanded={library}
      aria-controls={library ? "dv-library" : undefined} onClick={() => showLibrary(!library)}>
      {comparison(library ? "close" : "open")}
    </Button>}
    <div className="dl-ordinary" hidden={library}>
      {ds.length > 1 && <div className="dv-members" role="group" aria-label={copy("choose")}>
        <strong>{copy("choose")}</strong>
        {ds.map(n => <Button key={n} data-divisor={n} variant="secondary" aria-pressed={n === d}
          onClick={() => select(n)}>÷ {n}</Button>)}
      </div>}
      <Proof d={d} key={d} />
    </div>
    {onReturn && library && <VisualLibrary initialRule={d} />}
    {onReturn && <Button id="dv-return" variant="quiet" onClick={onReturn}>← {copy("backToTask")}</Button>}
  </section>;
}
