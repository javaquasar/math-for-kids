import { useState } from "react";
import { useLanguage } from "./language";
import { Button } from "./ui";
import { Digits } from "./divisibility-controls";
import { LabActions, Trace, type LabProps } from "./divisibility-lab-actions";
import { ruleText, wording } from "./content/divisibility-copy";
import { labWording } from "./content/divisibility-lab-copy";
import type { SplitExercise } from "./content/divisibility-lab";
import { assessSplit, splitAnswer } from "./learning/divisibility-lab";

type Answer = ReturnType<typeof splitAnswer>;

function Rows({ answer, visible }: { answer: Answer; visible: number }) {
  const { locale } = useLanguage();
  const copy = wording(locale);
  const lab = labWording(locale);
  const [picked, pick] = useState<{ index: number; digit: number } | null>(null);
  const row = picked && answer.rows.find(r => r.digit === picked.digit);
  const result = row && picked && row.sets[picked.index];
  return <div className="lab-rows">
    <p>{lab("inspect")}</p>
    {answer.sets.slice(0, visible).map(({ divisor, digits }, index) =>
      <div key={divisor} className="lab-row" data-divisor={divisor}>
        <b>{lab("row", divisor)}</b>
        <div className="lab-grid" role="group" aria-label={lab("row", divisor)}>
          {answer.rows.map(({ digit }) => {
            const pass = digits.includes(digit);
            return <Button key={digit} className="lab-cell" variant="secondary" data-digit={digit} data-pass={pass}
              aria-pressed={picked?.index === index && picked.digit === digit}
              aria-label={digit + " · " + lab(pass ? "keep" : "remove")}
              onClick={() => pick(picked?.index === index && picked.digit === digit ? null : { index, digit })}>
              <span>{digit}</span><small aria-hidden="true">{pass ? "✓" : "×"}</small>
            </Button>;
          })}
        </div>
        {picked?.index === index && row && <div className="lab-trace" role="status">
          {row.number === null ? copy("leading") : result && <>
            <strong>{row.number} · {copy("test").replace("#", String(divisor))} {copy(result.pass ? "yes" : "no")}</strong>
            <p>{ruleText(divisor, locale)}</p>
            <Trace checks={result.checks} />
          </>}
        </div>}
      </div>)}
  </div>;
}

export function Combine({ q, target, draft, update }: LabProps & { q: SplitExercise }) {
  const { locale } = useLanguage();
  const copy = wording(locale);
  const lab = labWording(locale);
  const { step, selection, phase } = draft;
  const worked = phase === "worked";
  const d = q.ds[step];
  const next = q.ds[step + 1];
  const answer = splitAnswer(q);
  const verdict = phase === "checked" ? assessSplit(q, selection, d) : null;
  const done = worked || verdict === "right";
  const final = worked || !d;
  const visible = final ? q.ds.length : step + Number(done);
  const feedback = worked ? copy("worked") : !verdict ? "" : copy(verdict === "invalid" ? "wrong" : verdict);
  const chosen = (digit: number) => selection.includes(digit)
    ? selection.filter(n => n !== digit) : [...selection, digit];
  return <section className="dv-task lab-stage" data-step={step}>
    <div className="lab-mission">{lab("mission", target)}</div>
    <div className="lab-pattern" data-pattern={q.prompt}><Digits text={q.prompt} suffix={0} /></div>
    {q.prompt.indexOf("?") !== q.prompt.lastIndexOf("?") && <p>{copy("same")}</p>}
    {q.prompt.startsWith("?") && <p>{copy("leading")}</p>}
    <div className="lab-stages" aria-label={lab("step")}>
      {[...q.ds, null].map((n, i) => <span key={n ?? "all"}
        aria-current={i === step && !worked ? "step" : undefined} data-done={i < visible || done && final}>
        {i < visible || done && final ? "✓ " : ""}{n ? "÷ " + n : lab("both")}
      </span>)}
    </div>
    {visible > 0 && <Rows answer={answer} visible={visible} />}
    <h2 id="lab-question" tabIndex={-1}>{final ? lab("together") : lab("single", d)}</h2>
    {!done && <div className="lab-grid lab-choices" role="group" aria-labelledby="lab-question">
      {answer.rows.map(({ digit, number }) => <Button className="lab-digit" key={digit} variant="secondary"
        data-digit={digit} aria-pressed={selection.includes(digit)} disabled={number === null}
        onClick={() => update({ selection: chosen(digit), phase: "open" })}>{digit}</Button>)}
    </div>}
    <LabActions done={done} feedback={feedback} worked={worked} update={update}>
      {done && !final ? <Button id="lab-continue" onClick={() =>
        update({ step: step + 1, selection: [], phase: "open" }, "lab-question")}>
        {next ? lab("nextTest", next) : lab("combineNow")} →
      </Button> : undefined}
    </LabActions>
    {done && final && <div className="lab-work">
      <strong>{lab("joint")} · {answer.joint.join(", ")}</strong>
      <p>{lab("allNumbers")}</p>
      <div className="lab-solutions">{answer.rows.filter(r => answer.joint.includes(r.digit)).map(r =>
        <b key={r.digit}>{r.number}</b>)}</div>
    </div>}
  </section>;
}
