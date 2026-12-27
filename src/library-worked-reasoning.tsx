import { useLayoutEffect, useRef, useState } from "react";
import type { LibraryWorkedReasoningPlan } from "./content/library";
import { libraryWorkedReasoningWords } from "./content/library-worked-reasoning-copy";
import type { Locale } from "./content/publication";
import { Button } from "./ui";
import "./library-worked-reasoning.css";

export function LibraryWorkedReasoning({ plan, locale, done, shown, onShownChange, reveal, focusProblem }: {
  plan: LibraryWorkedReasoningPlan;
  locale: Locale;
  done: boolean;
  shown: number;
  onShownChange: (shown: number) => void;
  reveal: () => void;
  focusProblem: () => void;
}) {
  const copy = libraryWorkedReasoningWords(locale);
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const prediction = useRef<HTMLHeadingElement>(null);
  const recent = useRef<HTMLHeadingElement>(null);
  const requestedFocus = useRef<"prediction" | "explanation" | null>(null);
  const revealingSolution = shown === plan.steps.length;
  const current = plan.steps[shown] ?? plan.final;

  useLayoutEffect(() => {
    if (!open) return;
    if (requestedFocus.current === "prediction") prediction.current?.focus();
    if (requestedFocus.current === "explanation") recent.current?.focus();
    requestedFocus.current = null;
  }, [open, shown]);

  function close() {
    setOpen(false);
    opener.current?.focus();
  }

  function show() {
    requestedFocus.current = done ? "explanation" : "prediction";
    setOpen(true);
  }

  function next() {
    requestedFocus.current = "explanation";
    onShownChange(shown + 1);
  }

  function restart() {
    requestedFocus.current = "prediction";
    onShownChange(0);
  }

  if (done && shown === 0) return null;

  return <div className="library-worked-reasoning" onKeyDown={event => {
    if (open && event.key === "Escape") {
      event.preventDefault();
      close();
    }
  }}>
    <Button ref={opener} id="library-worked-toggle" variant="secondary" aria-expanded={open}
      aria-controls={open ? "library-worked-panel" : undefined} onClick={open ? close : show}>
      {copy.title}
      <span aria-hidden="true">{open ? "−" : "+"}</span>
    </Button>
    {open && <section id="library-worked-panel" aria-labelledby="library-worked-title" data-revealed={shown}>
      <h3 id="library-worked-title">{copy.title}</h3>
      {shown > 0 && <ol className="library-worked-history" role="list">
        {plan.steps.slice(0, shown).map(({ key, prompt, explanation }, index) =>
          <li key={key} className="library-worked-step" data-worked-explanation={key}>
            <h4 id={"library-worked-explanation-" + (index + 1)} ref={index === shown - 1 ? recent : undefined}
              tabIndex={-1}>{copy.explained(index + 1)}</h4>
            <p className="library-worked-past-prompt">{prompt}</p>
            <p>{explanation}</p>
          </li>)}
      </ol>}
      {!done && <section className="library-worked-pending" aria-labelledby="library-worked-prediction">
        <h4 id="library-worked-prediction" ref={prediction} tabIndex={-1}>{copy.predict(shown + 1)}</h4>
        <p id="library-worked-prompt">{current.prompt}</p>
        {shown === 0 && <p className="library-worked-invite">{copy.invite}</p>}
        {revealingSolution
          ? <Button id="library-worked-reveal" onClick={reveal}>{copy.finish}</Button>
          : <Button id="library-worked-next" onClick={next}>{copy.next}</Button>}
      </section>}
      <div className="library-worked-actions">
        <Button id="library-worked-back" variant="quiet" onClick={focusProblem}>{copy.back}</Button>
        {!done && shown > 0 && <Button id="library-worked-restart" variant="quiet" onClick={restart}>
          {copy.restart}
        </Button>}
        <Button id="library-worked-close" variant="quiet" onClick={close}>{copy.close}</Button>
      </div>
    </section>}
  </div>;
}
