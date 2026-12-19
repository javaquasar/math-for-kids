import type { ReactNode } from "react";
import { useLanguage } from "./language";
import { Button } from "./ui";
import { wording } from "./content/divisibility-copy";
import type { RuleCheck } from "./math/divisibility";
import { blankLabDraft, type LabDraft } from "./learning/divisibility-lab-book";

export type LabProps = {
  draft: LabDraft;
  target: string;
  update: (changes: Partial<LabDraft>, focus?: string) => void;
};

export function Trace({ checks }: { checks: readonly RuleCheck[] }) {
  const { locale } = useLanguage();
  const copy = wording(locale);
  return checks.map(c => <div key={c.divisor} className="dv-test">
    <b>{copy("test").replace("#", String(c.divisor))}</b>
    <span>{c.work}</span>
    <strong className={c.pass ? "dv-pass" : "dv-fail"}>{copy(c.pass ? "yes" : "no")}</strong>
  </div>);
}

export function LabActions({ update, done, feedback, worked, children }: Pick<LabProps, "update"> & {
  done: boolean; feedback: string; worked: boolean; children?: ReactNode;
}) {
  const { locale } = useLanguage();
  const copy = wording(locale);
  return <>
    <div role="status">{feedback && <p id="lab-feedback" tabIndex={-1}
      className={worked ? "lab-reveal" : done ? "dv-ok lab-success" : "dv-retry lab-retry"}>{feedback}</p>}</div>
    <div className="dv-actions">
      {done ? children ?? <Button id="lab-reset" onClick={() => update(blankLabDraft, "lab-question")}>
        {copy("again")}</Button> : <>
        <Button id="lab-check" onClick={() => update({ phase: "checked" }, "lab-feedback")}>{copy("check")}</Button>
        <Button id="lab-reveal" variant="quiet" onClick={() => update({ phase: "worked" }, "lab-feedback")}>
          {copy("show")}
        </Button>
      </>}
    </div>
  </>;
}
