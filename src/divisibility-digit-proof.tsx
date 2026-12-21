import { useLanguage } from "./language";
import type { Exercise } from "./content/divisibility";
import { wording } from "./content/divisibility-copy";
import { digitProof, type Draft } from "./learning/divisibility";

export function DigitProof({ q, draft }: { q: Exercise; draft: Draft }) {
  const { locale } = useLanguage();
  const copy = wording(locale);
  const { original, valid, invariant, missing, extra, rows } = digitProof(q, draft);
  return <div className="dv-work dv-digit-proof">
    {invariant && <strong>{copy("allPass").replace("#", String(invariant))}</strong>}
    {original && <p data-original-digits={original.join(",")}>
      {copy("yourAnswer")} · <b>{original.length ? original.join(", ") : copy("blank")}</b>
    </p>}
    <p className="dv-digit-set"><b>{copy("validDigits")}</b> {valid.join(", ")}</p>
    {missing.length > 0 && <p>{copy("missedDigits")} · <b>{missing.join(", ")}</b></p>}
    {extra.length > 0 && <p>{copy("extraDigits")} · <b>{extra.join(", ")}</b></p>}
    <details>
      <summary>{copy("inspectDigits")}</summary>
      <ul role="list">
        {rows.map(({ digit, number, outcome, chosen, sets }) =>
          <li key={digit} data-candidate={digit} data-outcome={outcome}
            data-choice={chosen === undefined ? undefined : chosen ? "yes" : "no"}>
            {number === null ? <div className="dv-candidate">
              <b>{digit}</b> {copy("leading")}
            </div> : <details>
              <summary>
                <span className="dv-candidate">
                  <b>{digit}</b>
                  <strong>{number}</strong>
                  {chosen && <span>{copy("chosen")}</span>}
                  <strong className={outcome === "pass" ? "dv-pass" : "dv-fail"}>
                    {copy(outcome === "pass" ? "works" : "excluded")}
                  </strong>
                </span>
              </summary>
              {sets.map(set => set.checks.map(test =>
                <div className="dv-test" key={set.divisor + "-" + test.divisor}>
                  <b>{copy("test").replace("#", String(test.divisor))}</b>
                  <span>{test.work}</span>
                  <strong className={test.pass ? "dv-pass" : "dv-fail"}>{copy(test.pass ? "yes" : "no")}</strong>
                </div>))}
            </details>}
          </li>)}
      </ul>
    </details>
  </div>;
}
