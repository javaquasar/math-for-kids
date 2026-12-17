import { LessonContrast } from "./lesson-contrast";
import { TrayComparison } from "./more-practice";
import { AwardNote, StudyDate } from "./progress-links";
import * as Dialog from "@radix-ui/react-dialog";
import { WorkbookDialogContent } from "./ui/dialog-content";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { ProblemCatalogue, ProblemPrompt, ProblemSolution, ProblemSummary } from "./content/problem-schema";
import { checkProblem, problemReflection, problemResponse, type ReflectionPoint } from "./learning/problems";
import { studyClock } from "./learning/review";
import { useLanguage } from "./language";
import { useProblem } from "./problem-session";
import { GardenLink, setPath, useGardenFocus, useTrail } from "./problem-navigation";
import { checkFigures, ProblemBlocks, useFigures } from "./problem-figures";
import { Step, prepareStep } from "./step";
import { Button } from "./ui";

type Props = { problem: ProblemSummary; catalogue: ProblemCatalogue; summary: ReactNode };
type Session = ReturnType<typeof useProblem>;
const reflections = [
  { point: "anotherRound", id: "reflect-another-round", label: "gardenReflectAnother" },
  { point: "lastRound", id: "reflect-last-round", label: "gardenReflectLast" },
] as const satisfies readonly { point: ReflectionPoint; id: string; label: string }[];
const ratings = { independent: "gardenIndependent", assisted: "gardenAssisted", miss: "gardenMiss" } as const;
const feedback = { perPot: "gardenPerPot", fitCorrect: "gardenFitRight", capacityCorrect: "gardenCapacityRight" };
const success = { independent: "You got it!", assisted: "You got it with help!", correction: "You corrected it!" };

function Reveal({ disabled, open }: { disabled: boolean; open: () => void }) {
  const { t } = useLanguage();
  return <Dialog.Root>
    <Dialog.Trigger asChild><Button disabled={disabled} id="problem-reveal" variant="quiet">{t("Show why")}</Button></Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="wb-dialog-overlay" />
      <WorkbookDialogContent>
        <Dialog.Title className="wb-dialog-title">{t("gardenShow")}</Dialog.Title>
        <Dialog.Description>{t("gardenWarning")}</Dialog.Description>
        <div className="garden-actions">
          <Dialog.Close asChild><Button variant="secondary">{t("Cancel")}</Button></Dialog.Close>
          <Dialog.Close asChild><Button onClick={open}>{t("gardenReveal")}</Button></Dialog.Close>
        </div>
      </WorkbookDialogContent>
    </Dialog.Portal>
  </Dialog.Root>;
}

function Explanation({ solution, onWorked, showCriteria, children }: {
  solution: ProblemSolution; onWorked: () => void; showCriteria: boolean; children?: ReactNode;
}) {
  const pictures = useFigures(solution.blocks);
  useLayoutEffect(onWorked, [onWorked]);
  return <>
    <ProblemBlocks blocks={solution.blocks} pictures={pictures} />
    {solution.equation && <p className="garden-equation">{solution.equation}</p>}
    <p>{solution.reason}</p>
    {showCriteria && solution.criteria && <ul>{solution.criteria.map(line => <li key={line}>{line}</li>)}</ul>}
    {pictures.ready && children}
  </>;
}

function Answer({ session, problem, clear }: { session: Session; problem: ProblemSummary; clear: () => void }) {
  const { t } = useLanguage();
  const { act, draft } = session;
  const combined = problem.method === "combined";
  const props = { id: "problem-text", className: "wb-input", value: draft.text, autoComplete: "off",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      clear();
      act({ type: "text", value: e.target.value });
    } };
  return problem.method === "self-assessment" ? <>
    <label className="wb-field"><span>{t("gardenWork")}</span><textarea rows={4} {...props} /></label>
    <label className="garden-option"><input id="problem-paper" type="checkbox" checked={draft.paper}
      onChange={e => { clear(); act({ type: "paper", value: e.target.checked }); }} />{t("gardenPaper")}</label>
  </> : <>
    <label className="wb-field"><span>{t(combined ? "gardenCapacity" : "gardenSeeds")}</span>
      <input inputMode="numeric" {...props} /></label>
    {combined && <fieldset><legend>{t("gardenExact")}</legend>
      {(["yes", "no"] as const).map(value => <label key={value} className="garden-option">
        <input type="radio" name="fit" id={"fit-" + value} checked={draft.choice === value}
          onChange={() => { clear(); act({ type: "choice", value }); }} />{t(value === "yes" ? "gardenYes" : "gardenNo")}
      </label>)}
    </fieldset>}
  </>;
}

function MyWork({ session }: { session: Session }) {
  const { t } = useLanguage();
  const { text, paper, choice } = problemResponse(session.draft);
  return <div className="garden-work">
    {session.draft.phase !== "result" && <strong>{t("gardenMine")}</strong>}
    {text && <p>{text}</p>}
    {paper && <p>{t("gardenPaper")}</p>}
    {choice && <p>{t("gardenExact")} {t(choice === "yes" ? "gardenYes" : "gardenNo")}</p>}
  </div>;
}

function Reflection({ session, criteria }: { session: Session; criteria?: string[] }) {
  const { t } = useLanguage();
  const checked = problemReflection(session.draft);
  return <fieldset id="problem-reflection" className="garden-reflection" aria-describedby="problem-reflection-guide">
    <legend>{t("gardenReflection")}</legend>
    <div className="garden-reflection-sheet">
      <p id="problem-reflection-guide">{t("gardenReflectGuide")}</p>
      {reflections.map(({ point, id, label }, index) => {
        const example = criteria?.[index];
        const description = id + "-example";
        return <div key={id} className="garden-reflection-row">
          <label className="garden-option garden-reflection-check">
            <input id={id} type="checkbox" checked={!!checked[point]} aria-describedby={example ? description : undefined}
              onChange={event => session.act({ type: "reflect", point, checked: event.currentTarget.checked })} />
            <span>{t(label)}</span>
          </label>
          {example && <p id={description} className="garden-reflection-example">{example}</p>}
        </div>;
      })}
    </div>
  </fieldset>;
}

function Compare({ session, clear, save, criteria }: {
  session: Session; clear: () => void; save: () => void; criteria?: string[];
}) {
  const { t } = useLanguage();
  const { draft, act, assisted } = session;
  const rating = draft.comparison === "original" ? draft.frozen?.rating : draft.rating;
  return <>
    <Reflection session={session} criteria={criteria} />
    <fieldset><legend>{t("gardenRating")}</legend>
      {(["independent", "assisted", "miss"] as const).map(value => <label className="garden-option" key={value}>
        <input type="radio" name="rating" id={"rating-" + value} checked={rating === value}
          onChange={() => { clear(); act({ type: "rating", value }); }} />{t(ratings[value])}
      </label>)}
    </fieldset>
    {rating === "independent" && (assisted || draft.comparison === "revised") && <p>{t("gardenSelfHelp")}</p>}
    <div className="garden-actions">
      <Button id="problem-save" type="button" onClick={save}>{t("gardenConfirm")}</Button>
      <Button variant="secondary" onClick={() => { clear(); act({ type: "edit" }); }}>{t("gardenEdit")}</Button>
    </div>
  </>;
}

function Result({ session }: { session: Session }) {
  const { decision, draft, due } = session;
  const { t } = useLanguage();
  if (!decision) return null;
  const { outcome, submission } = decision;
  return <><div role="status" className="garden-outcome">
    {submission.declaredChoice ? <>
      <strong>{t("gardenSelf")} · {t("gardenSaved")}</strong>
      <p>{t(ratings[submission.declaredChoice])}</p>
      {submission.declaredChoice === "independent" && outcome === "assisted" && <p>{t("gardenSelfHelp")}</p>}
    </> : outcome === "miss" ? <>
      <strong>{t("Not quite yet")}</strong><p>{t(draft.feedback ? feedback[draft.feedback] : "gardenCheckAgain")}</p>
    </> : <strong>{t(success[outcome])}</strong>}
    {due && <p>{t("comeBack")} · <StudyDate day={due} /></p>}
  </div>
  <AwardNote eventId={submission.eventId} /></>;
}

type Request = "hint" | "compare" | "reveal" | "check";

function Activity({ problem, catalogue, summary, session, prompt }: Props & { session: Session; prompt: ProblemPrompt }) {
  const { t } = useLanguage();
  const { file, item, draft, index, assisted, decision, act, submit, another, changed } = session;
  const pictures = useFigures(prompt.blocks);
  const trail = useTrail();
  const { entries } = catalogue.collection;
  const position = trail?.path === setPath ? entries.findIndex(entry =>
    trail.entryId ? entry.id === trail.entryId : entry.problemId === problem.id) : -1;
  const next = position >= 0 ? entries[position + 1] : undefined;
  const nextProblem = catalogue.problems.find(p => p.id === next?.problemId);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<Request>();
  const request = useRef<AbortController | null>(null);
  const clear = () => { setError(""); setFailed(undefined); };
  const self = problem.method === "self-assessment";
  const compare = draft.phase === "compare";
  const result = draft.phase === "result";
  const explain = compare || draft.exposed || (result && (self || (decision && decision.outcome !== "miss")));
  const disabled = !pictures.ready || busy;
  const previous = useRef(draft.phase);
  useGardenFocus();
  useLayoutEffect(() => () => request.current?.abort(), []);
  useLayoutEffect(() => {
    if (previous.current === draft.phase) return;
    previous.current = draft.phase;
    document.getElementById(draft.phase === "prompt" ? "problem-text" : "garden-stage")?.focus();
  }, [draft.phase]);

  async function perform(action: Request, reloadOnly = false) {
    if (disabled || request.current) return;
    clear();
    const input = { draft, item, history: session.history, kind: problem.method, eventId: crypto.randomUUID(), mediaReady: pictures.ready };
    const check = checkProblem(input);
    if (action === "compare" && !draft.paper && !draft.text.trim()) {
      setError("gardenIncomplete");
      document.getElementById("problem-text")?.focus();
      return;
    }
    if (action === "check") {
      if (check.kind === "invalid") {
        setError(({ blankCount: problem.method === "combined" ? "gardenBlankTray" : "gardenBlank",
          wholeNumber: "gardenWhole", fitChoice: "gardenChoose", finishWork: "gardenIncomplete", selfRating: "gardenPick" })[check.key]);
        document.getElementById(({ text: "problem-text", choice: "fit-yes", rating: "rating-independent" })[check.field])?.focus();
        return;
      }
      if (check.kind === "graded") {
        submit(check.attempt, check.feedback, studyClock());
        return;
      }
    }
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    try {
      if (action === "hint") {
        const clues = await prepareStep<string[]>(file.hints, controller.signal);
        if (!controller.signal.aborted && draft.hints < clues.length) act({ type: "hint" });
        return;
      }
      const solution = await prepareStep<ProblemSolution>(file.solution, controller.signal);
      await checkFigures(solution.blocks, controller.signal);
      if (controller.signal.aborted) return;
      if (reloadOnly && action === "check") return;
      if (action === "check") {
        const graded = checkProblem({ ...input, answer: solution.expected });
        if (graded.kind === "graded") submit(graded.attempt, graded.feedback, studyClock());
      } else if (action === "compare") act({ type: "compare", id: input.eventId });
      else act({ type: "reveal" });
    } catch {
      if (!controller.signal.aborted) setFailed(action);
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  const hint = <Button id="problem-hint" variant="secondary" disabled={disabled} onClick={() => void perform("hint")}>
    {t(draft.hints ? "gardenHint" : "Get a hint")}</Button>;
  return <>
    <div className="journey-title">
      <p>{position < 0 ? t("gardenProblem") : t("gardenPosition", { n: position + 1, total: entries.length })}</p>
      <h1 tabIndex={-1}>{problem.title}</h1>
    </div>
    {changed && <p role="status">{t("gardenUpdated")}</p>}
    <div className="garden-layout">
      <section>
        <ProblemBlocks blocks={prompt.blocks} pictures={pictures} />
        <p className="garden-question">{prompt.question}</p>
      </section>
      <form className="garden-answer" onSubmit={e => {
        e.preventDefault();
        if (!result && !compare) void perform(self ? "compare" : "check");
      }}>
        <h2 id="garden-stage" tabIndex={-1}>{t(compare ? "gardenCompareTitle" : result ? "gardenMine" :
          self ? "gardenReason" : problem.method === "combined" ? "gardenFit" : "gardenNumber")}</h2>
        <fieldset disabled={busy || (compare && !pictures.ready)}>
          {result || compare ? <MyWork session={session} /> : <Answer session={session} problem={problem} clear={clear} />}
          {error && <p role="alert" className="garden-error">{t(error)}</p>}
          {result && <Result session={session} />}
          {!result && !compare && <div className="garden-actions">
            <Button type="submit" disabled={disabled} id={self ? "problem-compare" : "problem-check"}>
              {t(self ? "gardenCompare" : "Check")}</Button>
            {draft.frozen && <Button variant="secondary" disabled={disabled}
              onClick={() => { clear(); act({ type: "original" }); }}>{t("gardenOriginal")}</Button>}
          </div>}
          {assisted && !compare && !result && <p className="garden-note">{t("gardenHelp")}</p>}
          {!compare && !explain && <>
            <div className="garden-actions">
              {!draft.hints && hint}
              <GardenLink to={problem.rulePath} id="problem-rule" focus="problem-text" variant="quiet">{t("gardenRule")}</GardenLink>
              <Reveal disabled={disabled} open={() => void perform("reveal")} />
            </div>
            {draft.hints > 0 && <Step<string[]> file={file.hints}>{clues => <div className="garden-clues">
              {clues.slice(0, draft.hints).map(line => <p key={line}>{line}</p>)}
              {draft.hints < clues.length && hint}
            </div>}</Step>}
          </>}
          {explain && <Step<ProblemSolution> file={file.solution}>{solution =>
            <Explanation solution={solution} onWorked={session.worked} showCriteria={!compare}>
              {compare && <Compare session={session} clear={clear} criteria={solution.criteria}
                save={() => void perform("check")} />}
            </Explanation>}</Step>}
          {result && <div className="garden-actions">
            <Button variant="secondary" id="problem-retry" onClick={() => act({ type: "retry" })}>{t("Try again")}</Button>
            {nextProblem && <GardenLink next id="problem-next" focus={"entry-" + nextProblem.id} entryId={next?.id}
              to={nextProblem.path} variant="primary">{t("gardenNext")}</GardenLink>}
            {position >= 0 && !nextProblem && <GardenLink id="finish-set" to={setPath} back variant="primary">{t("gardenBackSet")}</GardenLink>}
          </div>}
          {(session.switched || result || assisted || draft.exposed) &&
            <Button variant="secondary" id="problem-another" onClick={another}>
              {t(index > 0 ? "gardenPrevious" : session.alternate ? "gardenOther" : "Try another")}</Button>}
        </fieldset>
        {result && position >= 0 && summary}
        {busy && <p role="status">{t("Loading…")}</p>}
        {failed && <div role="alert"><p>{t("This step couldn’t load. You can try again.")}</p>
          <Button disabled={disabled} onClick={() => void perform(failed, true)}>{t("Try loading again")}</Button></div>}
      </form>
    </div>
    {result && explain && self && <LessonContrast lesson="sharing" origin="P02" />}
    {result && explain && problem.id === "P03" && <TrayComparison />}
  </>;
}

export function ProblemActivity(props: Props) {
  const session = useProblem(props.problem);
  return <Step<ProblemPrompt> file={session.file.prompt}>{prompt =>
    <Activity {...props} session={session} prompt={prompt} />}</Step>;
}
