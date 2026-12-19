import { useLanguage } from "./language";
import { Button } from "./ui";
import { LabActions, Trace, type LabProps } from "./divisibility-lab-actions";
import { ruleText, wording } from "./content/divisibility-copy";
import { labWording } from "./content/divisibility-lab-copy";
import type { BuildExercise } from "./content/divisibility-lab";
import { blockingRule } from "./math/divisibility-lab";
import { assessBuild, buildAnswer, buildChecks, numberChecks } from "./learning/divisibility-lab";

type Answer = ReturnType<typeof buildAnswer>;
function Reasoning({ q, result, witness }: { q: BuildExercise; result: Answer; witness: number | null }) {
  const { locale } = useLanguage();
  const lab = labWording(locale);
  const copy = wording(locale);
  const block = witness === null ? blockingRule(q.tiles, q.ds) : null;
  return <div className="lab-work">
    <strong data-witness={witness ?? "none"}>{witness === null ? lab("noOrders") : copy("answer") + " · " + witness}</strong>
    {block && <div className="lab-trace">
      <b>{lab(block.kind, block.divisor)}</b>
      {block.work && <p>{block.work}</p>}
      <p>{ruleText(block.divisor, locale)}</p>
    </div>}
    {witness !== null && numberChecks(q.ds, witness).map(rule =>
      <div key={rule.divisor} className="lab-trace">
        <b>{lab("working", rule.divisor)}</b><Trace checks={rule.checks} />
      </div>)}
    <div className="lab-counts">
      <div><span>{lab("orders")}</span><b>{result.legal}</b></div>
      {result.filters.map(({ divisor, passing }, i) => <div key={divisor}>
        <span>{lab(i ? "survivors" : "working", divisor)}</span><b>{passing}</b>
      </div>)}
    </div>
    {result.minimum !== null && <div className="lab-extremes">
      <span>{lab("first")} <b>{result.minimum}</b></span>
      <span>{lab("last")} <b>{result.maximum}</b></span>
    </div>}
    <p>{lab("allOrders")}</p>
    <h3>{lab("partition")}</h3>
    {result.endings.map(({ digit, legal, passing }) => <div className="lab-ending" key={digit}>
      <span>{lab("endsIn", digit)}</span>
      <meter min={0} max={legal || 1} value={passing} aria-hidden="true" />
      <strong>{lab("fraction", legal, passing)}</strong>
    </div>)}
  </div>;
}

export function Builder({ q, target, draft, update }: LabProps & { q: BuildExercise }) {
  const { locale } = useLanguage();
  const lab = labWording(locale);
  const copy = wording(locale);
  const { selection, phase, none } = draft;
  const worked = phase === "worked";
  const verdict = phase === "checked" ? assessBuild(q, selection, none) : null;
  const done = worked || verdict === "right";
  const result = done ? buildAnswer(q) : null;
  const attempt = selection.map(index => q.tiles[index]).join("");
  const witness = result && (worked || none ? result.witness : Number(attempt));
  const value = done ? String(witness ?? "") : attempt;
  const slots = q.tiles.map((_, i) => value[i] ?? copy("gap"));
  const feedback = worked ? copy("worked") : !verdict ? ""
    : verdict === "right" && none ? copy("right") + " " + lab("noOrders")
    : verdict === "right" || verdict === "wrong" ? copy(verdict)
    : verdict === "not-extreme" ? lab(q.goal === "smallest" ? "smaller" : "larger")
    : verdict === "leading-zero" ? copy("leading")
    : verdict === "empty" || verdict === "partial" ? lab("partial")
    : verdict === "possible" ? lab("possible") : lab("invalid");
  const checks = verdict === "wrong" ? buildChecks(q, selection) : null;
  const add = (i: number) => {
    const order = [...selection, i];
    const next = q.tiles.findIndex((_, j) => !order.includes(j));
    update({ selection: order, phase: "open" }, next < 0 ? "lab-check" : "lab-tile-" + next);
  };

  return <section className="dv-task lab-builder" data-goal={q.goal}>
    <h2 tabIndex={-1} id="lab-question">{lab(`${q.goal}Q`, target)}</h2>
    <p>{lab("tiles")} {q.tiles.includes(0) && copy("leading")}</p>
    {done && witness === null ? <p className="lab-impossible">{lab("none")}</p> :
    <div className="lab-number" data-value={value} role="img" aria-label={slots.join(" ")}>
      {slots.map((text, i) => <span key={i} data-empty={!value[i]} aria-hidden="true">
        {value[i] ? text : "·"}
      </span>)}
    </div>}
    <div className="lab-tray" role="group" aria-label={lab("digits")}>
      {q.tiles.map((digit, i) => <Button className="lab-tile" id={"lab-tile-" + i} key={i}
        variant="secondary" aria-label={lab("tile", digit, i + 1)}
        disabled={done || none || selection.includes(i) || digit === 0 && !selection.length}
        aria-pressed={done ? witness !== null : selection.includes(i)} data-digit={digit} onClick={() => add(i)}>
        {digit}
      </Button>)}
    </div>
    {!done && <div className="lab-edits">
      <Button id="lab-undo" variant="quiet" disabled={!selection.length || none}
        onClick={() => update({ selection: selection.slice(0, -1), phase: "open" }, "lab-tile-" + selection.at(-1))}>
        <span aria-hidden="true">↶</span>{lab("undo")}
      </Button>
      <Button id="lab-clear" variant="quiet" disabled={!selection.length || none}
        onClick={() => update({ selection: [], phase: "open" }, "lab-question")}>{lab("clear")}</Button>
      <Button id="lab-none" variant="secondary" aria-pressed={none}
        onClick={() => update({ none: !none, phase: "open" })}>{lab("none")}</Button>
    </div>}
    {checks && <div className="lab-trace">{checks.map(rule =>
      <div key={rule.divisor}><b>{copy("test").replace("#", String(rule.divisor))} {copy(rule.pass ? "yes" : "no")}</b>
        <Trace checks={rule.checks} /></div>)}</div>}
    <LabActions done={done} feedback={feedback} worked={worked} update={update} />
    {result && <Reasoning q={q} result={result} witness={witness} />}
  </section>;
}
