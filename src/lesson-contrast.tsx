import { useId, useRef } from "react";
import { useSaved } from "./learner";
import { comparisons, explain, type Prediction } from "./learning/contrast";
import { useLanguage } from "./language";
import { Button } from "./ui";
import { CardFigure } from "./ui/card-figure";
import { DivisionBoard } from "./ui/division-board";
import "./lesson-contrast.css";

type View = { open: boolean; index: number; stop?: boolean; choice?: number };

export function LessonContrast({ lesson, origin = "lesson" }: { lesson: string; origin?: string }) {
  const { t, locale } = useLanguage();
  const id = useId();
  const firstOption = useRef<HTMLButtonElement>(null);
  const sharing = lesson === "sharing";
  // A v1 choice included its reason and cannot represent either of these two predictions.
  const key = sharing ? "contrast/sharing/v2/" + origin : "contrast/" + lesson;
  const [view, save] = useSaved<View>(key + "/" + locale, { open: false, index: 0 });
  if (lesson !== "sharing" && lesson !== "arrays" && lesson !== "digits") return null;
  const { title, choose, items } = comparisons[lesson];
  const item = items[view.index] ?? items[0];
  const result = view.choice === undefined ? undefined : explain(item, view.choice, view.stop);
  const label = (choice: Prediction["choices"][number]) =>
    typeof choice === "number" ? String(choice) : t(choice.key, { value: choice.value });
  return <section className="contrast" aria-labelledby={id} data-lesson={lesson}>
    <h2><button id={id} className="contrast-toggle" aria-expanded={view.open} aria-controls={id + "-body"}
      onClick={() => save({ ...view, open: !view.open })}>
      {t(title)}<span aria-hidden="true">{view.open ? "−" : "+"}</span>
    </button></h2>
    <div id={id + "-body"} hidden={!view.open}>
      {view.open && <div className="study-copy contrast-body">
        <p>{t("contrastLead")}</p>
        <div className="contrast-cases" role="group" aria-label={t(choose)}>
          <strong>{t(choose)}</strong>
          {items.map((example, index) => <Button key={example.tab}
            aria-pressed={view.index === index} variant={view.index === index ? "primary" : "secondary"}
            onClick={() => save({ open: true, index })}>{example.tab}</Button>)}
        </div>
        <div className="contrast-task">
          <div className="contrast-picture">
            {result && lesson === "sharing" && <strong>{t("labNow")}</strong>}
            {(result ? item.after : item.before).map((scene, i) => "board" in scene
              ? <DivisionBoard key={i} board={scene.board} badges />
              : <CardFigure key={i} scene={scene} />)}
            {result && item.equation && <p className="practice-equation">{item.equation}</p>}
          </div>
          <div className="study-copy">
            {sharing && <>
              <strong id={id + "-stop"}>{t("predictStop")}</strong>
              <div className="contrast-choices stop-choice" role="group" aria-labelledby={id + "-stop"}>
                {[true, false].map(stop => <Button key={String(stop)} variant="secondary"
                  ref={stop ? firstOption : undefined} aria-disabled={!!result}
                  aria-pressed={view.stop === stop} onClick={() => !result && save({ ...view, stop })}>
                  {t(stop ? "stopHere" : "keepGoing")}
                </Button>)}
              </div>
            </>}
            {(!sharing || view.stop !== undefined) && <>
              <strong id={id + "-question"}>{t(item.question)}</strong>
              <div className="contrast-choices" role="group" aria-labelledby={id + "-question"}>
                {item.choices.map((option, i) => <Button key={i} variant="secondary"
                  ref={!sharing && i === 0 ? firstOption : undefined} aria-disabled={!!result}
                  aria-pressed={view.choice === i} onClick={() => !result && save({ ...view, choice: i })}>
                  {label(option)}
                </Button>)}
              </div>
            </>}
            <div role="status" aria-atomic="true">
              {result && <div className="contrast-report">
                <strong>{t(result.message)}</strong>
                <p>{label(result.answer)}</p>
                {item.explanation && <p>{t(item.explanation.key, item.explanation.values)}</p>}
              </div>}
            </div>
            {result && <Button variant="quiet" onClick={() => {
              save({ open: true, index: view.index });
              firstOption.current?.focus();
            }}>
              {t("contrastReset")}
            </Button>}
          </div>
        </div>
      </div>}
    </div>
  </section>;
}
