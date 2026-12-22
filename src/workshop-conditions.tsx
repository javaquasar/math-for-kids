import { useRef, type FormEvent } from "react";
import { conditionsCases, conditionsWords } from "./content/workshop-conditions";
import { useLanguage } from "./language";
import { useSaved } from "./learner";
import { addConditionAnswer, gradeConditions, initialConditions, isConditionsSet, type ConditionsDraft } from "./learning/workshop-conditions";
import { conditionsWork, incompatibleParity, type Conditions, type inspectConditions } from "./math/workshop-conditions";
import { Button, TextField } from "./ui";
import { useWorkshopCases, workshopStorage } from "./workshop-cases";
import { WorkshopResponse } from "./workshop-response";

export function WorkshopConditions() {
  const { item, position, navigation } = useWorkshopCases("d29", conditionsCases);
  return <>{position}<ConditionsPuzzle key={item.id} item={item} />{navigation}</>;
}

function ConditionsPuzzle({ item }: { item: Conditions & { id: string } }) {
  const { locale } = useLanguage();
  const copy = conditionsWords(locale);
  const [draft, save] = useSaved(workshopStorage + "/d29/" + item.id, initialConditions);
  const input = useRef<HTMLInputElement>(null);
  const listHeading = useRef<HTMLHeadingElement>(null);
  const set = isConditionsSet(item);
  const result = draft.phase === "checked" ? gradeConditions(item, draft) : null;
  const done = draft.phase === "worked" || result?.kind === "right";
  const edit = (changes: Partial<ConditionsDraft>) => save(prev => ({ ...prev, notice: undefined, ...changes }));
  const heading = item.kind === "divisors" ? copy.divisors(...item.values) : copy[item.request](...item.range);
  const notice = draft.notice?.kind === "added" ? copy.added(draft.notice.value!)
    : draft.notice?.kind === "repeat" ? copy.repeat(draft.notice.value!)
    : draft.notice ? copy[draft.notice.kind] : "";
  const feedback = result?.kind === "right" && set ? (draft.none ? copy.noAnswer : copy.allRight)
    : result?.kind === "missing" && draft.none ? copy.noneWrong
    : result ? copy[result.kind] : "";
  const wrongRows = result && "wrongRows" in result ? result.wrongRows : undefined;
  const invalid = !!result && (set ? result.kind === "pending" : result.kind !== "right");
  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (done) return;
    save(prev => addConditionAnswer(prev));
    input.current?.focus();
  }
  const field = <TextField id="dw-condition-number" ref={input} label={set ? copy.entry : copy.single}
    inputMode="numeric" autoComplete="off" maxLength={3} value={draft.entry} readOnly={done}
    aria-invalid={invalid || undefined} aria-describedby={invalid ? "dw-feedback" : undefined}
    onChange={event => edit({ entry: event.currentTarget.value, phase: "open", none: false })} />;
  return <section className="dw-puzzle" data-case={item.id} data-phase={draft.phase} aria-labelledby="dw-question">
    <h3 id="dw-question" tabIndex={-1}>{heading}</h3>
    {item.kind === "interval" && <>
      <p>{copy.includesEnds}</p>
      <ul className="dw-work-rows">
        {item.sizes.map((size, index) => <li key={size}>{copy.requirement(size, item.offsets[index])}</li>)}
      </ul>
    </>}
    {set ? <>
      <form className="dw-digit-entry" onSubmit={add}>
        {field}
        <Button id="dw-add-number" variant="secondary" type="submit" disabled={done}>{copy.add}</Button>
      </form>
      <p id="dw-add-notice" className="dw-add-notice" role="status">{notice}</p>
      <div className="dw-answers">
        <h4 id="dw-answer-heading" ref={listHeading} tabIndex={-1}>{copy.list}</h4>
        <ul className="dw-answer-list" id="dw-answer-list" aria-labelledby="dw-answer-heading">
          {draft.answers.map(number => <li key={number}>
            {done ? <span data-answer={number}>{number}</span>
              : <Button variant="secondary" data-answer={number} aria-label={copy.remove(number)} onClick={() => {
                save(prev => ({
                  ...prev, phase: "open", notice: undefined, answers: prev.answers.filter(current => current !== number),
                }));
                listHeading.current?.focus();
              }}>{number} <span aria-hidden="true">×</span></Button>}
          </li>)}
        </ul>
        <Button id="dw-none" variant="secondary" aria-pressed={draft.none}
          disabled={done || !!draft.answers.length || !!draft.entry}
          onClick={() => edit({ none: !draft.none, phase: "open" })}>{copy.none}</Button>
      </div>
    </> : <div className="dw-number-fields">{field}</div>}
    <WorkshopResponse result={draft.phase === "worked" ? "worked" : result?.kind ?? null}
      feedback={<>
        {feedback}
        {wrongRows?.length ? <ConditionRows rows={wrongRows} /> : null}
      </>} done={done}
      hint={item.kind === "divisors" ? copy.hintDivisors : copy.hintInterval} hintOpen={draft.hint}
      onHint={() => save(prev => ({ ...prev, hint: !prev.hint }))} onCheck={() => edit({ phase: "checked" })}
      onReveal={() => edit({ phase: "worked" })} onRetry={() => save(initialConditions)}
      workedTitle={copy.worked}>
      {done && <ConditionsWorked item={item} />}
    </WorkshopResponse>
  </section>;
}

function ConditionsWorked({ item }: { item: Conditions }) {
  const { locale } = useLanguage();
  const copy = conditionsWords(locale);
  const { answers, common, inspection, divisorBound } = conditionsWork(item);
  const format = (nums: readonly number[]) => new Intl.ListFormat(locale).format(nums.map(String));
  const reasoning = divisorBound !== undefined ? copy.methodDivisors(divisorBound)
    : item.kind === "interval" && incompatibleParity(item) ? copy.parity(...item.sizes, ...item.offsets) : copy.methodInterval;
  return <>
    <p>{reasoning}</p>
    {answers.length ? <ul className="dw-answer-list dw-solutions" id="dw-solution-list" aria-label={copy.solutions}>
      {answers.map(number => <li key={number} data-solution={number}>{number}</li>)}
    </ul> : <p>{copy.none}</p>}
    {item.kind === "interval" && item.request !== "all" && <>
      <p><b>{copy.allMatches}</b> {format(common)}</p>
      <p>{item.request === "least" ? copy.first : copy.last}</p>
    </>}
    {inspection.length > 0 && <details>
      <summary>{copy.inspect}</summary>
      <ConditionRows rows={inspection} />
    </details>}
  </>;
}

function ConditionRows({ rows }: { rows: readonly ReturnType<typeof inspectConditions>[] }) {
  const { locale } = useLanguage();
  const copy = conditionsWords(locale);
  return <ul className="dw-work-rows">
    {rows.map(row => <li key={row.candidate} data-value={row.candidate} data-pass={row.passes}>
      <b>{row.candidate}</b>
      {!row.inRange && <p>{row.checks.length ? copy.outsideRange : copy.zero}</p>}
      {row.checks.map((check, index) => <p key={index}>
        {check.equation} <b>{check.passes ? copy.pass : copy.fail}</b>
      </p>)}
    </li>)}
  </ul>;
}
