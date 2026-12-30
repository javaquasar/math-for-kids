import { useState } from "react";
import { libraryArrangementWords, type LibraryArrangementCopy } from "./content/library-arrangement-copy";
import type { Locale } from "./content/publication";
import { libraryArrangementChoices, libraryArrangementResult, libraryArrangementSquareLines, type LibraryArrangementAction,
  type LibraryArrangementDraft, type LibraryArrangementKind, type LibraryArrangementResult } from "./learning/library-arrangement";
import { Button } from "./ui";
import "./library-arrangement.css";

type Line = {
  kind: "row" | "column" | "diagonal";
  index: number;
  cells: readonly number[];
};

const squareLines: readonly Line[] = (["row", "column", "diagonal"] as const).flatMap(kind =>
  libraryArrangementSquareLines[kind].map((cells, index) => ({ kind, index, cells })));

const letters = ["A", "B", "C"] as const;
const equation = [[0, 1, 0], [0, 1, 0], [1, 2, 2]] as const;
const places = ["hundreds", "tens", "ones"] as const;

function feedbackFor(kind: LibraryArrangementKind, result: LibraryArrangementResult | undefined, copy: LibraryArrangementCopy) {
  switch (result?.kind) {
    case "incomplete": return copy.incomplete[kind];
    case "duplicate": return copy.duplicate[kind];
    case "leading-zero": return copy.leadingZero(letters[result.position]);
    case "line": return copy.lineIssue(copy.lines[result.line][result.index]);
    case "addition": return copy.additionIssue[result.column];
    case "correct": return copy.correct[kind];
    default: return "";
  }
}

type WorkshopProps = {
  draft: LibraryArrangementDraft;
  result: LibraryArrangementResult | undefined;
  copy: LibraryArrangementCopy;
  list: Intl.ListFormat;
  edit: (action: LibraryArrangementAction) => void;
};

function SquareWorkshop({ draft, result, copy, list, edit }: WorkshopProps) {
  const [selected, select] = useState<number | null>(null);
  const related = squareLines.filter(line => selected !== null && line.cells.includes(selected));
  const affected = new Set(related.flatMap(line => line.cells));
  const conflict = result?.kind === "line"
    ? squareLines.find(line => line.kind === result.line && line.index === result.index)?.cells
    : result?.kind === "duplicate" || result?.kind === "incomplete" ? result.positions : undefined;
  const cellName = (position: number) => copy.cell(Math.floor(position / 3) + 1, position % 3 + 1, draft.values[position]);
  const canRemove = selected !== null && draft.values[selected] !== null;

  return <>
    <div className="library-arrangement-tools">
      <div className="library-arrangement-square" role="group" aria-label={copy.board}>
        {draft.values.map((value, position) => <Button
          key={position} id={"library-arrangement-cell-" + position} variant="secondary"
          className="library-arrangement-cell" aria-label={cellName(position)} aria-pressed={selected === position}
          data-value={value ?? ""} data-affected={affected.has(position) || undefined}
          data-conflict={conflict?.includes(position) || undefined} onClick={() => select(position)}>
          <span aria-hidden="true">{value ?? "·"}</span>
        </Button>)}
      </div>
      <div className="library-arrangement-palette">
        <p id="library-arrangement-palette-label">{copy.palette}</p>
        <div className="library-arrangement-tiles" role="group" aria-labelledby="library-arrangement-palette-label">
          {libraryArrangementChoices.square.map(value => {
            const used = draft.values.includes(value);
            return <Button key={value} id={"library-arrangement-tile-" + value} variant="secondary"
              className="library-arrangement-tile" aria-label={copy.tile(value, used)}
              aria-disabled={selected === null || used} data-used={used || undefined}
              onClick={() => {
                if (selected !== null && !used) edit({ kind: "place", position: selected, value });
              }}>{value}</Button>;
          })}
        </div>
        <Button id="library-arrangement-remove" variant="quiet" aria-disabled={!canRemove} onClick={() => {
          if (selected !== null && canRemove) edit({ kind: "remove", position: selected });
        }}>{copy.remove}</Button>
      </div>
    </div>
    <p id="library-arrangement-impact" aria-live="polite" aria-atomic="true">
      {selected === null ? copy.chooseCell : copy.squareImpact(cellName(selected),
        list.format(related.map(line => copy.lines[line.kind][line.index])))}
    </p>
  </>;
}

function LetterWorkshop({ draft, result, copy, list, edit }: WorkshopProps) {
  const [selected, select] = useState<number | null>(null);
  const shown = equation.map(row => row.map(position => draft.values[position] ?? letters[position]).join(" "));
  const selectedPlaces = places.filter((_, column) => equation.some(row => row[column] === selected));
  const letterConflict = result?.kind === "leading-zero" ? [result.position]
    : result?.kind === "duplicate" || result?.kind === "incomplete" ? result.positions : undefined;

  return <>
    <div className="library-arrangement-tools">
      <div id="library-arrangement-equation" role="img" aria-label={copy.equation(shown[0], shown[1], shown[2])}>
        <div aria-hidden="true">
          {equation.map((row, rowIndex) => <div key={rowIndex} className="library-arrangement-equation-row"
            data-total={rowIndex === equation.length - 1 || undefined}>
            <span className="library-arrangement-plus">{rowIndex === 1 ? "+" : ""}</span>
            {row.map((position, column) => {
              const letter = letters[position];
              const value = draft.values[position];
              const conflict = result?.kind === "addition"
                ? result.column === places[column] : letterConflict?.includes(position);
              return <span key={column} className="library-arrangement-glyph" data-letter={letter}
                data-place={places[column]} data-value={value ?? ""}
                data-affected={selected === position || undefined} data-conflict={conflict || undefined}>
                {value !== null && <span className="library-arrangement-letter-name">{letter}</span>}
                <strong>{value ?? letter}</strong>
              </span>;
            })}
          </div>)}
        </div>
      </div>
      <div className="library-arrangement-letter-selects" role="group" aria-label={copy.digits}>
        {letters.map((letter, position) => {
          const invalid = letterConflict?.includes(position);
          return <label key={letter} className="wb-field library-arrangement-letter-field">
            <span>{letter}</span>
            <select id={"library-arrangement-letter-" + letter} className="wb-input"
              aria-label={copy.digit(letter)} aria-invalid={invalid || undefined}
              aria-describedby={invalid ? "library-arrangement-feedback" : undefined}
              value={draft.values[position] ?? ""} onFocus={() => select(position)} onChange={event => {
                const value = event.currentTarget.value;
                select(position);
                edit(value === "" ? { kind: "remove", position } : { kind: "place", position, value: Number(value) });
              }}>
              <option value="" aria-label={copy.noDigit}>—</option>
              {libraryArrangementChoices.letters.map(value => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>;
        })}
      </div>
    </div>
    <p id="library-arrangement-impact" aria-live="polite" aria-atomic="true">
      {selected === null ? copy.chooseLetter
        : copy.letterImpact(letters[selected], draft.values[selected], list.format(selectedPlaces.map(place => copy.places[place])))}
    </p>
  </>;
}

export function LibraryArrangement({ draft, locale, edit }: {
  draft: LibraryArrangementDraft; locale: Locale; edit: (action: LibraryArrangementAction) => void;
}) {
  const copy = libraryArrangementWords(locale);
  const result = libraryArrangementResult(draft);
  const workshop = { draft, result, copy, list: new Intl.ListFormat(locale), edit };
  const canClear = draft.checked || draft.values.some(value => value !== null);
  const canUndo = draft.undo.length > 0;
  return <section className="library-arrangement" aria-labelledby="library-arrangement-toggle">
    <h3>
      <Button id="library-arrangement-toggle" variant="secondary" aria-expanded={draft.open}
        aria-controls={draft.open ? "library-arrangement-work" : undefined}
        onClick={() => edit({ kind: draft.open ? "close" : "open" })}>
        <span>{copy.title[draft.kind]}</span><span aria-hidden="true">{draft.open ? "−" : "+"}</span>
      </Button>
    </h3>
    {draft.open && <div id="library-arrangement-work" data-kind={draft.kind}>
      <p className="library-arrangement-instructions">{copy.instructions[draft.kind]}</p>
      {draft.kind === "square" ? <SquareWorkshop {...workshop} /> : <LetterWorkshop {...workshop} />}
      <div className="library-arrangement-actions">
        <Button id="library-arrangement-check" variant="secondary" onClick={() => edit({ kind: "check" })}>{copy.check}</Button>
        <Button id="library-arrangement-undo" variant="quiet" aria-disabled={!canUndo} onClick={() => {
          if (canUndo) edit({ kind: "undo" });
        }}>{copy.undo}</Button>
        <Button id="library-arrangement-clear" variant="quiet" aria-disabled={!canClear} onClick={() => {
          if (canClear) edit({ kind: "clear" });
        }}>{copy.clear}</Button>
      </div>
      <div id="library-arrangement-feedback" role="status" aria-atomic="true" data-result={result?.kind}
        data-line={result?.kind === "line" ? result.line : undefined}
        data-index={result?.kind === "line" ? result.index : undefined}
        data-column={result?.kind === "addition" ? result.column : undefined}>
        {feedbackFor(draft.kind, result, copy)}
      </div>
    </div>}
  </section>;
}
