import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { libraryGeometryWords, type LibraryGeometryCopy } from "./content/library-geometry-copy";
import type { Locale } from "./content/publication";
import { canMeasureLibraryAssembly, libraryAssemblyPieces, libraryAssemblyScale, libraryAssemblySize, libraryAssemblyTransform, libraryAssemblyView,
  libraryCentreCuts, libraryCentreSectors, libraryGeometryResult, libraryMeasurementResult,
  type LibraryGeometryAction, type LibraryGeometryDraft } from "./learning/library-geometry";
import { Button } from "./ui";
import "./library-geometry.css";

type AssemblyDraft = Extract<LibraryGeometryDraft, { kind: "assembly" }>;
type CentreDraft = Extract<LibraryGeometryDraft, { kind: "centre" }>;
type Result = ReturnType<typeof libraryGeometryResult>;
type AssemblyView = ReturnType<typeof libraryAssemblyView>;
type Edit = (action: LibraryGeometryAction) => void;

const arrows = { up: "↑", left: "←", down: "↓", right: "→" } as const;
const moves = ["up", "left", "down", "right"] as const;
const fields = ["cells", "cm"] as const;
const corners = { A: [24, 24], B: [176, 24], C: [176, 176], D: [24, 176] } as const;
const cornerLabels = { A: [13, 14], B: [187, 14], C: [187, 186], D: [13, 186] } as const;
const centre = [100, 100] as const;

function AssemblyGrid({ cut, view, gap, copy }: {
  cut: boolean; view: AssemblyView; gap: AssemblyView["overlap"]; copy: LibraryGeometryCopy;
}) {
  const size = cut ? libraryAssemblySize : 4;
  const labels = Array.from({ length: size }, (_, index) => index + 1);
  const title = cut ? copy.board : copy.source;

  return <table id={cut ? "library-geometry-grid" : "library-geometry-source"}
    className="library-geometry-grid" data-cut={cut}
    aria-describedby={cut ? "library-geometry-axes" : undefined}>
    <caption>{title}</caption>
    {cut && <thead><tr>
      <td aria-hidden="true" />
      {labels.map(column => <th scope="col" key={column} aria-label={copy.column(column)}>{column}</th>)}
    </tr></thead>}
    <tbody>{labels.map(row => <tr key={row}>
      {cut && <th scope="row" aria-label={copy.row(row)}>{row}</th>}
      {view.cells.filter(cell => cell.row === row && cell.column <= size).map(cell => {
        const occupants = cell.pieces.join("");
        const overlap = occupants === "AB";
        const missing = gap.some(point => point.row === cell.row && point.column === cell.column);
        const mark = overlap ? "×" : occupants || (missing ? "·" : "");
        const words = overlap ? copy.overlapCell : missing ? copy.gapCell : occupants ? copy.piece(occupants) : copy.emptyCell;
        return <td key={cell.column} data-row={cell.row} data-column={cell.column} data-pieces={occupants}
          data-issue={overlap ? "overlap" : missing ? "gap" : undefined}>
          <span aria-hidden="true">{mark}</span><span className="sr-only">{words}</span>
        </td>;
      })}
    </tr>)}</tbody>
  </table>;
}

function PieceControls({ draft, copy, edit, selectedPiece }: {
  draft: AssemblyDraft; copy: LibraryGeometryCopy; edit: Edit; selectedPiece: RefObject<HTMLInputElement | null>;
}) {
  const { selected } = draft;
  const placement = draft.pieces[selected];
  const move = (operation: typeof moves[number] | "rotate") => {
    if (libraryAssemblyTransform(placement, operation)) edit({ kind: "transform", piece: selected, operation });
  };

  return <div className="library-geometry-manipulate">
    <fieldset className="library-geometry-piece-picker">
      <legend>{copy.choosePiece}</legend>
      <div>
        {libraryAssemblyPieces.map(piece => <label key={piece} data-piece={piece}>
          <input ref={piece === selected ? selectedPiece : undefined} type="radio" name="library-geometry-piece"
            id={"library-geometry-piece-" + piece} checked={selected === piece} aria-label={copy.piece(piece)}
            onChange={() => edit({ kind: "selectPiece", piece })} />
          <span aria-hidden="true">{piece}</span>
        </label>)}
      </div>
    </fieldset>
    <div className="library-geometry-moves">
      {moves.map(direction => <Button key={direction} id={"library-geometry-move-" + direction}
        variant="secondary" aria-label={copy.operation[direction]} title={copy.operation[direction]}
        aria-disabled={!libraryAssemblyTransform(placement, direction)}
        onClick={() => move(direction)}>{arrows[direction]}</Button>)}
    </div>
    <Button id="library-geometry-move-rotate" variant="secondary" aria-disabled={!libraryAssemblyTransform(placement, "rotate")}
      onClick={() => move("rotate")}>
      <span aria-hidden="true">↻</span><span>{copy.operation.rotate}</span>
    </Button>
  </div>;
}

function Measurement({ draft, copy, edit }: { draft: AssemblyDraft; copy: LibraryGeometryCopy; edit: Edit }) {
  const result = libraryMeasurementResult(draft);
  return <form id="library-geometry-measurement" aria-labelledby="library-geometry-measure" onSubmit={event => {
    event.preventDefault();
    edit({ kind: "checkMeasurement" });
  }}>
    <h4 id="library-geometry-measure">{copy.measure}</h4>
    <p id="library-geometry-measure-instruction">{copy.measureInstruction(libraryAssemblyScale)}</p>
    <div className="library-geometry-fields">
      {fields.map(field => <label className="wb-field" key={field}>
        {copy.measureLabel[field]}
        <input id={"library-geometry-" + field} className="wb-input" type="text" inputMode="numeric"
          autoComplete="off" spellCheck={false} value={draft.measurement[field]}
          aria-invalid={result && result[field] !== "correct" || undefined}
          aria-describedby={result ? "library-geometry-measure-instruction library-geometry-measurement-" + field
            : "library-geometry-measure-instruction"}
          onChange={event => edit({ kind: "enterMeasurement", field, value: event.currentTarget.value })} />
      </label>)}
    </div>
    <Button id="library-geometry-measurement-check" type="submit" variant="secondary">{copy.measureCheck}</Button>
    <div id="library-geometry-measurement-feedback" role="status" aria-atomic="true"
      data-cells={result?.cells} data-cm={result?.cm}>
      {result && fields.map(field => <p id={"library-geometry-measurement-" + field} key={field}>
        {copy.measureFeedback[field][result[field]]}
      </p>)}
    </div>
  </form>;
}

function AssemblyWorkspace({ draft, copy, edit, gap }: {
  draft: AssemblyDraft; copy: LibraryGeometryCopy; edit: Edit; gap: AssemblyView["overlap"];
}) {
  const selectedPiece = useRef<HTMLInputElement>(null);
  const cutRequested = useRef(false);
  const view = libraryAssemblyView(draft.pieces);
  const active = view.placements[draft.selected];
  const overlap = view.overlap[0];

  useLayoutEffect(() => {
    if (draft.cut && cutRequested.current) {
      selectedPiece.current?.focus();
      cutRequested.current = false;
    }
  }, [draft.cut]);

  return <>
    <div className="library-geometry-assembly" data-cut={draft.cut}>
      <div className="library-geometry-board">
        <AssemblyGrid cut={draft.cut} view={view} gap={gap} copy={copy} />
        {draft.cut && <>
          <span id="library-geometry-axes" className="sr-only">{copy.axes}</span>
          <p className="library-geometry-scale">{copy.scale(libraryAssemblyScale)}</p>
        </>}
      </div>
      {draft.cut ? <PieceControls draft={draft} copy={copy} edit={edit} selectedPiece={selectedPiece} />
        : <Button id="library-geometry-cut" variant="secondary" onClick={() => {
          cutRequested.current = true;
          edit({ kind: "cut" });
        }}>{copy.cut}</Button>}
    </div>
    <div id="library-geometry-position" role="status" aria-atomic="true">
      {draft.cut && <>
        {copy.position(draft.selected, active.row, active.column, copy.orientation[active.orientation])}
        {overlap && " " + copy.overlapAt(overlap.row, overlap.column)}
      </>}
    </div>
  </>;
}

function CentreWorkspace({ draft, locale, copy, edit }: { draft: CentreDraft; locale: Locale; copy: LibraryGeometryCopy; edit: Edit }) {
  const sectors = libraryCentreSectors(draft.cuts).filter(sector => sector.complete);
  const list = new Intl.ListFormat(locale);
  const cuts = draft.cuts.map(cut => cut[0] + "–" + cut[1]);
  const label = [
    copy.square,
    cuts.length ? copy.shownCuts(list.format(cuts)) : copy.noCuts,
    sectors.length ? copy.shownTriangles(list.format(sectors.map(sector => sector.edge))) : copy.noTriangles,
  ].join(" ");

  return <div className="library-geometry-centre">
    <svg id="library-geometry-square" viewBox="0 0 200 200" role="img" aria-label={label}>
      <defs><pattern id="library-geometry-hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(22)">
        <path d="M5 0V10" />
      </pattern></defs>
      <rect x="24" y="24" width="152" height="152" rx="1" className="library-geometry-square-paper" />
      {sectors.map(sector => <polygon key={sector.edge} data-triangle={sector.edge}
        points={[centre, ...sector.corners.map(corner => corners[corner])].map(point => point.join(",")).join(" ")} />)}
      {draft.cuts.map(cut => {
        const [x, y] = corners[cut[1] as keyof typeof corners];
        return <line key={cut} data-cut={cut} x1={centre[0]} y1={centre[1]} x2={x} y2={y} />;
      })}
      <circle cx={centre[0]} cy={centre[1]} r="3.6" />
      {Object.entries(corners).map(([corner, [x, y]]) => {
        const [labelX, labelY] = cornerLabels[corner as keyof typeof corners];
        return <g key={corner}><circle cx={x} cy={y} r="3.6" /><text x={labelX} y={labelY}>{corner}</text></g>;
      })}
      <text x="100" y="116" className="library-geometry-centre-label">O</text>
    </svg>
    <fieldset className="library-geometry-spokes">
      <legend>{copy.cuts}</legend>
      <div>
        {libraryCentreCuts.map(cut => <Button key={cut} id={"library-geometry-cut-" + cut}
          variant="secondary" aria-label={copy.spoke(cut[1])} aria-pressed={draft.cuts.includes(cut)}
          onClick={() => edit({ kind: "toggleCut", cut })}>
          <span aria-hidden="true">{cut[0]}–{cut[1]}</span>
        </Button>)}
      </div>
    </fieldset>
  </div>;
}

function resultMessage(result: Result, copy: LibraryGeometryCopy) {
  switch (result?.kind) {
    case "uncut": case "square": case "rectangle": return copy.assemblyFeedback[result.kind];
    case "overlap": return copy.overlapAt(result.cells[0].row, result.cells[0].column);
    case "gap": return copy.gapAt(result.cells[0].row, result.cells[0].column);
    case "complete-cuts": return copy.completed;
    case "incomplete-cuts": return result.conflict === "centre-on-edge" ? copy.diagonal : copy.unfinished;
    default: return "";
  }
}

export function LibraryGeometry({ draft, locale, edit }: { draft: LibraryGeometryDraft; locale: Locale; edit: Edit }) {
  const copy = libraryGeometryWords(locale);
  const [notice, setNotice] = useState<"undone" | "cleared">();
  const result = libraryGeometryResult(draft);
  const canUndo = draft.undo.length > 0;
  const canClear = draft.checked || (draft.kind === "assembly" ? draft.cut : draft.cuts.length > 0);

  function act(action: LibraryGeometryAction) {
    setNotice(action.kind === "undo" ? "undone" : action.kind === "clear" ? "cleared" : undefined);
    edit(action);
  }

  return <section className="library-geometry" aria-labelledby="library-geometry-toggle">
    <h3>
      <Button id="library-geometry-toggle" variant="secondary" aria-expanded={draft.open}
        aria-controls={draft.open ? "library-geometry-work" : undefined}
        onClick={() => act({ kind: draft.open ? "close" : "open" })}>
        <span>{copy.title[draft.kind]}</span><span aria-hidden="true">{draft.open ? "−" : "+"}</span>
      </Button>
    </h3>
    {draft.open && <div id="library-geometry-work" data-model={draft.kind}>
      <p>{copy.instructions[draft.kind]}</p>
      {draft.kind === "assembly" ? <AssemblyWorkspace draft={draft} copy={copy} edit={act} gap={result?.kind === "gap" ? result.cells : []} />
        : <CentreWorkspace draft={draft} locale={locale} copy={copy} edit={act} />}
      <div className="library-geometry-actions">
        <Button id="library-geometry-check" variant="secondary" onClick={() => act({ kind: "check" })}>{copy.check}</Button>
        <Button id="library-geometry-undo" variant="quiet" aria-disabled={!canUndo} onClick={() => {
          if (canUndo) act({ kind: "undo" });
        }}>{copy.undo}</Button>
        <Button id="library-geometry-clear" variant="quiet" aria-disabled={!canClear} onClick={() => {
          if (canClear) act({ kind: "clear" });
        }}>{copy.clear}</Button>
      </div>
      <div id="library-geometry-feedback" role="status" aria-atomic="true"
        data-result={result?.kind} data-conflict={result?.kind === "incomplete-cuts" ? result.conflict : undefined}>
        {result ? resultMessage(result, copy) : notice ? copy[notice] : ""}
        {result?.kind === "complete-cuts" && <p>{copy.reflection}</p>}
      </div>
      {draft.kind === "assembly" && canMeasureLibraryAssembly(draft) && <Measurement draft={draft} copy={copy} edit={act} />}
    </div>}
  </section>;
}
