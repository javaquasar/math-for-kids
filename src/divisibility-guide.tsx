import { useLayoutEffect, useMemo, useState, type FormEvent, type MouseEvent } from "react";
import {
  guideDivisors, guideExamples, guideFamilies, guideFamilyOrder, guideGeneralExample, guideGroupExample, guideGroups,
  guideWording, type GuideFamily,
} from "./content/divisibility-guide";
import { ruleText } from "./content/divisibility-copy";
import type { Locale } from "./content/publication";
import { useDivision } from "./division-session";
import { useLanguage } from "./language";
import { numeralKey } from "./learning/model-exposure";
import { guideAssessedDivisions } from "./learning/reference-guide";
import { distribute } from "./math/division";
import { useModels } from "./models-session";
import { guideExactDivision, guideProof, guideSelection, parseGuideNumber, type GuideDivisor, type GuideProof } from "./math/divisibility-guide";
import { Button, TextField } from "./ui/controls";
import "./divisibility-guide.css";

type Copy = ReturnType<typeof guideWording>;
type Check = GuideProof["checks"][number];

const headingId = "divisibility-guide-title";
const overviewId = "divisibility-guide-overview";
const explorerId = "divisibility-guide-explorer";
const numberId = "divisibility-guide-number";
const divisorId = "divisibility-guide-divisor";
const ruleId = (divisor: GuideDivisor) => "divisibility-guide-rule-" + divisor;
const choices: readonly (readonly GuideDivisor[])[] = [...guideDivisors.map(divisor => [divisor]), ...guideGroups];
const defaultChoice = [12] as const;
const choiceValue = (ds: readonly GuideDivisor[]) => ds.join("-");

function followGuideJump(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
  const target = document.getElementById(event.currentTarget.hash.slice(1));
  if (!target) return;
  event.preventDefault();
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: "start", behavior: "instant" });
}

export function DivisibilityGuide() {
  const { locale } = useLanguage();
  const copy = guideWording(locale);
  const [selection, setSelection] = useState("12");

  function tryDivisor(divisor: GuideDivisor) {
    setSelection(String(divisor));
    document.getElementById(numberId)?.focus();
  }
  const { text } = copy;

  return <div className="divisibility-guide">
    <header className="dg-hero">
      <h1 id={headingId} tabIndex={-1}>{text("title")}</h1>
      <p>{text("intro")}</p>
      <a className="wb-button" data-variant="primary" href={"#" + explorerId} onClick={followGuideJump}>{text("try")}</a>
    </header>

    <nav className="dg-overview" aria-labelledby={overviewId}>
      <h2 id={overviewId} tabIndex={-1}>{text("overview")}</h2>
      <div className="dg-overview-family-list">
        {guideFamilyOrder.map(family => <div className="dg-overview-family" key={family} data-family={family}>
          <h3>{copy.family(family)}</h3>
          <ul className="dg-chips">
            {guideFamilies[family].map(divisor => <li key={divisor}>
              <a href={"#" + ruleId(divisor)} onClick={followGuideJump} aria-label={text("divisibleBy", { value: divisor })}>{divisor}</a>
            </li>)}
          </ul>
        </div>)}
      </div>
    </nav>

    <Explorer copy={copy} selection={selection} onSelect={setSelection} />

    {guideFamilyOrder.map(family => <RuleFamily key={family} family={family} copy={copy} locale={locale} onTry={tryDivisor} />)}

    <section className="dg-feature" aria-labelledby="divisibility-guide-groups">
      <h2 id="divisibility-guide-groups">{text("groupTitle")}</h2>
      <p>{text("groupSummary")}</p>
      <ul className="dg-chips dg-group-chips" data-guide-groups>
        {guideGroups.map(group => <li key={choiceValue(group)} data-guide-group={choiceValue(group)}>
          {copy.divisors(group)}
        </li>)}
      </ul>
      <p>{text("groupExample")}</p>
      <div className="dg-pairs">
        {guideGroupExample.numbers.map(number => <div className="dg-example" key={number} data-guide-group-example={number}>
          {guideGroupExample.tests.map(divisor => <div key={divisor} className="dg-exact">
            <b>{text("test", { value: divisor })}</b>
            <span>{guideExactDivision(number, divisor).work}</span>
          </div>)}
        </div>)}
      </div>
    </section>

    <section className="dg-feature dg-general" aria-labelledby="divisibility-guide-general">
      <h2 id="divisibility-guide-general">{text("general")}</h2>
      <p>{text("generalBody")}</p>
      <div className="dg-pairs">
        {guideGeneralExample.numbers.map(number => {
          const outcome = guideExactDivision(number, guideGeneralExample.divisor);
          return <div className="dg-example" key={number} data-pass={outcome.pass}>
            <Verdict copy={copy} pass={outcome.pass} />
            <p className="dg-equation">{outcome.work}</p>
          </div>;
        })}
      </div>
      <h3>{text("zero")}</h3>
      <p>{text("zeroBody")}</p>
    </section>
  </div>;
}

const familyTip = { any: null, last: "lastTip", sum: "sumTip", transform: null, pair: "pairTip" } as const;

function RuleFamily({ family, copy, locale, onTry }: {
  family: GuideFamily; copy: Copy; locale: Locale; onTry: (divisor: GuideDivisor) => void;
}) {
  const id = "divisibility-guide-family-" + family;
  const tip = familyTip[family];
  const { text } = copy;

  return <section className="dg-family" aria-labelledby={id} data-family={family}>
    <h2 id={id}>{copy.family(family)}</h2>
    {tip && <p className="dg-family-tip">{text(tip)}</p>}
    <div className="dg-rule-grid">
      {guideFamilies[family].map(divisor => <article className="dg-rule" key={divisor} data-guide-rule={divisor}
        aria-labelledby={ruleId(divisor)}>
        <h3 id={ruleId(divisor)} tabIndex={-1}>{text("divisibleBy", { value: divisor })}</h3>
        <p>{divisor === 1 ? text("one") : ruleText(divisor, locale)}</p>
        <div className="dg-rule-examples">
          {guideExamples[divisor].map(number => {
            const proof = guideProof(number, divisor);
            return <div className="dg-example" key={number} data-guide-example={number} data-pass={proof.pass}>
              <div className="dg-example-title">
                <strong className="dg-example-number">{number}</strong>
                <Verdict copy={copy} pass={proof.pass} />
              </div>
              <ProofSteps number={number} proof={proof} copy={copy} />
            </div>;
          })}
        </div>
        <div className="dg-rule-actions">
          <Button variant="secondary" onClick={() => onTry(divisor)}>{text("tryDivisor", { value: divisor })}</Button>
          <a className="wb-button" data-variant="quiet" href={"#" + overviewId} onClick={followGuideJump}>{text("toRules")}</a>
        </div>
      </article>)}
    </div>
  </section>;
}

function Verdict({ copy, pass, group = false }: { copy: Copy; pass: boolean; group?: boolean }) {
  const label = group ? pass ? "groupPass" : "groupFail" : pass ? "pass" : "fail";
  return <span className="dg-verdict" data-pass={pass}>
    <span aria-hidden="true">{pass ? "✓" : "×"}</span>{" "}{copy.text(label)}
  </span>;
}

function NumberTiles({ number, check, copy }: { number: number; check: Check; copy: Copy }) {
  const { method, tiles } = check.digits;
  if (method === "plain") return null;
  const first = tiles.filter(tile => tile.group === "first").map(tile => tile.digit);
  const second = tiles.filter(tile => tile.group === "second").map(tile => tile.digit);
  const label = copy.text(method, {
    number, first: first.join(method === "ending" ? "" : ", "),
    second: second.length ? second.join(", ") : copy.text("empty"),
  });

  return <div className="dg-digit-strip" role="img" aria-label={label} data-guide-digit-method={method}>
    {tiles.map(({ digit, group }, position) => <span key={position} aria-hidden="true" data-guide-digit-group={group}>
      {digit}
    </span>)}
  </div>;
}

function ProofSteps({ number, proof, copy }: { number: number; proof: GuideProof; copy: Copy }) {
  const hasComponents = proof.checks.length > 1;
  return <div className="dg-checks">
    {proof.checks.map(check => <div className="dg-check" key={check.divisor} data-guide-test={check.divisor}
      data-pass={check.pass}>
      {hasComponents && <div className="dg-test-title">
        <b>{copy.text("test", { value: check.divisor })}</b>
        <Verdict copy={copy} pass={check.pass} />
      </div>}
      <NumberTiles number={number} check={check} copy={copy} />
      <p className="dg-equation">{check.work}</p>
    </div>)}
  </div>;
}

function Explorer({ copy, selection, onSelect }: { copy: Copy; selection: string; onSelect: (value: string) => void }) {
  const { text } = copy;
  const { workbook: { inventory } } = useLanguage();
  const { remember } = useModels();
  const { send } = useDivision();
  const initial = guideExamples[12][0];
  const [input, setInput] = useState(String(initial));
  const [number, setNumber] = useState<number | null>(initial);
  const [invalid, setInvalid] = useState(false);
  const ds = choices.find(ds => choiceValue(ds) === selection) ?? defaultChoice;
  const result = useMemo(() => number === null ? null : guideSelection(number, ds), [number, ds]);
  const modelKey = number === null || !result?.showsDigitSum ? null : numeralKey(number);

  useLayoutEffect(() => {
    if (modelKey && inventory.cards.some(card => card.lesson === "digits" &&
      card.cases.some(item => item.modelKeys?.includes(modelKey)))) {
      remember([modelKey]);
    }
  }, [modelKey, inventory, remember]);

  useLayoutEffect(() => {
    if (number === null || !result) return;
    for (const { total, plates } of guideAssessedDivisions(inventory, number, result.proofs)) {
      send({ type: "shown", board: distribute(total, plates) });
    }
  }, [number, result, inventory, send]);

  function show(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseGuideNumber(input);
    setInvalid(parsed === null);
    setNumber(parsed);
  }

  return <section className="dg-feature dg-explorer" aria-labelledby={explorerId} data-guide-explorer>
    <h2 id={explorerId} tabIndex={-1}>{text("try")}</h2>
    <p>{text("tryIntro")}</p>
    <form className="dg-form" onSubmit={show}>
      <TextField id={numberId} label={text("input")} hint={text("inputHint")} error={invalid ? text("inputError") : undefined}
        value={input} inputMode="numeric" autoComplete="off" onChange={event => {
          setInput(event.currentTarget.value);
          setNumber(null);
          setInvalid(false);
        }} />
      <label className="wb-field" htmlFor={divisorId}>
        <span className="wb-field-label">{text("choose")}</span>
        <select id={divisorId} className="wb-input" value={selection}
          onChange={event => onSelect(event.currentTarget.value)}>
          <optgroup label={text("singles")}>
            {guideDivisors.map(divisor => <option key={divisor} value={divisor}>{divisor}</option>)}
          </optgroup>
          <optgroup label={text("groups")}>
            {guideGroups.map(group => <option key={choiceValue(group)} value={choiceValue(group)}>
              {copy.divisors(group)}
            </option>)}
          </optgroup>
        </select>
      </label>
      <Button type="submit">{text("show")}</Button>
    </form>
    <div className="dg-announcement" role="status">
      {invalid && text("inputError")}
      {number !== null && result && text("result", {
        number, value: copy.divisors(ds),
        verdict: text(ds.length > 1 ? result.pass ? "groupPass" : "groupFail" : result.pass ? "pass" : "fail"),
      })}
    </div>
    {number !== null && result && <div className="dg-example dg-live" data-guide-live={number} data-pass={result.pass}>
      <div className="dg-example-title">
        <strong className="dg-example-number">{number}</strong>
        <Verdict copy={copy} pass={result.pass} group={ds.length > 1} />
      </div>
      {ds.length > 1 && <p>{text("allPass")}</p>}
      {result.proofs.map(proof => <div className="dg-live-proof" key={proof.divisor} data-guide-live-rule={proof.divisor}>
        <h3>{text("test", { value: proof.divisor })}</h3>
        {ds.length > 1 && <Verdict copy={copy} pass={proof.pass} />}
        <ProofSteps number={number} proof={proof} copy={copy} />
      </div>)}
    </div>}
  </section>;
}
