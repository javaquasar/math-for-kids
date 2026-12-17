import { DigitProof } from "./digit-proof";
import { useId, useLayoutEffect, useRef } from "react";
import { useSaved } from "./learner";
import { comparisons, explain, explainFit, type Prediction } from "./learning/contrast";
import { useLanguage } from "./language";
import { Button } from "./ui";
import { CardFigure } from "./ui/card-figure";
import { DivisionBoard } from "./ui/division-board";
import "./lesson-contrast.css";

type View = {
  open: boolean;
  index: number;
  stop?: boolean;
  choice?: number;
  step?: number;
  spaces?: boolean;
  tiles?: boolean;
  ready?: boolean;
};

function RoundPicture({ steps, step, select }: {
  steps: (typeof comparisons.sharing.items)[number]["steps"];
  step?: number;
  select: (index: number) => void;
}) {
  const { t } = useLanguage();
  const current = step !== undefined && steps[step] ? step : steps.length - 1;
  const { board, canGive, equation } = steps[current];
  return <>
    {steps.length === 1 ? <strong data-round-step="0">{t("roundStart")}</strong> :
      <div className="round-stages" role="group" aria-label={t("roundStages")}>
        {steps.map((_, i) => <Button key={i} data-round-step={i}
          aria-pressed={i === current} variant={i === current ? "primary" : "secondary"}
          onClick={() => select(i)}>{i === 0 ? t("roundStart") : t("roundNumber", { n: i })}</Button>)}
      </div>}
    <DivisionBoard board={board} badges />
    <div role="status" aria-atomic="true" className="round-reason" data-round-reason="">
      <strong>{t("roundCounts", { loose: board.loose, plates: board.plates })}</strong>
      <p>{t(canGive ? "roundCanGive" : "roundDone")}</p>
      <p className="practice-equation">{equation}</p>
    </div>
  </>;
}

function FitCounts({ missing, spare }: { missing: number; spare: number }) {
  const { t } = useLanguage();
  return <dl className="fit-counts" data-fit-counts="">
    <div><dt>{t("countGaps")}</dt><dd data-empty={missing}>{missing}</dd></div>
    <div><dt>{t("countOutside")}</dt><dd data-spare={spare}>{spare}</dd></div>
  </dl>;
}

export function LessonContrast({ lesson, origin = "lesson" }: { lesson: string; origin?: string }) {
  const { t, locale } = useLanguage();
  const id = useId();
  const firstOption = useRef<HTMLButtonElement>(null);
  const sharing = lesson === "sharing";
  const focusChoice = useRef(false);
  useLayoutEffect(() => {
    if (focusChoice.current) firstOption.current?.focus();
    focusChoice.current = false;
  });
  // A v1 choice included its reason and cannot represent either of these two predictions.
  const key = sharing ? "contrast/sharing/v2/" + origin : "contrast/" + lesson;
  const [view, save] = useSaved<View>(key + "/" + locale, { open: false, index: 0 });
  if (lesson !== "sharing" && lesson !== "arrays" && lesson !== "digits") return null;
  const { title, choose, items } = comparisons[lesson];
  const index = items[view.index] ? view.index : 0;
  const item: Prediction = items[index];
  // A saved single-choice frame stays on its original report until the learner resets.
  const frame = lesson === "arrays" && view.choice === undefined ? comparisons.arrays.items[index] : undefined;
  const rounds = sharing && origin === "lesson" ? comparisons.sharing.items[index].steps : undefined;
  const waitForReason = lesson === "digits" && item.before.length === 2 && !view.ready && view.choice === undefined;
  const result = frame ? explainFit(frame, view.spaces, view.tiles) :
    view.choice === undefined ? undefined : explain(item, view.choice, view.stop);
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
        {lesson === "digits" && <DigitProof />}
        <div className="contrast-cases" role="group" aria-label={t(choose)}>
          <strong>{t(choose)}</strong>
          {items.map((example, index) => <Button key={example.tab}
            aria-pressed={view.index === index} variant={view.index === index ? "primary" : "secondary"}
            onClick={() => save({ open: true, index })}>{example.tab}</Button>)}
        </div>
        <div className="contrast-task">
          <div className="contrast-picture">
            {result && rounds ? <RoundPicture steps={rounds} step={view.step}
              select={step => save({ ...view, step })} /> : <>
              {result && sharing && <strong>{t("labNow")}</strong>}
              {(result ? item.after : item.before).map((scene, i) => "board" in scene
                ? <DivisionBoard key={i} board={scene.board} badges />
                : <CardFigure key={i} scene={scene} />)}
              {result && item.equation && <p className="practice-equation">{item.equation}</p>}
              {result && frame && <FitCounts {...frame.after[0]} />}
            </>}
          </div>
          <div className="study-copy">
            {frame && !result && <p className="reason-prompt">{t("fitOnePerSpace")}</p>}
            {rounds && !result && <p className="reason-prompt">{t("roundLook")}</p>}
            {sharing && <>
              <strong id={id + "-stop"}>{t(rounds && result ? "roundInitialStop" : "predictStop")}</strong>
              <div className="contrast-choices stop-choice" role="group" aria-labelledby={id + "-stop"}>
                {[true, false].map(stop => <Button key={String(stop)} variant="secondary"
                  ref={stop ? firstOption : undefined} aria-disabled={!!result}
                  aria-pressed={view.stop === stop} onClick={() => !result && save({ ...view, stop })}>
                  {t(stop ? "stopHere" : "keepGoing")}
                </Button>)}
              </div>
            </>}
            {frame ? (["spaces", "tiles"] as const).map(field => {
              if (field === "tiles" && view.spaces === undefined) return null;
              const question = id + "-" + field;
              return <div key={field} className="study-copy">
                <strong id={question}>{t(field === "spaces" ? "predictSpaces" : "predictTiles")}</strong>
                <div data-fit={field} className="contrast-choices" role="group" aria-labelledby={question}>
                  {[true, false].map(value => <Button key={String(value)} variant="secondary"
                    ref={field === "spaces" && value ? firstOption : undefined} aria-disabled={!!result}
                    aria-pressed={view[field] === value} onClick={() => !result && save({ ...view, [field]: value })}>
                    {t(value ? "predictYes" : "predictNo")}
                  </Button>)}
                </div>
              </div>;
            }) : waitForReason ? <>
              <p className="reason-prompt">{t("thinkFirst")}</p>
              <Button ref={firstOption} data-show-choices="" onClick={() => {
                focusChoice.current = true;
                save({ ...view, ready: true });
              }}>{t("showChoices")}</Button>
            </> : (!sharing || view.stop !== undefined) && <>
              <strong id={id + "-question"}>{t(rounds && result ? "roundInitialCount" : item.question)}</strong>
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
                {!rounds && <p>{label(result.answer)}</p>}
                {item.explanation && <p>{rounds
                  ? t("roundSummary", { ...item.explanation.values, start: rounds[0].board.loose })
                  : t(item.explanation.key, item.explanation.values)}</p>}
              </div>}
            </div>
            {result && <Button variant="quiet" onClick={() => {
              focusChoice.current = true;
              save({ open: true, index });
            }}>
              {t("contrastReset")}
            </Button>}
          </div>
        </div>
      </div>}
    </div>
  </section>;
}
