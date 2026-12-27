import { LastDigitComparison } from "./more-practice";
import { useLearner, useProfileRefresh, useProgress } from "./learner";
import { explanationTerms, hintTerms, nextPracticeCase, practiceCase, practiceEntry, reviewCase, usesFreshPracticeOrder } from "./review-catalog";
import { useLanguage } from "./language";
import { ReferenceGuideWords, WordLookup, useWordConfirmation } from "./reference";
import { useLocation } from "react-router";
import { DivisionEquation } from "./division-lab";
import { DivisionBoard, ManualControls } from "./ui/division-board";
import { distribute, emptyBoard } from "./math/division";
import { useLayoutEffect, useRef, useState } from "react";
import type { Prompt, Solution } from "./content/inventory-schema";
import { readStep } from "./content/read-step";
import { canUpgradePractice } from "./learning/practice-revisions";
import { validateDraft, type Draft } from "./learning/practice";
import { caseAssistance, matchesWorkedScenes, recordExposure, recordWorkedResult, studyClock } from "./learning/review";
import { PageLink } from "./navigation";
import { initialRun, usePractice, type CardInfo, type LessonInfo } from "./practice-session";
import { Step } from "./step";
import { Button, Feedback } from "./ui";
import { CardFigure } from "./ui/card-figure";

type Props = { card: CardInfo; lesson: LessonInfo };

export function PracticeCard({ card, lesson }: Props) {
  const { runs } = usePractice();
  const { workbook } = useLanguage();
  const { profile } = useProgress();
  const fromLab = typeof useLocation().state?.fresh === "boolean";
  const freshEntry = fromLab || usesFreshPracticeOrder(card);
  useProfileRefresh(freshEntry);
  const current = runs[card.id]?.index;
  const entry = freshEntry ? practiceEntry(card, workbook, profile, current) : undefined;
  const index = entry?.index ?? current ?? 0;
  const item = card.cases[index];
  const run = runs[card.id];
  const saved = run?.solution;
  const repair = run?.phase === "explanation" && !run.replay &&
    (!Array.isArray(saved?.scenes) || !matchesWorkedScenes(item.equivalenceId, saved.scenes));
  return <Step<Prompt> file={item.prompt}>{prompt => {
    const question = (verified?: Solution) => {
      const shown = run?.phase === "explanation" && !run.replay && (verified ?? saved);
      const words = shown ? explanationTerms(card, index)
        : !run || run.phase === "prompt" ? reviewCase(card, index, workbook).suppliesTerms ?? [] : [];
      return <ReferenceGuideWords key={item.equivalenceId} ids={words.join(" ")} focusWarning>
        <Question start={index} freshEntry={freshEntry} card={card} lesson={lesson} prompt={prompt} verified={verified} />
      </ReferenceGuideWords>;
    };
    return repair ? <Step<Solution> file={item.solution}>{question}</Step> : question();
  }}</Step>;
}

const fieldLabels: Record<string, string> = {
  C03: "Starting total", C05: "Oranges left", C10: "Product", C12: "Your answer",
};
const titles = {
  independent: "You got it!", assisted: "You got it with help!", correction: "You corrected it!",
  miss: "Let’s look together",
};

const sharingBoardId = "sharing-work-board";

function showSharingWithAnswer(field: HTMLInputElement, question: HTMLElement | null) {
  requestAnimationFrame(() => {
    if (document.activeElement !== field) return;
    const board = document.getElementById(sharingBoardId)?.getBoundingClientRect();
    const label = field.closest("label")?.getBoundingClientRect();
    if (!board || !label) return;

    const inset = 8;
    const viewport = window.visualViewport;
    const top = (viewport?.offsetTop ?? 0) + inset;
    const bottom = top + (viewport?.height ?? innerHeight) - 2 * inset;
    const height = bottom - top;
    const returnLink = document.getElementById("sharing-work-return")?.getBoundingClientRect();
    // Keep the whole question when it fits. On short screens prioritize the
    // field and a way back to the same picture over the rest of the lesson.
    let end = returnLink && returnLink.bottom - label.top <= height ? returnLink.bottom : label.bottom;
    let start = label.top;
    const pictureEnd = Math.max(end, board.bottom);
    const pictureStart = Math.min(start, board.top);
    if (pictureEnd - pictureStart <= height) {
      end = pictureEnd;
      const title = question?.getBoundingClientRect();
      start = title && end - title.top <= height ? title.top : pictureStart;
    }
    const distance = start < top ? start - top : Math.max(0, end - bottom);
    if (distance) window.scrollBy({ top: distance, behavior: "instant" });
  });
}

function Question({ card, lesson, prompt, start, freshEntry, verified }: Props & { verified?: Solution; prompt: Prompt; start: number; freshEntry: boolean }) {
  const { runs, dispatch, recent } = usePractice();
  const learner = useLearner();
  const { profile } = useProgress();
  const { round, events } = profile.review;
  const reserved = round?.active?.choice.case.cardId === card.id ||
    (round?.status === "open" && round.lastEventId && events[round.lastEventId]?.submission.case.cardId === card.id);
  const { workbook, workbook: { division: { copy }, models }, t } = useLanguage();
  const run = runs[card.id] ?? { ...initialRun, index: start };
  const { phase, index, draft, solution, replay, clueOpen } = run;
  const item = card.cases[index];
  const event = { card, index };
  const miss = phase === "miss";
  const explaining = phase === "explanation";
  const mode = card.method;
  const result = explaining && !replay ? verified ?? solution : undefined;
  const partialFeedback = miss && !!run.feedback;
  const revealed = !!result && (run.guided || !run.outcome || run.outcome === "miss");
  const sharedFeedback = card.id === "C10" || card.id === "C05";
  useLayoutEffect(() => {
    if (!result && !(sharedFeedback && partialFeedback)) return;
    learner.edit(old => {
      const input = { case: reviewCase(card, index, workbook), clock: studyClock() };
      const source = sharedFeedback || revealed
        ? recordExposure(old.review, { ...input, helped: partialFeedback, exposed: !!result })
        : old.review;
      const review = result ? recordWorkedResult(source, input) : source;
      return review === old.review ? old : { ...old, review };
    });
  }, [learner, card, index, workbook, result, revealed, partialFeedback, sharedFeedback]);

  const [issue, setIssue] = useState<ReturnType<typeof validateDraft>>(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<"hint" | "load" | null>(null);
  const [clueApproval, setClueApproval] = useState("");
  const { confirm, dialog } = useWordConfirmation();
  const clueWords = hintTerms(card, index).join(" ");
  const clueKey = card.locale + "/" + item.equivalenceId;
  const pending = useRef<AbortController | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const previous = useRef<string | null>(null);
  const focus = useRef<string | null>(null);
  const first = mode === "choice" ? "choice" : mode === "pair" ? "first" : "text";
  const description = [issue && "issue", clueOpen && "clue"].filter(Boolean).join(" ") || undefined;

  useLayoutEffect(() => {
    dispatch({ card, index, action: { type: "start", freshEntry } });
    return () => pending.current?.abort();
  }, [card, index, dispatch, freshEntry]);

  useLayoutEffect(() => {
    if (previous.current !== phase) {
      const retry = previous.current !== null && phase === "prompt";
      previous.current = phase;
      if (retry) document.getElementById(first)?.focus();
      else if (document.activeElement === document.body || !document.activeElement?.closest("header")) {
        heading.current?.focus();
      }
    }
    if (busy || !focus.current) return;
    const target = document.getElementById(focus.current);
    focus.current = null;
    if (issue || document.activeElement === document.body) target?.focus();
    if (target?.id === "hint" && document.activeElement === target &&
        (document.getElementById("help")?.getBoundingClientRect().bottom ?? 0) > innerHeight) {
      target.scrollIntoView({ block: "start" });
    }
  }, [phase, first, busy, issue, clueOpen, failure]);

  function edit(field: keyof Draft, value: string) {
    if (busy) return;
    setIssue(null);
    dispatch({ ...event, action: { type: "edit", field, value } });
  }

  async function request(kind: "hint" | "check" | "reveal" | "load") {
    if (pending.current) return;
    if (kind === "check") {
      const error = validateDraft(mode, draft, prompt);
      if (error) {
        document.getElementById(error.field)?.focus();
        focus.current = error.field;
        setIssue(error);
        return;
      }
    }
    const controller = new AbortController();
    const { signal } = controller;
    pending.current = controller;
    setBusy(true);
    setIssue(null);
    setFailure(null);
    try {
      if (kind === "hint") {
        const clue = run.clue ?? await readStep<string>(item.clue, signal);
        if (signal.aborted) return;
        confirm(clueWords, () => {
          focus.current = "hint";
          setClueApproval(clueKey);
          dispatch({ ...event, action: { type: "hint", clue } });
        }, document.getElementById("hint"));
      } else {
        const answer = await readStep<Solution>(item.solution, signal);
        if (signal.aborted) return;
        if (kind === "load") focus.current = miss ? "reveal" : "check";
        else if (kind === "reveal") dispatch({ ...event, action: { type: "reveal", solution: answer } });
        else {
          const latest = learner.read().profile;
          const target = practiceCase(card, index, workbook, latest);
          const assistance = caseAssistance(latest.review, target);
          if (assistance.helped && !run.helped) dispatch({ ...event, action: { type: "consult" } });
          dispatch({ ...event, action: {
            type: "check", prompt, solution: answer, eventId: crypto.randomUUID(),
            explored: assistance.exposed || !!target.explored || !!run.guided || recent(card.id),
          } });
        }
      }
    } catch {
      if (!signal.aborted) {
        focus.current = "retry-file";
        setFailure(kind === "hint" ? "hint" : "load");
      }
    } finally {
      pending.current = null;
      if (!signal.aborted) setBusy(false);
    }
  }

  function hideClue() {
    setClueApproval("");
    dispatch({ ...event, action: { type: "hide" } });
    document.getElementById("hint")?.focus();
  }

  function retry() {
    setClueApproval("");
    setIssue(null);
    setFailure(null);
    dispatch({ ...event, action: { type: "retry" } });
  }

  const scratch = card.id === "C10" && prompt.scenes[0].kind === "frame"
    ? { instruction: models.arrays.mark, labels: Array.from({ length: prompt.scenes[0].rows }, (_, i) => t("labRow", { n: i + 1 })) }
    : card.id === "C12" && prompt.scenes[0].kind === "digits"
      ? { instruction: models.digits.mark, labels: [...prompt.scenes[0].numeral] } : null;
  const last = run.attempts.at(-1);
  const confirmed = sharedFeedback && last?.equivalenceId === item.equivalenceId && last.locale === card.locale &&
    (last.revision === card.revision || canUpgradePractice(card.id, last.revision, card.revision))
    ? events[last.eventId]?.outcome : undefined;
  const outcome = run.outcome && (confirmed ?? run.outcome);
  const solved = outcome && outcome !== "miss";
  const scenes = result?.scenes ?? prompt.scenes;
  const [given] = prompt.scenes;
  const initial = card.id === "C05" && given.kind === "sharing"
    ? { board: emptyBoard(given.outside, given.plates), selected: false } : null;
  const work = run.work ?? initial;
  const Layout = initial ? "section" : "div";
  const solvedBoard = initial && result ? distribute(initial.board.total, initial.board.plates) : null;
  // C01 and C08 name a protected word in the heading. The other recognition cues are in hidden choices.
  const neutralReplay = replay && (card.id === "C01" || card.id === "C08");
  const mainTitle = miss ? t("Not quite yet") : neutralReplay ? t("Look closely")
    : result ? t(titles[outcome ?? "miss"]) : prompt.question;
  const shared = { disabled: busy, "aria-describedby": description };
  const choiceId = (id: string) => prompt.choices[0]?.id === id ? "choice" : "option-" + id;
  const returnId = mode === "choice" && draft.choice ? choiceId(draft.choice) : first;
  const previousMiss = run.attempts.some(a => a.caseId === item.caseId && a.outcome === "miss");

  return <>
    <div className="journey-title" data-return-scope={item.equivalenceId + phase}>
      <p>{t("Review")} · {lesson.title}</p>
      <h1 tabIndex={-1} ref={heading}>{mainTitle}</h1>
    </div>
    {run.guided && <p className="study-note">{t("guidedOnly")}</p>}
    <Layout aria-label={initial ? t("Sharing work") : undefined}
      className={"journey-split practice-layout" + (initial && phase === "prompt" ? " division-question" : "")}>
      <div className="practice-figures">
        {initial && work ? (
          <div>
            <div className="card-diagram division-work-picture" id={sharingBoardId} role="group" aria-label={t("Picture")} tabIndex={-1}>
              <DivisionBoard board={solvedBoard ?? (replay ? initial : work).board}
                act={phase === "prompt" && !busy
                  ? change => dispatch({ ...event, action: { type: "work", initial, change } }) : undefined}
                badges={!!solvedBoard} selected={!explaining && work.selected} />
            </div>
            {solvedBoard && <DivisionEquation board={solvedBoard} />}
            {phase === "prompt" && <span className="division-counts" role="status" aria-atomic="true">
                {work.selected ? copy.selected : t("labManualCounts", { loose: work.board.loose, plates: work.board.counts.join(", ") })}
            </span>}
          </div>
        ) : scenes.map((scene, i) => <div key={i}>
          {card.id === "C02" && <h2>{t("Picture")} {i === 0 ? "A" : "B"}</h2>}
          <CardFigure scene={scene} regions={card.id === "C01" ? {
            selected: typeof result?.answer === "string" ? result.answer : draft.choice, disabled: busy || phase !== "prompt",
            onSelect: choice => edit("choice", choice), looseFirst: ["B", "D", "F"].includes(item.caseId),
          } : undefined} />
        </div>)}
        {scratch && phase === "prompt" && <section className="model-scratch" aria-label={t("My working")}>
          <p>{scratch.instruction}</p>
          <div className="division-actions">
            {scratch.labels.map((label, position) => <Button key={position} variant="secondary"
              disabled={busy} aria-pressed={run.marks.includes(position)}
              onClick={() => dispatch({ ...event, action: { type: "mark", position } })}>{label}</Button>)}
            <Button disabled={busy} variant="quiet" onClick={() =>
              dispatch({ ...event, action: { type: "mark" } })}>{t("Clear marks")}</Button>
          </div>
        </section>}
        {card.id === "C03" && !result && scenes[0].kind === "sharing" &&
          <p className="practice-equation">? = {scenes[0].plates} × {scenes[0].each} + {scenes[0].outside}</p>}
        {!solvedBoard && result?.equation && <p className="practice-equation">{result.equation}</p>}
      </div>
      <div className="study-copy">
        {explaining ? <>
          {result && <Feedback tone={solved ? "success" : "clue"}><p>{result.reason}</p></Feedback>}
          {result && previousMiss && <p className="study-note">{t("You tried this one before. Compare the steps.")}</p>}
          <div className="card-actions">
            <Button variant={replay ? "primary" : "secondary"}
              onClick={() => dispatch({ ...event, action: { type: "replay" } })}>
              {t(replay ? "Show next step" : "Replay")}
            </Button>
            {!replay && <>
              <Button variant="secondary" onClick={retry}>{t("Try again")}</Button>
              {!reserved && nextPracticeCase(card, index, run.deliveryVersion, workbook, profile) !== undefined && <Button
                onClick={() => dispatch({ ...event, action: { type: "next" } })}>{t("Try another")}</Button>}
            </>}
          </div>
        </> : <>
          {miss ? <Feedback tone="retry"><p>{t(run.feedback ?? (card.id === "C06" ? "Which word names what is left over?" : "Try again, or ask for a hint."))}</p></Feedback> : <>
            {(mode === "term" || mode === "number" || mode === "combined") &&
              <label className="wb-field">
                <span className="wb-field-label">{t(fieldLabels[card.id] ?? "Your word")}</span>
                <input id="text" className="wb-input" type="text" inputMode={mode === "term" ? "text" : "numeric"}
                  autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false}
                  value={draft.text} {...shared} aria-invalid={issue?.field === "text" || undefined}
                  onFocus={initial ? event => showSharingWithAnswer(event.currentTarget, heading.current) : undefined}
                  onChange={event => edit("text", event.currentTarget.value)} />
              </label>}
            {mode === "pair" && <div className="side-fields">
              {(["first", "second"] as const).map(field => <label key={field} className="wb-field">
                <span className="wb-field-label">{t(field === "first" ? "First side" : "Second side")}</span>
                <select id={field} {...shared} className="wb-input" value={draft[field]}
                  onChange={event => edit(field, event.currentTarget.value)}>
                  <option value="">{t("Choose")}</option>
                  {[1, 2, 3, 4, 5, 6].map(n => <option value={n} key={n}>{n}</option>)}
                </select>
              </label>)}
            </div>}
            {prompt.choices.length > 0 && <fieldset className={"card-choices" + (card.id === "C07" ? " card-choices--contrast" : "")} disabled={busy}>
              <legend>{t(mode === "combined" ? "Does it fit exactly?" : "Choose one")}</legend>
              {prompt.choices.map(option => <label key={option.id}>
                <input id={choiceId(option.id)} type="radio" name="answer" value={option.id}
                  checked={draft.choice === option.id} {...shared} onChange={() => edit("choice", option.id)} />
                {option.label}
              </label>)}
            </fieldset>}
            {issue && <p role="alert" id="issue" className="wb-field-error">{t(issue.message)}</p>}
          </>}
          <div className="card-actions">
            {miss ? <Button disabled={busy} onClick={retry}>{t("Try again")}</Button> :
              <Button id="check" disabled={busy || failure === "load"} onClick={() => request("check")}>{t("Check")}</Button>}
            <Button variant="secondary" id="hint" disabled={busy} aria-expanded={clueOpen}
              onClick={clueOpen ? hideClue : () => request("hint")}>
              {t(clueOpen ? "Hide hint" : "Get a hint")}
            </Button>
            {(miss || clueOpen) && <Button variant="quiet" id="reveal" disabled={busy || failure === "load"}
              onClick={() => request("reveal")}>{t("Show why")}</Button>}
          </div>
          {initial && !miss && <a id="sharing-work-return" href={"#" + sharingBoardId}
            className="wb-button division-picture-return" data-variant="quiet" onClick={event => {
              event.preventDefault();
              const picture = document.getElementById(sharingBoardId);
              picture?.focus({ preventScroll: true });
              picture?.scrollIntoView({ block: "start", behavior: "instant" });
            }}>{t("labBackToPicture")}</a>}
          {mode === "term" && !miss && <WordLookup card={card} index={index} disabled={busy} />}
          {busy && <p role="status">{t("Loading…")}</p>}
          {failure && <div className="picture-error" role="alert">
            <p>{t("This step couldn’t load. Your work is still here.")}</p>
            <Button id="retry-file" variant="secondary" onClick={() => request(failure)}>{t("Try loading again")}</Button>
          </div>}
          {clueOpen && <ReferenceGuideWords ids={clueWords} inline approved={clueApproval === clueKey} cancel={hideClue}>
            <Feedback tone="clue">
              <p id="clue" aria-live="polite">{run.clue}</p>
              <PageLink to={lesson.path} id="help" className="journey-back" returnFocusId={miss ? "hint" : returnId}>
                {t("See the lesson")}
              </PageLink>
            </Feedback>
          </ReferenceGuideWords>}
          {initial && work && !miss && <details className="division-work-tools">
            <summary id="sharing-work-tools" className="wb-button">{t("labMoveOranges")}</summary>
            <div className="division-work">
              <p>{copy.working}</p>
              <ManualControls work={work} disabled={busy}
                act={change => dispatch({ ...event, action: { type: "work", initial, change } })} />
              <Button variant="secondary" disabled={busy} onClick={() =>
                dispatch({ ...event, action: { type: "work", initial, change: { type: "reset" } } })}>{t("Reset")}</Button>
            </div>
          </details>}
        </>}
      </div>
    </Layout>
    {result && card.id === "C14" && <LastDigitComparison />}
    {dialog}
  </>;
}
