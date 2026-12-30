import { useRef, useState, type ReactNode } from "react";
import { libraryProductsWords, type LibraryProductsCopy } from "./content/library-products-copy";
import type { Locale } from "./content/publication";
import { libraryBagPair, libraryPrimeLimits, libraryPrimeProduct, libraryPrimeSymbols, libraryProductsResult,
  type LibraryProductsAction, type LibraryProductsDraft } from "./learning/library-products";
import { Button } from "./ui";
import "./library-products.css";

type Notice = keyof LibraryProductsCopy["notices"];

type WorkshopProps<Kind extends LibraryProductsDraft["kind"]> = {
  draft: Extract<LibraryProductsDraft, { kind: Kind }>;
  copy: LibraryProductsCopy;
  edit: (action: LibraryProductsAction) => void;
  controls: ReactNode;
};

function BagWorkshop({ draft, copy, edit, controls }: WorkshopProps<"bags">) {
  const sizeInput = useRef<HTMLInputElement>(null);
  const editing = draft.editing !== null;
  const focusSize = () => sizeInput.current?.focus();

  return <>
    <form className="library-products-editor" onSubmit={event => {
      event.preventDefault();
      edit({ kind: "add" });
      focusSize();
    }}>
      <label className="wb-field">
        {copy.rollsPerBag}
        <input ref={sizeInput} id="library-products-size" className="wb-input" type="text"
          inputMode="numeric" autoComplete="off" spellCheck={false} aria-invalid={Boolean(draft.error) || undefined}
          aria-describedby={draft.error ? "library-products-instructions library-products-feedback" : "library-products-instructions"}
          value={draft.input} onChange={event => edit({ kind: "enterSize", value: event.currentTarget.value })} />
      </label>
      <div className="library-products-actions">
        <Button id="library-products-add" variant="secondary" type="submit">{editing ? copy.save : copy.add}</Button>
        {editing && <Button id="library-products-cancel" variant="quiet" onClick={() => {
          edit({ kind: "cancelEdit" });
          focusSize();
        }}>{copy.cancel}</Button>}
      </div>
    </form>
    {controls}
    <div id="library-products-entries" className="library-products-list">
      <h4>{copy.list.bags}</h4>
      {draft.entries.length ? <ul>
        {draft.entries.map((size, position) => {
          const pair = libraryBagPair(size);
          return <li key={size} className="library-products-entry" data-size={pair.size} data-bags={pair.bags}
            data-editing={draft.editing === position || undefined}>
            <div className="library-products-pair" role="img" aria-label={copy.bagPair(pair.size, pair.bags)}>
              <div aria-hidden="true">
                <span><strong>{pair.size}</strong><span>{copy.rollsPerBag}</span></span>
                <span className="library-products-times">×</span>
                <span><strong>{pair.bags}</strong><span>{copy.bagCount}</span></span>
              </div>
            </div>
            <div className="library-products-actions">
              <Button id={"library-products-edit-" + size} variant="quiet" aria-label={copy.editBag(size)} onClick={() => {
                edit({ kind: "edit", position });
                focusSize();
              }}>{copy.edit}</Button>
              <Button id={"library-products-remove-" + size} variant="quiet" aria-label={copy.removeBag(size)} onClick={() => {
                edit({ kind: "remove", position });
                focusSize();
              }}>{copy.remove}</Button>
            </div>
          </li>;
        })}
      </ul> : <p>{copy.empty.bags}</p>}
    </div>
  </>;
}

function spokenProduct(product: string, copy: LibraryProductsCopy) {
  return product.replaceAll(" × ", copy.times);
}

function PrimeWorkshop({ draft, copy, edit, controls }: WorkshopProps<"primes">) {
  const firstChoice = useRef<HTMLSelectElement>(null);
  const product = libraryPrimeProduct(draft.input);
  const groups = Array.from({ length: libraryPrimeLimits[0] + 1 }, (_, copies) => ({
    copies,
    entries: draft.entries.map((choice, position) => ({ choice, position })).filter(({ choice }) => choice[0] === copies),
  })).filter(group => group.entries.length);

  return <>
    <form className="library-products-prime-form" onSubmit={event => {
      event.preventDefault();
      edit({ kind: "add" });
    }}>
      <div className="library-products-choices" role="group" aria-label={copy.choices} aria-describedby="library-products-instructions">
        {libraryPrimeSymbols.map((letter, position) => <label key={letter} className="wb-field library-products-choice"
          data-repeated={position === 0 || undefined}>
          <span className="library-products-letter" aria-hidden="true">
            <span>{letter}</span>{position === 0 && <span>{letter}</span>}
          </span>
          {position === 0 && <span id="library-products-repeated" className="sr-only">{copy.repeated}</span>}
          <select ref={position === 0 ? firstChoice : undefined} id={"library-products-copies-" + letter}
            className="wb-input" aria-label={copy.copies(letter)}
            aria-describedby={position === 0 ? "library-products-repeated" : undefined}
            value={draft.input[position]}
            onChange={event => edit({ kind: "chooseCopies", position, value: Number(event.currentTarget.value) })}>
            {Array.from({ length: libraryPrimeLimits[position] + 1 }, (_, copies) =>
              <option key={copies} value={copies}>{copies}</option>)}
          </select>
        </label>)}
      </div>
      <div id="library-products-preview" role="status" aria-atomic="true" data-product={product}>
        <span aria-hidden="true">{copy.preview}</span>
        <strong aria-hidden="true">{product}</strong>
        <span className="sr-only">{copy.preview + ". " + spokenProduct(product, copy)}</span>
        {product === "1" && <span className="library-products-start">{copy.emptyPreview}</span>}
      </div>
      <div className="library-products-actions">
        <Button id="library-products-add" variant="secondary" type="submit">{copy.add}</Button>
      </div>
    </form>
    {controls}
    <div id="library-products-entries" className="library-products-list">
      <h4>{copy.list.primes}</h4>
      {groups.length ? <div className="library-products-groups">
        {groups.map(group => <section key={group.copies} id={"library-products-group-" + group.copies}
          className="library-products-group" aria-labelledby={"library-products-group-label-" + group.copies}>
          <h5 id={"library-products-group-label-" + group.copies}>{copy.primeGroup(group.copies)}</h5>
          <ul>
            {group.entries.map(({ choice, position }) => {
              const key = choice.join("-");
              const written = libraryPrimeProduct(choice);
              const spoken = spokenProduct(written, copy);
              return <li key={key} className="library-products-entry" data-choice={key} data-product={written}>
                <strong className="library-products-symbols" aria-hidden="true">{written}</strong>
                <span className="sr-only">{spoken}</span>
                <Button id={"library-products-remove-" + key} variant="quiet" aria-label={copy.removeProduct(spoken)} onClick={() => {
                  edit({ kind: "remove", position });
                  firstChoice.current?.focus();
                }}>{copy.remove}</Button>
              </li>;
            })}
          </ul>
        </section>)}
      </div> : <p>{copy.empty.primes}</p>}
    </div>
  </>;
}

export function LibraryProducts({ draft, locale, edit }: { draft: LibraryProductsDraft; locale: Locale; edit: (action: LibraryProductsAction) => void }) {
  const copy = libraryProductsWords(locale);
  const [notice, setNotice] = useState<Notice>();
  const result = libraryProductsResult(draft);
  const feedback = draft.error === "duplicate" ? copy.duplicate[draft.kind]
    : draft.error ? copy.errors[draft.error]
      : result ? copy[result] : notice ? copy.notices[notice] : "";
  const hasInput = draft.kind === "bags" ? draft.input !== "" : draft.input.some(value => value !== 0);
  const canClear = hasInput || Boolean(draft.error) || draft.checked || draft.entries.length > 0;
  const canUndo = draft.undo.length > 0;

  function act(action: LibraryProductsAction) {
    const { kind } = action;
    setNotice(kind === "add" || kind === "remove" || kind === "undo" || kind === "clear" ? kind : undefined);
    edit(action);
  }

  const controls = <>
    <div className="library-products-actions">
      <Button id="library-products-check" variant="secondary" onClick={() => act({ kind: "check" })}>{copy.check}</Button>
      <Button id="library-products-undo" variant="quiet" aria-disabled={!canUndo} onClick={() => {
        if (canUndo) act({ kind: "undo" });
      }}>{copy.undo}</Button>
      <Button id="library-products-clear" variant="quiet" aria-disabled={!canClear} onClick={() => {
        if (canClear) act({ kind: "clear" });
      }}>{copy.clear}</Button>
    </div>
    <div id="library-products-feedback" role="status" aria-atomic="true"
      data-result={result} data-error={draft.error ?? undefined}>
      {feedback}
    </div>
  </>;

  return <section className="library-products" aria-labelledby="library-products-toggle">
    <h3>
      <Button id="library-products-toggle" variant="secondary" aria-expanded={draft.open}
        aria-controls={draft.open ? "library-products-work" : undefined}
        onClick={() => act({ kind: draft.open ? "close" : "open" })}>
        <span>{copy.title[draft.kind]}</span><span aria-hidden="true">{draft.open ? "−" : "+"}</span>
      </Button>
    </h3>
    {draft.open && <div id="library-products-work" data-kind={draft.kind}>
      <p id="library-products-instructions">{copy.instructions[draft.kind]}</p>
      {draft.kind === "bags" ? <BagWorkshop draft={draft} copy={copy} edit={act} controls={controls} />
        : <PrimeWorkshop draft={draft} copy={copy} edit={act} controls={controls} />}
      <p id="library-products-strategy">{copy.strategy[draft.kind]}</p>
    </div>}
  </section>;
}
