import { useLayoutEffect, useRef, type FormEvent } from "react";
import { useLanguage } from "./language";
import { useSaved } from "./learner";
import { Button, TextField } from "./ui";
import { workshopWords } from "./content/divisibility-workshop";
import { missingDigitsCases, missingDigitsWords, type MissingDigitsCase } from "./content/workshop-missing-digits";
import { missingDigitWork, startsWithBlank } from "./math/workshop-missing-digits";
import { addMissingDigits, checkMissingDigits, initialMissingDigits, missingDigitsFailures,
  submitMissingDigits, type MissingDigitsDraft } from "./learning/workshop-missing-digits";
import { useWorkshopCases, workshopStorage } from "./workshop-cases";

export function MissingDigits() {
  const { item, index, position, navigation } = useWorkshopCases("d24", missingDigitsCases);
  return <>
    {position}
    <MissingDigitsPuzzle key={item.id} item={item} index={index} />
    {navigation}
  </>;
}

function MissingDigitsPuzzle({ item, index }: { item: MissingDigitsCase; index: number }) {
  const { locale } = useLanguage();
  const copy = missingDigitsWords(locale);
  const shared = workshopWords(locale);
  const [draft, save] = useSaved(workshopStorage + "/d24/" + item.id, initialMissingDigits);
  const first = useRef<HTMLInputElement>(null);
  const second = useRef<HTMLInputElement>(null);
  const listHeading = useRef<HTMLHeadingElement>(null);
  const format = (nums: readonly number[]) => new Intl.ListFormat(locale).format(nums.map(String));
  const result = draft.phase === "checked" ? checkMissingDigits(item, draft) : null;
  const done = draft.phase === "worked" || result?.kind === "right";
  const focusWorked = useRef(false);
  useLayoutEffect(() => {
    if (done && focusWorked.current) document.getElementById("dw-worked-title")?.focus();
    focusWorked.current = false;
  }, [done, draft.phase]);
  const notice = draft.notice;
  const noticeText = !notice ? "" : "number" in notice ? copy[notice.kind](notice.number) : copy[notice.kind];
  const resultText = result?.kind === "right" && draft.empty ? copy.rightEmpty
    : result?.kind === "missing" && draft.empty ? copy.emptyWrong
    : result?.kind === "extra" ? copy.extra(format(result.excluded))
    : result ? copy[result.kind] : "";
  const failures = result?.kind === "extra" ? missingDigitsFailures(item, result.excluded) : [];
  const edit = (changes: Partial<MissingDigitsDraft>) => save(prev => ({
    ...prev, phase: "open", notice: undefined, ...changes,
  }));
  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (done) return;
    const updated = addMissingDigits(item, draft);
    save(prev => addMissingDigits(item, prev));
    if (updated.notice?.kind === "added" || updated.notice?.kind === "leading" || !draft.first) first.current?.focus();
    else if (!draft.second) second.current?.focus();
  }

  return <form className="dw-puzzle" data-case={item.id} onSubmit={add}>
    <h3 id="dw-question" tabIndex={-1}>{copy.question(format(item.divisors))}</h3>
    <p>{copy.intro}</p>
    <div className="dv-numeral dw-pattern" role="img" aria-label={copy.pattern(item.mask.split("").join(" · "))}>
      {[...item.mask].map((symbol, slot) => <span aria-hidden="true" key={slot}
        className={symbol === "?" ? "dv-slot" : undefined}>{symbol}</span>)}
    </div>
    <div className="dw-digit-entry">
      <TextField ref={first} id="dw-digits-first" label={copy.first} className="dw-digit-input"
        inputMode="numeric" autoComplete="off" maxLength={1} value={draft.first} readOnly={done}
        onChange={event => edit({ first: event.currentTarget.value })} />
      <TextField ref={second} id="dw-digits-second" label={copy.second} className="dw-digit-input"
        inputMode="numeric" autoComplete="off" maxLength={1} value={draft.second} readOnly={done}
        onChange={event => edit({ second: event.currentTarget.value })} />
      <Button id="dw-add" type="submit" variant="secondary" disabled={done}>{copy.add}</Button>
    </div>
    <p className="dw-add-notice" id="dw-add-notice" role="status">{noticeText}</p>
    <div className="dw-answers">
      <h4 id="dw-answer-heading" ref={listHeading} tabIndex={-1}>{copy.list}</h4>
      <ul className="dw-answer-list" id="dw-answer-list" aria-labelledby="dw-answer-heading">
        {draft.answers.map(number => <li key={number}>
          {done ? <span data-answer={number}>{number}</span>
            : <Button variant="secondary" data-answer={number} aria-label={copy.remove(number)} onClick={() => {
              edit({ answers: draft.answers.filter(current => current !== number) });
              listHeading.current?.focus();
            }}>{number} <span aria-hidden="true">×</span></Button>}
        </li>)}
      </ul>
      <Button id="dw-none" variant="secondary" aria-pressed={draft.empty} disabled={done || !!draft.answers.length}
        onClick={() => edit({ empty: !draft.empty })}>{copy.none}</Button>
    </div>
    <div id="dw-feedback" className={resultText ? (done ? "dv-ok" : "dv-retry") : undefined} role="status">
      {resultText}
      {failures.length > 0 && <ul>
        {failures.map(({ number, divisors }) => <li key={number}>{copy.fails(number, format(divisors))}</li>)}
      </ul>}
    </div>
    <div className="dw-actions">
      {!done && <Button id="dw-check" onClick={() => {
        focusWorked.current = true;
        save(submitMissingDigits);
      }}>{shared.check}</Button>}
      {(done || result) && <Button id="dw-retry" variant={done ? "primary" : "secondary"}
        onClick={() => {
          save(initialMissingDigits);
          first.current?.focus();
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
    <div id="dw-hint-text" className="dw-hint" hidden={!draft.hint || done}>{copy.hint[index]}</div>
    {done && <MissingDigitsWorked item={item} />}
  </form>;
}

function MissingDigitsWorked({ item }: { item: MissingDigitsCase }) {
  const { locale } = useLanguage();
  const copy = missingDigitsWords(locale);
  const shared = workshopWords(locale);
  const worked = missingDigitWork(item.mask, item.divisors);
  return <div id="dw-worked" className="dw-worked">
    <h4 id="dw-worked-title" tabIndex={-1}>{shared.worked}</h4>
    <p>{worked.length ? copy.method + " " + copy.firstRange(Number(startsWithBlank(item.mask))) : copy.noEven}</p>
    <ul className="dw-answer-list dw-solutions" id="dw-solution-list" aria-label={copy.numbers}>
      {worked.map(({ number }) => <li key={number} data-solution={number}>{number}</li>)}
    </ul>
    {worked.length > 0 && <details>
      <summary>{copy.inspect}</summary>
      {worked.map(({ number, tests }) => <div key={number} className="dv-line">
        <strong>{number}</strong>
        {tests.map(({ divisor, work }) => <div key={divisor} className="dv-test">
          <b>{copy.checkFor(divisor)}</b><span>{work}</span>
        </div>)}
      </div>)}
    </details>}
  </div>;
}
