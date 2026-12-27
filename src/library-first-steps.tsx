import { useLayoutEffect, useRef, useState } from "react";
import type { LibraryFirstStepPlan } from "./content/library";
import { libraryFirstStepWords } from "./content/library-first-step-copy";
import type { Locale } from "./content/publication";
import { Button } from "./ui";
import "./library-first-steps.css";

type Choice = 1 | 2 | "own";

export function LibraryFirstSteps({ plan, locale, focusAnswer }: {
  plan: LibraryFirstStepPlan;
  locale: Locale;
  focusAnswer: () => void;
}) {
  const copy = libraryFirstStepWords(locale);
  const [open, setOpen] = useState(false);
  const [selected, select] = useState<Choice | null>(null);
  const [comparing, setComparing] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const why = selected === "own" ? plan.ownWhy : selected ? plan.methods[selected - 1].why : null;

  useLayoutEffect(() => {
    if (open) heading.current?.focus();
  }, [open]);

  function close() {
    setOpen(false);
    setComparing(false);
    opener.current?.focus();
  }

  return <div className="library-first-steps" onKeyDown={event => {
    if (open && event.key === "Escape") {
      event.preventDefault();
      close();
    }
  }}>
    <Button ref={opener} id="library-strategies-toggle" variant="secondary" aria-expanded={open}
      aria-controls={open ? "library-strategies-panel" : undefined} onClick={open ? close : () => setOpen(true)}>
      {copy.title}<span aria-hidden="true">{open ? "−" : "+"}</span>
    </Button>
    {open && <section id="library-strategies-panel" aria-labelledby="library-strategies-heading">
      <h3 ref={heading} id="library-strategies-heading" tabIndex={-1}>{copy.title}</h3>
      <p className="library-first-steps-invite">{copy.invite}</p>
      <fieldset className="library-first-step-choices">
        <legend>{copy.group}</legend>
        <div className="library-first-step-options">
          {plan.methods.map(({ key, title, start }, index) => {
            const number = index === 0 ? 1 : 2;
            const label = "library-strategies-choice-" + number;
            return <label className="library-first-step-option" key={key} data-strategy-method={key}>
              <input type="radio" name="library-strategy-choice" value={number} checked={selected === number}
                aria-labelledby={label + "-title"} aria-describedby={label + "-start"} onChange={() => select(number)} />
              <span>
                <strong id={label + "-title"}>{title}</strong>
                <span id={label + "-start"}>{start}</span>
              </span>
            </label>;
          })}
          <label className="library-first-step-option library-first-step-own">
            <input type="radio" name="library-strategy-choice" value="own" checked={selected === "own"}
              onChange={() => select("own")} />
            <strong>{copy.own}</strong>
          </label>
        </div>
      </fieldset>
      <div id="library-strategies-why" role="status" aria-atomic="true">{why && <p>{why}</p>}</div>
      <Button id="library-strategies-compare" variant="secondary" aria-expanded={comparing}
        aria-controls={comparing ? "library-strategies-comparison" : undefined}
        onClick={() => setComparing(current => !current)}>
        {comparing ? copy.hideComparison : copy.compare}
      </Button>
      {comparing && <section id="library-strategies-comparison" aria-labelledby="library-strategies-comparison-heading">
        <h4 id="library-strategies-comparison-heading">{copy.comparison}</h4>
        <dl className="library-first-steps-benefits">
          {plan.methods.map(({ key, title, benefit }) => <div key={key}>
            <dt>{title}</dt>
            <dd>{benefit}</dd>
          </div>)}
        </dl>
      </section>}
      <div className="library-first-steps-actions">
        <Button id="library-strategies-answer" onClick={focusAnswer}>{copy.answer}</Button>
        <Button id="library-strategies-close" variant="quiet" onClick={close}>{copy.close}</Button>
      </div>
    </section>}
  </div>;
}
