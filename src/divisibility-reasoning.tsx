import { useLayoutEffect, useRef } from "react";
import { useSaved } from "./learner";
import { useLanguage } from "./language";
import { Button } from "./ui";
import { Digits, Setting } from "./divisibility-controls";
import { wording } from "./content/divisibility-copy";
import { reasonWords } from "./content/reasoning-copy";
import { caseCount, completions, counters, modes, type ReasonMode } from "./content/reasoning";
import { digitChoices } from "./math/divisibility-lab";
import { reasonPresentation, reasoningVersion } from "./content/reasoning-presentation";
import { gradeReason, initialResponse, type Response } from "./learning/reasoning";
import { Proof } from "./reasoning-proof";

type Draft = Response & { phase: "open" | "checked" | "worked" };
type Book = {
  version?: typeof reasoningVersion;
  mode: ReasonMode;
  positions: Partial<Record<ReasonMode, number>>;
  drafts: Record<string, Draft>;
};
const empty: Draft = { ...initialResponse, phase: "open" };

export function Reasoning() {
  const { locale } = useLanguage();
  const copy = wording(locale);
  const text = reasonWords(locale);
  const [book, save] = useSaved<Book>("divisibility-reasoning-v2",
    { version: reasoningVersion, mode: "mistake", positions: {}, drafts: {} }, "divisibility-reasoning-v1");
  const { mode, positions, drafts } = book;
  const index = positions[mode] ?? 0;
  const q = reasonPresentation(mode, index, locale, book.version);
  const draft = drafts[q.id] ?? empty;
  const { choice, digits, input, reason, phase } = draft;
  const verdict = phase === "checked" ? gradeReason(mode, index, draft) : null;
  const worked = phase === "worked";
  const solved = verdict === "right";
  const focus = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (focus.current) document.getElementById(focus.current)?.focus();
    focus.current = null;
  }, [book]);
  const edit = (changes: Partial<Draft>, to?: string) => {
    focus.current = to ?? null;
    const updated: Draft = { ...draft, phase: "open", ...changes };
    save({ ...book, drafts: { ...drafts, [q.id]: updated } });
  };
  const move = (position: number) => {
    focus.current = "reason-question";
    save({ ...book, positions: { ...positions, [mode]: position } });
  };
  const feedback = () => {
    if (worked) return copy("worked");
    switch (verdict) {
      case null: return "";
      case "right": return mode === "counter" ? text("counterFound") : copy("right");
      case "extra": case "missing": return copy(verdict);
      case "premise": return text("premise", new Intl.ListFormat(locale).format(counters[index].given.map(String)));
      case "confirms": return text("confirms", counters[index].claim);
      case "format": case "reason": return text(verdict);
      case "empty": return text(mode === "counter" ? "format" : "needBoth");
      case "choice": return text(mode === "mistake" ? "earliest" : mode === "method" ? "insufficient" : "choice");
    }
  };
  const pattern = mode === "complete" ? completions[index].pattern : "";
  const message = feedback();
  return <div className="rs">
    <div className="dv-settings rs-settings">
      <Setting label={text("activity")} selected={text(mode)}>
        <select id="reason-mode" className="wb-input" value={mode}
          onChange={event => save({ ...book, mode: event.currentTarget.value as ReasonMode })}>
          {modes.map(m => <option value={m} key={m}>{text(m)}</option>)}
        </select>
      </Setting>
      <strong>{copy("example")} {index + 1} / {caseCount}</strong>
    </div>
    <section className="rs-task" data-index={index} data-mode={mode} data-reasoning-version={book.version ?? 1}>
      {mode === "counter" && <strong className="rs-label">{text("claimLabel")}</strong>}
      <h2 tabIndex={-1} id="reason-question">{q.prompt}</h2>
      {pattern && <>
        <Digits text={pattern} suffix={0} />
        {pattern.indexOf("?") !== pattern.lastIndexOf("?") && <p>{copy("same")}</p>}
        {pattern.startsWith("?") && <p>{copy("leading")}</p>}
      </>}
      {!solved && !worked && <form onSubmit={event => {
        event.preventDefault();
        edit({ phase: "checked" }, "reason-feedback");
      }}>
        {mode === "counter" ? <label className="rs-number">{text("disprove",
          new Intl.ListFormat(locale).format(counters[index].given.map(String)), counters[index].claim)}
          <input id="reason-number" className="wb-input" inputMode="numeric" autoComplete="off"
            value={input} maxLength={16} aria-describedby="reason-range"
            onChange={e => edit({ input: e.currentTarget.value })} />
          <span id="reason-range">{text("format")}</span>
        </label> : mode === "complete" ? <div className="rs-digits" role="group" aria-labelledby="reason-question">
          {digitChoices.map(n => <Button variant="secondary" key={n} className="rs-digit" data-digit={n}
            disabled={n === 0 && pattern.startsWith("?")} aria-pressed={digits.includes(n)} onClick={() =>
              edit({ digits: digits.includes(n) ? digits.filter(d => d !== n) : [...digits, n], reason: null })}>
            {n}
          </Button>)}
        </div> : <div className="rs-choices" role="group" aria-labelledby="reason-question">
          {q.choiceOrder.map((i, slot) => <Button variant="secondary" className="rs-choice" key={i} data-choice={i} data-slot={slot + 1}
            aria-pressed={choice === i} onClick={() => edit({ choice: i, reason: choice === i ? reason : null })}>
            {mode !== "classify" && <b>{slot + 1}</b>}{q.lines[i]}
          </Button>)}
        </div>}
        {(choice !== null || digits.length > 0) && <div role="group" className="rs-reasons" aria-labelledby="reason-why">
          <h3 id="reason-why">{text(mode === "complete" ? "exhaustive" : "why")}</h3>
          {q.reasonOrder.map((i, slot) => <Button variant="secondary" className="rs-reason" key={i} data-slot={slot + 1}
            data-reason={i} aria-pressed={reason === i} onClick={() => edit({ reason: i })}>
            <span aria-hidden="true">{reason === i ? "✓" : ""}</span>{q.reasons[i]}
          </Button>)}
        </div>}
        <div className="dv-actions">
          <Button type="submit" id="reason-check">{copy("check")}</Button>
          <Button variant="quiet" id="reason-reveal" onClick={() => edit({ phase: "worked" }, "reason-feedback")}>
            {copy("show")}
          </Button>
        </div>
      </form>}
      <div role="status">{message && <p id="reason-feedback" tabIndex={-1}
        className={worked ? "rs-guided" : solved ? "rs-success dv-ok" : "rs-retry dv-retry"}>{message}</p>}</div>
      {(worked || solved) && <>
        <Proof q={q} mode={mode} index={index} input={solved ? input : ""} />
        <Button variant="secondary" id="reason-reset" onClick={() => edit(empty, "reason-question")}>{copy("again")}</Button>
      </>}
    </section>
    <div className="dv-nav">
      <Button variant="quiet" id="reason-prev" disabled={!index} onClick={() => move(index - 1)}>← {copy("prev")}</Button>
      <Button variant="secondary" id="reason-next" disabled={index === caseCount - 1} onClick={() => move(index + 1)}>
        {copy("next")} →
      </Button>
    </div>
  </div>;
}
