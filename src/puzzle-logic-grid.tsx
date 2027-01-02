import { useLanguage } from "./language";
import { useSaved } from "./learner";
import { logicGridCases, type LogicCase } from "./content/puzzle-logic-grid";
import { logicWords } from "./content/puzzle-logic-copy";
import { editLogicGrid, logicCorrectionCell, logicDraft, logicMark, logicView, type LogicAction } from "./learning/puzzle-logic-grid";
import { PuzzleCaseNav, puzzleQuestionId, puzzlesStorage, usePuzzleCase } from "./puzzle-cases";
import { PuzzleResponse } from "./puzzle-response";
import { Button } from "./ui";
import "./puzzle-logic-grid.css";

const topic = "logic-grid";
const marks = { unknown: "·", yes: "✓", no: "×" };
const cellId = (row: string, column: string) => `logic-cell-${row}-${column}`;

export function LogicGrid() {
  const position = usePuzzleCase<LogicCase>(topic, logicGridCases);
  return <>
    <PuzzleCaseNav {...position} />
    <LogicExercise key={position.item.id} item={position.item} />
  </>;
}

function LogicExercise({ item }: { item: LogicCase }) {
  const { locale } = useLanguage();
  const copy = logicWords(locale);
  const edition = item.editions[locale];
  const [draft, save] = useSaved(`${puzzlesStorage}/${topic}/${item.id}`, logicDraft);
  const { done, worked } = logicView(item, draft);
  const { feedback, result, hint } = draft;
  const correction = logicCorrectionCell(item, draft);
  const initialTarget = cellId(item.rows[0].id, item.columns[0].id);
  const name = (tile: (typeof item.rows)[number]) => tile.name[locale];
  const columnName = (id: string) => item.columns.find(column => column.id === id)?.name[locale];
  function act(action: LogicAction) {
    save(old => editLogicGrid(item, old, action));
  }

  return <section className="dw-puzzle puzzle-activity logic-puzzle" aria-labelledby={puzzleQuestionId}>
    <h2 id={puzzleQuestionId} tabIndex={-1}>{edition.title}</h2>
    <p>{edition.prompt}</p>
    <div className="logic-clues">
      <h3>{copy.clues}</h3>
      <ol>{item.clues.map(clue => <li key={clue.id} data-clue={clue.id}>{edition.clueText[clue.id]}</li>)}</ol>
    </div>
    <p id="logic-instructions">{copy.instruction}</p>
    <ul className="logic-legend" role="list">
      {Object.entries(marks).map(([mark, symbol]) => <li key={mark} data-mark={mark}>
        <span aria-hidden="true">{symbol}</span> {copy[mark as keyof typeof marks]}
      </li>)}
    </ul>
    <div className="logic-column-key" aria-hidden="true">
      <p>{edition.choices}</p>
      <ul>{item.columns.map((column, index) => <li key={column.id}>
        <b>{(index + 1).toLocaleString(locale)}</b><span>{name(column)}</span>
      </li>)}</ul>
    </div>
    <table className="logic-grid" aria-describedby="logic-instructions">
      <caption>{copy.grid}</caption>
      <thead><tr>
        <th scope="col"><span className="logic-column-name">{edition.people}</span></th>
        {item.columns.map((column, index) => <th key={column.id} scope="col">
          {column.icon && <span className="logic-column-icon" aria-hidden="true">{column.icon}</span>}
          <span className="logic-column-name">{name(column)}</span>
          <span className="logic-column-number" aria-hidden="true">{(index + 1).toLocaleString(locale)}</span>
        </th>)}
      </tr></thead>
      <tbody>{item.rows.map(row => <tr key={row.id}>
        <th scope="row">{name(row)}</th>
        {item.columns.map(column => {
          const mark = logicMark(draft, row.id, column.id);
          return <td key={column.id}>
            <Button id={cellId(row.id, column.id)} variant="secondary" data-mark={mark}
              aria-label={`${name(row)}, ${name(column)}, ${copy[mark]}`} disabled={done}
              onClick={() => act({ type: "mark", row: row.id, column: column.id })}>
              <span aria-hidden="true">{marks[mark]}</span>
            </Button>
          </td>;
        })}
      </tr>)}</tbody>
    </table>
    <PuzzleResponse idPrefix="logic" result={result}
      feedback={feedback?.kind === "clue" ? <>
        <p>{copy[feedback.combined ? "combined" : "clue"]}</p><p>{edition.clueText[feedback.clue]}</p>
      </> : feedback?.kind === "row" ? <>
        {copy.row} <strong>{item.rows.find(row => row.id === feedback.id)?.name[locale]}</strong>
      </> : feedback?.kind === "column" ? <>
        {copy.column} <strong>{columnName(feedback.id)}</strong>
      </> : feedback?.kind === "no-matching" ? copy["no-matching"] :
        result === "complete" || result === "incomplete" || result === "revealed" ? copy[result] : null}
      done={done} hintOpen={hint !== 0} hintLabel={hint === 1 ? copy.nextHint : undefined}
      hint={hint > 0 && <span id={"logic-hint-" + hint}>{edition.hints[hint - 1]}</span>}
      onHint={() => act({ type: "hint" })} onCheck={() => act({ type: "check" })}
      onReveal={() => act({ type: "reveal" })} workedTitle={copy.worked}
      editTarget={correction ? cellId(correction.row, correction.column) : initialTarget}
      initialTarget={initialTarget} onRestart={() => act({ type: "retry" })}>
      <p>{copy.explain}</p>
      <ol className="logic-deductions">{edition.steps.map(step => <li key={step}>{step}</li>)}</ol>
      {worked && <dl className="logic-worked-matches" aria-label={copy.matches}>
        {item.rows.map(row => <div key={row.id}><dt>{name(row)}</dt><dd>{columnName(worked[row.id])}</dd></div>)}
      </dl>}
    </PuzzleResponse>
  </section>;
}
