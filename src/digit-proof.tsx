import { useLayoutEffect, useRef } from "react";
import { digitProofExamples } from "./content/digit-proof";
import { useLanguage } from "./language";
import { useSaved } from "./learner";
import { digitExchanges, digitProof, groupSize, type Triples } from "./math/digit-proof";
import { Button } from "./ui";
import "./digit-proof.css";

type Phase = "prediction" | "exchange" | "proof";
type DigitProofView = { open: boolean; phase: Phase; predictions: Record<number, number> };
const initialView: DigitProofView = { open: false, phase: "prediction", predictions: {} };
const answers = Array.from({ length: groupSize }, (_, value) => value);
const examples = digitProofExamples.map(digitProof);
const placeLabels = { hundreds: "digitProofHundreds", tens: "digitProofTens", ones: "digitProofOnes" } as const;

function Groups({ value, groups, loose }: Triples) {
  const { t } = useLanguage();
  const groupsLabel = t("digitProofGroups", { count: groups });
  const looseLabel = t("digitProofLoose", { count: loose });
  return <figure className="digit-proof-groups" data-digit-proof-value={value}>
    <div className="digit-proof-piles" role="img" aria-label={`${groupsLabel} ${looseLabel}`}>
      <div className="digit-proof-full" aria-hidden="true">
        {Array.from({ length: groups }, (_, index) => <span className="digit-proof-triplet" key={index} data-digit-proof-group="">
          {answers.map(tile => <span className="digit-proof-tile" key={tile} />)}
        </span>)}
      </div>
      <div className="digit-proof-outside" aria-hidden="true">
        {Array.from({ length: loose }, (_, index) => <span className="digit-proof-tile" key={index} data-digit-proof-leftover="" />)}
        {loose === 0 && <span className="digit-proof-empty">0</span>}
      </div>
    </div>
    <figcaption aria-hidden="true"><span>{groupsLabel}</span> <span>{looseLabel}</span></figcaption>
  </figure>;
}

function WorkedNumber({ example }: { example: ReturnType<typeof digitProof> }) {
  const { t } = useLanguage();
  const { value, parts, setAside, regrouped, sumEquation } = example;
  return <article className="digit-proof-sheet" data-digit-proof-number={value} data-digit-proof-left={regrouped.loose}
    data-digit-proof-single-count={regrouped.value}>
    <h4>{value}</h4>
    <ul className="digit-proof-places" role="list">
      {parts.map(({ place, digit, loose }) => <li key={place} data-digit-proof-place={place}>
        <span>{t(placeLabels[place])}</span>
        <strong role="math" aria-label={t("digitProofSend", { digit, loose })}>{digit} → {loose}</strong>
      </li>)}
    </ul>
    <p>{t("digitProofSetAside", { count: setAside })}</p>
    <p className="digit-proof-equation" role="math" aria-label={t("digitProofSumSpoken", {
      hundreds: parts[0].loose, tens: parts[1].loose, ones: parts[2].loose, value: regrouped.value,
    })}>{sumEquation}</p>
    <Groups {...regrouped} />
    <p className="digit-proof-result">{regrouped.loose === 0
      ? t("digitProofAllFit", { value }) : t("digitProofLeaves", { value, loose: regrouped.loose })}</p>
  </article>;
}

export function DigitProof() {
  const { locale, t } = useLanguage();
  const [view, save] = useSaved<DigitProofView>("digitProof/" + locale, initialView);
  const heading = useRef<HTMLHeadingElement>(null);
  const focusPhase = useRef<Phase | null>(null);
  useLayoutEffect(() => {
    if (view.phase === focusPhase.current && view.open) {
      focusPhase.current = null;
      heading.current?.focus();
    }
  }, [locale, view.open, view.phase]);

  function go(phase: Phase) {
    focusPhase.current = phase;
    save(previous => ({ ...previous, phase, predictions: phase === "prediction" ? {} : previous.predictions }));
  }

  return <details id="digit-proof" className="digit-proof" open={view.open} onToggle={event => {
    const open = event.currentTarget.open;
    save(previous => previous.open === open ? previous : { ...previous, open });
  }}>
    <summary id="digit-proof-toggle">{t("digitProofTitle")}</summary>
    {view.open && <div className="digit-proof-content">
      {view.phase === "prediction" && <>
        <h3 id="digit-proof-prediction" tabIndex={-1} ref={heading}>{t("digitProofPredict")}</h3>
        <p>{t("digitProofLead")}</p>
        <div className="digit-proof-columns">
          {digitExchanges.map(({ value }) => <fieldset id={`digit-proof-predict-${value}`} key={value}>
            <legend>{t("digitProofStart", { value })}</legend>
            <div className="digit-proof-options">
              {answers.map(answer => <label key={answer}>
                <input type="radio" name={`digit-proof-${value}`} value={answer} checked={view.predictions[value] === answer}
                  onChange={() => save(previous => ({ ...previous, predictions: { ...previous.predictions, [value]: answer } }))} />
                <span>{answer}</span>
              </label>)}
            </div>
          </fieldset>)}
        </div>
        <Button id="digit-proof-show" disabled={digitExchanges.some(({ value }) => view.predictions[value] === undefined)}
          onClick={() => go("exchange")}>{t("digitProofShow")}</Button>
      </>}
      {view.phase === "exchange" && <>
        <h3 id="digit-proof-exchange" tabIndex={-1} ref={heading}>{t("digitProofExchange")}</h3>
        <p>{t("digitProofExchangeLead")}</p>
        <div className="digit-proof-columns">
          {digitExchanges.map(exchange => <div className="digit-proof-sheet" key={exchange.value}>
            <p>{t("digitProofGuess", { value: exchange.value, guess: view.predictions[exchange.value] })}</p>
            <p className="digit-proof-equation" role="math" aria-label={t("digitProofExchangeSpoken", exchange)}>{exchange.equation}</p>
            <Groups {...exchange} />
          </div>)}
        </div>
        <Button id="digit-proof-strip" onClick={() => go("proof")}>{t("digitProofStrip")}</Button>
      </>}
      {view.phase === "proof" && <>
        <h3 id="digit-proof-proof" tabIndex={-1} ref={heading}>{t("digitProofCompare")}</h3>
        <p>{t("digitProofCompareLead")}</p>
        <div className="digit-proof-columns">
          {examples.map(example => <WorkedNumber example={example} key={example.value} />)}
        </div>
        <p>{t("digitProofSameLast", { digit: examples[0].parts[2].digit })}</p>
        <Button variant="secondary" id="digit-proof-reset" onClick={() => go("prediction")}>{t("digitProofReset")}</Button>
      </>}
    </div>}
  </details>;
}
