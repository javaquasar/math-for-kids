import { useLayoutEffect, useReducer, useRef } from "react";
import { useLanguage } from "./language";
import { Button } from "./ui";
import { libraryExamples, libraryWording } from "./content/divisibility-library";
import { libraryPrediction, libraryWorked, startLibrary, studyLibrary } from "./learning/divisibility-library";
import { divisors, type Divisor } from "./math/divisibility";
import type { inspectLibrary } from "./math/divisibility-library";
import "./divisibility-library.css";

type Text = ReturnType<typeof libraryWording>;
type Visual = ReturnType<typeof inspectLibrary>["tests"][number]["scene"];

function Tiles({ value }: { value: readonly string[] }) {
  return <span className="dl-tiles">{value.map((digit, i) => <b key={i}>{digit}</b>)}</span>;
}

function Parts({ title, digits, kind }: { title: string; digits: readonly string[]; kind: string }) {
  return <span className="dl-part" data-part={kind}>
    <span>{title}</span>
    <Tiles value={digits} />
  </span>;
}

function Diagram({ scene, divisor, text }: { scene: Visual; divisor: Divisor; text: Text }) {
  if (scene.kind === "ending") {
    const speech = scene.prefix ? text("endingSpeech", scene.prefix, scene.tail, scene.unit) : text("onlyEnding", scene.tail);
    return <>
      <div className="dl-diagram" role="img" aria-label={speech} data-kind={scene.kind}>
        {scene.prefix && <Parts title={text("earlier")} digits={[...scene.prefix]} kind="aside" />}
        <Parts title={text("keep")} digits={[...scene.tail]} kind="keep" />
      </div>
      <p>{text("endingWhy", scene.unit, divisor)}</p>
    </>;
  }
  if (scene.kind === "add") {
    return <>
      <div className="dl-diagram" role="img" aria-label={text("addSpeech", scene.digits.join(" + "))} data-kind={scene.kind}>
        <Parts title={text("add")} digits={scene.digits} kind="sum" />
      </div>
      <p>{text("addWhy", divisor)}</p>
    </>;
  }
  if (scene.kind === "alternating") return <>
    <div className="dl-diagram" role="img" aria-label={text("elevenSpeech", scene.first.join(" + "), scene.other.join(" + "))}
      data-kind={scene.kind}>
      <Parts title={text("alternating")} digits={scene.first} kind="sum" />
      <Parts title={text("other")} digits={scene.other} kind="other" />
    </div>
    <p>{text("elevenWhy")}</p>
  </>;
  return <>
    <div className="dl-diagram" role="img" aria-label={text("sevenSpeech", scene.prefix, scene.last)} data-kind={scene.kind}>
      <Parts title={text("beforeLast")} digits={[...scene.prefix]} kind="prefix" />
      <Parts title={text("takeTwice")} digits={[scene.last, scene.last]} kind="sum" />
    </div>
    <p>{text("sevenWhy")}</p>
  </>;
}

export function VisualLibrary({ initialRule }: { initialRule: Divisor }) {
  const { locale } = useLanguage();
  const text = libraryWording(locale);
  const [study, dispatch] = useReducer(studyLibrary, initialRule, startLibrary);
  const { divisor, number } = study;
  const { answer: prediction, seen } = libraryPrediction(study);
  const result = libraryWorked(study);
  const focus = useRef<string | null>("dv-library-heading");
  useLayoutEffect(() => {
    if (focus.current) document.getElementById(focus.current)?.focus();
    focus.current = null;
  }, [study]);
  return <section id="dv-library" className="dl-library" data-divisor={divisor} aria-labelledby="dv-library-heading">
    <h3 id="dv-library-heading" tabIndex={-1}>{text("title")}</h3>
    <label className="dl-rule" htmlFor="dv-library-rule">{text("chooseRule")}
      <select className="wb-input" id="dv-library-rule" value={divisor} onChange={event => {
        const picked = divisors.find(item => item === Number(event.currentTarget.value));
        if (picked !== undefined) dispatch({ type: "rule", divisor: picked });
      }}>
        {divisors.map(option => <option value={option} key={option}>÷ {option}</option>)}
      </select>
    </label>
    <fieldset className="dl-choices">
      <legend>{text("chooseNumber")}</legend>
      <div>{libraryExamples[divisor].map(item => <Button variant="secondary" id={"dv-library-case-" + item} key={item}
        aria-pressed={number === item} onClick={() => dispatch({ type: "number", number: item })}>{item}</Button>)}</div>
    </fieldset>
    <div id="dv-library-number" className="dl-number" role="img" aria-label={[...String(number)].join(" ")}>
      <Tiles value={[...String(number)]} />
    </div>
    {!result && <>
      {seen && <p className="dl-seen">{text("seen")}</p>}
      <fieldset className="dl-choices">
        <legend>{text("ask", number, divisor)}</legend>
        <div>{([true, false] as const).map(value => {
          const label = value ? "yes" : "no";
          return <Button id={"dv-library-" + label} variant="secondary" key={label} aria-pressed={prediction === value}
            onClick={() => dispatch({ type: "predict", value })}>{text(label)}</Button>;
        })}</div>
      </fieldset>
      <Button id="dv-library-show" disabled={prediction === null} onClick={() => {
        focus.current = "dv-library-result";
        dispatch({ type: "show" });
      }}>{text("show")}</Button>
    </>}
    {result && <section id="dv-library-result" className="dl-result" tabIndex={-1} data-pass={result.pass}
      aria-labelledby="dv-library-result-title">
      <h4 id="dv-library-result-title">{text("result")} · {text(result.pass ? "pass" : "fail")}</h4>
      <p>{text("prediction")} · <strong>{text(result.prediction ? "yes" : "no")}</strong></p>
      {result.tests.length > 1 && <p>{text("both", result.tests[0].divisor, result.tests[1].divisor)}</p>}
      <div className="dl-tests">{result.tests.map(item =>
        <article className="dl-test" key={item.divisor} data-condition={item.divisor} data-pass={item.pass}>
          <div className="dl-test-summary">
            <strong>{text("test", item.divisor)}</strong>
            <b>{text(item.pass ? "pass" : "fail")}</b>
          </div>
          <Diagram scene={item.scene} divisor={item.divisor} text={text} />
          <p className="dl-work">{item.work}</p>
        </article>)}</div>
      <Button id="dv-library-repeat" variant="secondary" onClick={() => {
        focus.current = "dv-library-yes";
        dispatch({ type: "repeat" });
      }}>{text("repeat")}</Button>
    </section>}
  </section>;
}
