import { LessonContrast } from "./lesson-contrast";
import { Step } from "./step";
import { useLearner, useProgress } from "./learner";
import { useLocation } from "react-router";
import { pauseRound, resumeRound } from "./learning/review";
import { setPlace } from "./storage/learner";
import { useLanguage } from "./language";
import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useCard } from "./card-session";
import type { Frame, Solution } from "./content/publication";
import { PageLink } from "./navigation";
import { Picture } from "./picture";
import { Button, Feedback } from "./ui";
import { WorkbookDialogContent } from "./ui/dialog-content";
import { readStep } from "./content/read-step";
import { base } from "../site.mjs";



export function Pause() {
  const { t, locale } = useLanguage();
  const agent = useLearner();
  const { status } = useProgress();
  const location = useLocation();
  return (
    <Dialog.Root onOpenChange={open => { if (open) window.dispatchEvent(new Event("workbook-pause"));
      const path = location.pathname.replace(/\/$/, "");
      const top = window.scrollY;
      agent.edit(old => open ? setPlace({ ...old, review: pauseRound(old.review) }, locale,
        { path, origin: location.state?.origin, paused: true, top })
        : { ...old, review: resumeRound(old.review) }); }}>
      <Dialog.Trigger asChild>
        <Button variant="quiet">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" /></svg>
          {t("Pause")}
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="wb-dialog-overlay" />
        <WorkbookDialogContent>
          <Dialog.Title className="wb-dialog-title">{t("Take a break")}</Dialog.Title>
          <Dialog.Description className="wb-dialog-description">
            {t(status === "ready" ? "paused" : "saveWorking")}
          </Dialog.Description>
          <Dialog.Close asChild><Button>{t("Resume")}</Button></Dialog.Close>
        </WorkbookDialogContent>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Arrangement({ title, frame }: { title: string; frame: Frame }) {
  const { total, plates, each, outside } = frame.values;
  return (
    <section className="card-frame">
      <h2>{title}</h2>
      <Picture picture={frame.picture} />
      <p><span>{total} = </span><span>{plates} × {each} </span><span>+ <strong>{outside}</strong></span></p>
    </section>
  );
}

function Explanation({ solution }: { solution: Solution }) {
  const { t } = useLanguage();
  const { state, dispatch, next, replay, setReplay, worked } = useCard();
  useLayoutEffect(() => {
    if (!replay) worked();
  }, [replay, worked]);
  const { round, events } = useProgress().profile.review;
  const reserved = round?.active?.choice.case.cardId === "C04" ||
    (round?.status === "open" && round.lastEventId && events[round.lastEventId]?.submission.case.cardId === "C04");
  const { outside, plates } = solution.after.values;
  const another = solution.after.values.each > solution.before.values.each;
  const solved = state.outcome !== null && state.outcome !== "miss";
  const first = state.attempts.find(attempt => attempt.caseId === state.caseId);
  return (
    <div className="study-copy">
      {first?.outcome === "miss" && <p className="study-note">{t("Your first try needs another look.")}</p>}
      <div className="card-frames" aria-live="polite">
        <Arrangement title={t("At the start")} frame={solution.before} />
        {!replay && another && <Arrangement title={t("After one more round")} frame={solution.after} />}
      </div>
      {!replay && <Feedback tone={solved ? "success" : "clue"}>
        <p>{solution.reason}</p>
        <p><strong className="card-bound">{outside} &lt; {plates}</strong> {solution.stoppingReason}</p>
      </Feedback>}
      <div className="card-actions">
        <Button variant={replay ? "primary" : "secondary"} onClick={() => setReplay(!replay)}>
          {t(replay ? "Show next step" : "Replay")}
        </Button>
        {!replay && <>
          <Button variant="secondary" onClick={() => dispatch({ type: "retry" })}>{t("Try again")}</Button>
          {!reserved && state.caseId !== state.cases.at(-1)?.caseId && <Button onClick={next}>{t("Try another")}</Button>}
        </>}
      </div>
      {!replay && <LessonContrast lesson="sharing" origin="C04" />}
    </div>
  );
}

type RequestKind = "clue" | "check" | "reveal" | "preload";

function Prompt() {
  const { t, workbook } = useLanguage();
  const { state, prompt, dispatch, clue, setClue, solution, setSolution } = useCard();
  const [original, setOriginal] = useState<HTMLImageElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<"clue" | "preload" | null>(null);
  const pending = useRef<AbortController | null>(null);
  useLayoutEffect(() => () => pending.current?.abort(), []);
  const focusAfterLoad = useRef<string | null>(null);
  useEffect(() => {
    if (!busy && focusAfterLoad.current) {
      const target = document.getElementById(focusAfterLoad.current);
      if (document.activeElement === document.body) target?.focus();
      if (target?.id === "hint" && document.activeElement === target) {
        const panel = document.getElementById("see-rule");
        if (panel && panel.getBoundingClientRect().bottom > window.innerHeight) {
          target.scrollIntoView({ block: "start" });
        }
      }
      focusAfterLoad.current = null;
    }
  }, [busy, state.clueOpen]);
  const miss = state.phase === "miss";
  const { caseId } = state;
  const firstId = prompt.choices[0].id;

  async function request(kind: RequestKind) {
    if (pending.current || !original) return;
    if (kind === "check" && !state.selected) {
      dispatch({ type: "check", caseId, eventId: crypto.randomUUID(), mediaReady: true, expectedOptionId: "" });
      document.getElementById(firstId)?.focus();
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;
    pending.current = controller;
    setBusy(true);
    setFailure(null);
    try {
      if (kind === "clue") {
        const text = clue ?? await readStep<string>(prompt.clue, signal);
        if (signal.aborted) return;
        focusAfterLoad.current = "hint";
        setClue(text);
        dispatch({ type: "clue" });
        return;
      }
      const result = solution ?? await readStep<Solution>(prompt.solution, signal);
      if (signal.aborted) return;
      const correction = new Image();
      correction.src = base + result.after.picture.relativePath;
      await Promise.all([original.decode(), correction.decode()]);
      if (signal.aborted) return;
      setSolution(result);
      if (kind === "preload") focusAfterLoad.current = miss ? "reveal" : "check";
      // A retry only repairs the missing resource. Checking still requires a deliberate action.
      if (kind === "check") {
        dispatch({ type: "check", caseId, eventId: crypto.randomUUID(),
          expectedOptionId: result.expectedOptionId, mediaReady: true });
      } else if (kind === "reveal") {
        dispatch({ type: "reveal", caseId, mediaReady: true });
      }
    } catch {
      focusAfterLoad.current = "reload-step";
      if (!signal.aborted) setFailure(kind === "clue" ? "clue" : "preload");
    } finally {
      pending.current = null;
      if (!signal.aborted) setBusy(false);
    }
  }

  return (
    <div className="journey-split">
      <Picture picture={prompt.picture} onReady={setOriginal} />
      <div className="study-copy">
        {miss ? (
          <Feedback tone="retry">
            <p>{t("You chose “{{choice}}”", { choice: prompt.choices.find(choice => choice.id === state.selected)?.label })}</p>
            <p>{t("Try again, or ask for a hint.")}</p>
          </Feedback>
        ) : (
          <fieldset className="card-choices" disabled={busy}>
            <legend>{t("Which idea do you agree with?")}</legend>
            {prompt.choices.map(choice => (
              <label key={choice.id}>
                <input type="radio" name="sharing" id={choice.id} value={choice.id}
                  checked={state.selected === choice.id} aria-describedby={[state.error && "choose", state.clueOpen && "clue"].filter(Boolean).join(" ") || undefined}
                  onChange={() => dispatch({ type: "select", optionId: choice.id })} />
                {choice.label}
              </label>
            ))}
            {state.error && <p role="alert" id="choose">{t("Choose an answer first.")}</p>}
          </fieldset>
        )}
        <div className="card-actions">
          {miss ? (
            <Button disabled={busy} onClick={() => { setFailure(null); dispatch({ type: "retry" }); }}>{t("Try again")}</Button>
          ) : (
            <Button id="check" disabled={busy || !original || failure === "preload"} onClick={() => request("check")}>{t("Check")}</Button>
          )}
          <Button variant="secondary" id="hint" aria-expanded={state.clueOpen}
            disabled={busy || !original} onClick={() => state.clueOpen ? dispatch({ type: "hideClue" }) : request("clue")}>
            {t(state.clueOpen ? "Hide hint" : "Get a hint")}
          </Button>
          {(miss || state.clueOpen) && <Button id="reveal" variant="quiet" disabled={busy || !original || failure === "preload"}
            onClick={() => request("reveal")}>{t("Show why")}</Button>}
        </div>
        {busy && <p role="status">{t("Loading…")}</p>}
        {failure && <div className="picture-error" role="alert">
          <p>{t("We couldn’t load this step. Your choice is still here.")}</p>
          <Button id="reload-step" variant="secondary" onClick={() => request(failure)}>{t("Try loading again")}</Button>
        </div>}
        {state.clueOpen && <Feedback tone="clue">
          <p id="clue" aria-live="polite">{clue}</p>
          <PageLink to={workbook.paths.rule} id="see-rule" className="journey-back"
            returnFocusId={miss ? "hint" : state.selected ?? firstId}>{t("See the rule")}</PageLink>
        </Feedback>}
      </div>
    </div>
  );
}

export function Card() {
  const { t, locale } = useLanguage();
  const { state, prompt, solution, started, replay } = useCard();
  const heading = useRef<HTMLHeadingElement>(null);
  const stage = state.caseId + state.phase;
  const previous = useRef(stage);
  useLayoutEffect(() => {
    started.current = true;
    if (previous.current === stage) return;
    const retry = state.phase === "prompt" && previous.current.startsWith(state.caseId);
    previous.current = stage;
    if (retry) {
      document.getElementById(prompt.choices[0].id)?.focus();
      return;
    }
    heading.current?.focus();
    heading.current?.scrollIntoView({ block: "nearest" });
  }, [stage, started, prompt, state.caseId, state.phase]);
  const titles = {
    independent: "You got it!", assisted: "You got it with help!",
    correction: "You corrected it!",
    miss: solution && solution.after.values.each === solution.before.values.each ? "Let’s look together" : "One more round",
  };
  return (
    <>
      <div className="journey-title" data-return-scope={stage}>
        <p>{t("Review · Sharing")}</p>
        <h1 ref={heading} tabIndex={-1}>
          {state.phase === "prompt" || replay ? prompt.question : t(state.phase === "miss" ? "Not quite yet" : titles[state.outcome ?? "miss"])}
        </h1>
      </div>
      {state.phase !== "explanation" ? <Prompt key={locale} /> : solution ? <Explanation solution={solution} /> :
        <Step<Solution> file={prompt.solution}>{verified => <Explanation solution={verified} />}</Step>}
    </>
  );
}
