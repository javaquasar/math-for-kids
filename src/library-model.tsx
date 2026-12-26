import { Fragment, useRef, type CSSProperties } from "react";
import type { LibraryModelCopy } from "./content/library-model-copy";
import { libraryCoordinates, type LibraryCell, type LibraryModel } from "./math/library-model";
import { libraryModelFeedback, type LibraryModelAction, type LibraryModelDraft } from "./learning/library-model";
import { Button } from "./ui";
import "./library-model.css";

type ModelBoardProps = {
  model: LibraryModel;
  cells: LibraryCell[];
  copy: LibraryModelCopy;
  label?: string;
  draft?: LibraryModelDraft;
  onCell?: (index: number) => void;
  small?: boolean;
};

function ModelBoard({ model, cells, copy, label, draft, onCell, small }: ModelBoardProps) {
  const style = { "--board-columns": model.width } as CSSProperties;
  const showTargets = model.kind === "mosaic" && !small;
  return <span className="library-model-grid" role={small ? undefined : "group"} aria-label={label}
    aria-hidden={small || undefined} data-preview={small || undefined}
    data-board={small ? undefined : onCell ? "editable" : "target"} data-targets={showTargets || undefined} style={style}>
    {showTargets && <>
      <span aria-hidden="true" />
      {model.columnTargets.map((target, index) =>
        <span key={index} className="library-model-clue" role="img" aria-label={copy.columnTarget(index + 1, target)}>{target}</span>)}
    </>}
    {cells.map((cell, index) => {
      const { row, column } = libraryCoordinates(model.width, index);
      const clue = model.kind === "lights" ? model.clues[index] : null;
      const isSelected = draft?.selected === index;
      const state = clue !== null ? "clue" : cell === 1 ? "filled" : cell === 2 ? "marked" : "empty";
      const words = clue !== null ? copy.clue(clue)
        : cell === 2 ? copy.marked
          : model.kind === "lights" ? (cell ? copy.lit : copy.off)
            : cell ? (model.kind === "mosaic" ? copy.shaded : copy.filled) : copy.empty;
      const name = `${copy.position(row, column)}, ${words}${isSelected ? ", " + copy.selected : ""}`;
      const attrs = {
        className: "library-model-cell",
        "data-state": state,
        "data-row": row,
        "data-column": column,
        "aria-label": small ? undefined : name,
      };
      return <Fragment key={index}>
        {showTargets && column === 1 && <span className="library-model-clue" role="img"
          aria-label={copy.rowTarget(row, model.rowTargets[row - 1])}>{model.rowTargets[row - 1]}</span>}
        {onCell && clue === null ? <button {...attrs} type="button" onClick={() => onCell(index)}
          aria-pressed={model.kind === "moves" ? isSelected : cell === (draft?.marking ? 2 : 1)}>
          <span aria-hidden="true">{cell === 2 ? "×" : model.kind === "lights" && cell === 1 ? "☀" : ""}</span>
        </button> : <span {...attrs} role={small ? undefined : "img"}>
          {clue ?? <span aria-hidden="true">{model.kind === "lights" && cell === 1 ? "☀" : ""}</span>}
        </span>}
      </Fragment>;
    })}
  </span>;
}

export function LibraryModelBoard({ model, draft, copy, edit }: {
  model: LibraryModel;
  draft: LibraryModelDraft;
  copy: LibraryModelCopy;
  edit: (action: LibraryModelAction) => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const feedback = libraryModelFeedback(model, draft);
  const mismatch = feedback?.kind === "row" || feedback?.kind === "column" || feedback?.kind === "clue";
  const message = feedback?.kind === "row" ? copy.rowIssue(feedback.index, feedback.actual, feedback.target)
    : feedback?.kind === "column" ? copy.columnIssue(feedback.index, feedback.actual, feedback.target)
      : feedback?.kind === "clue" ? copy.clueIssue(feedback.row, feedback.column, feedback.actual, feedback.target)
        : feedback?.kind === "target" ? copy.targetReached : feedback ? copy[feedback.kind] : "";
  return <section className="library-model" data-library-model={model.kind} aria-labelledby="library-model-heading"
    onKeyDown={event => {
      if (event.key === "Escape" && model.kind === "moves" && draft.selected !== null) {
        event.preventDefault();
        edit({ kind: "cell", index: draft.selected });
      }
    }}>
    <h3 id="library-model-heading" tabIndex={-1} ref={heading}>{copy.heading}</h3>
    <p>{model.kind === "moves" ? copy.movesGuide : model.kind === "mosaic" ? copy.mosaicGuide : copy.lightsGuide}</p>
    {model.kind !== "moves" && <div className="library-model-actions">
      <Button variant="secondary" aria-pressed={!draft.marking} onClick={() => edit({ kind: "marking", marking: false })}>
        {!draft.marking && <span aria-hidden="true">✓</span>}
        {model.kind === "mosaic" ? copy.shade : copy.light}
      </Button>
      <Button variant="secondary" aria-pressed={draft.marking} onClick={() => edit({ kind: "marking", marking: true })}>
        {draft.marking && <span aria-hidden="true">✓</span>}
        {copy.mark}
      </Button>
    </div>}
    <div className="library-model-boards" data-pair={model.kind === "moves" || undefined}>
      <div className="library-model-panel">
        {model.kind === "moves" && <h4>{copy.start}</h4>}
        <div className="library-model-scroll">
          <ModelBoard model={model} cells={draft.cells} copy={copy} label={copy.start} draft={draft}
            onCell={index => edit({ kind: "cell", index })} />
        </div>
      </div>
      {model.kind === "moves" && <div className="library-model-panel library-model-target">
        <h4>{copy.target}</h4>
        <div className="library-model-scroll"><ModelBoard model={model} cells={model.target} copy={copy} label={copy.target} /></div>
      </div>}
    </div>
    <div className="library-model-actions">
      {model.kind === "moves" && <output id="library-move-count" className="library-move-count">{copy.moveCount(draft.history.length)}</output>}
      {model.kind !== "moves" && <Button onClick={() => edit({ kind: "record" })}>{copy.record}</Button>}
      <Button variant="secondary" disabled={!draft.history.length} onClick={() => edit({ kind: "undo" })}>{copy.undo}</Button>
      <Button variant="quiet" onClick={() => edit({ kind: "reset" })}>{copy.reset}</Button>
    </div>
    <p id="library-model-feedback" role="status" aria-atomic="true"
      data-result={mismatch ? "invalid" : feedback?.kind}>{message}</p>
    {draft.found.length > 0 && <div className="library-model-saved">
      <h4>{copy.savedLayouts}</h4>
      <ul>{draft.found.map((layout, index) => <li key={index}>
        <button type="button" className="library-model-card" aria-label={copy.openLayout(index + 1)} data-layout={index + 1}
          onClick={() => {
            edit({ kind: "open", index });
            heading.current?.focus();
          }}>
          <ModelBoard model={model} cells={layout} copy={copy} small />
          <span>{copy.openLayout(index + 1)}</span>
        </button>
      </li>)}</ul>
    </div>}
  </section>;
}
