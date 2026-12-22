import { useLayoutEffect, useRef, useState } from "react";
import { useLanguage } from "./language";
import { Button, TextField } from "./ui";
import { pencilCases, ruleCases, recallWords } from "./content/divisibility-recall";
import { wording, ruleText } from "./content/divisibility-copy";
import { divisors, type Divisor } from "./math/divisibility";
import { groupEquation, type Groups } from "./math/divisibility-recall";
import { checkSigns, checkTotal } from "./learning/divisibility-recall";
import { explain } from "./learning/divisibility-prediction";
import "./divisibility-recall.css";

type Subject = "groups" | Divisor;

export function Recall({ onReturn }: { onReturn: () => void }) {
  const { locale } = useLanguage();
  const copy = recallWords(locale);
  const [subject, setSubject] = useState<Subject>("groups");
  const [round, setRound] = useState(0);
  const [studied, remember] = useState<Subject[]>([]);
  function markSeen() {
    remember(old => old.includes(subject) ? old : [...old, subject]);
  }
  const menu = useRef<HTMLSelectElement>(null);
  return <section className="rc-study">
    <h2 tabIndex={-1} id="rc-heading">{copy("open")}</h2>
    <label>{copy("choose")}
      <select className="wb-input" ref={menu} value={subject} id="rc-subject" onChange={event => {
        const value = event.target.value;
        setSubject(divisors.find(d => String(d) === value) ?? "groups");
        setRound(0);
      }}>
        <option value="groups">{copy("groups")}</option>
        {divisors.map(d => <option key={d} value={d}>{copy("rule", d)}</option>)}
      </select>
    </label>
    <RecallTurn key={subject + "/" + round + "/" + locale} subject={subject} round={round}
      seen={studied.includes(subject)} markSeen={markSeen}
      retry={() => { markSeen(); setRound(round + 1); menu.current?.focus(); }} />
    <Button id="rc-return" variant="quiet" onClick={onReturn}>← {wording(locale)("backToTask")}</Button>
  </section>;
}

function RecallTurn({ subject, round, retry, seen, markSeen }: {
  subject: Subject; round: number; retry: () => void; seen: boolean; markSeen: () => void;
}) {
  const { locale } = useLanguage();
  const copy = recallWords(locale);
  const common = wording(locale);
  const first = pencilCases[round * 2 % pencilCases.length];
  const next = pencilCases[round * 2 % pencilCases.length + 1];
  const story = ({ boxes, each, loose }: Groups) => copy(loose === 1 ? "single" : "story", boxes, each, loose);
  const [stage, show] = useState<"recall" | "compare" | "apply" | "result">("recall");
  const [help, hint] = useState(false);
  const [assisted, setAssisted] = useState(seen);
  const [shown, reveal] = useState<"recall" | "apply" | null>(null);
  const [left, setLeft] = useState("");
  const [right, setRight] = useState("");
  const [active, selectSlot] = useState(1);
  const [amount, setAmount] = useState("");
  const [decision, decide] = useState<boolean | null>(null);
  const [error, tell] = useState<"" | "blank" | "miss" | "enter" | "fix">("");
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (stage !== "recall") heading.current?.focus();
  }, [stage]);

  const question = subject === "groups" ? null : { number: ruleCases[subject][round % 2], divisor: subject };
  const result = question && decision !== null ? explain(question.number, question.divisor, decision) : null;
  const status = <p role="status" className="rc-error">{error && copy(error)}</p>;
  const disclose = <Button id="rc-show" variant="quiet" onClick={() => {
    markSeen();
    reveal(stage === "recall" ? "recall" : "apply");
    tell("");
    show(stage === "recall" ? "compare" : "result");
  }}>{copy("reveal")}</Button>;
  const slot = (position: number, value: string, set: (s: string) => void) =>
    <input id={"rc-sign-" + position} className="wb-input" aria-label={copy("sign", position)}
      maxLength={1} value={value} onFocus={() => selectSlot(position)} autoComplete="off" autoCapitalize="off"
      onChange={event => { set(event.target.value); tell(""); }} />;

  return <div className="rc-turn">
    {(round > 0 || shown || assisted) && <strong className="rc-help">{copy("guided")}</strong>}
    {stage === "recall" && <form onSubmit={event => {
      event.preventDefault();
      const answer = subject === "groups" ? checkSigns(left, right) : "right";
      if (answer !== "right") tell(answer);
      else {
        markSeen();
        show("compare");
      }
    }}>
      {subject === "groups" ? <>
        <p>{story(first)}</p>
        <p>{copy("rebuild")}</p>
        <div className="rc-formula">
          <span>{first.boxes}</span>{slot(1, left, setLeft)}<span>{first.each}</span>
          {slot(2, right, setRight)}<span>{first.loose}</span>
        </div>
        {help && <div>
          <p>{copy("typeSign")}</p>
          <div className="dv-actions" role="group" aria-label={copy("sign", active)}>
            {["+", "−", "×", "÷"].map(sign => <Button key={sign} variant="secondary" onClick={() => {
              if (active === 1) setLeft(sign);
              else setRight(sign);
              tell("");
              const nextSlot = active === 1 ? 2 : 1;
              selectSlot(nextSlot);
              document.getElementById("rc-sign-" + nextSlot)?.focus();
            }}>{sign}</Button>)}
          </div>
        </div>}
      </> : <p>{copy("say", subject)}</p>}
      {status}
      <div className="dv-actions">
        <Button type="submit" id="rc-check">{subject === "groups" ? common("check") : copy("said")}</Button>
        <Button variant="secondary" id="rc-help" aria-expanded={help} onClick={() => { hint(!help); setAssisted(true); markSeen(); }}>{copy("hint")}</Button>
        {disclose}
      </div>
      <div role="status">{help && <p>{copy(subject === "groups" ? "first" : "ruleHint")}</p>}</div>
    </form>}
    {stage === "compare" && <>
      <h3 ref={heading} tabIndex={-1}>{subject === "groups"
        ? (shown ? copy("groups") : common("right")) : copy("compare")}</h3>
      {subject === "groups" ? <>
        <p>{copy("explain")}</p><strong className="rc-equation">{groupEquation(first)}</strong>
      </> : <p className="rc-equation">{ruleText(subject, locale)}</p>}
      <Button id="rc-apply" onClick={() => show("apply")}>{copy("apply")} →</Button>
    </>}
    {stage === "apply" && <>
      <h3 ref={heading} tabIndex={-1}>{question ? copy("tryRule", question.number, question.divisor) : story(next)}</h3>
      {subject === "groups" ? <form onSubmit={event => {
        event.preventDefault();
        const answer = checkTotal(amount, next);
        if (answer === "right") show("result");
        else tell(answer);
      }}>
        <TextField id="rc-total" label={copy("total")} value={amount} inputMode="numeric"
          autoComplete="off" maxLength={6} onChange={e => { setAmount(e.target.value); tell(""); }} />
        {status}
        <div className="dv-actions"><Button type="submit" id="rc-confirm">{common("check")}</Button>{disclose}</div>
      </form> : <div className="dv-actions">
        {(["yes", "no"] as const).map(key => <Button key={key} id={"rc-" + key} variant="secondary"
          onClick={() => { decide(key === "yes"); show("result"); }}>{common(key)}</Button>)}
      </div>}
    </>}
    {stage === "result" && <>
      <h3 ref={heading} tabIndex={-1}>{common(result ? (result.correct ? "right" : "think")
        : (shown === "apply" ? "result" : "right"))}</h3>
      {result && question ? <div className="rc-equation">
        <strong>{copy("tryRule", question.number, question.divisor)}</strong>
        <p>{common("yourAnswer")} · {common(decision ? "yes" : "no")}</p>
        <p>{common("result")} · {common(result.pass ? "yes" : "no")}</p>
        {result.checks.map(test => <div className="rc-calculation" key={test.divisor}>
          {result.checks.length > 1 && <strong>{common("test").replace("#", String(test.divisor))} {common(test.pass ? "yes" : "no")} · </strong>}
          {test.work}
        </div>)}
      </div> : <strong className="rc-equation">{groupEquation(next)}</strong>}
    </>}
    {stage !== "recall" && <Button variant="quiet" id="rc-retry" onClick={retry}>{copy("retry")}</Button>}
  </div>;
}
