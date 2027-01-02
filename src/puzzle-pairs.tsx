import { useRef } from "react";
import { useLanguage } from "./language";
import { useSaved } from "./learner";
import { pairCases, pairWords, type PairCase } from "./content/puzzle-pairs";
import { editPairs, pairDraft, pairView, type PairAction } from "./learning/puzzle-pairs";
import { pairKey, type Pair, type PairMode } from "./math/puzzle-pairs";
import { PuzzleCaseNav, puzzleQuestionId, puzzlesStorage, usePuzzleCase } from "./puzzle-cases";
import { PuzzleResponse } from "./puzzle-response";
import { Button } from "./ui";
import "./puzzle-pairs.css";

const modes: readonly PairMode[] = ["ordered", "unordered"];
const topic = "combinations";

export function PairsPuzzle() {
  const position = usePuzzleCase<PairCase>(topic, pairCases);
  return <>
    <PuzzleCaseNav {...position} />
    <PairExercise key={position.item.id} item={position.item} />
  </>;
}

function PairExercise({ item }: { item: PairCase }) {
  const { locale } = useLanguage();
  const copy = pairWords(locale);
  const edition = item.editions[locale];
  const [draft, save] = useSaved(`${puzzlesStorage}/${topic}/${item.id}`, pairDraft);
  const ids = item.objects.map(object => object.id);
  const { current, done, families, comparison, canSwap } = pairView(ids, draft);
  const ordered = draft.mode === "ordered";
  const labels = ordered ? edition.roles : [copy.first, copy.second];
  const add = useRef<HTMLButtonElement>(null);

  function act(action: PairAction) {
    save(old => editPairs(ids, old, action));
  }

  function name(id: string) {
    return item.objects.find(object => object.id === id)?.name[locale] ?? "";
  }

  function token(id: string) {
    const object = item.objects.find(object => object.id === id);
    return object && <span className="pairs-token"><span aria-hidden="true">{object.icon}</span>{object.name[locale]}</span>;
  }

  function pair([left, right]: Pair) {
    return <span className="pairs-pair">
      <span>{ordered && <small>{edition.roles[0]}</small>}{token(left)}</span>
      <span aria-hidden="true">{ordered ? "→" : "+"}</span>
      <span>{ordered && <small>{edition.roles[1]}</small>}{token(right)}</span>
    </span>;
  }

  const notice = current.notice === "duplicate" ? copy[ordered ? "orderedDuplicate" : "unorderedDuplicate"]
    : current.notice === "swapped" ? copy[ordered ? "orderedSwap" : "unorderedSwap"]
    : current.notice ? copy[current.notice] : "";

  return <section className="dw-puzzle puzzle-activity pairs-puzzle" aria-labelledby={puzzleQuestionId}>
    <h2 id={puzzleQuestionId} tabIndex={-1}>{edition.title}</h2>
    <p>{edition.prompt}</p>
    <ul className="pairs-tray" role="list">{ids.map(id => <li key={id}>{token(id)}</li>)}</ul>
    <div className="puzzles-mode">
      {modes.map(mode => <Button key={mode} id={"pairs-mode-" + mode} variant="secondary"
        aria-pressed={draft.mode === mode} onClick={() => act({ type: "mode", mode })}>{copy[mode]}</Button>)}
    </div>
    <p id="pairs-task">{copy[ordered ? "orderedTask" : "unorderedTask"]}</p>
    {!done && <div className="pairs-builder">
      <div className="pairs-slots">
        {(["first", "second"] as const).map((slot, index) => <label className="wb-field" key={slot}>
          <span className="wb-field-label">{labels[index]}</span>
          <select className="wb-input" id={"pairs-" + slot} value={current.slots[index]} aria-describedby="pairs-task"
            onChange={event => act({ type: "pick", slot: slot === "first" ? 0 : 1, value: event.target.value })}>
            <option value="">{copy.choose}</option>
            {ids.map(id => <option value={id} key={id}>{name(id)}</option>)}
          </select>
        </label>)}
      </div>
      <div className="dw-actions">
        <Button id="pairs-swap" variant="secondary" disabled={!canSwap} onClick={() => act({ type: "swap" })}>{copy.swap}</Button>
        <Button id="pairs-add" ref={add} onClick={() => act({ type: "add" })}>{copy.add}</Button>
      </div>
    </div>}
    <div id="pairs-notice" role="status" data-result={current.notice ?? undefined}>{notice}</div>
    <section className="dw-answers" aria-labelledby="pairs-list-title">
      <h3 id="pairs-list-title">{copy.list}</h3>
      {!current.pairs.length && <p>{copy.empty}</p>}
      <ul className="pairs-list" id="pairs-list" role="list">
        {current.pairs.map(value => <li key={pairKey(value, draft.mode)}>{pair(value)}
          {!done && <Button variant="quiet" aria-label={`${copy.remove} ${name(value[0])}, ${name(value[1])}`}
            onClick={() => {
              act({ type: "remove", pair: value });
              add.current?.focus();
            }}>{copy.remove}</Button>}
        </li>)}
      </ul>
    </section>
    <PuzzleResponse idPrefix="pairs" result={current.result}
      feedback={current.result && copy[current.result]} done={done}
      hint={copy[ordered ? "orderedHint" : "unorderedHint"]} hintOpen={current.hinted}
      onCheck={() => act({ type: "check" })} onHint={() => act({ type: "hint" })}
      onReveal={() => act({ type: "reveal" })} workedTitle={copy.worked}
      modeName={copy[draft.mode]} editTarget={current.slots[0] && !current.slots[1] ? "pairs-second" : "pairs-first"}
      initialTarget="pairs-first"
      onRestart={() => save(old => old.mode === draft.mode ? editPairs(ids, old, { type: "retry" }) : old)}>
      <p>{copy[ordered ? "orderedWhy" : "unorderedWhy"]}</p>
      <ul className="pairs-list pairs-families" aria-label={copy[ordered ? "orderedSet" : "unorderedSet"]}>
        {families.map(({ forward, reverse }) => <li key={pairKey(forward, "unordered")}>
          {pair(forward)}
          {ordered && pair(reverse)}
        </li>)}
      </ul>
      {comparison && <div className="pairs-comparison">
        <p>{copy.compare}</p>
        <dl><div><dt>{copy.orderedSet}</dt><dd>{comparison.ordered.toLocaleString(locale)}</dd></div>
          <div><dt>{copy.unorderedSet}</dt><dd>{comparison.unordered.toLocaleString(locale)}</dd></div></dl>
      </div>}
    </PuzzleResponse>
  </section>;
}
