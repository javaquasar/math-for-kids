import { useId, useState, type ReactNode } from "react";
import { operationsGuideCopy } from "./content/operations-guide";
import { useLanguage } from "./language";
import { FactorComparison } from "./factor-comparison";
import {
  divisionExamples, divisionModes, operationIds, operations,
  type DivisionMode, type Operation, type RoleSlot, type RoleValues,
} from "./math/operations-guide";
import "./operations-guide.css";

type Copy = typeof operationsGuideCopy["en"];
type DivisionValues = typeof divisionExamples[DivisionMode];
type Highlight = RoleSlot | null;
type DiagramProps = { active: Highlight; copy: Copy };
type GroupProps = {
  part: RoleSlot;
  active: Highlight;
  count: number;
  label: string;
  children?: ReactNode;
  className?: string;
};

function CounterSet({ count, shape = "round" }: { count: number; shape?: "round" | "square" | "removed" }) {
  return <span className="operations-guide__counters" data-shape={shape}>
    {Array.from({ length: count }, (_, index) =>
      <span className="operations-guide__counter" key={index} />)}
  </span>;
}

function Group({ part, active, count, label, children, className }: GroupProps) {
  return <div className={className ? `operations-guide__part ${className}` : "operations-guide__part"}
    data-part={part} data-highlighted={active === part || undefined}>
    <p className="operations-guide__count"><span>{label}</span> <b>{count}</b></p>
    {children}
  </div>;
}

function AdditionPicture({ active, copy, values }: DiagramProps & { values: RoleValues }) {
  const { firstGroup, secondGroup, joined } = copy.addition;
  return <div className="operations-guide__groups">
    <Group part="first" active={active} count={values.first} label={firstGroup}>
      <CounterSet count={values.first} />
    </Group>
    <Group part="second" active={active} count={values.second} label={secondGroup}>
      <CounterSet count={values.second} shape="square" />
    </Group>
    <Group part="result" active={active} count={values.result} label={joined} className="operations-guide__span">
      <div className="operations-guide__joined">
        <CounterSet count={values.first} />
        <CounterSet count={values.second} shape="square" />
      </div>
    </Group>
  </div>;
}

function SubtractionPicture({ active, copy, values }: DiagramProps & { values: RoleValues }) {
  const { start, taken, left } = copy.subtraction;
  return <Group part="first" active={active} count={values.first} label={start}>
    <div className="operations-guide__groups">
      <Group part="result" active={active} count={values.result} label={left}>
        <CounterSet count={values.result} />
      </Group>
      <Group part="second" active={active} count={values.second} label={taken} className="operations-guide__loose">
        <CounterSet count={values.second} shape="removed" />
      </Group>
    </div>
  </Group>;
}

function MultiplicationPicture({ active, copy, values }: DiagramProps & { values: RoleValues }) {
  const { rows, perRow, all } = copy.multiplication;
  return <Group part="result" active={active} count={values.result} label={all}>
    <div className="operations-guide__groups">
      <Group part="first" active={active} count={values.first} label={rows} />
      <Group part="second" active={active} count={values.second} label={perRow} />
    </div>
    <div className="operations-guide__array">
      {Array.from({ length: values.first }, (_, index) =>
        <div className="operations-guide__row" key={index} data-part="first"
          data-highlighted={active === "first" || undefined}>
          <div className="operations-guide__row-interior" data-part="second"
            data-highlighted={active === "second" || undefined}>
            <CounterSet count={values.second} shape="square" />
          </div>
        </div>)}
    </div>
  </Group>;
}

function DivisionPicture({ active, copy, values }: DiagramProps & { values: DivisionValues }) {
  const { total, plates, perPlate, outside } = copy.division;
  return <Group part="first" active={active} count={values.first} label={total}>
    <Group part="second" active={active} count={values.second} label={plates}>
      <div className="operations-guide__plates">
        {Array.from({ length: values.second }, (_, index) =>
          <Group part="result" active={active} count={values.result} label={perPlate}
            className="operations-guide__plate" key={index}>
            <CounterSet count={values.result} />
          </Group>)}
      </div>
    </Group>
    <Group part="remainder" active={active} count={values.remainder} label={outside} className="operations-guide__loose">
      <CounterSet count={values.remainder} shape="square" />
    </Group>
  </Group>;
}

const operationsPictures = {
  addition: AdditionPicture,
  subtraction: SubtractionPicture,
  multiplication: MultiplicationPicture,
};

type Role = { slot: RoleSlot; value: number; label: string; detail: string; operator?: string };

function ExampleNumbers({ roles, prompt, active, select, picture, caption, pictureTitle }: {
  roles: Role[];
  prompt: string;
  active: Highlight;
  select: (slot: RoleSlot) => void;
  picture: ReactNode;
  caption: string;
  pictureTitle: string;
}) {
  const selected = roles.find(role => role.slot === active);
  return <div className="operations-guide__example">
    <div className="operations-guide__annotation">
      <div className="operations-guide__equation">
        {roles.map(({ slot, value, label, operator }) =>
          <div className="operations-guide__term" data-position={slot} key={slot}>
            {operator && <span className="operations-guide__operator">{operator}</span>}
            <button type="button" className="operations-guide__role" data-role={slot}
              aria-pressed={active === slot} onClick={() => select(slot)}>
              <span className="operations-guide__number">{value}</span>
              <span className="operations-guide__term-name">{label}</span>
            </button>
          </div>)}
      </div>
      <p className="operations-guide__detail" role="status">{selected?.detail ?? prompt}</p>
    </div>
    <figure className="operations-guide__picture">
      <h3>{pictureTitle}</h3>
      <div className="operations-guide__scene" aria-hidden="true">{picture}</div>
      <figcaption>{caption}</figcaption>
    </figure>
  </div>;
}

function DivisionNotes({ copy, example }: { copy: Copy; example: DivisionValues }) {
  const { checkTotal, checkTotalDetail, remainderRule, remainderDetail, noZero } = copy.division;
  return <div className="operations-guide__notes">
    <section>
      <h3>{checkTotal}</h3>
      <p>{checkTotalDetail}</p>
      <p className="operations-guide__relation">
        <span>{example.rebuilt} =</span>{" "}
        <span>{example.second} × {example.result}</span>{" "}
        <span>+ {example.remainder}</span>
      </p>
    </section>
    <section>
      <h3>{remainderRule}</h3>
      <p>{remainderDetail(example)}</p>
      <p className="operations-guide__relation">
        <span>0 ≤ {example.remainder}</span>{" "}
        <span>&lt; {example.second}</span>
      </p>
      <p>{noZero}</p>
    </section>
  </div>;
}

function OtherOperation({ operation, copy, active, select }: {
  operation: Exclude<Operation, "division">;
  copy: Copy;
  active: Highlight;
  select: (slot: RoleSlot) => void;
}) {
  const values = operations[operation];
  const { story, terms } = copy[operation];
  const Picture = operationsPictures[operation];
  const roles: Role[] = [
    { slot: "first", value: values.first, label: terms.first.label, detail: terms.first.detail(values) },
    { slot: "second", value: values.second, label: terms.second.label, detail: terms.second.detail(values), operator: values.symbol },
    { slot: "result", value: values.result, label: terms.result.label, detail: terms.result.detail(values), operator: "=" },
  ];

  return <ExampleNumbers roles={roles} prompt={copy.highlightPrompt} active={active} select={select}
    picture={<Picture active={active} copy={copy} values={values} />} caption={story(values)} pictureTitle={copy.picture} />;
}

function Division({ copy, mode, changeMode, active, select }: {
  copy: Copy;
  mode: DivisionMode;
  changeMode: (mode: DivisionMode) => void;
  active: Highlight;
  select: (slot: RoleSlot) => void;
}) {
  const divisionName = useId();
  const values = divisionExamples[mode];
  const { story, terms, inexactQuotient } = copy.division;
  const withRemainder = mode === "with-remainder";
  const roles: Role[] = [
    { slot: "first", value: values.first, label: terms.first.label, detail: terms.first.detail(values) },
    { slot: "second", value: values.second, label: terms.second.label, detail: terms.second.detail(values), operator: values.symbol },
    { slot: "result", value: values.result, label: withRemainder ? inexactQuotient : terms.result.label,
      detail: terms.result.detail(values), operator: withRemainder ? "→" : "=" },
  ];
  if (withRemainder) {
    roles.push({ slot: "remainder", value: values.remainder, label: terms.remainder.label,
      detail: terms.remainder.detail(values) });
  }

  return <>
    <fieldset className="operations-guide__mode">
      <legend>{copy.chooseDivision}</legend>
      <div className="operations-guide__mode-choices">
        {divisionModes.map(option =>
          <label key={option} data-checked={mode === option || undefined}>
            <input type="radio" name={divisionName} value={option} checked={mode === option}
              onChange={() => changeMode(option)} />
            {copy.divisionModes[option]}
          </label>)}
      </div>
    </fieldset>
    <ExampleNumbers roles={roles} prompt={copy.highlightPrompt} active={active} select={select}
      picture={<DivisionPicture active={active} copy={copy} values={values} />}
      caption={story[mode](values)} pictureTitle={copy.picture} />
    <DivisionNotes copy={copy} example={values} />
  </>;
}

type GuideProps = { guard?: (card: "C06" | "C11", panel: ReactNode) => ReactNode; practice?: ReactNode };

export function OperationsGuide({ guard, practice }: GuideProps = {}) {
  const { locale } = useLanguage();
  const copy = operationsGuideCopy[locale];
  const operationName = useId();
  const lessonHeading = useId();
  const [operation, setOperation] = useState<Operation>("addition");
  const [mode, setMode] = useState<DivisionMode>("exact");
  const [active, setActive] = useState<Highlight>(null);

  function chooseOperation(next: Operation) {
    setOperation(next);
    setActive(null);
  }

  function changeDivisionMode(next: DivisionMode) {
    setMode(next);
    setActive(null);
  }

  const select = (slot: RoleSlot) => setActive(current => current === slot ? null : slot);
  const panel = <section className="operations-guide__lesson" aria-labelledby={lessonHeading} data-operation={operation}>
    <h2 id={lessonHeading} tabIndex={-1}>{copy.operations[operation]}</h2>
    {operation === "division"
      ? <Division copy={copy} mode={mode} changeMode={changeDivisionMode} active={active} select={select} />
      : <OtherOperation copy={copy} operation={operation} active={active} select={select} />}
    {operation === "multiplication" && <FactorComparison heading="h3" />}
  </section>;
  const card = operation === "multiplication" ? "C11" : operation === "division" ? "C06" : null;

  return <article className="operations-guide">
    <header className="operations-guide__header">
      <h1 tabIndex={-1}>{copy.title}</h1>
      <p>{copy.intro}</p>
    </header>

    {practice}
    <fieldset className="operations-guide__chooser">
      <legend>{copy.chooseOperation}</legend>
      <div className="operations-guide__choices">
        {operationIds.map(option => {
          const values = option === "division" ? divisionExamples.exact : operations[option];
          return <label key={option} data-checked={operation === option || undefined}>
            <input type="radio" name={operationName} value={option} checked={option === operation}
              onChange={() => chooseOperation(option)} />
            <span>{copy.operations[option]}</span>
            <span className="operations-guide__preview" aria-hidden="true">
              {values.first} {values.symbol} {values.second} = {values.result}
            </span>
          </label>;
        })}
      </div>
    </fieldset>
    {guard && card ? guard(card, panel) : panel}
  </article>;
}
