import { useLanguage } from "./language";
import { ruleText, wording } from "./content/divisibility-copy";
import { mixedWording } from "./content/divisibility-mixed-copy";
import { suffixLength, type Divisor } from "./math/divisibility";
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
        {checks.map(test => <div key={test.divisor} className="mx-equation">
          {checks.length > 1 && <b>{copy("test").replace("#", String(test.divisor))}</b>}
          <Ending number={number} divisor={test.divisor} />
          <span>{test.work}</span>
          {checks.length > 1 && <strong className={test.pass ? "dv-pass" : "dv-fail"}>
            {copy(test.pass ? "yes" : "no")}
          </strong>}
        </div>)}
      </li>;
    })}
  </ul>;
}
