import { useLayoutEffect, useRef } from "react";
import { useLanguage } from "./language";
import { useSaved } from "./learner";
import { Button, TextField } from "./ui";
import { roundSize } from "./content/divisibility";
import { wording } from "./content/divisibility-copy";
import { groupExercise, type GroupExercise } from "./content/divisibility-groups";
import { groupWording } from "./content/divisibility-groups-copy";
import { gradeGroups, type GroupGrade, type GroupInput } from "./learning/divisibility-groups";
import { blankGroups, groupRounds, type GroupDraft } from "./learning/divisibility-groups-book";
import { groupFacts } from "./math/divisibility-groups";

const fields = ["loose", "remove", "add"] as const;
const fieldNames = { loose: "outside", remove: "minus", add: "plus" } as const;
function promptFor(error: Exclude<GroupGrade, { status: "right" }>) {
  switch (error.status) {
    case "loose": return "countAgain";
    case "remove": return "takeAgain";
    case "add": return "fillAgain";
    case "smaller": return error.field === "remove" ? "smallerRemove" : "smallerAdd";
    default: return error.status;
  }
}

function Counters({ size, filled }: { size: number; filled: number }) {
  return <span className="gp-pack" data-full={size === filled}>
    {Array.from({ length: size }, (_, i) => <i key={i} data-filled={i < filled} />)}
  </span>;
}

function GroupSolution({ q }: { q: GroupExercise }) {
  const { locale } = useLanguage();
  const text = groupWording(locale);
  const { total, size } = q;
  const { full, loose, add, remove, lower, upper, upperGroups } = groupFacts(total, size);
  return <div className="gp-work">
    <h3>{text(loose ? "solution" : "noChange")}</h3>
    <div role="img" className="gp-model" aria-label={text("model", full, size, loose, add)}>
      <div aria-hidden="true">
        {Array.from({ length: full }, (_, i) => <Counters key={i} size={size} filled={size} />)}
        {loose > 0 && <Counters size={size} filled={loose} />}
      </div>
    </div>
    <p className="gp-breakdown">{total} = {full} × {size} + <b>{loose}</b></p>
    <p>{text("outside")} · <strong>{loose}</strong></p>
    <div className="gp-paths">
      <div>
        <strong>{text("minus")} · {remove}</strong>
        <b>{total} − {remove} = {lower}</b>
        <span>{lower} = {full} × {size}</span>
      </div>
      <div>
        <strong>{text("plus")} · {add}</strong>
        <b>{total} + {add} = {upper}</b>
        <span>{upper} = {upperGroups} × {size}</span>
      </div>
    </div>
    {loose > 0 && <p>{text("explain")}</p>}
  </div>;
}

export function FullGroups() {
  const { locale } = useLanguage();
  const copy = wording(locale);
  const text = groupWording(locale);
  const [book, save] = useSaved("divisibility-groups-v1", groupRounds.initial);
  const { seed, index } = book.current;
  const q = groupExercise(seed, index);
  const draft = groupRounds.read(book);
  const result = draft.checked ? gradeGroups(q, draft) : null;
  const error = result && result.status !== "right" ? result : null;
  const solved = result?.status === "right";
  const disclosed = solved || draft.worked;
  const focus = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (focus.current) document.getElementById(focus.current)?.focus();
    focus.current = null;
  }, [book]);
  const go = (next: typeof book) => {
    focus.current = "groups-heading";
    save(next);
  };
  const edit = (changes: Partial<GroupDraft>, target?: string) => {
    focus.current = target ?? null;
    save(old => groupRounds.edit(old, changes));
  };
  function field(key: keyof GroupInput) {
    const invalid = key === error?.field;
    return <div key={key} className="gp-field" data-field={key}>
      <span aria-hidden="true">{key === "remove" ? "−" : key === "add" ? "+" : "?"}</span>
      <TextField id={"groups-" + key} label={text(key)} inputMode="numeric" autoComplete="off"
        value={draft[key]} maxLength={16} aria-invalid={invalid}
        aria-describedby={invalid ? "groups-givens groups-feedback" : "groups-givens groups-instruction"}
        onChange={event => edit({ [key]: event.currentTarget.value })} />
    </div>;
  }
  return <div className="gp">
    <div className="dv-steps lab-toolbar">
      <strong>{copy("example")} {index + 1} / {roundSize}</strong>
      {book.previous && <Button id="groups-swap" variant="quiet" onClick={() => go(groupRounds.swap(book))}>{copy("swap")}</Button>}
      <Button id="groups-new" variant="quiet" onClick={() => go(groupRounds.fresh(book))}>
        <span aria-hidden="true">↻</span>{copy("fresh")}
      </Button>
    </div>
    {book.previous && <p className="dv-saved">{copy("saved")}</p>}
    <section className="gp-task dv-task" data-index={index} data-total={q.total} data-size={q.size}>
      <h2 id="groups-heading" tabIndex={-1} aria-describedby="groups-givens">{text("title")}</h2>
      <div id="groups-givens" className="gp-givens">
        <div><span>{text("total")}</span><b>{q.total}</b></div>
        <div><span>{text("size")}</span><b>{q.size}</b></div>
      </div>
      {!disclosed && <form onSubmit={event => {
        event.preventDefault();
        edit({ checked: true }, "groups-feedback");
      }}>
        <p id="groups-instruction">{text("instruction", q.total)}</p>
        <div className="gp-fields">{fields.map(field)}</div>
        <div className="dv-actions">
          <Button type="submit" id="groups-check">{copy("check")}</Button>
          <Button variant="quiet" id="groups-reveal" onClick={() => edit({ worked: true }, "groups-feedback")}>
            {copy("show")}
          </Button>
        </div>
      </form>}
      <div role="status">
        {error && <p id="groups-feedback" className="gp-retry dv-retry" tabIndex={-1}>
          {text(fieldNames[error.field])} · {text(promptFor(error), q.size)}
        </p>}
        {disclosed && <p id="groups-feedback" tabIndex={-1} className={solved ? "gp-success dv-ok" : "gp-guided"}>
          {copy(solved ? "right" : "worked")}
        </p>}
      </div>
      {error && <Button variant="quiet" id="groups-edit"
        onClick={() => document.getElementById("groups-" + error.field)?.focus()}>{text("edit")}</Button>}
      {disclosed && <>
        <GroupSolution q={q} />
        <Button id="groups-reset" variant="secondary" onClick={() => edit(blankGroups, "groups-heading")}>{copy("again")}</Button>
      </>}
    </section>
    <div className="dv-nav">
      <Button variant="quiet" id="groups-prev" disabled={!index} onClick={() => go(groupRounds.move(book, index - 1))}>
        ← {copy("prev")}
      </Button>
      {index < roundSize - 1
        ? <Button variant="secondary" id="groups-next" onClick={() => go(groupRounds.move(book, index + 1))}>{copy("next")} →</Button>
        : <Button variant="secondary" id="groups-another" onClick={() => go(groupRounds.fresh(book))}>{copy("fresh")} →</Button>}
    </div>
  </div>;
}
