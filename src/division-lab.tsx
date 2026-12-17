import { useLayoutEffect, useState, useSyncExternalStore } from "react";
import katex from "katex";
import type { Workbook } from "./content/publication";
import { limits, useDivision } from "./division-session";
import { useLanguage } from "./language";
import { completed, inspect, type Board } from "./math/division";
import { PageLink, useStill } from "./navigation";
import { usePractice, type CardInfo } from "./practice-session";
import { Button } from "./ui";
import { DivisionBoard, ManualControls } from "./ui/division-board";
import "./division.css";

function watchMotion(notify: () => void) {
  const query = matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

type Copy = Workbook["division"]["copy"];

function summary(board: Board, copy: Copy) {
  const { each, outside } = completed(board);
  const remaining = outside ? copy.some.replace("{loose}", String(outside)) : copy.none;
  return copy.counts.replace("{each}", String(each)).replace("{remaining}", remaining);
}

function explain(board: Board, copy: Copy, before?: Board) {
  if (!board.total) return copy.empty;
  if (board.total < board.plates) return copy.fewer;
  if (before && board.plates === before.plates && board.plates > 1) {
    if (board.total > before.total && !board.loose) return copy.full;
    if (board.total < before.total && !before.loose) return copy.reverse;
  }
  if (!board.loose) return copy.exact;
  return (board.loose === 1 ? copy.oneLeft : copy.reason)
    .replace("{loose}", String(board.loose)).replace("{plates}", String(board.plates));
}

export function DivisionEquation({ board }: { board: Board }) {
  const { t } = useLanguage();
  const { total, plates, each, outside } = completed(board);
  const label = t("labDivisionEquation", { total, plates, each, outside });
  // Native MathML keeps the equation sharp without a second set of web fonts.
  const formula = katex.renderToString(`${total} = ${plates} \\times ${each} + ${outside}`, {
    output: "mathml", throwOnError: true, trust: false,
  });
  return <div data-testid="division-equation" className="division-equation" role="math" aria-label={label}>
    <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: formula }} />
  </div>;
}

function Stepper({ field }: { field: "total" | "plates" }) {
  const { lab, send } = useDivision();
  const { t, workbook: { division } } = useLanguage();
  const oranges = field === "total";
  const value = lab.board[field];
  const [min, max] = oranges ? limits(lab.mode, division) : [1, 6];
  return <div className="division-stepper">
    <strong>{t(oranges ? "labOranges" : "labPlates")}</strong>
    <div className="division-step">
      <Button variant="secondary" aria-label={t(oranges ? "labRemoveOrange" : "labRemovePlate")} aria-disabled={value === min}
        onClick={() => send({ type: "change", field, by: -1 })}>−</Button>
      <strong>{value}</strong>
      <Button variant="secondary" aria-label={t(oranges ? "labAddOrange" : "labAddPlate")} aria-disabled={value === max}
        onClick={() => send({ type: "change", field, by: 1 })}>+</Button>
    </div>
  </div>;
}

function Comparison({ board, before, manual }: { board: Board; before: Board; manual: boolean }) {
  const { t, workbook: { division: { copy } } } = useLanguage();
  return <div className="division-comparison">
    {[before, board].map((frame, i) => <div key={i}>
      <h3>{t(i === 0 ? "labBefore" : "labNow")}</h3>
      <p>{t("labOrangeCount", { count: frame.total })} · {t("labPlateCount", { count: frame.plates })}</p>
      <p>{manual ? t("labDivisionComparison", { plates: frame.counts.join(", "), loose: frame.loose }) : summary(frame, copy)}</p>
    </div>)}
  </div>;
}

function NextCard({ card }: { card: CardInfo }) {
  const { t } = useLanguage();
  const { lab } = useDivision();
  const { runs } = usePractice();
  const run = runs[card.id];
  const fresh = !run && card.cases.some(item => item.distribution && !lab.seen.has(item.distribution));
  return <PageLink to={card.path} id="lab-card" aria-describedby="find-left" fresh={fresh} className="wb-button journey-action" data-variant="primary">
    {t(run ? "labReturnCard" : fresh ? "labFreshCard" : "labHelpCard")}
    <span aria-hidden="true">→</span>
  </PageLink>;
}

export function DivisionLab({ card }: { card: CardInfo }) {
  const { t, workbook: { division: lesson } } = useLanguage();
  const { copy } = lesson;
  const { lab, send } = useDivision();
  const { mode, board, before, checked, transition } = lab;
  const reduced = useSyncExternalStore(watchMotion,
    () => matchMedia("(prefers-reduced-motion: reduce)").matches, () => true);
  const still = useStill() || !!reduced;
  const manual = mode === "manual";
  const guided = mode === "guided";
  const verdict = manual && checked ? inspect(board) : undefined;
  const solved = !manual || verdict === "complete";
  const [settled, setSettled] = useState({ transition, board });
  const moving = !!before && !still && (transition !== settled.transition || board !== settled.board);
  useLayoutEffect(() => {
    if (transition === settled.transition && board === settled.board) return;
    const finish = () => setSettled({ transition, board });
    const timer = window.setTimeout(finish, moving ? 340 : 0);
    window.addEventListener("resize", finish);
    window.addEventListener("workbook-pause", finish);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", finish);
      window.removeEventListener("workbook-pause", finish);
    };
  }, [moving, transition, board, settled]);
  useLayoutEffect(() => {
    // An interrupted transition has not disclosed a result. Compare can disclose
    // the previous distribution even if its own animation never settled.
    if (moving) return;
    if (solved) send({ type: "shown", board });
    if (before && lab.comparison && !manual) send({ type: "shown", board: before });
  }, [moving, solved, board, before, lab.comparison, manual, send]);
  const question = guided ? (board.total === lesson.guided.end ? copy.edge : copy.guided)
    : board.plates === 1 ? copy.one
    : board.total === lesson.explore.total && board.plates === lesson.explore.plates ? copy.predict
    : copy.newPlate.replace("{plates}", String(board.plates));
  const result = solved ? summary(board, copy) : copy.waiting.replace("{loose}", String(board.loose));
  const reason = verdict ? copy[verdict] : manual ? "" : explain(board, copy, before);
  return <section id="sharing-model" tabIndex={-1} className="division-lab" aria-label={t("labSharingTitle")} data-moving={moving}>
    <div className="division-modes">
      {(["explore", "guided", "manual"] as const).map((id, i) => <Button key={id}
        variant={mode === id ? "primary" : "secondary"} aria-pressed={mode === id}
        onClick={() => send({ type: "mode", mode: id })}>
        {t((["labExplore", "labGuided", "labManual"] as const)[i])}
      </Button>)}
    </div>
    <h2>{manual ? t("labEqualGroups") : copy.title}</h2>
    {!manual && <p className="division-prompt">{question}</p>}
    <div className="journey-split division-layout">
      <div>
        <DivisionBoard key={transition} board={board} badges={!manual} selected={lab.selected}
          act={manual ? send : undefined} from={moving ? before : undefined} />
        {solved && <div className="division-formula">{!moving && <DivisionEquation board={board} />}</div>}
      </div>
      <div className="division-panel">
        {manual ? <>
          <ManualControls work={lab} act={send} />
          <div className="division-actions">
            <Button variant="secondary" aria-disabled={inspect(board) !== "round"}
              onClick={() => send({ type: "round" })}>{t("labGiveEach")}</Button>
            <Button onClick={() => send({ type: "check" })}>{t("labCheckArrangement")}</Button>
          </div>
        </> : <>
          <Stepper field="total" />
          {guided ? <strong>{t("labPlateCount", { count: board.plates })}</strong> : <Stepper field="plates" />}
          <p className="division-limits">{guided ? copy.guidedLimits : copy.limits}</p>
        </>}
        <div role="status" aria-atomic="true" className="division-result">
          {!moving && <><strong>{result}</strong>{reason && <p>{reason}</p>}</>}
        </div>
      </div>
    </div>
    {lab.comparison && before && !moving && <Comparison board={board} before={before} manual={manual} />}
    <div className="division-actions division-footer">
      <Button variant="secondary" onClick={() => send({ type: "reset" })}>{t("labReset")}</Button>
      <Button variant="secondary" disabled={!before} onClick={() => send({ type: "replay", still })}>{t("labReplay")}</Button>
      <Button variant="secondary" disabled={!before} aria-expanded={lab.comparison}
        onClick={() => send({ type: "compare" })}>{t("labCompare")}</Button>
    </div>
    <div className="lab-next">
      <strong id="find-left">{t("findLeft")}</strong>
      <NextCard card={card} />
    </div>
  </section>;
}
