import { useLayoutEffect, useRef, useState } from "react";
import { useSaved } from "./learner";
import { blankLibraryDraft, editLibraryDraft, libraryIntegerEntry, libraryResult } from "./learning/library";
import { blankLibraryModel, editLibraryModel } from "./learning/library-model";
import { Button } from "./ui";
import type { LibraryCopy } from "./content/library-copy";
import type { LibraryProblem } from "./content/library";
import { libraryModelWords } from "./content/library-model-copy";
import { modelForLibraryProblem } from "./content/library-models";
import type { Locale } from "./content/publication";
import { LibraryFigureView } from "./library-figure";
import { LibraryModelBoard } from "./library-model";

export function LibraryCase({ item, copy, locale, contextId }: {
  item: LibraryProblem; copy: LibraryCopy; locale: Locale; contextId?: string;
}) {
  const [draft, save] = useSaved("library-v1/case/" + item.id, blankLibraryDraft);
  const model = modelForLibraryProblem(item);
  const modelCopy = libraryModelWords(locale);
  const retryNoteId = draft.model?.found.length ? "library-case-retry-note" : undefined;
  const retryNote = retryNoteId && <p id={retryNoteId} className="library-case-retry-note">{modelCopy.retryNote}</p>;
  // Keep the text being edited local to this case and edition.
  const [input, setInput] = useState("");
  const entry = libraryIntegerEntry(input);
  const draftInput = typeof draft.value === "string" ? libraryIntegerEntry(draft.value).value ?? "" : "";
  const displayedInput = entry.value === draft.value && entry.invalid === draft.invalid ? input : draftInput;
  const act = (action: Parameters<typeof editLibraryDraft>[2]) => save(old => editLibraryDraft(item.answer, old, action));
  const result = libraryResult(item.answer, draft);
  const done = result === "correct" || result === "revealed";
  const feedback = result === "blank" && typeof item.answer === "boolean" ? copy.choose
    : result && result !== "revealed" ? copy[result] : "";
  const choice = typeof item.answer === "boolean";
  const answerField = useRef<HTMLInputElement>(null);
  const solution = useRef<HTMLHeadingElement>(null);
  const requested = useRef(false);

  useLayoutEffect(() => {
    if (requested.current && done) solution.current?.focus();
    requested.current = false;
  }, [done, draft]);

  function retry() {
    setInput("");
    act({ kind: "retry" });
  }

  return <>
    <p className="library-meta">{copy.topics[item.topic]} <span>{copy.level} {item.level}</span></p>
    <h2 id="library-question" tabIndex={-1} aria-describedby={contextId}>{copy.problem} {item.id}</h2>
    <p className="library-problem-text">{item.question}</p>
    {model && <LibraryModelBoard model={model} draft={draft.model ?? blankLibraryModel(model)} copy={modelCopy}
      edit={action => save(old => ({ ...old, model: editLibraryModel(model, old.model, action) }))} />}
    {item.figure && (model ? <details className="library-model-original">
      <summary>{modelCopy.original}</summary>
      <LibraryFigureView figure={item.figure} />
    </details> : <LibraryFigureView figure={item.figure} />)}

    {!done && <form className="library-answer" onSubmit={event => {
      event.preventDefault();
      requested.current = true;
      act({ kind: "check" });
    }}>
      {choice ? <fieldset className="library-fieldset" aria-describedby={feedback ? "library-feedback" : undefined}>
        <legend>{copy.answer}</legend>
        <div className="library-options">
          {[true, false].map(value =>
            <label key={String(value)} className="library-option">
              <input ref={value ? answerField : undefined} type="radio" name="library-answer"
                checked={draft.value === value} onChange={() => act({ kind: "enter", value })} />
              {value ? copy.yes : copy.no}
            </label>)}
        </div>
      </fieldset> : <label className="wb-field library-answer-field">
        {copy.answer}
        <input id="library-answer" className="wb-input" ref={answerField} type="text" inputMode="numeric"
          autoComplete="off" spellCheck={false} aria-invalid={result === "invalid" || undefined}
          aria-describedby={feedback ? "library-feedback" : undefined}
          value={displayedInput}
          onChange={event => {
            const value = event.target.value;
            setInput(value);
            act({ kind: "enter", value });
          }} />
      </label>}
      <Button type="submit">{copy.check}</Button>
    </form>}

    <div id="library-feedback" className="library-feedback" role="status" aria-atomic="true" data-result={result}>
      {feedback}
    </div>

    {!done && <div className="library-help">
      <Button variant="secondary" aria-expanded={draft.hint}
        aria-controls={draft.hint ? "library-hint" : undefined} onClick={() => act({ kind: "hint" })}>
        {draft.hint ? copy.hideHint : copy.hint}
      </Button>
      <Button variant="quiet" onClick={() => {
        requested.current = true;
        act({ kind: "reveal" });
      }}>{copy.reveal}</Button>
      {draft.hint && <p id="library-hint">{item.hint}</p>}
    </div>}

    {done && <section className="library-solution" aria-labelledby="library-solution-heading">
      <h3 ref={solution} id="library-solution-heading" tabIndex={-1}>{copy.solution}</h3>
      <p>{item.solution}</p>
      {retryNote}
      <Button variant="secondary" aria-describedby={retryNoteId} onClick={() => {
        retry();
        document.getElementById("library-question")?.focus();
      }}>{copy.retry}</Button>
    </section>}
    {!done && result === "incorrect" && <>
      {retryNote}
      <Button variant="quiet" className="library-retry" aria-describedby={retryNoteId} onClick={() => {
        retry();
        answerField.current?.focus();
      }}>{copy.retry}</Button>
    </>}
  </>;
}
