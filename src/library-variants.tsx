import { useLayoutEffect, useRef, useState } from "react";
import { libraryVariantNumbers, type LibraryVariantNumber, type LibraryVariants as VariantPair } from "./content/library";
import type { LibraryCopy } from "./content/library-copy";
import { libraryVariantWords } from "./content/library-variant-copy";
import type { Locale } from "./content/publication";
import { blankLibraryDraft, editLibraryDraft, libraryResult } from "./learning/library";
import { LibraryFigureView } from "./library-figure";
import { Button } from "./ui";
import "./library-variants.css";

const emptyAttempt = { draft: blankLibraryDraft, input: "" };
type VariantAction = { kind: "enter"; value: string } | { kind: "check" | "reveal" | "retry" };

export function LibraryVariants({ variants, locale, copy, focusSource, reportAnswers }: {
  variants: VariantPair;
  locale: Locale;
  copy: LibraryCopy;
  focusSource: () => void;
  reportAnswers: (started: boolean) => void;
}) {
  const words = libraryVariantWords(locale);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<LibraryVariantNumber>(1);
  const [attempts, setAttempts] = useState({ 1: emptyAttempt, 2: emptyAttempt });
  const hasAnswers = libraryVariantNumbers.some(number => attempts[number].input.trim().length > 0);
  const variant = variants[selected - 1];
  const attempt = attempts[selected];
  const result = libraryResult(variant.answer, attempt.draft);
  const done = result === "correct" || result === "revealed";
  const feedback = result === "revealed" ? words.revealed : result ? copy[result] : "";

  const heading = useRef<HTMLHeadingElement>(null);
  const answer = useRef<HTMLInputElement>(null);
  const solution = useRef<HTMLHeadingElement>(null);
  const requested = useRef<"heading" | "answer" | "result" | null>(null);

  useLayoutEffect(() => { reportAnswers(hasAnswers); }, [hasAnswers, reportAnswers]);
  useLayoutEffect(() => () => reportAnswers(false), [reportAnswers]);

  useLayoutEffect(() => {
    if (!open || !requested.current) return;
    if (requested.current === "heading") heading.current?.focus();
    else if (requested.current === "result" && done) solution.current?.focus();
    else answer.current?.focus();
    requested.current = null;
  }, [open, attempt, done]);

  function act(action: VariantAction) {
    setAttempts(previous => {
      const current = previous[selected];
      return {
        ...previous,
        [selected]: {
          draft: editLibraryDraft(variant.answer, current.draft, action),
          input: action.kind === "enter" ? action.value : action.kind === "retry" ? "" : current.input,
        },
      };
    });
  }

  function show() {
    requested.current = "heading";
    setOpen(true);
  }

  function close() {
    setOpen(false);
    focusSource();
  }

  function finish(kind: "check" | "reveal") {
    requested.current = "result";
    act({ kind });
  }

  function reset() {
    requested.current = "answer";
    act({ kind: "retry" });
  }

  return <div className="library-variants" onKeyDown={event => {
    if (open && event.key === "Escape") {
      event.preventDefault();
      close();
    }
  }}>
    <Button id="library-variants-toggle" variant="secondary" aria-expanded={open}
      aria-controls={open ? "library-variants-panel" : undefined} onClick={open ? close : show}>
      {words.open}<span aria-hidden="true">{open ? "−" : "+"}</span>
    </Button>
    {open && <section id="library-variants-panel" aria-labelledby="library-variants-title">
      <h4 id="library-variants-title" ref={heading} tabIndex={-1}>{words.title}</h4>
      <fieldset className="library-variant-choices" aria-describedby="library-variant-notice">
        <legend>{words.choose}</legend>
        <div id="library-variant-notice">
          <p><strong>{words.answersStay[0]}</strong>{" "}{words.answersStay[1]}</p>
          <p><strong>{words.answersClear[0]}</strong>{" "}{words.answersClear[1]}</p>
        </div>
        <div className="library-variant-controls">
          {libraryVariantNumbers.map(number => <label key={number} className="library-option">
            <input type="radio" name="library-variant" value={number} checked={selected === number}
              onChange={() => setSelected(number)} />
            <span>{words.number(number)}</span>
          </label>)}
        </div>
      </fieldset>
      <div className="library-variant" data-library-variant={variant.key}>
        <h5 id="library-variant-heading">{words.number(selected)}</h5>
        <p id="library-variant-question">{variant.question}</p>
        {variant.figure && <LibraryFigureView id="library-variant-figure" figure={variant.figure} problemId={variant.key} />}
        {!done && <form className="library-variant-form" onSubmit={event => {
          event.preventDefault();
          finish("check");
        }}>
          <label className="wb-field library-variant-field">
            {copy.answer}
            <input ref={answer} id="library-variant-answer" className="wb-input" type="text"
              inputMode="numeric" autoComplete="off" spellCheck={false}
              value={attempt.input} aria-invalid={result === "invalid" || undefined}
              aria-describedby={feedback ? "library-variant-question library-variant-feedback" : "library-variant-question"}
              onChange={event => act({ kind: "enter", value: event.target.value })} />
          </label>
          <div className="library-variant-controls">
            <Button id="library-variant-check" type="submit">{copy.check}</Button>
            <Button id="library-variant-reveal" variant="secondary" onClick={() => finish("reveal")}>
              {copy.reveal}
            </Button>
            <Button id="library-variant-clear" variant="quiet" onClick={reset}>{words.clear}</Button>
          </div>
        </form>}
        <div id="library-variant-feedback" role="status" aria-atomic="true" data-result={result}>{feedback}</div>
        {done && <section id="library-variant-solution" aria-labelledby="library-variant-solution-heading">
          <h6 id="library-variant-solution-heading" ref={solution} tabIndex={-1}>{copy.solution}</h6>
          <ol>{variant.solution.map((step, index) => <li key={index}>{step}</li>)}</ol>
          <Button id="library-variant-retry" variant="secondary" onClick={reset}>{words.retry}</Button>
        </section>}
      </div>
      <Button id="library-variants-close" variant="quiet" onClick={close}>{words.close}</Button>
    </section>}
  </div>;
}
