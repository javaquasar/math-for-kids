import { useLayoutEffect, useRef } from "react";
import { useLanguage } from "./language";
import { useSaved } from "./learner";
import { Button, TextField } from "./ui";
import { roundSize } from "./content/divisibility";
import { wording } from "./content/divisibility-copy";
import { solutionWording } from "./content/divisibility-solutions-copy";
import { intervalContrast, solutionExercise, type SolutionExercise } from "./content/divisibility-solutions";
import { solutionRows, testRelation } from "./math/divisibility-solutions";
import { numberChecks } from "./math/divisibility-lab";
import { gradeSolutions } from "./learning/divisibility-solutions";
import {
  blankSolutions, entryProblem, solutionRounds, submitNumber, type SolutionDraft,
} from "./learning/divisibility-solutions-book";

function SolutionProof({ q }: { q: SolutionExercise }) {
  const { locale } = useLanguage();
  const copy = wording(locale);
  const text = solutionWording(locale);
  const rows = solutionRows(q.low, q.high, q.digit, q.divisors);
  const relation = q.divisors.length === 3 ? testRelation(q.divisors) : null;
  const contrast = intervalContrast(q);
  const answers = rows.filter(row => row.pass).map(row => row.number);
  const test = (divisor: number) => copy("test").replace("#", String(divisor));
  return <div className="sl-work">
    <strong className="sl-answer">{copy("answer")} · {answers.length ? answers.join(", ") : text("none")}</strong>
    {relation && <div className="sl-insight" data-relation={relation.kind}>
      {relation.kind === "overlap" ? <div className="sl-overlap">
        <strong>{relation.stronger} = {relation.times} × {relation.implied}</strong>
        <p>{text("overlap", relation.stronger, relation.implied)}</p>
      </div> : <p>{text("independent")}</p>}
    </div>}
    {contrast && <div className="sl-insight sl-contrast">
      <strong>{text("compareTitle")}</strong>
      <p>{text("adjacent", contrast.before, contrast.after)}</p>
      <p>{text("contrast", contrast.otherDigit, ...contrast.otherTests)}</p>
    </div>}
    <h3>{text("proof")}</h3>
    <p>{text("method", rows[0].number, q.digit, rows[rows.length - 1].number)}</p>
    <p>{text(answers.length ? "compare" : "impossible")}</p>
    <div className="sl-audit">
      {rows.map(row => <details className="sl-row" key={row.number} data-value={row.number} data-pass={row.pass}>
        <summary>
          <strong>{row.number}</strong>
          <span className="sl-results">
            {q.divisors.map((d, i) => <span className={row.tests[i] ? "dv-pass" : "dv-fail"} key={d}>
              <span className="sl-spoken">{test(d)} </span>
              <span aria-hidden="true">÷ {d} · </span>{copy(row.tests[i] ? "yes" : "no")}
            </span>)}
          </span>
        </summary>
        {numberChecks(q.divisors, row.number).map(({ divisor, checks }) => <div key={divisor} className="sl-rule">
          <strong>{test(divisor)}</strong>
          {checks.map(check => <span key={check.divisor}>
            {checks.length > 1 && <b>{test(check.divisor)} </b>}
            {check.work} · {copy(check.pass ? "yes" : "no")}
          </span>)}
        </div>)}
      </details>)}
    </div>
  </div>;
}

export function AllSolutions() {
  const { locale } = useLanguage();
  const text = solutionWording(locale);
  const copy = wording(locale);
  const [book, save] = useSaved("divisibility-solutions-v1", solutionRounds.initial);
  const { seed, index } = book.current;
  const q = solutionExercise(seed, index);
  const draft = solutionRounds.read(book);
  const { values, input, none, worked, checked } = draft;
  const entryError = checked ? entryProblem(draft, q) : null;
  const result = checked && !entryError ? gradeSolutions(q, values, none) : null;
  const solved = result?.status === "right";
  const disclosed = solved || worked;
  const focus = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (focus.current) document.getElementById(focus.current)?.focus();
    focus.current = null;
  }, [book]);
  const go = (next: typeof book) => {
    focus.current = "solutions-heading";
    save(next);
  };
  const edit = (changes: Partial<SolutionDraft>, target?: string) => {
    focus.current = target ?? null;
    save(old => solutionRounds.edit(old, changes));
  };
  const submit = (action: "add" | "check") => {
    const next = submitNumber(draft, action, q);
    edit(next, next.checked ? "solutions-feedback" : "solutions-number");
  };
  const feedback = () => {
    if (worked) return copy("worked");
    if (entryError) return entryError === "range" ? text("range", q.low, q.high) : text(entryError, input);
    if (!result) return "";
    switch (result.status) {
      case "right": return copy("right");
      case "empty": case "conflict": case "missing": return text(result.status);
      case "notEmpty": return text("notEmpty", q.digit);
      case "range": return text("range", q.low, q.high);
      case "duplicate": return text("duplicate", result.value);
      case "ending": return text("ending", result.value, q.digit);
      case "divisor": return text("divisor", result.value, result.divisor);
    }
  };
  const message = feedback();
  const invalid = result && "value" in result ? result.value : null;
  const correctAnswer = () => {
    if (none) edit({ none: false }, "solutions-number");
    else if (invalid !== null) {
      edit({ values: values.filter(n => n !== invalid), input: String(invalid) }, "solutions-number");
    } else document.getElementById("solutions-number")?.focus();
  };
  return <div className="sl">
    <div className="dv-steps lab-toolbar">
      <strong>{copy("example")} {index + 1} / {roundSize}</strong>
      {book.previous && <Button id="solutions-swap" variant="quiet" onClick={() => go(solutionRounds.swap(book))}>
        {copy("swap")}
      </Button>}
      <Button id="solutions-new" variant="quiet" onClick={() => go(solutionRounds.fresh(book))}>
        <span aria-hidden="true">↻</span>{copy("fresh")}
      </Button>
    </div>
    {book.previous && <p className="dv-saved">{copy("saved")}</p>}
    <section className="dv-task sl-task" data-index={index} data-low={q.low} data-high={q.high} data-digit={q.digit}>
      <h2 id="solutions-heading" tabIndex={-1} aria-describedby="solutions-givens">{text("title", q.low, q.high)}</h2>
      <div className="sl-givens" id="solutions-givens">
        <div><span>{text("endingLabel")}</span><b>{q.digit}</b></div>
        <div><span>{text("testsLabel")}</span><b>{new Intl.ListFormat(locale).format(q.divisors.map(String))}</b></div>
      </div>
      {!disclosed && <>
        <form className="sl-entry" onSubmit={event => {
          event.preventDefault();
          submit("add");
        }}>
          <TextField id="solutions-number" label={text("number")} inputMode="numeric" autoComplete="off"
            value={input} disabled={none} maxLength={16} aria-invalid={!!entryError}
            aria-describedby={entryError ? "solutions-feedback" : "solutions-heading solutions-givens"}
            onChange={event => edit({ input: event.currentTarget.value, adding: false })} />
          <Button variant="secondary" type="submit" disabled={none} id="solutions-add">+ {text("add")}</Button>
        </form>
        <div className="sl-choices">
          <div aria-live="polite">
            {values.length > 0 && <div role="group" aria-label={text("list")} className="sl-list">
              {values.map(n => <Button variant="secondary" className="sl-chip" key={n} data-value={n}
                id={"solutions-chip-" + n} aria-label={text("remove", n)} aria-invalid={invalid === n}
                onClick={() => edit({ values: values.filter(value => value !== n) }, "solutions-number")}>
                {n} <span aria-hidden="true">×</span>
              </Button>)}
            </div>}
          </div>
          <Button id="solutions-none" variant="secondary" disabled={!!input || !!values.length} aria-pressed={none}
            onClick={() => edit({ none: !none })}>
            <span aria-hidden="true">{none ? "✓" : ""}</span>{text("none")}
          </Button>
        </div>
        <div className="dv-actions">
          <Button id="solutions-check" onClick={() => submit("check")}>{copy("check")}</Button>
          <Button variant="quiet" id="solutions-reveal" onClick={() => edit({ worked: true }, "solutions-feedback")}>
            {copy("show")}
          </Button>
        </div>
      </>}
      <div role="status">{message && <p id="solutions-feedback" tabIndex={-1}
        className={solved ? "sl-success dv-ok" : worked ? "sl-guided" : "sl-retry dv-retry"}>{message}</p>}</div>
      {message && !disclosed && <Button variant="quiet" id="solutions-edit"
        onClick={correctAnswer}>{text("edit")}</Button>}
      {disclosed && <>
        <SolutionProof q={q} key={q.id} />
        <Button id="solutions-reset" variant="secondary" onClick={() => edit(blankSolutions, "solutions-heading")}>
          {copy("again")}
        </Button>
      </>}
    </section>
    <div className="dv-nav">
      <Button variant="quiet" id="solutions-prev" disabled={!index} onClick={() => go(solutionRounds.move(book, index - 1))}>
        ← {copy("prev")}
      </Button>
      {index < roundSize - 1
        ? <Button variant="secondary" id="solutions-next" onClick={() => go(solutionRounds.move(book, index + 1))}>{copy("next")} →</Button>
        : <Button variant="secondary" id="solutions-another" onClick={() => go(solutionRounds.fresh(book))}>{copy("fresh")} →</Button>}
    </div>
  </div>;
}
