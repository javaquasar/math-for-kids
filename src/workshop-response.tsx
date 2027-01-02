import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { workshopWords } from "./content/divisibility-workshop";
import { useLanguage } from "./language";
import { Button } from "./ui";

type Props = {
  idPrefix?: string;
  questionId?: string;
  workedHeading?: "h3" | "h4";
  result: string | null;
  feedback: ReactNode;
  done: boolean;
  hint: ReactNode;
  hintLabel?: string;
  hintOpen: boolean;
  onHint: () => void;
  onCheck: () => void;
  onReveal: () => void;
  workedTitle: string;
  children?: ReactNode;
} & (
  | { onRetry: () => void; correction?: never; restart?: never }
  | { onRetry?: never; correction?: ReactNode; restart: ReactNode }
);

export function WorkshopResponse(props: Props) {
  const { locale } = useLanguage();
  const words = workshopWords(locale);
  const id = (part: string) => (props.idPrefix ?? "dw") + "-" + part;
  const WorkedHeading = props.workedHeading ?? "h4";
  const feedback = useRef<HTMLDivElement>(null);
  const worked = useRef<HTMLHeadingElement>(null);
  const [focus, requestFocus] = useState<{ target: "feedback" | "worked"; from: Element | null } | null>(null);
  useLayoutEffect(() => {
    if (focus && (document.activeElement === focus.from || document.activeElement === document.body)) {
      (focus.target === "feedback" ? feedback : worked).current?.focus();
    }
  }, [focus]);
  return <>
    <div id={id("feedback")} ref={feedback} data-result={props.result ?? undefined}
      className={props.result ? (props.done ? "dv-ok" : "dv-retry") : undefined}
      tabIndex={-1} role="status">{props.feedback}</div>
    <div className="dw-actions">
      {props.correction}
      {!props.done && <Button id={id("check")} variant={props.correction ? "secondary" : "primary"} onClick={() => {
        requestFocus({ target: "feedback", from: document.activeElement });
        props.onCheck();
      }}>{words.check}</Button>}
      {props.onRetry && (props.done || props.result) && <Button id={id("retry")} variant={props.done ? "primary" : "secondary"}
        onClick={() => {
          props.onRetry?.();
          document.getElementById(props.questionId ?? "dw-question")?.focus();
        }}>{words.retry}</Button>}
      {!props.done && <>
        <Button id={id("hint")} variant="secondary" aria-expanded={props.hintOpen} aria-controls={id("hint-text")}
          onClick={props.onHint}>{props.hintLabel ?? (props.hintOpen ? words.hideHint : words.hint)}</Button>
        <Button id={id("show")} variant="quiet" onClick={() => {
          requestFocus({ target: "worked", from: document.activeElement });
          props.onReveal();
        }}>{words.show}</Button>
      </>}
      {props.restart}
    </div>
    <p id={id("hint-text")} className="dw-hint" hidden={!props.hintOpen || props.done}>{props.hint}</p>
    {props.done && <div id={id("worked")} className="dw-worked">
      <WorkedHeading tabIndex={-1} ref={worked}>{props.workedTitle}</WorkedHeading>
      {props.children}
    </div>}
  </>;
}
