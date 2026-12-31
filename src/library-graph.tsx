import { useRef, type CSSProperties } from "react";
import { libraryGraphWords } from "./content/library-graph-copy";
import type { Locale } from "./content/publication";
import {
  libraryGraphExplanationLimit, libraryGraphMarkers, viewLibraryGraph,
  type LibraryGraphAction, type LibraryGraphDraft, type LibraryGraphMarker,
} from "./learning/library-graph";
import { Button } from "./ui";
import "./library-network.css";

const markerPoints = {
  A: [50, 10], B: [76, 19], C: [90, 43], D: [85, 70], E: [64, 88],
  F: [36, 88], G: [15, 70], H: [10, 43], I: [24, 19],
} satisfies Record<LibraryGraphMarker, [number, number]>;

export function LibraryGraph({ draft, locale, edit }: {
  draft: LibraryGraphDraft; locale: Locale; edit: (action: LibraryGraphAction) => void;
}) {
  const copy = libraryGraphWords(locale);
  const { degrees, isolated, evenCount, result, canReset } = viewLibraryGraph(draft);
  const board = useRef<HTMLDivElement>(null);
  const feedback = draft.notice ? copy[draft.notice] : result === "isolated"
    ? copy.isolated(new Intl.ListFormat(locale).format(isolated))
    : result === "minimum" ? copy.minimum : result === "too-few" ? copy.tooFew : result === "too-many" ? copy.tooMany : "";

  return <section className="library-network" aria-labelledby="library-graph-toggle">
    <h3>
      <Button id="library-graph-toggle" className="library-network-toggle" variant="secondary" aria-expanded={draft.open}
        aria-controls="library-graph-work" onClick={() => edit({ kind: draft.open ? "close" : "open" })}>
        <span>{copy.title}</span><span aria-hidden="true">{draft.open ? "−" : "+"}</span>
      </Button>
    </h3>
    <div id="library-graph-work" className="library-network-work" hidden={!draft.open}>
      {draft.open && <>
        <p>{copy.instructions}</p>
        <div ref={board} className="library-graph-board" role="group" aria-label={copy.board} onKeyDown={event => {
          if (event.key === "Escape" && draft.selected) {
            event.preventDefault();
            edit({ kind: "cancel" });
          }
        }}>
          <svg className="library-graph-lines" viewBox="0 0 100 100" aria-hidden="true">
            {draft.edges.map(([first, second]) => {
              const [x1, y1] = markerPoints[first];
              const [x2, y2] = markerPoints[second];
              return <line key={first + second} data-edge={first + "-" + second} x1={x1} y1={y1} x2={x2} y2={y2}
                strokeWidth="2" vectorEffect="non-scaling-stroke" />;
            })}
          </svg>
          {libraryGraphMarkers.map(marker => <Button key={marker} id={"library-graph-marker-" + marker} variant="quiet"
            className="library-graph-marker" aria-label={copy.marker(marker, degrees[marker])}
            aria-pressed={draft.selected === marker} data-degree={degrees[marker]} onClick={() => edit({ kind: "select", marker })}
            style={{ "--marker-x": markerPoints[marker][0] + "%", "--marker-y": markerPoints[marker][1] + "%" } as CSSProperties}>
            <span aria-hidden="true">{marker}</span>
          </Button>)}
        </div>
        <div role="status" aria-atomic="true">
          <p id="library-graph-even-count" data-count={evenCount}>{copy.evenCount(evenCount)}</p>
          {draft.selected && <p>{copy.selected(draft.selected)}</p>}
        </div>
        {draft.selected && <Button variant="quiet" onClick={() => {
          board.current?.querySelector<HTMLButtonElement>("#library-graph-marker-" + draft.selected)?.focus();
          edit({ kind: "cancel" });
        }}>{copy.cancel}</Button>}
        <section className="library-network-part" aria-labelledby="library-graph-counts-title">
          <h4 id="library-graph-counts-title">{copy.counts}</h4>
          <dl className="library-graph-degrees">
            {libraryGraphMarkers.map(marker => <div key={marker}>
              <dt>{marker}</dt><dd>{degrees[marker]}</dd>
            </div>)}
          </dl>
        </section>
        <section className="library-network-part" aria-labelledby="library-graph-edges-title">
          <h4 id="library-graph-edges-title">{copy.edges}</h4>
          {draft.edges.length === 0 && <p>{copy.noPaths}</p>}
          <ul id="library-graph-edges" className="library-network-actions" hidden={draft.edges.length === 0}>
            {draft.edges.map(edge => {
              const [first, second] = edge;
              const key = first + "-" + second;
              return <li key={key} data-edge={key}>
                <Button id={"library-graph-remove-" + key} variant="quiet" onClick={() => {
                  board.current?.querySelector<HTMLButtonElement>("#library-graph-marker-" + first)?.focus();
                  edit({ kind: "remove", edge });
                }}>{copy.remove(first, second)}</Button>
              </li>;
            })}
          </ul>
        </section>
        <div className="library-network-actions">
          <Button id="library-graph-check" variant="secondary" onClick={() => edit({ kind: "check" })}>{copy.check}</Button>
          <Button id="library-graph-undo" variant="quiet" aria-disabled={!draft.undo.length}
            onClick={() => { if (draft.undo.length) edit({ kind: "undo" }); }}>{copy.undo}</Button>
          <Button id="library-graph-reset" variant="quiet" aria-disabled={!canReset}
            onClick={() => { if (canReset) edit({ kind: "reset" }); }}>{copy.reset}</Button>
        </div>
        <p id="library-graph-feedback" className="library-network-feedback" role="status" aria-atomic="true"
          data-result={draft.notice ? undefined : result} data-notice={draft.notice}>{feedback}</p>

        <section className="library-network-part library-graph-explanation" aria-labelledby="library-graph-explanation-title">
          <h4 id="library-graph-explanation-title">{copy.explanation}</h4>
          <p id="library-graph-explanation-prompt">{copy.prompt}</p>
          <label className="wb-field">
            {copy.note}
            <textarea id="library-graph-explanation" className="wb-input" rows={3} maxLength={libraryGraphExplanationLimit}
              aria-describedby="library-graph-explanation-prompt" value={draft.explanations[locale] ?? ""}
              onChange={event => edit({ kind: "explain", locale, value: event.currentTarget.value })} />
          </label>
        </section>
      </>}
    </div>
  </section>;
}
