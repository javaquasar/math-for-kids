import { useLanguage } from "./language";
import { classifications, completions, counters, type ReasonMode } from "./content/reasoning";
import { reasonWords } from "./content/reasoning-copy";
import type { reasonPresentation } from "./content/reasoning-presentation";
import { wording } from "./content/divisibility-copy";
import { solvedResponse } from "./learning/reasoning";
import { auditDigits, divisionLine } from "./math/reasoning";
import type { Divisor } from "./math/divisibility";

function Equation({ n, d }: { n: number; d: Divisor }) {
  const { locale } = useLanguage();
  const copy = wording(locale);
  const line = divisionLine(n, d);
  return <div className="rs-equation">
    <strong>{copy("test").replace("#", String(d))}</strong>
    <span>{line.equation}</span>
    <b className={line.pass ? "dv-pass" : "dv-fail"}>{copy(line.pass ? "yes" : "no")}</b>
  </div>;
}

function DigitAudit({ index }: { index: number }) {
  const { locale } = useLanguage();
  const copy = wording(locale);
  const { pattern, divisor } = completions[index];
  return <ul className="rs-audit">{auditDigits(pattern, divisor).map(({ digit, number, pass }) =>
    <li key={digit} data-pass={pass}>
      <b>{digit}</b><span>{number ?? reasonWords(locale)("excluded")}</span>
      {number !== null && <strong>{copy(pass ? "yes" : "no")}</strong>}
    </li>)}</ul>;
}

export function Proof({ q, mode, index, input }: {
  q: ReturnType<typeof reasonPresentation>; mode: ReasonMode; index: number; input: string;
}) {
  const { locale } = useLanguage();
  const lab = reasonWords(locale);
  const copy = wording(locale);
  const answer = solvedResponse(mode, index);
  const { choice, reason } = answer;
  const n = Number(input || answer.input);
  return <div className="rs-work">
    {mode === "counter" && <>
      <h3>{lab(input ? "yourNumber" : "oneExample")} · {n}</h3>
      {counters[index].given.map(d => <Equation n={n} d={d} key={d} />)}
      <Equation n={n} d={counters[index].claim} />
    </>}
    {choice !== null && <p className="rs-answer">
      <strong>{mode === "classify" ? copy("answer") : lab(mode === "method" ? "option" : "step") + " " + (q.choiceOrder.indexOf(choice) + 1)}</strong>
      <span>{q.lines[choice]}</span>
    </p>}
    {mode === "complete" && <h3>{copy("answer")} · {answer.digits.join(", ")}</h3>}
    <h3>{lab("proof")}</h3>
    {reason !== null && <p>{q.reasons[reason]}</p>}
    <p>{q.explanation}</p>
    {mode === "complete" && <DigitAudit index={index} />}
    {mode === "classify" && classifications[index].examples.map(value =>
      <Equation key={value} n={value} d={classifications[index].divisor} />)}
  </div>;
}
