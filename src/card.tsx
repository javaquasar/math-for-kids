import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useCard } from "./card-session";
import type { Frame, Solution, Workbook } from "./content/publication";
import { PageLink } from "./navigation";
import { Picture } from "./picture";
import { Button, Feedback } from "./ui";
import { base } from "../site.mjs";

declare const __WORKBOOK__: Workbook;

export function Pause() {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button variant="quiet">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" /></svg>
          Pause
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="wb-dialog-overlay" />
        <Dialog.Content className="wb-dialog">
          <Dialog.Title className="wb-dialog-title">Take a break</Dialog.Title>
          <Dialog.Description className="wb-dialog-description">
            Your place is here until you reload or close this tab.
          </Dialog.Description>
          <Dialog.Close asChild><Button>Resume</Button></Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

async function readStep<T>(step: { path: string; sha256: string }, signal: AbortSignal) {
  const response = await fetch(base + step.path, { signal, cache: "no-cache" });
  if (!response.ok) throw new Error("Missing card step");
  const bytes = await response.arrayBuffer();
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  const digest = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, "0")).join("");
  if (digest !== step.sha256) throw new Error("Card step belongs to a different build");
  return JSON.parse(new TextDecoder().decode(bytes)) as T;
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
  const { state, dispatch, next, replay, setReplay } = useCard();
  const { outside, plates } = solution.after.values;
  const solved = state.outcome !== null && state.outcome !== "miss";
  const first = state.attempts.find(attempt => attempt.caseId === state.caseId);
  return (
    <div className="study-copy">
      {first?.outcome === "miss" && <p className="study-note">Your first try needs another look.</p>}
      <div className="card-frames" aria-live="polite">
        <Arrangement title="At the start" frame={solution.before} />
        {!replay && <Arrangement title="After one more round" frame={solution.after} />}
      </div>
      {!replay && <Feedback tone={solved ? "success" : "clue"}>
        <p>{solution.reason}</p>
        <p><strong className="card-bound">{outside} &lt; {plates}</strong> {solution.stoppingReason}</p>
      </Feedback>}
      <div className="card-actions">
        <Button variant={replay ? "primary" : "secondary"} onClick={() => setReplay(!replay)}>
          {replay ? "Show next step" : "Replay"}
        </Button>
        {!replay && <>
          <Button variant="secondary" onClick={() => dispatch({ type: "retry" })}>Try again</Button>
          {state.caseId === "A" && <Button onClick={next}>Try another</Button>}
        </>}
      </div>
    </div>
  );
}

type RequestKind = "clue" | "check" | "reveal" | "preload";

function Prompt() {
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
            <p>You chose “{prompt.choices.find(choice => choice.id === state.selected)?.label}”</p>
            <p>Try again, or ask for a hint.</p>
          </Feedback>
        ) : (
          <fieldset className="card-choices" disabled={busy}>
            <legend>Which idea do you agree with?</legend>
            {prompt.choices.map(choice => (
              <label key={choice.id}>
                <input type="radio" name="sharing" id={choice.id} value={choice.id}
                  checked={state.selected === choice.id} aria-describedby={[state.error && "choose", state.clueOpen && "clue"].filter(Boolean).join(" ") || undefined}
                  onChange={() => dispatch({ type: "select", optionId: choice.id })} />
                {choice.label}
              </label>
            ))}
            {state.error && <p role="alert" id="choose">Choose an answer first.</p>}
          </fieldset>
        )}
        <div className="card-actions">
          {miss ? (
            <Button disabled={busy} onClick={() => { setFailure(null); dispatch({ type: "retry" }); }}>Try again</Button>
          ) : (
            <Button id="check" disabled={busy || !original || failure === "preload"} onClick={() => request("check")}>Check</Button>
          )}
          <Button variant="secondary" id="hint" aria-expanded={state.clueOpen}
            disabled={busy || !original} onClick={() => state.clueOpen ? dispatch({ type: "hideClue" }) : request("clue")}>
            {state.clueOpen ? "Hide hint" : "Get a hint"}
          </Button>
          {(miss || state.clueOpen) && <Button id="reveal" variant="quiet" disabled={busy || !original || failure === "preload"}
            onClick={() => request("reveal")}>Show why</Button>}
        </div>
        {busy && <p role="status">Loading…</p>}
        {failure && <div className="picture-error" role="alert">
          <p>We couldn’t load this step. Your choice is still here.</p>
          <Button id="reload-step" variant="secondary" onClick={() => request(failure)}>Try loading again</Button>
        </div>}
        {state.clueOpen && <Feedback tone="clue">
          <p id="clue" aria-live="polite">{clue}</p>
          <PageLink to={__WORKBOOK__.paths.rule} id="see-rule" className="journey-back"
            returnFocusId={miss ? "hint" : state.selected ?? firstId}>See the rule</PageLink>
        </Feedback>}
      </div>
    </div>
  );
}

export function Card() {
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
    correction: "You corrected it!", miss: "One more round",
  };
  return (
    <>
      <div className="journey-title" data-return-scope={stage}>
        <p>Review · Sharing</p>
        <h1 ref={heading} tabIndex={-1}>
          {state.phase === "prompt" || replay ? prompt.question : state.phase === "miss" ? "Not quite yet" : titles[state.outcome ?? "miss"]}
        </h1>
      </div>
      {state.phase === "explanation" && solution ? <Explanation solution={solution} /> : <Prompt />}
    </>
  );
}
