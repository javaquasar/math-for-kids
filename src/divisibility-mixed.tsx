import { useLayoutEffect, useRef } from "react";
import { useLanguage } from "./language";
import { useSaved } from "./learner";
import { Button } from "./ui";
import { Digits } from "./divisibility-controls";
import { roundSize } from "./content/divisibility";
import { ruleText, wording } from "./content/divisibility-copy";
import { mixedExercise, type MixedExercise } from "./content/divisibility-mixed";
import { mixedWording } from "./content/divisibility-mixed-copy";
import { suffixLength, type Divisor } from "./math/divisibility";
import { gradeMixed, mixedRows, ruleContrast } from "./learning/divisibility-mixed";
import {
  blankMixed, freshMixed, initialMixed, moveMixed, readMixed, swapMixed, updateMixed, type MixedBook, type MixedDraft,
} from "./learning/divisibility-mixed-book";

function Ending({ number, divisor }: { number: number; divisor: Divisor }) {
  const { locale } = useLanguage();
  const length = suffixLength(divisor);
  if (!length) return null;
  const digits = String(number);
  const tail = digits.slice(-length);
  return <span className="mx-ending" role="img" aria-label={mixedWording(locale)("ending", tail.split("").join(" "))}>
    {digits.slice(0, -length)}<u>{tail}</u> →
  </span>;
}

function Comparison({ q, draft }: { q: MixedExercise; draft: MixedDraft }) {
  const { locale } = useLanguage();
  const copy = wording(locale);
  const text = mixedWording(locale);
  const rows = mixedRows(q);
  const answer = rows.filter(r => r.pass).map(r => r.divisor).join(", ");
  return <div className="mx-work">
    <h3>{copy("answer")} · {answer}</h3>
    <p className="mx-principle"><strong>{text("ruleFor", q.target)}</strong> {ruleText(q.target, locale)}</p>
    <ul role="list">
      {rows.map(({ divisor, pass, checks }) => {
        const mismatch = draft.selected.length > 0 && draft.selected.includes(divisor) !== pass;
        return <li key={divisor} className="mx-row" data-divisor={divisor} data-pass={pass}>
          <div className="mx-result">
            <strong>{copy("test").replace("#", String(divisor))}</strong>
            <b className={pass ? "dv-pass" : "dv-fail"}>{copy(pass ? "yes" : "no")}</b>
            {mismatch && <em>{text(pass ? "missed" : "extra")}</em>}
          </div>
          {checks.map(test => <div key={test.divisor} className="mx-equation">
            {checks.length > 1 && <b>{copy("test").replace("#", String(test.divisor))}</b>}
            <Ending number={q.number} divisor={test.divisor} />
            <span>{test.work}</span>
            {checks.length > 1 && <strong className={test.pass ? "dv-pass" : "dv-fail"}>
              {copy(test.pass ? "yes" : "no")}
            </strong>}
          </div>)}
        </li>;
      })}
    </ul>
  </div>;
}

export function MixedPractice() {
  const { locale } = useLanguage();
  const copy = wording(locale);
  const text = mixedWording(locale);
  const [book, save] = useSaved<MixedBook>("divisibility-mixed-v1", initialMixed);
  const { seed, index } = book.current;
  const q = mixedExercise(seed, index);
  const draft = readMixed(book);
  const { selected, rule, stage, checked } = draft;
  const verdict = checked && stage === "explain" && rule !== null ? gradeMixed(q, selected, rule) : null;
  const solved = verdict === "right";
  const disclosed = solved || stage === "worked";
  const focus = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (focus.current) document.getElementById(focus.current)?.focus();
    focus.current = null;
  }, [book]);
  const change = (next: MixedBook, target?: string) => {
    focus.current = target ?? null;
    save(next);
  };
  const edit = (patch: Partial<MixedDraft>, target?: string) => change(updateMixed(book, patch), target);
  const go = (next: MixedBook) => change(next, "mixed-heading");
  const feedback = () => {
    if (stage === "worked") return copy("worked");
    if (!checked) return "";
    if (stage === "pick") return copy("empty");
    if (rule === null) return text("chooseRule");
    if (verdict === "missing") return text("missingDivisor", text("edit"));
    if (verdict === "extra") return text("extraDivisor", text("edit"));
    if (verdict === "rule") {
      const contrast = ruleContrast(q.target, rule);
      return text("rule", contrast.number, contrast.passes, contrast.fails);
    }
    return solved ? text("right") : copy(verdict ?? "empty");
  };
  const message = feedback();
  const fixSet = verdict === "missing" || verdict === "extra";
  const editSelection = <Button id="mixed-edit" variant="quiet" onClick={() => edit({ stage: "pick" }, "mixed-heading")}>
    {text("edit")}
  </Button>;
  return <div className="mx">
    <div className="dv-steps lab-toolbar">
      <strong>{copy("example")} {index + 1} / {roundSize}</strong>
      {book.previous && <Button id="mixed-swap" variant="quiet" onClick={() => go(swapMixed(book))}>{copy("swap")}</Button>}
      <Button id="mixed-new" variant="quiet" onClick={() => go(freshMixed(book))}>
        <span aria-hidden="true">↻</span>{copy("fresh")}
      </Button>
    </div>
    {book.previous && <p className="dv-saved">{text("kept")}</p>}
    <section className="dv-task mx-task" data-index={index} data-number={q.number}>
      <h2 id="mixed-heading" tabIndex={-1} aria-describedby="mixed-number">
        {disclosed ? text("review") : stage === "pick" ? text("pick") : text("question", q.target)}
      </h2>
      <div id="mixed-number"><Digits text={String(q.number)} suffix={0} /></div>
      {stage !== "pick" && selected.length > 0 && <div className="mx-summary">
        <strong>{text("selected")} · {q.options.filter(d => selected.includes(d)).join(", ")}</strong>
        {!disclosed && !fixSet && editSelection}
      </div>}
      {!disclosed && <>
        {stage === "pick" ? <div className="mx-grid" role="group" aria-labelledby="mixed-heading">
          {q.options.map(d => {
            const active = selected.includes(d);
            return <Button key={d} variant="secondary" className="mx-option" data-divisor={d}
              aria-pressed={active} onClick={() => edit({
                selected: active ? selected.filter(value => value !== d) : [...selected, d], rule: null,
              })}><span aria-hidden="true">{active ? "✓" : ""}</span>{d}</Button>;
          })}
        </div> : <div className="mx-rules" role="group" aria-labelledby="mixed-heading">
          {q.rules.map(d => <Button key={d} variant="secondary" className="mx-rule" data-rule={d}
            aria-pressed={rule === d} onClick={() => edit({ rule: d })}>
            <span aria-hidden="true">{rule === d ? "✓" : ""}</span>{ruleText(d, locale)}
          </Button>)}
        </div>}
        <div className="dv-actions">
          {stage === "pick" ? <Button id="mixed-explain" onClick={() => selected.length
            ? edit({ stage: "explain" }, "mixed-heading") : edit({ checked: true }, "mixed-feedback")}>
            {text("explain")} →
          </Button> : <Button id="mixed-check" onClick={() => edit({ checked: true }, "mixed-feedback")}>
            {copy("check")}
          </Button>}
          <Button variant="quiet" id="mixed-reveal" onClick={() => edit({ stage: "worked" }, "mixed-feedback")}>
            {copy("show")}
          </Button>
        </div>
      </>}
      <div role="status">{message && <p id="mixed-feedback" tabIndex={-1}
        className={solved ? "mx-success dv-ok" : disclosed ? "mx-guided" : "mx-retry dv-retry"}>{message}</p>}</div>
      {fixSet && editSelection}
      {disclosed && <>
        <Comparison q={q} draft={draft} />
        <Button id="mixed-reset" variant="secondary" onClick={() => edit(blankMixed, "mixed-heading")}>{copy("again")}</Button>
      </>}
    </section>
    <div className="dv-nav">
      <Button variant="quiet" id="mixed-prev" disabled={!index} onClick={() => go(moveMixed(book, index - 1))}>
        ← {copy("prev")}
      </Button>
      {index < roundSize - 1
        ? <Button variant="secondary" id="mixed-next" onClick={() => go(moveMixed(book, index + 1))}>{copy("next")} →</Button>
        : <Button variant="secondary" id="mixed-another" onClick={() => go(freshMixed(book))}>{copy("fresh")} →</Button>}
    </div>
  </div>;
}
