import { Fragment, useLayoutEffect, useRef, type CSSProperties } from "react";
import { geometryCases, geometryWords } from "./content/puzzle-geometry";
import { useLanguage } from "./language";
import { useSaved } from "./learner";
import { editGeometry, geometryView, initialGeometry, type GeometryAction } from "./learning/puzzle-geometry";
import { pieceIds, type boardLayout, type PieceId } from "./math/puzzle-geometry";
import { PuzzleCaseNav, puzzleQuestionId, puzzlesStorage, usePuzzleCase } from "./puzzle-cases";
import { Button } from "./ui";
import { PuzzleResponse } from "./puzzle-response";
import "./puzzle-geometry.css";

type Item = (typeof geometryCases)[number];
type Words = ReturnType<typeof geometryWords>;
type Board = ReturnType<typeof boardLayout>;
type Square = Board["cells"][number];
type View = ReturnType<typeof geometryView>;
const squareId = (board: string, key: string) => `geometry-${board}-${key}`;

export function GeometryPuzzles() {
  const nav = usePuzzleCase<Item>("geometry", geometryCases);
  return <>
    <PuzzleCaseNav {...nav} />
    <GeometryActivity key={nav.item.id} item={nav.item} />
  </>;
}

function GeometryActivity({ item }: { item: Item }) {
  const { locale } = useLanguage();
  const copy = geometryWords(locale);
  const [draft, save] = useSaved(`${puzzlesStorage}/geometry/${item.id}`, initialGeometry);
  const view = geometryView(item, draft);
  const hasCut = view.pieces !== null;
  const prompt = copy.cases[item.id];
  const actionFocus = useRef<{ id: string; from: Element | null } | null>(null);

  useLayoutEffect(() => {
    const focus = actionFocus.current;
    actionFocus.current = null;
    if (focus && (document.activeElement === focus.from || document.activeElement === document.body)) {
      document.getElementById(focus.id)?.focus();
    }
  }, [draft]);

  function act(action: GeometryAction, focus?: string) {
    actionFocus.current = focus ? { id: focus, from: document.activeElement } : null;
    save(previous => editGeometry(item, previous, action));
  }

  const cutErrors = { empty: copy.cutEmpty, split: copy.cutSplit, invalid: copy.cutInvalid };
  const result = resultCopy(view, copy);
  const firstSource = view.source.cells.find(square => square.inside);
  const initialTarget = firstSource ? squareId("source", firstSource.key) : puzzleQuestionId;
  const unplaced = pieceIds.find(id => !draft.placements[id]);
  const editTarget = view.result?.kind === "pendingPreview" ? "geometry-place" : hasCut ?
    `geometry-piece-${draft.placements[draft.selected] ? unplaced ?? draft.selected : draft.selected}` :
    draft.marks.length ? squareId("source", draft.marks[0]) : initialTarget;

  return <section className="dw-puzzle puzzle-activity geometry-activity" data-case={item.id} aria-labelledby={puzzleQuestionId}>
    <h2 id={puzzleQuestionId} tabIndex={-1}>{prompt.title}</h2>
    {!view.done && <>
      <p>{copy.goal}</p>
      {!hasCut && <p>{copy.mark}</p>}
    </>}
    {!view.done && <div className="geometry-panels">
      <section className="geometry-panel" aria-labelledby="geometry-source-title">
        <h3 id="geometry-source-title">{copy.source}</h3>
        <GeometryBoard name="source" label={copy.source} board={view.source} copy={copy}
          mode={hasCut ? undefined : "mark"} onSquare={square => act({ kind: "mark", key: square.key })} />
        <div className="geometry-actions">
          {hasCut ?
            <Button id="geometry-undo" variant="secondary" onClick={() => act({ kind: "undo" }, puzzleQuestionId)}>{copy.undo}</Button> :
            <>
              <Button id="geometry-cut" onClick={() => act({ kind: "cut" }, "geometry-piece-1")}>{copy.cut}</Button>
              <Button id="geometry-clear" variant="quiet" disabled={!draft.marks.length}
                onClick={() => act({ kind: "clear" }, puzzleQuestionId)}>{copy.clear}</Button>
            </>}
        </div>
        <p className="geometry-notice" role="status">{view.cutError ? cutErrors[view.cutError] : view.impossible ? copy.impossible : ""}</p>
      </section>
      <section className="geometry-panel" aria-labelledby="geometry-target-title">
        <h3 id="geometry-target-title">{hasCut ? copy.work : copy.target}</h3>
        {view.selectedShape && <>
          <div className="geometry-actions" role="group" aria-label={copy.choose}>
            {pieceIds.map(id => <Button key={id} id={`geometry-piece-${id}`} variant="secondary"
              data-piece={id} data-placed={Boolean(draft.placements[id])}
              aria-label={draft.placements[id] ? `${copy.piece(id)}, ${copy.placed}` : undefined}
              aria-pressed={draft.selected === id} onClick={() => act({ kind: "select", id })}>
              {copy.piece(id)}
              {draft.placements[id] && <span aria-hidden="true"> ✓</span>}
            </Button>)}
          </div>
          <div className="geometry-piece-tray">
            <GeometryBoard small name="piece" label={copy.shape(draft.selected, draft.rotations[draft.selected])}
              board={view.selectedShape} copy={copy} />
            <Button id="geometry-turn" variant="secondary" onClick={() => act({ kind: "turn" })}>
              <span aria-hidden="true">↻</span> {copy.rotate}
            </Button>
          </div>
          <p className="geometry-help">{copy.chooseSpot} {copy.anchorHelp}</p>
        </>}
        <GeometryBoard name="target" label={hasCut ? copy.work : copy.target} board={view.target} copy={copy}
          mode={hasCut ? "anchor" : undefined} onSquare={square => act({ kind: "anchor", cell: square.position })}
          previewPiece={draft.selected} />
        {hasCut && <>
          <p className="geometry-notice geometry-help" role="status">
            {draft.anchor && (view.previewConflict ? copy.previewConflict : copy.previewReady)}
          </p>
          <div className="geometry-actions">
            <Button id="geometry-place" disabled={!draft.anchor}
              onClick={() => act({ kind: "place" }, `geometry-piece-${draft.selected}`)}>{copy.place}</Button>
            {draft.anchor && <Button id="geometry-cancel" variant="secondary"
              onClick={() => act({ kind: "cancel" }, `geometry-piece-${draft.selected}`)}>{copy.cancel}</Button>}
            <Button id="geometry-remove" variant="quiet" disabled={!draft.placements[draft.selected]}
              onClick={() => act({ kind: "remove" }, `geometry-piece-${draft.selected}`)}>{copy.remove}</Button>
          </div>
        </>}
      </section>
    </div>}
    <PuzzleResponse idPrefix="geometry"
      result={view.result?.kind ?? null} feedback={result} done={view.done} hint={prompt.hint}
      hintOpen={draft.hint} onHint={() => act({ kind: "hint" })} onCheck={() => act({ kind: "check" })}
      onReveal={() => act({ kind: "show" })} workedTitle={copy.worked}
      editTarget={editTarget} initialTarget={initialTarget} onRestart={() => act({ kind: "retry" })}>
      {view.worked ? <WorkedGeometry solution={view.worked} copy={copy} /> : <p>{copy.unavailable}</p>}
    </PuzzleResponse>
  </section>;
}

function resultCopy({ result }: View, copy: Words) {
  if (!result) return "";
  if (result.kind !== "revise") return copy[result.kind];
  return [
    result.missing ? copy.unplaced : "",
    result.outside ? copy.outside(result.outside) : "",
    result.overlap ? copy.overlap(result.overlap) : "",
    result.gaps ? copy.gaps(result.gaps) : "",
  ].filter(Boolean).join(" ");
}

function pieceCopy(square: Square, copy: Words) {
  return square.pieces.length ? square.pieces.map(copy.piece).join(" + ") : copy.empty;
}

function squareCopy(square: Square, copy: Words, previewPiece?: PieceId) {
  return [
    copy.cell(square.row, square.column),
    square.inside ? copy.inTarget : copy.outTarget,
    pieceCopy(square, copy),
    square.preview && previewPiece ? `${copy.preview} ${copy.piece(previewPiece)}` : "",
    square.anchor ? copy.anchor : "",
  ].filter(Boolean).join(", ");
}

function GeometryBoard({ board, name, label, copy, mode, onSquare, previewPiece, small }: {
  board: Board; name: string; label: string; copy: Words; mode?: "mark" | "anchor";
  onSquare?: (square: Square) => void; previewPiece?: PieceId; small?: boolean;
}) {
  const description = mode ? label : [label, ...board.cells.filter(square => square.inside).map(square =>
    [copy.cell(square.row, square.column), square.pieces.length ? pieceCopy(square, copy) : "",
      square.anchor ? copy.anchor : ""].filter(Boolean).join(", "))].join(". ");
  return <div className="geometry-board" data-board={name} data-small={small || undefined}
    role={mode ? "group" : "img"} aria-label={description}
    style={{ "--geometry-columns": board.columns } as CSSProperties}>
    {!small && <>
      <span aria-hidden="true" />
      {board.columnLabels.map(number => <span className="geometry-axis" aria-hidden="true" key={number}>{number}</span>)}
    </>}
    {board.cells.map(square => {
      const interactive = mode === "anchor" || (mode === "mark" && square.inside);
      const tile = {
        className: "geometry-cell",
        "data-cell": square.key,
        "data-inside": square.inside,
        "data-piece": square.pieces[0],
        "data-preview": square.preview || undefined,
        "data-overlap": square.pieces.length > 1 || undefined,
        "data-anchor": square.anchor || undefined,
      };
      const contents = <span aria-hidden="true">
        {square.pieces.join("+")}
        {square.preview && <small className="geometry-preview-marker">{previewPiece}</small>}
        {square.anchor && <small className="geometry-anchor-marker">•</small>}
      </span>;
      return <Fragment key={square.key}>
        {!small && square.column === 1 && <span className="geometry-axis" aria-hidden="true">{square.row}</span>}
        {interactive ? <button {...tile} id={squareId(name, square.key)} type="button" onClick={() => onSquare?.(square)}
          aria-pressed={mode === "mark" ? square.pieces.length > 0 : square.anchor}
          aria-label={mode === "mark" ? copy.cell(square.row, square.column) : squareCopy(square, copy, previewPiece)}>
          {contents}
        </button> : <span {...tile} aria-hidden="true">{contents}</span>}
      </Fragment>;
    })}
  </div>;
}

function WorkedGeometry({ solution, copy }: { solution: NonNullable<View["worked"]>; copy: Words }) {
  return <>
    <p>{solution.alternate ? copy.otherCut : copy.useCut}</p>
    <div className="geometry-panels">
      <div className="geometry-panel">
        <h4>{copy.cutExample}</h4>
        <GeometryBoard name="worked-source" label={copy.cutExample} board={solution.source} copy={copy} />
      </div>
      <div className="geometry-panel">
        <h4>{copy.builtExample}</h4>
        <GeometryBoard name="worked-target" label={copy.builtExample} board={solution.target} copy={copy} />
      </div>
    </div>
    <ol className="geometry-steps">{pieceIds.map(id => {
      const placement = solution.placements[id];
      if (!placement) return null;
      const anchor = solution.target.cells.find(square => square.position[0] === placement.anchor[0] &&
        square.position[1] === placement.anchor[1]);
      return anchor && <li key={id}>{copy.instruction(id, placement.turns, copy.cell(anchor.row, anchor.column))}</li>;
    })}</ol>
    <p>{copy.finish}</p>
  </>;
}
