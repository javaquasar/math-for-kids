import { useLayoutEffect, useRef } from "react";
import { useLanguage } from "./language";
import { useSaved } from "./learner";
import { Button } from "./ui";
import { workshopWords } from "./content/divisibility-workshop";
import { constructorCases, constructorWords, type ConstructorCase } from "./content/workshop-constructor";
import { addConstructorNumber, checkConstructor, initialConstructor, pressConstructorDigit, undoConstructor } from "./learning/workshop-constructor";
import { constructorSolutions, constructorWork } from "./math/workshop-constructor";
import { useWorkshopCases, workshopStorage } from "./workshop-cases";

export function NumberConstructor() {
  const { item, position, navigation } = useWorkshopCases("d25", constructorCases);
  return <>
    {position}
    <ConstructorPuzzle key={item.id} item={item} />
    {navigation}
  </>;
}

function ConstructorPuzzle({ item }: { item: ConstructorCase }) {
  const { locale } = useLanguage();
  const copy = constructorWords(locale);
  const shared = workshopWords(locale);
  const [draft, save] = useSaved(workshopStorage + "/d25/" + item.id, initialConstructor);
  const format = (nums: readonly number[]) => new Intl.ListFormat(locale).format(nums.map(String));
  const result = draft.phase === "checked" ? checkConstructor(item, draft) : null;
  const done = draft.phase === "worked" || result?.kind === "right";
  const worked = useRef<HTMLHeadingElement>(null);
  const focusWorked = useRef(false);

  useLayoutEffect(() => {
    if (done && focusWorked.current) worked.current?.focus();
    focusWorked.current = false;
  }, [done, draft.phase]);

  const notice = draft.notice;
  const noticeText = !notice ? "" : "number" in notice ? copy[notice.kind](notice.number)
    : notice.kind === "incomplete" ? copy.incomplete(item.length) : copy[notice.kind];
  const feedback = !result ? "" : "values" in result ? copy[result.kind](format(result.values))
    : result.kind === "incomplete" ? copy.incomplete(item.length) : copy[result.kind];

  return <section className="dw-puzzle" data-case={item.id} aria-labelledby="dw-question">
    <h3 id="dw-question" tabIndex={-1}>{copy[item.goal](item.length, format(item.divisors))}</h3>
    <p>{copy.required(format(item.required))} {copy.repeat}</p>
    <div id="dw-number" className="dv-numeral dw-pattern" role="status"
      aria-label={copy.build + " · " + (draft.digits.join("") || copy.empty)}>
      {Array.from({ length: item.length }, (_, place) => <span key={place} aria-hidden="true"
        className={draft.digits[place] === undefined ? "dv-slot" : undefined}>{draft.digits[place] ?? "?"}</span>)}
    </div>
    <div className="dw-constructor-tools" role="group" aria-label={copy.digits}>
      {item.allowed.map(digit => <Button key={digit} id={"dw-constructor-digit-" + digit} variant="secondary"
        disabled={done} onClick={() => save(prev => pressConstructorDigit(item, prev, digit))}>{digit}</Button>)}
      <Button id="dw-undo" variant="quiet" disabled={done || !draft.digits.length} onClick={() => save(undoConstructor)}>
        {copy.undo}
      </Button>
      {item.goal === "all" && <Button id="dw-add" variant="secondary" disabled={done}
        onClick={() => save(prev => addConstructorNumber(item, prev))}>{copy.add}</Button>}
    </div>
    <p id="dw-add-notice" className="dw-add-notice" role="status">{noticeText}</p>
    {item.goal === "all" && <div className="dw-answers">
      <h4 id="dw-answer-heading" tabIndex={-1}>{copy.list}</h4>
      <ul className="dw-answer-list" id="dw-answer-list" aria-labelledby="dw-answer-heading">
        {draft.answers.map(number => <li key={number}>
          {done ? <span data-answer={number}>{number}</span>
            : <Button variant="secondary" data-answer={number} aria-label={copy.remove(number)} onClick={() => {
              save(prev => ({ ...prev, answers: prev.answers.filter(answer => answer !== number), phase: "open", notice: undefined }));
              document.getElementById("dw-answer-heading")?.focus();
            }}>{number} <span aria-hidden="true">×</span></Button>}
        </li>)}
      </ul>
    </div>}
    <div id="dw-feedback" className={feedback ? (done ? "dv-ok" : "dv-retry") : undefined} role="status">
      {feedback}
      {result?.kind === "others" && <ul>
        {result.rejected.map(({ number, needs, failed, complete, permitted }) => <li key={number} data-rejected-number={number}>
          <strong>{number}</strong>{" · "}
          {!complete && <>{copy.rejectedLength(item.length)}{" "}</>}
          {!permitted && <>{copy.rejectedDigits(format(item.allowed))}{" "}</>}
          {needs.length > 0 && <>{copy.rejectedNeeds(format(needs))}{" "}</>}
          {failed.length > 0 && copy.failed(format(failed))}
        </li>)}
      </ul>}
    </div>
    <div className="dw-actions">
      {!done && <Button id="dw-check" onClick={() => {
        focusWorked.current = true;
        save(prev => ({ ...prev, phase: "checked", notice: undefined }));
      }}>{shared.check}</Button>}
      {(done || result) && <Button id="dw-retry" variant={done ? "primary" : "secondary"} onClick={() => {
        save(initialConstructor);
        document.getElementById("dw-question")?.focus();
      }}>{shared.retry}</Button>}
      {!done && <>
        <Button id="dw-hint" variant="secondary" aria-expanded={draft.hint} aria-controls="dw-hint-text"
          onClick={() => save(prev => ({ ...prev, hint: !prev.hint }))}>{draft.hint ? shared.hideHint : shared.hint}</Button>
        <Button id="dw-show" variant="quiet" onClick={() => {
          focusWorked.current = true;
          save(prev => ({ ...prev, phase: "worked", notice: undefined }));
        }}>{shared.show}</Button>
      </>}
    </div>
    <div id="dw-hint-text" className="dw-hint" hidden={!draft.hint || done}>{copy.hint[item.id as keyof typeof copy.hint]}</div>
    {done && <ConstructorWorked item={item} heading={worked} />}
  </section>;
}

function ConstructorWorked({ item, heading }: { item: ConstructorCase; heading: React.Ref<HTMLHeadingElement> }) {
  const { locale } = useLanguage();
  const copy = constructorWords(locale);
  const shared = workshopWords(locale);
  const solutions = constructorSolutions(item);
  const answer = item.goal === "smallest" ? solutions[0] : item.goal === "largest" ? solutions.at(-1) : undefined;
  const worked = constructorWork(item, answer === undefined ? solutions : [answer]);
  return <div id="dw-worked" className="dw-worked">
    <h4 id="dw-worked-title" tabIndex={-1} ref={heading}>{shared.worked}</h4>
    <p>{copy.method}</p>
    <ul className="dw-answer-list dw-solutions" id="dw-solution-list" aria-label={copy.answers}>
      {solutions.map(number => <li key={number} data-solution={number}
        data-extreme={number === answer ? true : undefined}>{number}</li>)}
    </ul>
    {answer !== undefined && <p>{copy.extreme(answer)}</p>}
    <details>
      <summary>{copy.inspect}</summary>
      {worked.map(({ number, tests }) => <div key={number} className="dv-line">
        <strong>{number}</strong>
        {tests.map(({ divisor, work }) => <div key={divisor} className="dv-test">
          <b>{copy.test(divisor)}</b><span>{work}</span>
        </div>)}
      </div>)}
    </details>
  </div>;
}
