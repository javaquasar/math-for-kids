import { useLayoutEffect, useRef, useState, type ChangeEvent, type FocusEvent } from "react";
import { constructionUiWords } from "./content/library-construction-ui-copy";
import { constructionWords, constructionFeedback } from "./content/library-construction-copy";
import type { Locale } from "./content/publication";
import { editLibraryConstruction, libraryConstructionInputLimits, libraryConstructionResult, normalizeLibraryConstructionInput,
  type LibraryConstructionDraft, type LibraryConstructionKind } from "./learning/library-construction";
import { Button } from "./ui";

const symbols = ["4", "+", "−", "×", "÷", "(", ")"] as const;
const invalidEntries = new Set([
  "too-long", "list-invalid", "counter-invalid", "expression-digits",
  "expression-syntax", "expression-count", "expression-zero-division",
]);
type ConstructionAction = Parameters<typeof editLibraryConstruction>[2];

export function LibraryConstruction({ kind, draft, open, toggle, edit, locale }: {
  kind: LibraryConstructionKind; draft: LibraryConstructionDraft; open: boolean; toggle: () => void;
  edit: (action: ConstructionAction) => void; locale: Locale;
}) {
  const ui = constructionUiWords(locale);
  const result = libraryConstructionResult(kind, draft);
  const feedback = result && constructionFeedback(locale, result);
  const field = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const caret = useRef<number | null>(null);
  const keepSelection = useRef(false);
  const [input, setInput] = useState("");
  const displayedInput = normalizeLibraryConstructionInput(kind, input) === draft.value ? input : draft.value;
  const inputLimit = libraryConstructionInputLimits[kind] + 1;

  useLayoutEffect(() => {
    if (caret.current === null) return;
    field.current?.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  }, [displayedInput]);

  function enter(text: string) {
    const value = text.slice(0, inputLimit);
    setInput(value);
    edit({ kind: "enter", value });
  }

  function insert(symbol: typeof symbols[number]) {
    const start = (keepSelection.current ? field.current?.selectionStart : null) ?? displayedInput.length;
    const end = (keepSelection.current ? field.current?.selectionEnd : null) ?? start;
    const value = displayedInput.slice(0, start) + symbol + displayedInput.slice(end);
    if (value.length > inputLimit) return;
    if (value === displayedInput) field.current?.setSelectionRange(start + 1, start + 1);
    else caret.current = start + 1;
    enter(value);
  }

  const fieldProps = {
    id: "library-construction-input",
    className: "wb-input library-construction-input",
    ref: (node: HTMLInputElement | HTMLTextAreaElement | null) => { field.current = node; },
    value: displayedInput,
    spellCheck: false,
    autoComplete: "off",
    autoCapitalize: "off",
    "aria-invalid": result && invalidEntries.has(result.kind) || undefined,
    "aria-describedby": feedback ? "library-construction-instructions library-construction-feedback" : "library-construction-instructions",
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => enter(event.target.value),
    onFocus: () => { keepSelection.current = true; },
    onBlur: (event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (!event.relatedTarget?.closest(".library-construction-keys")) keepSelection.current = false;
    },
  };

  return <section className="library-construction" aria-labelledby="library-construction-toggle">
    <h3>
      <Button id="library-construction-toggle" variant="secondary" aria-expanded={open}
        aria-controls={open ? "library-construction-work" : undefined} onClick={() => {
          keepSelection.current = false;
          toggle();
        }}>
        <span>{ui.title[kind]}</span><span aria-hidden="true">{open ? "−" : "+"}</span>
      </Button>
    </h3>
    {open && <form id="library-construction-work" onSubmit={event => {
      event.preventDefault();
      edit({ kind: "check" });
    }}>
      <p id="library-construction-instructions">{constructionWords(locale, kind)}</p>
      <label className="wb-field">
        {ui.field[kind]}
        {kind === "list" ? <textarea {...fieldProps} rows={3} />
          : <input {...fieldProps} type="text" inputMode={kind === "counterexample" ? "numeric" : "text"} />}
      </label>
      {kind === "expression" && <div className="library-construction-keys" role="group" aria-label={ui.keys}
        onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) keepSelection.current = false;
        }}>
        {symbols.map(symbol => <Button key={symbol} variant="secondary" data-symbol={symbol}
          aria-label={ui.symbol[symbol]} onClick={() => insert(symbol)}>{symbol}</Button>)}
      </div>}
      <div className="library-construction-actions">
        <Button id="library-construction-check" variant="secondary" type="submit">{ui.check}</Button>
        <Button id="library-construction-reset" variant="quiet" onClick={() => {
          setInput("");
          edit({ kind: "reset" });
          field.current?.focus();
        }}>{ui.reset}</Button>
      </div>
      <div id="library-construction-feedback" role="status" aria-atomic="true" data-result={result?.kind}>
        {feedback}
      </div>
    </form>}
  </section>;
}
