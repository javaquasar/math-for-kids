import { useRef, type ReactNode } from "react";
import { workshopWords } from "./content/divisibility-workshop";
import { useLanguage } from "./language";
import { Button } from "./ui";

type Props = {
  result: string | null;
  feedback: ReactNode;
  done: boolean;
  hint: string;
  hintOpen: boolean;
  onHint: () => void;
  onCheck: () => void;
  onReveal: () => void;
  onRetry: () => void;
  workedTitle: string;
  children?: ReactNode;
};

export function WorkshopResponse(props: Props) {
  const { locale } = useLanguage();
  const words = workshopWords(locale);
  const feedback = useRef<HTMLDivElement>(null);
  const worked = useRef<HTMLHeadingElement>(null);
  return <>
    <div id="dw-feedback" ref={feedback} data-result={props.result ?? undefined}
      className={props.result ? (props.done ? "dv-ok" : "dv-retry") : undefined}
      tabIndex={-1} role="status">{props.feedback}</div>
    <div className="dw-actions">
      {!props.done && <Button id="dw-check" onClick={() => {
        props.onCheck();
        requestAnimationFrame(() => feedback.current?.focus());
      }}>{words.check}</Button>}
      {(props.done || props.result) && <Button id="dw-retry" variant={props.done ? "primary" : "secondary"}
        onClick={() => {
          props.onRetry();
          document.getElementById("dw-question")?.focus();
        }}>{words.retry}</Button>}
      {!props.done && <>
        <Button id="dw-hint" variant="secondary" aria-expanded={props.hintOpen} aria-controls="dw-hint-text"
          onClick={props.onHint}>{props.hintOpen ? words.hideHint : words.hint}</Button>
        <Button id="dw-show" variant="quiet" onClick={() => {
          props.onReveal();
          requestAnimationFrame(() => worked.current?.focus());
        }}>{words.show}</Button>
      </>}
    </div>
    <p id="dw-hint-text" className="dw-hint" hidden={!props.hintOpen || props.done}>{props.hint}</p>
    {props.done && <div id="dw-worked" className="dw-worked">
      <h4 tabIndex={-1} ref={worked}>{props.workedTitle}</h4>
      {props.children}
    </div>}
  </>;
}
