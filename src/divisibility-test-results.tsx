import { useLanguage } from "./language";
import { ruleText, wording } from "./content/divisibility-copy";
import { followUpWording } from "./content/divisibility-followup-copy";
import type { FollowUpDraft } from "./learning/divisibility-mixed-book";
import { contrastChecks } from "./math/divisibility-followup";
import { mixedWording } from "./content/divisibility-mixed-copy";
import { suffixLength, type Divisor, type RuleCheck } from "./math/divisibility";
import type { numberChecks } from "./math/divisibility-lab";

function Ending({ number, divisor }: { number: number; divisor: Divisor }) {
  const { locale } = useLanguage();
  const length = suffixLength(divisor);
  if (!length) return null;
  const digits = String(number);
  const tail = digits.slice(-length);
  return <span className="mx-ending" role="img" aria-label={mixedWording(locale)("ending", tail.split("").join(" "))}>
    {digits.slice(0, -length)}<u>{tail}</u> →
  </span>;
}

type Props = {
  number: number;
  rows: ReturnType<typeof numberChecks>;
  selected: readonly Divisor[];
  followUp?: boolean;
};

export function TestResults({ number, rows, selected, followUp }: Props) {
  const { locale } = useLanguage();
  const copy = wording(locale);
  const text = mixedWording(locale);
  return <ul role="list">
    {rows.map(({ divisor, pass, checks }) => {
      const mismatch = selected.length > 0 && selected.includes(divisor) !== pass;
      return <li key={divisor} className={followUp ? "mx-row fu-row" : "mx-row"} data-divisor={divisor} data-pass={pass}>
        <div className="mx-result">
          <strong>{copy("test").replace("#", String(divisor))}</strong>
          <b className={pass ? "dv-pass" : "dv-fail"}>{copy(pass ? "yes" : "no")}</b>
          {mismatch && <em>{text(pass ? "missed" : "extra")}</em>}
        </div>
        {followUp && <p className="mx-principle">{ruleText(divisor, locale)}</p>}
        <Calculations number={number} checks={checks} />
      </li>;
    })}
  </ul>;
}

function Calculations({ number, checks }: { number: number; checks: RuleCheck[] }) {
  const { locale } = useLanguage();
  const copy = wording(locale);
  return checks.map(test => <div key={test.divisor} className="mx-equation">
    {checks.length > 1 && <b>{copy("test").replace("#", String(test.divisor))}</b>}
    <Ending number={number} divisor={test.divisor} />
    <span>{test.work}</span>
    {checks.length > 1 && <strong className={test.pass ? "dv-pass" : "dv-fail"}>
      {copy(test.pass ? "yes" : "no")}
    </strong>}
  </div>);
}

export function RuleComparison({ number, rows, answers }: Pick<Props, "number" | "rows"> & Pick<FollowUpDraft, "answers">) {
  const { locale } = useLanguage();
  const copy = wording(locale);
  const text = followUpWording(locale);
  const { shared, decisions } = contrastChecks(number, rows);
  return <div className="fu-comparison">
    <strong>{shared ? text("shared", shared.divisor) : text("contrast")}</strong>
    <ul role="list">
      {decisions.map(({ divisor, pass, checks, reasons }) => {
        const answer = answers[divisor];
        const prediction = answer === undefined ? "blank" : answer ? "yes" : "no";
        const result = pass ? "yes" : "no";
        return <li key={divisor} className="mx-row fu-row" data-divisor={divisor} data-pass={pass}>
          <h3>{copy("test").replace("#", String(divisor))}</h3>
          <dl>
            <div>
              <dt>{copy("yourAnswer")}</dt>
              <dd data-prediction={prediction}>{copy(prediction)}</dd>
            </div>
            <div>
              <dt>{copy("result")}</dt>
              <dd data-result={result}>{copy(result)}</dd>
            </div>
          </dl>
          {reasons.map(({ test, value, equation }) => <p key={test.divisor} className="fu-decision">
            <Ending number={number} divisor={test.divisor} />{" "}
            {equation ?? text(test.pass ? "passes" : "fails", test.divisor, value)}
          </p>)}
          <details>
            <summary>{text("calculations")}</summary>
            <p className="mx-principle">{ruleText(divisor, locale)}</p>
            <Calculations number={number} checks={checks} />
          </details>
        </li>;
      })}
    </ul>
  </div>;
}
