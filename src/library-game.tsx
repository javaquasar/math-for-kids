import { useLayoutEffect, useRef, useState } from "react";
import { libraryGameWords, type LibraryGameCopy } from "./content/library-game-copy";
import type { Locale } from "./content/publication";
import { libraryGameAmounts, libraryGameStart, viewLibraryGame,
  type LibraryGameAction, type LibraryGameAmount, type LibraryGameDraft, type LibraryGameMove,
  type LibraryGameResult, type LibraryGameRule,
} from "./learning/library-game";
import { Button } from "./ui";
import "./library-network.css";

function GameMoves({ moves, copy }: { moves: readonly LibraryGameMove[]; copy: LibraryGameCopy }) {
  return <ol className="library-game-moves">
    {moves.map(({ player, amount, remaining }, index) =>
      <li key={index} data-player={player} data-amount={amount} data-remaining={remaining}>
        {copy.move(player, amount, remaining)}
      </li>)}
  </ol>;
}

function GameAmountSelect({ id, label, amount, copy, error, change }: {
  id: string; label: string; amount?: LibraryGameAmount; copy: LibraryGameCopy; error?: string;
  change: (amount: LibraryGameAmount | null) => void;
}) {
  return <div className="library-game-plan-field">
    <label className="wb-field">
      {label}
      <select className="wb-input" id={id} value={amount ?? ""} aria-invalid={error ? true : undefined}
        aria-describedby={error ? "library-game-strategy-feedback" : undefined}
        onChange={event => {
          const value = Number(event.currentTarget.value);
          change(libraryGameAmounts.find(option => option === value) ?? null);
        }}>
        <option value="">{copy.choose}</option>
        {libraryGameAmounts.map(value => <option key={value} value={value}>{value}</option>)}
      </select>
    </label>
    {error && <p className="wb-field-error" aria-hidden="true">{error}</p>}
  </div>;
}

function strategyMessage(result: LibraryGameResult | undefined, copy: LibraryGameCopy) {
  switch (result?.kind) {
    case "missing-opening": return copy.missingOpening;
    case "missing-reply": return copy.missingReply(result.opponent, result.remaining);
    case "illegal-reply": return copy.illegalReply(result.reply, result.remaining);
    case "loss": return copy.loss;
    case "guaranteed": return copy.guaranteed;
    default: return "";
  }
}

export function LibraryGame({ draft, rule, locale, edit }: {
  draft: LibraryGameDraft; rule: LibraryGameRule; locale: Locale; edit: (action: LibraryGameAction) => void;
}) {
  const copy = libraryGameWords(locale);
  const { line, result, canReset } = viewLibraryGame(rule, draft);
  const invalidOpening = result?.kind === "missing-opening";
  const invalidReply = result?.kind === "illegal-reply" || result?.kind === "missing-reply" ? result.opponent : undefined;
  const checkedMoves = result && "moves" in result ? result.moves : undefined;
  const message = strategyMessage(result, copy);
  const planner = useRef<HTMLElement>(null);
  const [checkRequest, setCheckRequest] = useState(0);
  const handledCheck = useRef(0);

  useLayoutEffect(() => {
    if (handledCheck.current === checkRequest) return;
    handledCheck.current = checkRequest;
    const field = planner.current?.querySelector<HTMLSelectElement>('select[aria-invalid="true"]');
    field?.focus({ preventScroll: true });
    field?.closest(".library-game-plan-field")?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [checkRequest]);

  return <section className="library-network" aria-labelledby="library-game-toggle">
    <h3>
      <Button id="library-game-toggle" className="library-network-toggle" variant="secondary" aria-expanded={draft.open}
        aria-controls="library-game-work" onClick={() => edit({ kind: draft.open ? "close" : "open" })}>
        <span>{copy.title}</span><span aria-hidden="true">{draft.open ? "−" : "+"}</span>
      </Button>
    </h3>
    <div id="library-game-work" className="library-network-work" hidden={!draft.open}>
      {draft.open && line && <>
        <section className="library-network-part" aria-labelledby="library-game-play-title">
          <h4 id="library-game-play-title">{copy.play}</h4>
          <p>{copy.rules[rule]}</p>
          <p>{copy.playNote}</p>
          <div className="library-game-pile" aria-hidden="true">
            {Array.from({ length: libraryGameStart }, (_, index) =>
              <span key={index} className="library-game-piece" data-left={index < line.remaining}>
                {rule === "last-wins" ? "★" : "●"}
              </span>)}
          </div>
          <p id="library-game-line-status" role="status" aria-atomic="true"
            data-winner={line.winner} data-turn={line.turn} data-remaining={line.remaining}>
            {copy.left(line.remaining)}{" "}
            {line.winner ? copy.victory[line.winner] + " " + copy.oneLine : line.turn && copy.turn[line.turn]}
          </p>
          <div className="library-network-actions">
            {libraryGameAmounts.map(amount => {
              const legal = line.legal.includes(amount);
              return <Button id={"library-game-take-" + amount} key={amount} variant="secondary" aria-disabled={!legal}
                onClick={() => { if (legal) edit({ kind: "take", amount }); }}>
                {copy.take(amount)}
              </Button>;
            })}
            <Button id="library-game-replay" variant="quiet" aria-disabled={!line.moves.length}
              onClick={() => { if (line.moves.length) edit({ kind: "newLine" }); }}>{copy.newLine}</Button>
          </div>
          {line.moves.length > 0 && <div id="library-game-move-log">
            <h5>{copy.moves}</h5>
            <GameMoves moves={line.moves} copy={copy} />
          </div>}
        </section>

        <section ref={planner} className="library-network-part" aria-labelledby="library-game-strategy-title">
          <h4 id="library-game-strategy-title">{copy.strategy}</h4>
          <p>{copy.strategyNote}</p>
          <GameAmountSelect id="library-game-opening" label={copy.opening}
            amount={draft.plan.opening ?? undefined} copy={copy} error={invalidOpening ? message : undefined}
            change={amount => edit({ kind: "opening", amount })} />
          <div className="library-game-replies">
            {libraryGameAmounts.map(opponent => <GameAmountSelect key={opponent} id={"library-game-reply-" + opponent}
              amount={draft.plan.replies[opponent]} label={copy.reply(opponent)} copy={copy}
              error={invalidReply === opponent ? message : undefined}
              change={amount => edit({ kind: "reply", opponent, amount })} />)}
          </div>
          <Button id="library-game-check" variant="secondary" onClick={() => {
            edit({ kind: "check" });
            setCheckRequest(request => request + 1);
          }}>{copy.check}</Button>
          <p id="library-game-strategy-feedback" className={invalidOpening || invalidReply !== undefined ? "sr-only" : "library-network-feedback"}
            role="status" aria-atomic="true" data-result={result?.kind}>{message}</p>
          {result?.kind === "guaranteed" && <p id="library-game-reflection">{copy.reflection}</p>}
          {checkedMoves && <div id="library-game-strategy-trace">
            <p>{copy.counterexample}</p>
            <GameMoves moves={checkedMoves} copy={copy} />
          </div>}
        </section>

        <div className="library-network-actions">
          <Button id="library-game-undo" variant="quiet" aria-disabled={!draft.undo.length}
            onClick={() => { if (draft.undo.length) edit({ kind: "undo" }); }}>{copy.undo}</Button>
          <Button id="library-game-reset" variant="quiet" aria-disabled={!canReset}
            onClick={() => { if (canReset) edit({ kind: "reset" }); }}>{copy.reset}</Button>
        </div>
      </>}
    </div>
  </section>;
}
