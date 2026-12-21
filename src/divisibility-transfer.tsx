import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useLanguage } from "./language";
import { useSaved } from "./learner";
import { Button, TextField } from "./ui";
import { transferCases, transferWording, type TransferPath } from "./content/divisibility-transfer";
import { blankTransfer, gradeTransfer, transferKey, type TransferDraft } from "./learning/divisibility-transfer";
import { arrayTransfer, digitTransfer, sharingTransfer } from "./math/divisibility-transfer";
import "./divisibility-transfer.css";

type Text = ReturnType<typeof transferWording>;

function OptionGroup<T extends string | number>({ name, prompt, options, chosen, label, onChoose }: {
  name: string;
  prompt: string;
  options: readonly T[];
  chosen: readonly (T | null)[];
  label: (option: T) => string;
  onChoose: (option: T) => void;
}) {
  return <fieldset className="transfer-options" data-group={name}>
    <legend>{prompt}</legend>
    <div>{options.map(option => {
      const active = chosen.includes(option);
      return <Button id={"transfer-" + name + "-" + option} key={option} variant="secondary"
        aria-pressed={active} onClick={() => onChoose(option)}>
        {active && <span aria-hidden="true">✓</span>}{label(option)}
      </Button>;
    })}</div>
  </fieldset>;
}

function ResponseFields({ draft, text, edit }: { draft: TransferDraft; text: Text; edit: (draft: TransferDraft) => void }) {
  if (draft.path === "digits") {
    const { size, folders, options } = transferCases.digits;
    const label = { ending: "ruleEnding", even: "ruleEven", add: "ruleAdd" } as const;
    return <>
      <OptionGroup name="rule" prompt={text("digitsRule", size)} options={options} chosen={[draft.rule]}
        label={rule => text(label[rule], size)} onChoose={rule => edit({ ...draft, rule })} />
      <OptionGroup name="folder" prompt={text("digitsFolder")} options={folders} chosen={[draft.folder]}
        label={String} onChoose={folder => edit({ ...draft, folder })} />
    </>;
  }
  if (draft.path === "arrays") {
    const { options, totals } = transferCases.arrays;
    return <>
      <OptionGroup name="test" prompt={text("arrayTests")} options={options} chosen={draft.tests}
        label={test => text("arrayTest", test)} onChoose={test => edit({
          ...draft, tests: draft.tests.includes(test) ? draft.tests.filter(value => value !== test) : [...draft.tests, test],
        })} />
      <OptionGroup name="size" prompt={text("arraySize")} options={totals} chosen={[draft.size]}
        label={String} onChoose={size => edit({ ...draft, size })} />
    </>;
  }
  return <>
    <OptionGroup name="direction" prompt={text("direction")} options={["add", "remove"] as const}
      chosen={[draft.direction]} label={text} onChoose={direction => edit({ ...draft, direction })} />
    <div className="transfer-numbers">
      {(["change", "total"] as const).map(field => <TextField key={field} id={"transfer-" + field} label={text(field)}
        type="text" inputMode="numeric" maxLength={16} autoComplete="off" value={draft[field]}
        onChange={event => edit({ ...draft, [field]: event.currentTarget.value })} />)}
    </div>
  </>;
}

function ProofRows({ rows, text }: { rows: readonly { value: number; pass: boolean; equation: string }[]; text: Text }) {
  return <ul className="transfer-proof-rows" role="list">
    {rows.map(({ value, pass, equation }) => <li key={value} data-value={value} data-pass={pass}>
      <span>{equation}</span><b>{text(pass ? "fits" : "fails")}</b>
    </li>)}
  </ul>;
}

function Equations({ equations }: { equations: readonly string[] }) {
  return <ul className="transfer-equations" role="list">
    {equations.map(equation => <li key={equation}>{equation}</li>)}
  </ul>;
}

function Proof({ path, text }: { path: TransferPath; text: Text }) {
  let content: ReactNode;
  if (path === "digits") {
    const results = digitTransfer();
    const matching = results.find(item => item.pass);
    content = <>
      <p>{text("digitsProof")}</p>
      <ul className="transfer-proof-rows" role="list">
        {results.map(({ number, work, pass }) => <li key={number} data-value={number} data-pass={pass}>
          <div><strong>{number}</strong><br />{work}</div><b>{text(pass ? "fits" : "fails")}</b>
        </li>)}
      </ul>
      {matching && <p>{text("digitsResult", matching.number)}</p>}
    </>;
  } else if (path === "arrays") {
    const { step, other, rows, equations, product, common } = arrayTransfer();
    content = <>
      <p>{text("arraysProof", step, other)}</p>
      <ProofRows rows={rows} text={text} />
      <Equations equations={equations} />
      <p>{text("arraysOverlap", ...transferCases.arrays.sizes, common, product)}</p>
    </>;
  } else {
    const { step, other, rows, equations, equation, unavailable } = sharingTransfer();
    content = <>
      <p>{text("sharingProof", transferCases.sharing.stock, step, other)}</p>
      <ProofRows rows={rows} text={text} />
      <Equations equations={[equation, ...equations]} />
      {unavailable && <p>{text("sharingNoAdd", unavailable.total, unavailable.change)}</p>}
    </>;
  }
  return <div id="transfer-proof" className="transfer-proof" aria-labelledby="transfer-proof-title">
    <h3 id="transfer-proof-title">{text("proof")}</h3>
    {content}
  </div>;
}

function story(path: TransferPath, text: Text) {
  if (path === "digits") return text("digitsStory", transferCases.digits.size, ...transferCases.digits.folders);
  if (path === "arrays") return text("arraysStory", ...transferCases.arrays.sizes);
  return text("sharingStory", transferCases.sharing.stock, ...transferCases.sharing.sizes);
}

export function Transfer({ path }: { path: TransferPath }) {
  const { locale } = useLanguage();
  const text = transferWording(locale);
  const [draft, save] = useSaved(transferKey(path), () => blankTransfer(path));
  const result = draft.phase === "checked" ? gradeTransfer(draft) : draft.phase === "worked" ? "worked" : null;
  const disclosed = result === "right" || result === "worked";
  const focus = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (focus.current) document.getElementById(focus.current)?.focus();
    focus.current = null;
  }, [draft]);

  function update(next: TransferDraft, focusId?: string) {
    focus.current = focusId ?? null;
    save(next);
  }

  return <section id="transfer-task" data-path={path} aria-labelledby="transfer-heading">
    <div className="transfer-story">
      <h2 id="transfer-heading" tabIndex={-1}>{text(path)}</h2>
      <p>{story(path, text)}</p>
    </div>
    {!disclosed && <form onSubmit={event => {
      event.preventDefault();
      update({ ...draft, phase: "checked" }, "transfer-feedback");
    }}>
      <ResponseFields draft={draft} text={text} edit={next => update({ ...next, phase: "open" })} />
      <div className="transfer-actions">
        <Button type="submit" id="transfer-check">{text("check")}</Button>
        <Button variant="quiet" id="transfer-reveal" onClick={() =>
          update({ ...draft, phase: "worked" }, "transfer-feedback")}>{text("reveal")}</Button>
      </div>
    </form>}
    <div role="status">{result && <p id="transfer-feedback" tabIndex={-1} data-result={result}>
      {result === "right" ? text(draft.repeated ? "repeated" : "checked")
        : text(result, result === "folderMiss" ? transferCases.digits.size : transferCases.sharing.stock)}
    </p>}</div>
    {disclosed && <>
      <Proof path={path} text={text} />
      <Button variant="secondary" id="transfer-reset" onClick={() =>
        update(blankTransfer(path, true), "transfer-heading")}>{text("retry")}</Button>
    </>}
  </section>;
}
