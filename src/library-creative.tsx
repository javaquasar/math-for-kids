import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { libraryCreativeWords, type LibraryCreativeWords } from "./content/library-creative-copy";
import type { Locale } from "./content/publication";
import { useSaved } from "./learner";
import {
  blankCreativeCuts, blankCreativeGame, blankCreativeTiles, creativeTileExplanation,
  editCreativeCuts, editCreativeGame, editCreativeTiles, viewCreativeCuts, viewCreativeGame, viewCreativeTiles,
  type CreativeCutsAction, type CreativeGameAction, type CreativeTilesAction,
} from "./learning/library-creative";
import { libraryCoordinates } from "./math/library-model";
import { Button } from "./ui";
import "./library-creative.css";

export const creativeActivities = ["cuts", "game", "tiles"] as const;
export type CreativeActivity = typeof creativeActivities[number];
export type CreativePlace = { open: boolean; activity: CreativeActivity };

const initialGameCount = viewCreativeGame(blankCreativeGame).remaining;
type Words = LibraryCreativeWords;
type BoardSlot = "cut" | "start" | "target" | "tiles";

function CreativeBoard({ cells, width, slot, copy, label, active, selected, edges = [], edit }: {
  cells: readonly boolean[]; width: number; slot: BoardSlot; copy: Words; label: string;
  active?: boolean; selected?: number | null; edges?: readonly { first: number; second: number }[];
  edit?: (index: number) => void;
}) {
  return <div role="group" aria-label={label} className="creative-board" data-creative-board={slot}
    style={{ "--creative-columns": width } as CSSProperties}>
    {cells.map((filled, index) => {
      const { row, column } = libraryCoordinates(width, index);
      const pressed = slot === "tiles" ? selected === index : filled;
      const state = slot === "cut" ? (filled ? copy.cuts.chosen : copy.cuts.other) : filled ? copy.filled : copy.empty;
      const attrs = {
        className: "creative-cell",
        "aria-label": copy.position(row, column) + ", " + state + (slot === "tiles" && pressed ? ", " + copy.selected : ""),
        "data-cell": index + 1,
        "data-state": filled ? "filled" : "empty",
        "data-row": row,
        "data-column": column,
      };
      const marks = <>
        <span className="creative-cell-mark" aria-hidden="true">{slot === "cut" ? (filled ? "●" : "○") : filled ? "◆" : ""}</span>
        {edges.filter(edge => edge.first === index).map(({ second }) =>
          <span key={second} className="creative-edge" data-edge={second === index + 1 ? "right" : "bottom"} aria-hidden="true" />)}
      </>;
      return edit ? <button key={index} {...attrs} type="button" aria-pressed={pressed} aria-disabled={active === false || undefined}
        onClick={active === false ? undefined : () => edit(index)}>{marks}</button>
        : <span key={index} {...attrs} role="img">{marks}</span>;
    })}
  </div>;
}

function Why({ copy, shown, onClick, children, disabled }: {
  copy: Words; shown: boolean; onClick: () => void; children: ReactNode; disabled?: boolean;
}) {
  return <>
    <Button id="creative-why" variant="secondary" aria-expanded={shown} aria-disabled={disabled || undefined}
      aria-controls={shown ? "creative-explanation" : undefined} onClick={disabled ? undefined : onClick}>
      {shown ? copy.hide : copy.why}
    </Button>
    {shown && <div id="creative-explanation" className="creative-explanation">{children}</div>}
  </>;
}

function Cuts({ copy }: { copy: Words }) {
  const [draft, save] = useSaved("library-v1/creative/cuts", blankCreativeCuts);
  const [why, setWhy] = useState(false);
  const view = viewCreativeCuts(draft);
  const words = copy.cuts;
  const { feedback } = view;
  const valid = feedback?.kind === "valid" ? feedback : undefined;
  const message = feedback?.kind === "valid" ? words.valid(feedback.length)
    : feedback?.kind === "count" ? words.wrongCount(view.requiredCount) : feedback ? words[feedback.kind] : "";
  function edit(action: CreativeCutsAction) {
    setWhy(false);
    save(old => editCreativeCuts(old, action));
  }
  return <div className="creative-work" data-creative-lab="cuts">
    <p>{words.guide(view.requiredCount)}</p>
    <div className="creative-board-panel">
      <CreativeBoard label={words.board} copy={copy} width={view.width} slot="cut" cells={view.cells} edges={valid?.edges}
        edit={index => edit({ kind: "cell", index })} />
      <p className="creative-meter" id="creative-cut-count">{words.count(view.selectedCount, view.requiredCount)}</p>
    </div>
    <div className="creative-actions">
      <Button id="creative-check" onClick={() => edit({ kind: "check" })}>{words.check}</Button>
      <Button id="creative-undo" variant="secondary" aria-disabled={!view.canUndo}
        onClick={view.canUndo ? () => edit({ kind: "undo" }) : undefined}>{copy.undo}</Button>
      <Button id="creative-reset" variant="quiet" onClick={() => edit({ kind: "reset" })}>{words.reset}</Button>
    </div>
    <p className="creative-feedback" id="creative-feedback" role="status" aria-atomic="true"
      data-result={feedback?.kind}>{message}</p>
    {view.best !== null && <p className="creative-best" id="creative-best">{words.best(view.best)}</p>}
    <Why copy={copy} shown={why} onClick={() => setWhy(open => !open)}>
      {why && words.proof.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    </Why>
  </div>;
}

function Game({ copy }: { copy: Words }) {
  const [draft, save] = useSaved("library-v1/creative/game", blankCreativeGame);
  const [why, setWhy] = useState(false);
  const requested = useRef<number | null>(null);
  const moves = useRef<HTMLDivElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  const view = viewCreativeGame(draft);
  const words = copy.game;
  const last = view.history.at(-1);
  const message = view.winner === "learner" ? words.won : view.winner === "computer" ? words.lost
    : last?.actor === "computer" ? words.played(last.taken, view.remaining) : words.ready;

  useLayoutEffect(() => {
    const taken = requested.current;
    requested.current = null;
    if (taken === null || view.choices.includes(taken)) return;
    (moves.current?.querySelector("button") ?? status.current)?.focus();
  }, [view.choices]);

  function edit(action: CreativeGameAction) {
    setWhy(false);
    save(old => editCreativeGame(old, action));
  }
  return <div className="creative-work" data-creative-lab="game">
    <p>{words.guide(initialGameCount)}</p>
    <div className="creative-counter-board">
      <div className="creative-counters" aria-hidden="true">
        {Array.from({ length: view.remaining }, (_, index) => <span key={index} />)}
      </div>
      <p className="creative-meter" id="creative-remaining">{words.remaining(view.remaining)}</p>
    </div>
    <div className="creative-actions" ref={moves}>
      {view.choices.map(count => <Button key={count} data-take={count} onClick={() => {
        requested.current = count;
        edit({ kind: "take", count });
      }}>{words.take(count)}</Button>)}
    </div>
    <p className="creative-feedback" id="creative-feedback" role="status" aria-atomic="true" tabIndex={-1}
      ref={status} data-result={view.winner ?? undefined}>{message}</p>
    <div className="creative-actions">
      <Button id="creative-undo" variant="secondary" aria-disabled={!view.canUndo}
        onClick={view.canUndo ? () => edit({ kind: "undo" }) : undefined}>{words.undo}</Button>
      <Button id="creative-replay" variant="quiet" onClick={() => edit({ kind: "replay" })}>{words.replay}</Button>
    </div>
    <Why copy={copy} shown={why} onClick={() => setWhy(open => !open)}>
      {why && <><h4>{words.opening}</h4><p>{words.openingProof}</p>
        <h4>{words.reply}</h4><p>{words.replyProof}</p></>}
    </Why>
    {view.history.length > 0 && <div className="creative-game-history">
      <h4 id="creative-history-heading">{words.history}</h4>
      <ol aria-labelledby="creative-history-heading" id="creative-history">
        {view.history.map(({ actor, taken, remaining }, index) => <li key={index} data-actor={actor}>
          {words.turn(actor, taken, remaining)}
        </li>)}
      </ol>
    </div>}
  </div>;
}

function Tiles({ copy }: { copy: Words }) {
  const [draft, save] = useSaved("library-v1/creative/tiles", blankCreativeTiles);
  const [why, setWhy] = useState(false);
  const boardHeading = useRef<HTMLHeadingElement>(null);
  const moveFocus = useRef(false);
  const view = viewCreativeTiles(draft);
  const words = copy.tiles;
  const design = view.phase === "design";
  const explanation = why ? creativeTileExplanation(draft) : null;
  const message = view.feedback === "count" ? words.wrongCount(view.requiredCount) : view.feedback === "same-target" ? words.same
    : view.reached ? words.reached : "";

  useLayoutEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    boardHeading.current?.focus();
  }, [view.phase]);

  function edit(action: CreativeTilesAction) {
    setWhy(false);
    if (action.kind === "lock" || action.kind === "edit-target") moveFocus.current = true;
    save(old => editCreativeTiles(old, action));
  }
  return <div className="creative-work" data-creative-lab="tiles" data-phase={view.phase} onKeyDown={event => {
    if (event.key === "Escape" && view.selected !== null) {
      event.preventDefault();
      edit({ kind: "cell", index: view.selected });
    }
  }}>
    <p>{design ? words.design(view.requiredCount) : words.move}</p>
    <div className="creative-board-pair">
      <div className="creative-board-panel">
        <h4 ref={design ? undefined : boardHeading} tabIndex={design ? undefined : -1}>{design ? words.start : words.board}</h4>
        <CreativeBoard copy={copy} width={view.width} cells={design ? view.start : view.cells}
          label={design ? words.start : words.board} slot={design ? "start" : "tiles"} selected={view.selected}
          active={!view.reached} edit={design ? undefined : index => edit({ kind: "cell", index })} />
      </div>
      <div className="creative-board-panel creative-board-target">
        <h4 ref={design ? boardHeading : undefined} tabIndex={design ? -1 : undefined}>{words.target}</h4>
        <CreativeBoard copy={copy} slot="target" width={view.width} cells={view.target} label={words.target}
          edit={design ? index => edit({ kind: "cell", index }) : undefined} />
      </div>
    </div>
    <p className="creative-meter" id={design ? "creative-target-count" : "creative-moves"}>
      {design ? words.count(view.targetCount, view.requiredCount) : words.moves(view.moves)}
    </p>
    <div className="creative-actions">
      {design ? <Button id="creative-lock" onClick={() => edit({ kind: "lock" })}>{words.lock}</Button> : <>
        <Button id="creative-undo" variant="secondary" aria-disabled={!view.canUndo}
          onClick={view.canUndo ? () => edit({ kind: "undo" }) : undefined}>{copy.undo}</Button>
        <Button id="creative-retry" variant="secondary" onClick={() => edit({ kind: "retry" })}>{words.retry}</Button>
        <Button id="creative-edit-target" variant="quiet" onClick={() => edit({ kind: "edit-target" })}>{words.edit}</Button>
      </>}
    </div>
    <p className="creative-feedback" id="creative-feedback" role="status" aria-atomic="true"
      data-result={view.feedback ?? (view.reached ? "reached" : undefined)}>{message}</p>
    <Why copy={copy} shown={Boolean(explanation)} onClick={() => setWhy(open => !open)} disabled={!view.reached}>
      {explanation && <><p><strong>{words.minimum(explanation.minimum)}</strong></p><p>{words.proof}</p>
        <p>{explanation.isShortest ? words.shortest : words.longer}</p></>}
    </Why>
  </div>;
}

export function LibraryCreative({ locale, activity, select, back }: {
  locale: Locale; activity: CreativeActivity; select: (activity: CreativeActivity) => void; back: () => void;
}) {
  const copy = libraryCreativeWords(locale);
  const Lab = activity === "cuts" ? Cuts : activity === "game" ? Game : Tiles;
  return <section className="library-creative" aria-labelledby="library-creative-heading">
    <div className="library-section-header">
      <h2 id="library-creative-heading" tabIndex={-1}>{copy.title}</h2>
      <Button id="library-creative-back" variant="quiet" onClick={back}><span aria-hidden="true">←</span> {copy.back}</Button>
    </div>
    <nav className="creative-choices" aria-label={copy.choose}>
      {creativeActivities.map(id => <Button key={id} id={"library-creative-choice-" + id} variant="secondary"
        aria-current={id === activity || undefined} onClick={() => select(id)}>{copy[id].title}</Button>)}
    </nav>
    <section className="creative-lab" data-creative-activity={activity} aria-labelledby="library-creative-lab-heading">
      <h3 id="library-creative-lab-heading" tabIndex={-1}>{copy[activity].title}</h3>
      <Lab key={locale} copy={copy} />
    </section>
  </section>;
}
