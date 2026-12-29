import { useState, type CSSProperties } from "react";
import type { LibraryExplorationCopy } from "./content/library-exploration-copy";
import type { LibraryModelCopy } from "./content/library-model-copy";
import type { LibraryExplorationAction, viewLibraryExploration } from "./learning/library-exploration";
import { libraryCoordinates } from "./math/library-model";
import { LibraryPicker } from "./library-picker";
import { Button } from "./ui";
import "./library-exploration.css";

type ExplorationView = ReturnType<typeof viewLibraryExploration>;
type SnapshotView = Extract<ExplorationView, { kind: "snapshots" }>;
type TrayView = Extract<ExplorationView, { kind: "tray" }>;
type Edit = (action: LibraryExplorationAction) => void;

function BoardActions({ canUndo, undo, reset, copy }: {
  canUndo: boolean; undo: () => void; reset: () => void; copy: LibraryModelCopy;
}) {
  return <>
    <Button id="library-exploration-undo" variant="secondary" aria-disabled={!canUndo}
      onClick={canUndo ? undo : undefined}>{copy.undo}</Button>
    <Button id="library-exploration-reset" variant="quiet" onClick={reset}>{copy.reset}</Button>
  </>;
}

function Lamps({ frame, width, slot, copy }: {
  frame: SnapshotView["current"]; width: number; slot: "current" | "previous"; copy: LibraryExplorationCopy;
}) {
  const title = "library-snapshot-" + slot;
  return <section className="library-snapshot-panel" aria-labelledby={title} data-snapshot={slot} data-number={frame.number}>
    <h4 id={title}><span>{copy.snapshots[slot]}</span> {copy.snapshots.number(frame.number)}</h4>
    <div className="library-snapshot-lamps" style={{ "--lamp-columns": width } as CSSProperties}>
      {frame.cells.map((lamp, index) => {
        const { row, column } = libraryCoordinates(width, index);
        const state = lamp ? "lit" : "dark";
        return <span key={index} className="library-snapshot-lamp" role="img"
          aria-label={copy.position(row, column) + ", " + copy.snapshots[state]}
          data-lamp={state} data-row={row} data-column={column}>
          <span aria-hidden="true">{lamp ? "●" : "○"}</span>
        </span>;
      })}
    </div>
  </section>;
}

function SnapshotTally({ view, copy, edit }: {
  view: SnapshotView; copy: LibraryExplorationCopy["snapshots"]; edit: Edit;
}) {
  const count = view.tally[view.current.number - 1];
  return <fieldset className="library-snapshot-tally">
    <legend>{copy.tally}</legend>
    <label className="wb-field" htmlFor="library-snapshot-mark">
      {copy.mark(view.current.number)}
      <LibraryPicker caption={count === null ? copy.blank : String(count)}>
        <select id="library-snapshot-mark" className="wb-input" value={count ?? ""}
          onChange={event => {
            const value = event.target.value;
            edit({ kind: "mark", value: value === "" ? null : Number(value) });
          }}>
          <option value="">{copy.blank}</option>
          {view.tallyChoices.map(value => <option value={value} key={value}>{value}</option>)}
        </select>
      </LibraryPicker>
    </label>
    <ol className="library-snapshot-notes" data-snapshot-tally="" role="list">
      {view.tally.map((value, index) => {
        const number = index + 1;
        return <li key={number} data-tally-frame={number} data-tally-value={value ?? ""}
          aria-current={number === view.current.number ? "step" : undefined}>
          <span><span className="sr-only">{copy.frameLabel}{" "}</span>{number}{" "}</span>
          <strong>{value === null ? <><span aria-hidden="true">—</span><span className="sr-only">{copy.blank}</span></> : value}</strong>
        </li>;
      })}
    </ol>
  </fieldset>;
}

function Snapshots({ view, copy, boardCopy, edit }: {
  view: SnapshotView; copy: LibraryExplorationCopy; boardCopy: LibraryModelCopy; edit: Edit;
}) {
  return <>
    <p>{view.canNext ? copy.snapshots.guide : copy.snapshots.finish}</p>
    <div className="library-snapshot-pair">
      <Lamps frame={view.current} width={view.width} slot="current" copy={copy} />
      {view.previous && <Lamps frame={view.previous} width={view.width} slot="previous" copy={copy} />}
    </div>
    <div className="library-model-actions">
      <Button id="library-exploration-next" aria-disabled={!view.canNext}
        onClick={view.canNext ? () => edit({ kind: "next" }) : undefined}>{copy.snapshots.next}</Button>
      <BoardActions canUndo={view.canUndo} copy={boardCopy} undo={() => edit({ kind: "undo" })}
        reset={() => edit({ kind: "reset" })} />
    </div>
    <SnapshotTally view={view} copy={copy.snapshots} edit={edit} />
    <p id="library-exploration-feedback" className="sr-only" role="status" aria-atomic="true">
      {copy.snapshots.number(view.current.number)}
    </p>
  </>;
}

function Tray({ view, copy, boardCopy, edit }: {
  view: TrayView; copy: LibraryExplorationCopy; boardCopy: LibraryModelCopy; edit: Edit;
}) {
  const [row, setRow] = useState("");
  const [column, setColumn] = useState("");
  const rows = Array.from({ length: view.height }, (_, index) => index + 1);
  const words = copy.tray;
  const { nextBar, feedback } = view;
  const canPlace = Boolean(row && column && nextBar);
  const message = feedback ? words.attempt(feedback.bar, feedback.row, feedback.column) + " " + words[feedback.kind]
    : nextBar ? words.next(nextBar.id) : words.complete;
  return <>
    <p>{words.guide}</p>
    <table className="library-tray-grid">
      <caption className="sr-only">{words.tray}</caption>
      <thead><tr>
        <td />
        {view.columns.map(number => <th key={number} scope="col">{number}</th>)}
      </tr></thead>
      <tbody>{rows.map(number => <tr key={number}>
        <th scope="row"><span aria-hidden="true">{number}</span><span className="sr-only">{words.rowName(number)}</span></th>
        {view.columns.map(col => {
          const state = view.cells[(number - 1) * view.width + col - 1];
          const text = state === "fixed" ? words.fixed : state ? words.placed(state) : words.empty;
          return <td key={col} data-tray-cell="" data-row={number} data-column={col} data-state={state ?? "empty"}>
            <span className="library-tray-tile" aria-hidden="true">{state === "fixed" ? "×" : state}</span>
            <span className="sr-only">{text}</span>
          </td>;
        })}
      </tr>)}</tbody>
    </table>
    <ul className="library-tray-bars" aria-label={words.pieces}>
      {view.bars.map(({ id, length }) => <li key={id} data-bar={id} data-next-bar={nextBar?.id === id ? id : undefined}>
        <span aria-hidden="true">{id}</span>
        <span className="library-tray-strip" aria-hidden="true">
          {Array.from({ length }, (_, index) => <span key={index} />)}
        </span>
        <span className="sr-only">{words.piece(id, length)}</span>
      </li>)}
    </ul>
    <div className="library-tray-select">
      <label className="wb-field">{words.row}
        <LibraryPicker caption={row ? words.rowName(Number(row)) : words.chooseRow}>
          <select id="library-tray-row" className="wb-input" value={row} disabled={!nextBar}
            onChange={event => setRow(event.target.value)}>
            <option value="">{words.chooseRow}</option>
            {rows.map(number => <option key={number} value={number}>{words.rowName(number)}</option>)}
          </select>
        </LibraryPicker>
      </label>
      <label className="wb-field">{words.column}
        <LibraryPicker caption={column || words.chooseColumn}>
          <select id="library-tray-column" className="wb-input" value={column} disabled={!nextBar}
            onChange={event => setColumn(event.target.value)}>
            <option value="">{words.chooseColumn}</option>
            {view.columns.map(number => <option key={number} value={number}>{number}</option>)}
          </select>
        </LibraryPicker>
      </label>
    </div>
    <div className="library-model-actions">
      <Button id="library-tray-place" aria-disabled={!canPlace}
        onClick={canPlace ? () => edit({ kind: "place", row: Number(row), column: Number(column) }) : undefined}>
        {words.place(nextBar?.id)}
      </Button>
      <BoardActions canUndo={view.canUndo} copy={boardCopy} undo={() => edit({ kind: "undo" })} reset={() => {
        setRow("");
        setColumn("");
        edit({ kind: "reset" });
      }} />
    </div>
    <p id="library-exploration-feedback" role="status" aria-atomic="true"
      data-result={feedback?.kind ?? (!nextBar ? "complete" : undefined)}>{message}</p>
  </>;
}

export function LibraryExplorationBoard({ view, copy, boardCopy, edit }: {
  view: ExplorationView; copy: LibraryExplorationCopy; boardCopy: LibraryModelCopy; edit: Edit;
}) {
  return <section className="library-model library-exploration" data-library-model={view.kind}
    aria-labelledby="library-exploration-heading">
    <h3 id="library-exploration-heading">{copy[view.kind].title}</h3>
    {view.kind === "snapshots" ? <Snapshots view={view} copy={copy} boardCopy={boardCopy} edit={edit} />
      : <Tray view={view} copy={copy} boardCopy={boardCopy} edit={edit} />}
  </section>;
}
