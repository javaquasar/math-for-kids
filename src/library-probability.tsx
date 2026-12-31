import { useRef } from "react";
import { libraryProbabilityWords, type LibraryProbabilityCopy } from "./content/library-probability-copy";
import type { Locale } from "./content/publication";
import {
  libraryProbabilityBatchSize, libraryProbabilityPairKey, libraryProbabilityTile, libraryProbabilityTileGlyph,
  libraryProbabilityTiles, libraryProbabilityTrialLimit, sampleLibraryProbability, viewLibraryProbability,
  type LibraryProbabilityAction, type LibraryProbabilityDraft, type LibraryProbabilityTile,
} from "./learning/library-probability";
import { LibraryPicker } from "./library-picker";
import { Button } from "./ui";
import "./library-network.css";
import "./library-probability.css";

function tileLabel(tile: LibraryProbabilityTile, copy: LibraryProbabilityCopy) {
  const { number, shape } = libraryProbabilityTile(tile);
  return number + " · " + copy.shapes[shape];
}

function TilePicker({ id, label, value, copy, update }: {
  id: string; label: string; value: LibraryProbabilityTile | null; copy: LibraryProbabilityCopy;
  update: (value: LibraryProbabilityTile | null) => void;
}) {
  return <label className="wb-field">
    {label}
    <LibraryPicker caption={value ? tileLabel(value, copy) : copy.choose}>
      <select id={id} className="wb-input" value={value ?? ""} onChange={event => {
        const current = event.currentTarget.value;
        update(libraryProbabilityTiles.find(tile => tile === current) ?? null);
      }}>
        <option value="">{copy.choose}</option>
        {libraryProbabilityTiles.map(tile => <option key={tile} value={tile}>{tileLabel(tile, copy)}</option>)}
      </select>
    </LibraryPicker>
  </label>;
}

export function LibraryProbability({ draft, locale, answerDisclosed, edit }: {
  draft: LibraryProbabilityDraft; locale: Locale; answerDisclosed: boolean; edit: (action: LibraryProbabilityAction) => void;
}) {
  const copy = libraryProbabilityWords(locale);
  const number = new Intl.NumberFormat(locale);
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 });
  const list = new Intl.ListFormat(locale);
  const view = viewLibraryProbability(draft, answerDisclosed);
  const observedPercent = view.observed && (view.observed.rounded
    ? copy.about(percent.format(view.observed.value)) : percent.format(view.observed.value));
  const last = draft.trials.last;
  const addPair = useRef<HTMLButtonElement>(null);
  const prediction = useRef<HTMLInputElement>(null);

  function draw(count: number) {
    if (view.needsPredictionCorrection) {
      edit({ kind: "savePrediction" });
      prediction.current?.focus();
      return;
    }
    // Capture the draws in the user action so retries of a saved state update reuse the same result.
    edit({ kind: "draw", trials: Array.from({ length: count }, () => sampleLibraryProbability(Math.random)) });
  }

  return <section className="library-network library-probability" aria-labelledby="library-probability-toggle">
    <h3>
      <Button id="library-probability-toggle" className="library-network-toggle" variant="secondary" aria-expanded={draft.open}
        aria-controls="library-probability-work" onClick={() => edit({ kind: draft.open ? "close" : "open" })}>
        <span>{copy.title}</span><span aria-hidden="true">{draft.open ? "−" : "+"}</span>
      </Button>
    </h3>
    <div id="library-probability-work" className="library-network-work" hidden={!draft.open}>
      {draft.open && <>
        <section className="library-network-part" aria-labelledby="library-probability-predict-title">
          <h4 id="library-probability-predict-title">{copy.predict}</h4>
          {!draft.trials.total && <>
            <p>{copy.predictNote}</p>
            <form className="library-probability-prediction-form" onSubmit={event => {
              event.preventDefault();
              edit({ kind: "savePrediction" });
            }}>
              <label className="wb-field">
                {copy.prediction}
                <input ref={prediction} id="library-probability-prediction" className="wb-input" type="text" inputMode="numeric"
                  autoComplete="off" spellCheck={false} aria-invalid={draft.predictionError || undefined}
                  aria-describedby={draft.predictionError ? "library-probability-prediction-status" : undefined}
                  value={draft.predictionInput} onChange={event => edit({ kind: "predictionInput", value: event.currentTarget.value })} />
              </label>
              <Button id="library-probability-save-prediction" type="submit" variant="secondary">{copy.save}</Button>
            </form>
          </>}
          <p id="library-probability-prediction-status" role="status" aria-atomic="true"
            data-prediction={draft.prediction ?? undefined}>
            {draft.predictionError ? copy.invalidPrediction : draft.prediction !== null
              ? copy.saved(percent.format(draft.prediction / 100)) : draft.trials.total > 0 ? copy.noPrediction : ""}
          </p>
        </section>

        <section className="library-network-part" aria-labelledby="library-probability-trials-title">
          <h4 id="library-probability-trials-title">{copy.trials}</h4>
          <p>{copy.trialNote}</p>
          <div id="library-probability-tray" role="img" aria-label={copy.tray(list.format(libraryProbabilityTiles.map(tile => tileLabel(tile, copy))))}>
            {libraryProbabilityTiles.map(tile => {
              const drawOrder = tile === last?.[0] ? 1 : tile === last?.[1] ? 2 : undefined;
              return <span key={tile} aria-hidden="true" data-tile={tile} data-draw={drawOrder}>
                <span>{libraryProbabilityTileGlyph(tile)}</span>
                <span className="library-probability-draw-order">{drawOrder === 1 ? "①" : drawOrder === 2 ? "②" : ""}</span>
              </span>;
            })}
          </div>
          <div className="library-network-actions">
            <Button id="library-probability-draw" variant="secondary" aria-disabled={!view.canDraw}
              onClick={() => { if (view.canDraw) draw(1); }}>{copy.draw}</Button>
            <Button id="library-probability-repeat" variant="secondary" aria-disabled={!view.canBatch}
              onClick={() => { if (view.canBatch) draw(libraryProbabilityBatchSize); }}>{copy.batch(libraryProbabilityBatchSize)}</Button>
          </div>
          <div className="library-probability-observations" role="status" aria-atomic="true">
            {last && <p id="library-probability-trial" data-result={view.lastWin ? "win" : "loss"}>
              {copy.last(tileLabel(last[0], copy), tileLabel(last[1], copy), view.lastWin ? copy.win : copy.loss)}
            </p>}
            <div id="library-probability-observed" data-trials={draft.trials.total} data-wins={draft.trials.wins}>
              <h5>{copy.observed}</h5>
              {observedPercent ? <>
                <p>{copy.wins(number.format(draft.trials.wins), number.format(draft.trials.total))}</p>
                <p id="library-probability-observed-percent">
                  {observedPercent}
                </p>
              </> : <p>{copy.noTrials}</p>}
            </div>
            {!view.canDraw ? <p>{copy.limit(number.format(libraryProbabilityTrialLimit))}</p>
              : !view.canBatch && <p>{copy.batchNearLimit}</p>}
          </div>
        </section>

        <section className="library-network-part" aria-labelledby="library-probability-list-title">
          <h4 id="library-probability-list-title">{copy.list}</h4>
          <p>{copy.listNote}</p>
          <div className="library-probability-pickers">
            <TilePicker id="library-probability-first" copy={copy} label={copy.first} value={draft.input[0]}
              update={tile => edit({ kind: "choose", position: 0, tile })} />
            <TilePicker id="library-probability-second" copy={copy} label={copy.second} value={draft.input[1]}
              update={tile => edit({ kind: "choose", position: 1, tile })} />
          </div>
          <div className="library-network-actions">
            <Button ref={addPair} id="library-probability-add" variant="secondary" onClick={() => edit({ kind: "add" })}>{copy.add}</Button>
            <Button id="library-probability-check" variant="secondary" onClick={() => edit({ kind: "check" })}>{copy.check}</Button>
          </div>
          <div className="library-probability-observations" role="status" aria-atomic="true">
            <p id="library-probability-tally" data-total={view.tally.total} data-wins={view.tally.wins}>
              {copy.tally(number.format(view.tally.wins), number.format(view.tally.total))}
            </p>
            <p id="library-probability-pair-status" className="library-network-feedback" data-result={view.pairResult}>
              {view.pairResult ? copy[view.pairResult] : ""}
            </p>
            {view.complete && <div>
              <p>{copy.fraction} <strong id="library-probability-fraction">{view.tally.wins}/{view.tally.total}</strong></p>
              {view.exact === undefined && <p>{copy.convert}</p>}
            </div>}
          </div>
          {view.exact !== undefined && <aside className="library-probability-comparison" aria-labelledby="library-probability-exact-title">
            <h5 id="library-probability-exact-title">{copy.exact}</h5>
            <strong id="library-probability-exact">{percent.format(view.exact)}</strong>
            {observedPercent && <p>{copy.observed} <strong id="library-probability-comparison-observed">{observedPercent}</strong></p>}
            <p>{copy.compare}</p>
          </aside>}
          <ul id="library-probability-pairs" hidden={!view.entries.length}>
            {view.entries.map(({ pair, wins }) => {
              const [first, second] = pair;
              const firstLabel = tileLabel(first, copy);
              const secondLabel = tileLabel(second, copy);
              const key = libraryProbabilityPairKey(pair);
              return <li key={key} data-first={first} data-second={second} data-result={wins ? "win" : "loss"}>
                <span>{copy.pair(firstLabel, secondLabel)}. {wins ? copy.win : copy.loss}.</span>
                <Button variant="quiet" aria-label={copy.removePair(firstLabel, secondLabel)} onClick={() => {
                  addPair.current?.focus();
                  edit({ kind: "remove", key });
                }}>{copy.remove}</Button>
              </li>;
            })}
          </ul>
        </section>
        <div className="library-network-actions">
          <Button id="library-probability-undo" variant="quiet" aria-disabled={!draft.undo.length}
            onClick={() => { if (draft.undo.length) edit({ kind: "undo" }); }}>{copy.undo}</Button>
          <Button id="library-probability-reset" variant="quiet" aria-disabled={!view.canReset}
            onClick={() => { if (view.canReset) edit({ kind: "reset" }); }}>{copy.reset}</Button>
        </div>
      </>}
    </div>
  </section>;
}
