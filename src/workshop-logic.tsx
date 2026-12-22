import { useLayoutEffect, useRef, type Ref } from "react";
import { useLanguage } from "./language";
import { useSaved } from "./learner";
import { Button, TextField } from "./ui";
import { workshopWords } from "./content/divisibility-workshop";
import { logicCases, logicWords, type LogicCase } from "./content/workshop-logic";
import { checkLogic, decisions, initialLogic, type LogicDraft } from "./learning/workshop-logic";
import { implication, implicationChecks } from "./math/workshop-logic";
import { useWorkshopCases, workshopStorage } from "./workshop-cases";

export function DivisibilityLogic() {
  const { item, position, navigation } = useWorkshopCases("d26", logicCases);
  return <>
    {position}
    <LogicPuzzle key={item.id} item={item} />
    {navigation}
  </>;
}

function LogicPuzzle({ item }: { item: LogicCase }) {
  const { locale } = useLanguage();
  const copy = logicWords(locale);
  const shared = workshopWords(locale);
  const [draft, save] = useSaved(workshopStorage + "/d26/" + item.id, initialLogic);
  const format = (nums: readonly number[]) => new Intl.ListFormat(locale).format(nums.map(String));
  const result = draft.phase === "checked" ? checkLogic(item, draft) : null;
  const done = draft.phase === "worked" || result?.kind === "right";
  const worked = useRef<HTMLHeadingElement>(null);
  const focusWorked = useRef(false);

  useLayoutEffect(() => {
    if (done && focusWorked.current) worked.current?.focus();
    focusWorked.current = false;
  }, [done, draft.phase]);

  const feedback = !result ? "" : result.kind === "hypotheses" ? copy.hypotheses(format(result.divisors)) : copy[result.kind];
  const edit = (changes: Partial<LogicDraft>) => save(prev => ({ ...prev, phase: "open", ...changes }));
  const target = format(item.hypotheses);

  return <form className="dw-puzzle" data-case={item.id} aria-labelledby="dw-question" onSubmit={event => {
    event.preventDefault();
    if (done) return;
    focusWorked.current = true;
    edit({ phase: "checked" });
  }}>
    <h3 id="dw-question" tabIndex={-1}>{copy.question(target, item.conclusion)}</h3>
    <div className="dw-actions dw-decisions" role="group" aria-label={copy.choose}>
      {decisions.map(decision => <Button key={decision} id={"dw-" + decision} variant="secondary"
        aria-pressed={draft.decision === decision} disabled={done} onClick={() => edit({ decision })}>
        {copy[decision]}
      </Button>)}
    </div>
    {draft.decision === "always" && <div className="dw-reasons" role="group" aria-labelledby="dw-reason">
      <h4 id="dw-reason">{copy.reason}</h4>
      {item.reasons.map(reason => <Button key={reason} data-reason={reason} variant="secondary" disabled={done}
        aria-pressed={draft.reason === reason} onClick={() => edit({ reason })}>{copy.reasons[reason]}</Button>)}
    </div>}
    {draft.decision === "sometimes" && <TextField id="dw-counterexample" className="dw-counterexample"
      label={copy.counterexample} inputMode="numeric" autoComplete="off" maxLength={16}
      hint={copy.askCounterexample(target, item.conclusion)} value={draft.example} readOnly={done}
      onChange={event => edit({ example: event.currentTarget.value })} />}
    <div id="dw-feedback" className={feedback ? (done ? "dv-ok" : "dv-retry") : undefined} role="status">{feedback}</div>
    <div className="dw-actions">
      {!done && <Button id="dw-check" type="submit">{shared.check}</Button>}
      {(done || result) && <Button id="dw-retry" variant={done ? "primary" : "secondary"} onClick={() => {
        save(initialLogic);
        document.getElementById("dw-question")?.focus();
      }}>{shared.retry}</Button>}
      {!done && <>
        <Button id="dw-hint" variant="secondary" aria-expanded={draft.hint} aria-controls="dw-hint-text"
          onClick={() => save(prev => ({ ...prev, hint: !prev.hint }))}>{draft.hint ? shared.hideHint : shared.hint}</Button>
        <Button id="dw-show" variant="quiet" onClick={() => {
          focusWorked.current = true;
          edit({ phase: "worked" });
        }}>{shared.show}</Button>
      </>}
    </div>
    <div id="dw-hint-text" className="dw-hint" hidden={!draft.hint || done}>{copy.hint[item.id]}</div>
    {done && <LogicWorked item={item} heading={worked} example={result?.kind === "right" ? result.example : undefined} />}
  </form>;
}

function LogicWorked({ item, heading, example }: { item: LogicCase; heading: Ref<HTMLHeadingElement>; example?: number }) {
  const { locale } = useLanguage();
  const copy = logicWords(locale);
  const { kind, witness, counterexample: firstCounterexample } = implication(item);
  const counterexample = example ?? firstCounterexample;
  return <div id="dw-worked" className="dw-worked">
    <h4 id="dw-worked-title" tabIndex={-1} ref={heading}>{copy[kind]}</h4>
    <p id="dw-worked-proof">
      {copy.proof[item.id]} {counterexample !== null && copy.compare(counterexample, witness)}
    </p>
    {counterexample !== null && <LogicExample title={copy.failure} item={item} number={counterexample}
      id="dw-worked-counterexample" />}
    <LogicExample title={copy.support} item={item} number={witness} id="dw-worked-witness" />
  </div>;
}

function LogicExample({ item, number, title, id }: { item: LogicCase; number: number; title: string; id: string }) {
  const { locale } = useLanguage();
  const copy = logicWords(locale);
  const tests = implicationChecks(item, number);
  return <div id={id} className="dv-line" data-example={number}>
    <strong>{title} · {number}</strong>
    {[...tests.hypotheses, tests.conclusion].map(({ divisor, pass, equation }, index) => <div key={index} className="dv-test">
      <b>{copy[pass ? "pass" : "fail"](divisor)}</b><span>{equation}</span>
    </div>)}
  </div>;
}
