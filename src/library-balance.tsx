import { useState } from "react";
import { libraryBalanceWords, type LibraryBalanceCopy } from "./content/library-balance-copy";
import type { Locale } from "./content/publication";
import { libraryBalanceBranches, libraryBalanceComparison, libraryBalanceComparisons, libraryBalanceResult,
  type LibraryBalanceAction, type LibraryBalanceComparison, type LibraryBalanceDraft, type LibraryBalanceOutcome,
  type LibraryBalanceResult } from "./learning/library-balance";
import { LibraryPicker } from "./library-picker";
import { Button } from "./ui";
import "./library-balance.css";

type Notice = "openingChanged" | "undone" | "cleared";

const sides = ["left", "right"] as const;
const tiles = [...new Set(libraryBalanceComparisons.flatMap(comparison => [...comparison.left, ...comparison.right]))].sort();

function comparisonLabel(comparison: LibraryBalanceComparison) {
  return comparison.left.join(" + ") + " | " + comparison.right.join(" + ");
}

function ComparisonPicker({ id, label, branchLabel, value, invalid, copy, list, change }: {
  id: string; label: string; branchLabel?: string; value: LibraryBalanceComparison | undefined; invalid?: boolean;
  copy: LibraryBalanceCopy; list: Intl.ListFormat; change: (comparison: string | null) => void;
}) {
  const labelId = id + "-label";
  return <label className="wb-field library-balance-select">
    <span id={labelId}>{label}</span>
    <LibraryPicker caption={value ? comparisonLabel(value) : copy.choose}>
      <select id={id} className="wb-input" value={value?.id ?? ""} aria-invalid={invalid || undefined}
        aria-labelledby={branchLabel ? labelId + " " + branchLabel : labelId}
        aria-describedby={invalid ? "library-balance-order library-balance-feedback" : "library-balance-order"}
        onChange={event => change(event.currentTarget.value || null)}>
        <option value="">{copy.choose}</option>
        {libraryBalanceComparisons.map(comparison => <option key={comparison.id} value={comparison.id}
          aria-label={copy.pans(list.format(comparison.left), list.format(comparison.right))}
          data-left={comparison.left.join("")} data-right={comparison.right.join("")}>
          {comparisonLabel(comparison)}
        </option>)}
      </select>
    </LibraryPicker>
  </label>;
}

function BalanceScale({ id, comparison, outcome, copy, list }: {
  id: string; comparison?: LibraryBalanceComparison; outcome?: LibraryBalanceOutcome; copy: LibraryBalanceCopy; list: Intl.ListFormat;
}) {
  const description = copy.pans(
    comparison ? list.format(comparison.left) : copy.emptyPan,
    comparison ? list.format(comparison.right) : copy.emptyPan,
  );
  const reading = outcome ? copy.outcomes[outcome] : copy.planned;
  return <figure id={id} className="library-balance-scale" role="img" aria-label={reading + ". " + description}
    data-outcome={outcome}>
    <div className="library-balance-machine" aria-hidden="true">
      <span className="library-balance-post" />
      <span className="library-balance-base" />
      <span className="library-balance-beam" />
      <span className="library-balance-axle" />
      {sides.map(side => <div key={side} className="library-balance-hanger" data-pan={side}>
        <span className="library-balance-chain" />
        <span className="library-balance-tray">
          {comparison?.[side].map(tile => <span className="library-balance-tile" key={tile} data-tile={tile}>{tile}</span>)}
        </span>
      </div>)}
    </div>
    <figcaption className="library-balance-pan-labels" aria-hidden="true">
      <span>{copy.leftPan}</span><span>{copy.rightPan}</span>
      {!outcome && <span className="library-balance-planned">{copy.planned}</span>}
    </figcaption>
  </figure>;
}

function checkedMessage(result: LibraryBalanceResult | undefined, copy: LibraryBalanceCopy, list: Intl.ListFormat, locale: Locale) {
  const reading = (outcome: LibraryBalanceOutcome) => copy.outcomes[outcome].toLocaleLowerCase(locale);
  switch (result?.kind) {
    case "missing-opening": return copy.missingOpening;
    case "missing-follow-up": return copy.missingFollowUp(reading(result.first));
    case "unresolved": return copy.unresolved(reading(result.first), reading(result.second),
      list.format([...new Set(result.candidates.map(candidate => candidate.tile))]));
    case "guaranteed": return copy.guaranteed;
    default: return "";
  }
}

export function LibraryBalance({ draft, locale, edit }: { draft: LibraryBalanceDraft; locale: Locale; edit: (action: LibraryBalanceAction) => void }) {
  const copy = libraryBalanceWords(locale);
  const list = new Intl.ListFormat(locale);
  const [notice, setNotice] = useState<Notice>();
  const { opening: openingId, followUps } = draft.plan;
  const opening = openingId ? libraryBalanceComparison(openingId) : undefined;
  const branches = opening ? libraryBalanceBranches(opening.id) : [];
  const result = libraryBalanceResult(draft);
  const first = result?.kind === "missing-follow-up" || result?.kind === "unresolved" ? result.first : undefined;
  const second = result?.kind === "unresolved" ? result.second : undefined;
  const canUndo = draft.undo.length > 0;
  const canClear = openingId !== null || draft.checked;

  function act(action: LibraryBalanceAction) {
    setNotice(action.kind === "setOpening" && openingId !== null ? "openingChanged"
      : action.kind === "undo" ? "undone" : action.kind === "clear" ? "cleared" : undefined);
    edit(action);
  }

  return <section className="library-balance" aria-labelledby="library-balance-toggle">
    <h3>
      <Button id="library-balance-toggle" variant="secondary" aria-expanded={draft.open}
        aria-controls={draft.open ? "library-balance-work" : undefined}
        onClick={() => act({ kind: draft.open ? "close" : "open" })}>
        <span>{copy.title}</span><span aria-hidden="true">{draft.open ? "−" : "+"}</span>
      </Button>
    </h3>
    {draft.open && <div id="library-balance-work">
      <p>{copy.instructions}</p>
      <div className="library-balance-tile-rack" role="img" aria-label={copy.tiles(list.format(tiles))}>
        {tiles.map(tile => <span className="library-balance-tile" key={tile} aria-hidden="true">{tile}</span>)}
      </div>
      <p id="library-balance-order">{copy.optionOrder}</p>
      <div className="library-balance-opening">
        <ComparisonPicker id="library-balance-opening" label={copy.first} value={opening}
          invalid={result?.kind === "missing-opening"} copy={copy} list={list}
          change={comparison => act({ kind: "setOpening", comparison })} />
        <BalanceScale id="library-balance-opening-scale" comparison={opening} copy={copy} list={list} />
      </div>
      {opening && <section id="library-balance-branches" aria-labelledby="library-balance-branches-label">
        <h4 id="library-balance-branches-label">{copy.branches}</h4>
        <div className="library-balance-branch-grid">
          {branches.map(outcome => {
            const heading = "library-balance-branch-label-" + outcome;
            const nextId = followUps[outcome];
            const next = nextId ? libraryBalanceComparison(nextId) : undefined;
            const issue = first === outcome;
            return <section key={outcome} className="library-balance-branch" id={"library-balance-branch-" + outcome}
              aria-labelledby={heading} data-outcome={outcome} data-issue={issue || undefined}>
              <h5 id={heading}>{copy.outcomes[outcome]}</h5>
              <BalanceScale id={"library-balance-scale-" + outcome} comparison={opening} outcome={outcome} copy={copy} list={list} />
              <ComparisonPicker id={"library-balance-follow-up-" + outcome} label={copy.next} branchLabel={heading}
                value={next} invalid={issue} copy={copy} list={list}
                change={comparison => act({ kind: "setFollowUp", outcome, comparison })} />
              {next && <BalanceScale id={"library-balance-next-scale-" + outcome} comparison={next}
                outcome={issue ? second : undefined} copy={copy} list={list} />}
            </section>;
          })}
        </div>
      </section>}
      <div className="library-balance-actions">
        <Button id="library-balance-check" variant="secondary" onClick={() => act({ kind: "check" })}>{copy.check}</Button>
        <Button id="library-balance-undo" variant="quiet" aria-disabled={!canUndo} onClick={() => {
          if (canUndo) act({ kind: "undo" });
        }}>{copy.undo}</Button>
        <Button id="library-balance-clear" variant="quiet" aria-disabled={!canClear} onClick={() => {
          if (canClear) act({ kind: "clear" });
        }}>{copy.clear}</Button>
      </div>
      <div id="library-balance-feedback" role="status" aria-atomic="true"
        data-result={result?.kind} data-first={first} data-second={second}>
        {result ? checkedMessage(result, copy, list, locale) : notice ? copy[notice] : ""}
        {result?.kind === "guaranteed" && <p>{copy.reflection}</p>}
      </div>
    </div>}
  </section>;
}
