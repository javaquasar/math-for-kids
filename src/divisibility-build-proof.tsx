import { useState } from "react";
import { useLanguage } from "./language";
import { Button } from "./ui";
import { Trace } from "./divisibility-lab-actions";
import { ruleText, wording } from "./content/divisibility-copy";
import { labWording } from "./content/divisibility-lab-copy";
import { buildProofWording } from "./content/divisibility-build-proof-copy";
import type { BuildExercise } from "./content/divisibility-lab";
import { inspectImpossibleBuild } from "./math/divisibility-build-proof";
import { blockingRule, numberChecks } from "./math/divisibility-lab";
import { divisionLine } from "./math/reasoning";
import "./divisibility-build-proof.css";

type Group = ReturnType<typeof inspectImpossibleBuild>[number];
const pageSize = 12;

function Calculation({ number, q }: { number: number; q: BuildExercise }) {
  const { locale } = useLanguage();
  const text = buildProofWording(locale);
  const copy = wording(locale);
  const [open, setOpen] = useState(false);
  return <li data-d4-number={number}>
    <details className="d4-candidate" onToggle={event => setOpen(event.currentTarget.open)}>
      <summary aria-label={text("calculation", number)}>{number}</summary>
      {open && <div data-d4-calculation>
        {q.ds.length === 1 && q.ds[0] === 7 ? <p>{text("direct")} · {divisionLine(number, 7).equation}</p>
          : numberChecks(q.ds, number).map(rule => <div key={rule.divisor} className="d4-candidate-trace">
            {rule.checks.length > 1 && <b>{copy("test").replace("#", String(rule.divisor))} {copy(rule.pass ? "yes" : "no")}</b>}
            <Trace checks={rule.checks} />
          </div>)}
      </div>}
    </details>
  </li>;
}

function Members({ group, q }: { group: Group; q: BuildExercise }) {
  const { locale } = useLanguage();
  const text = buildProofWording(locale);
  const copy = wording(locale);
  const [page, setPage] = useState(0);
  const pages = Math.ceil(group.numbers.length / pageSize);
  return <>
    {pages > 1 && <div className="d4-pages">
      <Button variant="quiet" data-d4-previous aria-disabled={page === 0}
        onClick={() => setPage(current => Math.max(0, current - 1))}>{copy("prev")}</Button>
      <span role="status">{text("page", page + 1, pages)}</span>
      <Button variant="quiet" data-d4-next aria-disabled={page === pages - 1}
        onClick={() => setPage(current => Math.min(pages - 1, current + 1))}>{copy("next")}</Button>
    </div>}
    <ul className="d4-members" role="list">
      {group.numbers.slice(page * pageSize, (page + 1) * pageSize).map(number =>
        <Calculation key={number} number={number} q={q} />)}
    </ul>
  </>;
}

function ProofGroup({ group, q, index }: { group: Group; q: BuildExercise; index: number }) {
  const { locale } = useLanguage();
  const text = buildProofWording(locale);
  const [open, setOpen] = useState(false);
  const title = "d4-proof-group-" + index;
  return <li className="d4-proof-group" data-d4-difference={group.kind === "eleven" ? group.difference : undefined}
    data-d4-remainder={group.kind === "seven" ? group.remainder : undefined} data-d4-count={group.numbers.length}>
    <div className="d4-group-summary">
      <b id={title}>{group.kind === "eleven" ? text("difference", group.difference)
        : group.kind === "seven" ? text("left", group.remainder) : text("fails", group.divisor)}</b>
      <span>{text("arrangements", group.numbers.length)}</span>
    </div>
    {group.kind === "eleven" && <div className="d4-sums">
      {group.sides.map((side, i) => <span key={i}>{side.digits.join(" + ")} = {side.sum}</span>)}
      <strong>{group.sides[0].sum} − {group.sides[1].sum} = {group.difference}</strong>
      <p>{text("notEleven", group.difference)}</p>
    </div>}
    <details className="d4-group-members" onToggle={event => setOpen(event.currentTarget.open)}>
      <summary data-d4-group-open aria-describedby={title}>{text("members")}</summary>
      {open && <Members group={group} q={q} />}
    </details>
  </li>;
}

export function ImpossibleBuildProof({ q }: { q: BuildExercise }) {
  const { locale } = useLanguage();
  const text = buildProofWording(locale);
  const lab = labWording(locale);
  const [open, setOpen] = useState(false);
  const kind = q.ds.length === 1 && q.ds[0] === 11 ? "eleven" : q.ds.length === 1 && q.ds[0] === 7 ? "seven" : "rules";
  const block = kind === "rules" ? blockingRule(q.tiles, q.ds) : null;
  return <div className="d4-impossible-proof">
    {block ? <div id="d4-proof-observation" className="d4-observation lab-trace">
      <strong>{lab(block.kind, block.divisor)}</strong>
      {block.work && <p>{block.work}</p>}
      <p>{ruleText(block.divisor, locale)}</p>
    </div> : <p id="d4-proof-observation" className="d4-observation">{text(kind)}</p>}
    <details id="d4-proof" onToggle={event => setOpen(event.currentTarget.open)}>
      <summary>{text("inspect")}</summary>
      {open && <>
        {block && <p>{text("rules")}</p>}
        {kind === "eleven" && <p>{text("alternatingGroups")}</p>}
        <p>{text("coverage")}</p>
        <ol className="d4-proof-groups" role="list">
          {inspectImpossibleBuild(q.tiles, q.ds).map((group, i) => <ProofGroup key={group.key} group={group} q={q} index={i} />)}
        </ol>
      </>}
    </details>
  </div>;
}
