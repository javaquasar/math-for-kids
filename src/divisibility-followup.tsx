import { useLanguage } from "./language";
import { Button } from "./ui";
import { Digits } from "./divisibility-controls";
import { RuleComparison, TestResults } from "./divisibility-test-results";
import { wording } from "./content/divisibility-copy";
import { followUpWording } from "./content/divisibility-followup-copy";
import { gradeFollowUp, type FollowUp } from "./learning/divisibility-followup";
import type { FollowUpDraft } from "./learning/divisibility-mixed-book";
import { numberChecks } from "./math/divisibility-lab";

type OfferProps = { kind: FollowUp["kind"]; start: () => void; skip: () => void };

export function FollowUpOffer({ kind, start, skip }: OfferProps) {
  const { locale } = useLanguage();
  const text = followUpWording(locale);
  return <aside className="fu-offer" data-kind={kind} aria-labelledby="followup-invite">
    <h3 id="followup-invite">{text("invite")}</h3>
    <p id="followup-reason">{text(kind)}</p>
    <div className="fu-actions">
      <Button id="followup-start" variant="secondary" onClick={start}>{text("start")} →</Button>
      <Button id="followup-skip" variant="quiet" onClick={skip}>{text("skip")}</Button>
    </div>
  </aside>;
}

type TaskProps = {
  task: FollowUp;
  original: number;
  draft: FollowUpDraft;
  edit: (patch: Partial<FollowUpDraft>, target?: string) => void;
  back: () => void;
};

export function FollowUpTask({ task, original, draft, edit, back }: TaskProps) {
  const { locale } = useLanguage();
  const copy = wording(locale);
  const text = followUpWording(locale);
  const { selected, answers, worked, checked } = draft;
  const compare = task.kind === "rule";
  const result = checked ? gradeFollowUp(task, selected, answers) : null;
  const solved = result === "right";
  const disclosed = worked || solved;
  const rows = disclosed ? numberChecks(task.options, task.number) : null;
  function feedback() {
    if (worked) return copy("worked");
    switch (result) {
      case "right": return copy("right");
      case "empty": return compare ? text("both") : copy("empty");
      case "missing": return text("more");
      case "extra": return text("fewer");
      case "compare": return text("recheck");
      case null: return "";
    }
  }
  const message = feedback();
  return <section className="dv-task fu-task" data-kind={task.kind} data-number={task.number}>
    <strong className="fu-label">{text("label")}</strong>
    <h2 id="followup-heading" tabIndex={-1} aria-describedby="followup-number">
      {text(disclosed ? "result" : compare ? "compare" : "select")}
    </h2>
    <div id="followup-number"><Digits text={String(task.number)} suffix={0} /></div>
    {!disclosed && <>
      {compare ? <div className="fu-tests">
        {task.options.map(d => <fieldset className="fu-test" key={d} data-divisor={d}>
          <legend>{copy("test").replace("#", String(d))}</legend>
          <div className="fu-actions">
            {([true, false] as const).map(value => {
              const key = value ? "yes" : "no";
              const chosen = answers[d] === value;
              return <Button key={key} variant="secondary" data-answer={key} aria-pressed={chosen}
                onClick={() => edit({ answers: { ...answers, [d]: value } })}>
                {chosen && <span aria-hidden="true">✓</span>}{copy(key)}
              </Button>;
            })}
          </div>
        </fieldset>)}
      </div> : <div className="mx-grid" role="group" aria-labelledby="followup-heading">
        {task.options.map(d => {
          const chosen = selected.includes(d);
          return <Button className="mx-option fu-option" key={d} variant="secondary" data-divisor={d}
            aria-pressed={chosen} onClick={() => edit({
              selected: chosen ? selected.filter(value => value !== d) : [...selected, d],
            })}><span aria-hidden="true">{chosen ? "✓" : ""}</span>{d}</Button>;
        })}
      </div>}
      <div className="dv-actions">
        <Button id="followup-check" onClick={() => edit({ checked: true }, "followup-feedback")}>{copy("check")}</Button>
        <Button id="followup-reveal" variant="quiet" onClick={() => edit({ worked: true }, "followup-feedback")}>
          {copy("show")}
        </Button>
      </div>
    </>}
    <div role="status">{message && <p id="followup-feedback" tabIndex={-1}
      className={solved ? "fu-success dv-ok" : worked ? "fu-guided" : "fu-retry dv-retry"}>{message}</p>}</div>
    {rows && <div className="fu-work mx-work">
      {compare
        ? <RuleComparison number={task.number} rows={rows} answers={answers} />
        : <TestResults number={task.number} rows={rows} selected={selected} followUp />}
    </div>}
    <div className="fu-return">
      <Button variant="secondary" id="followup-back" onClick={back} aria-describedby="followup-saved">
        ← {text("back", original)}
      </Button>
      <p id="followup-saved">{text("saved")}</p>
    </div>
  </section>;
}
