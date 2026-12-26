import { useLayoutEffect, useRef } from "react";
import { terminologyEntryCopy } from "../content/terminology-entry-copy";
import { terminologyUiCopy, type TerminologyUiCopy } from "../content/terminology-ui-copy";
import { useLanguage } from "../language";
import { useProgress, useSaved } from "../learner";
import {
  checkTerminologyAnswer, createTerminologyRound, terminologyClue, terminologyFeedback,
  terminologyQuestionView, terminologyScopeLabel, terminologyScopes, type TerminologyScope,
} from "../learning/terminology";
import { PageLink, useOrigin } from "../navigation";
import { ReferenceGuideWords } from "../reference";
import { referenceGuidePaths } from "../reference-index";
import { referenceGuideCopy } from "../content/reference-guide-copy";
import { Button, Feedback, TextField } from "../ui";
import { WorkbookIcon, WorkbookLayout } from "../workbook-layout";
import { terminologyPath } from "../terminology-route";
import "../learner-saving.css";
import "./terminology.css";

type Round = ReturnType<typeof createTerminologyRound>;
type Question = Round["questions"][number];
type QuestionView = ReturnType<typeof terminologyQuestionView>;
type Result = ReturnType<typeof checkTerminologyAnswer> | "revealed";
type Entry = { answer: string; result: Result | null; clue: boolean };
type Run = { round: Round; index: number; complete: boolean; entry: Entry };
type State = { scope: TerminologyScope; choosing: boolean; run: Run | null };

const emptyEntry: Entry = { answer: "", result: null, clue: false };
const initial: State = { scope: "mixed", choosing: true, run: null };

function Equation({ view, answer, onAnswer, marked, copy }: {
  view: QuestionView; answer: string; onAnswer?: (answer: string) => void; marked?: string; copy: TerminologyUiCopy;
}) {
  const values = view.equation.flatMap((token, index) => token.kind === "number"
    ? [{ token, symbol: view.equation[index - 1] }] : []);
  const content = <div className="terminology__equation" id="terminology-equation">
    {values.map(({ token, symbol }) => {
      const highlighted = marked ? token.slot === marked : token.highlighted;
      return <span className="terminology__part" key={token.slot}>
        {symbol?.kind === "symbol" && <span className="terminology__operator">
          <span aria-hidden="true">{symbol.text}</span>
          <span className="terminology__sr-only">{" "}{copy.symbols[symbol.text] ?? symbol.text}{" "}</span>
        </span>}
        {onAnswer ? <label className="terminology__number" data-slot={token.slot}>
          <span>{token.value}</span>
          <span className="terminology__choice" aria-hidden="true" />
          <input type="radio" name="terminology-number" checked={answer === token.slot} value={token.slot}
            onChange={() => onAnswer(token.slot)} />
        </label> : <span className="terminology__number" data-slot={token.slot} data-highlighted={highlighted || undefined}>
          {highlighted && <span className="terminology__sr-only">{copy.marked}{" "}</span>}{token.value}
        </span>}
      </span>;
    })}
  </div>;
  return onAnswer ? <fieldset className="terminology__numbers">
    <legend className="terminology__sr-only">{copy.chooseNumber}</legend>
    {content}
  </fieldset> : content;
}

function QuestionPanel({ question, entry, update, next, last }: {
  question: Question; entry: Entry; update: (entry: Entry) => void; next: () => void; last: boolean;
}) {
  const { locale } = useLanguage();
  const copy = terminologyUiCopy[locale];
  const view = terminologyQuestionView(question, locale);
  const clue = entry.clue ? terminologyClue(question, locale) : null;
  const solved = entry.result === "correct" || entry.result === "revealed";
  const feedback = solved ? terminologyFeedback(question, locale) : null;
  const protectedWords = [...new Set([
    ...view.protectedWords, ...(feedback?.protectedWords ?? clue?.protectedWords ?? []),
  ])].sort().join(" ");
  const focusResult = useRef(false);

  function submit(result: Result) {
    focusResult.current = result === "correct" || result === "revealed";
    update({ ...entry, result });
  }

  function answer(value: string) {
    update({ ...entry, answer: value, result: null });
  }

  const prompt = view.mode === "name" ? copy.namePrompt : copy.findPrompt(view.term);
  const message = entry.result === "blank" ? view.mode === "name" ? copy.blankWord : copy.blankNumber
    : entry.result === "retry" ? copy.retry : null;

  return <section className="terminology__card">
    <ReferenceGuideWords ids={protectedWords} inline focusWarning>
      <h2 id="terminology-question" tabIndex={-1} data-mode={view.mode} ref={node => {
        if (node && feedback && focusResult.current) {
          focusResult.current = false;
          node.focus();
        }
      }}>{feedback ? entry.result === "correct" ? copy.correct : copy.revealed : prompt}</h2>
      <form className="terminology__form" onSubmit={event => {
        event.preventDefault();
        submit(checkTerminologyAnswer(question, locale, entry.answer));
      }}>
        <Equation view={view} answer={entry.answer} onAnswer={!solved && view.mode === "number" ? answer : undefined}
          marked={feedback?.slot} copy={copy} />
        {view.context && <p className="terminology__context">{view.context}</p>}
        {feedback ? <>
          <div id="terminology-feedback" data-result={entry.result} className="terminology__feedback">
            <Feedback tone={entry.result === "correct" ? "success" : "clue"}>
              <p>{feedback.text}</p>
            </Feedback>
          </div>
          <div className="terminology__actions">
            <Button id="terminology-next" onClick={next}>{last ? copy.finish : copy.next}</Button>
          </div>
        </> : <>
          {view.mode === "name" && <TextField id="terminology-answer" autoComplete="off" autoCorrect="off"
            spellCheck={false} autoCapitalize="none" label={copy.answer}
            value={entry.answer} onChange={event => answer(event.target.value)} />}
          <p className="terminology__sr-only" role="status">{message}</p>
          <div id="terminology-feedback" data-result={entry.result ?? undefined}>
            {message && <Feedback tone="retry"><p>{message}</p></Feedback>}
          </div>
          <div className="terminology__actions">
            <Button id="terminology-check" type="submit">{copy.check}</Button>
            <Button id="terminology-clue" aria-expanded={entry.clue} aria-controls="terminology-clue-text"
              variant="secondary" onClick={() => update({ ...entry, clue: !entry.clue })}>{copy.clue}</Button>
            <Button id="terminology-reveal" variant="quiet" onClick={() => submit("revealed")}>{copy.reveal}</Button>
          </div>
          <div id="terminology-clue-text" hidden={!clue}>
            {clue && <Feedback tone="clue"><p>{clue.text}</p></Feedback>}
          </div>
        </>}
      </form>
    </ReferenceGuideWords>
  </section>;
}

export default function TerminologyPage() {
  const { locale, t } = useLanguage();
  const { status } = useProgress();
  const copy = terminologyUiCopy[locale];
  const intro = terminologyEntryCopy[locale];
  const origin = useOrigin();
  const fromGuide = origin === referenceGuidePaths.operations;
  const place = fromGuide ? referenceGuideCopy[locale].operations.title : t("gardenPractice");
  const [state, save] = useSaved<State>("terminology-v1/" + locale, initial);
  const { run } = state;
  const focusAfterNavigation = useRef(false);

  useLayoutEffect(() => {
    if (!focusAfterNavigation.current) return;
    focusAfterNavigation.current = false;
    const target = document.getElementById(state.choosing ? "terminology-scope"
      : state.run?.complete ? "terminology-complete" : "terminology-question");
    target?.focus();
  }, [state]);

  function go(patch: Partial<State>) {
    focusAfterNavigation.current = true;
    save(old => ({ ...old, ...patch }));
  }

  function start(scope: TerminologyScope) {
    const round = createTerminologyRound(scope, run?.round);
    go({ scope, choosing: false, run: { round, index: 0, complete: false, entry: emptyEntry } });
  }

  function advance() {
    if (!run) return;
    const last = run.index + 1 === run.round.questions.length;
    go({ run: last ? { ...run, complete: true } : { ...run, index: run.index + 1, entry: emptyEntry } });
  }

  return <WorkbookLayout section="practice" compactKey={terminologyPath}>
    <article className="terminology">
      <div role="status" className="learner-save-status" id="save-working">
        {status === "saving" && <span>{t("saveWorking")}</span>}
      </div>
      <PageLink id="terminology-back" className="journey-back" to={fromGuide ? referenceGuidePaths.operations : "/practice"} back>
        <WorkbookIcon name="back" />{t("Back to {{place}}", { place })}
      </PageLink>
      <header className="terminology__header">
        <h1 id="terminology-heading" tabIndex={-1}>{intro.title}</h1>
        <p>{intro.intro}</p>
      </header>
      {state.choosing || !run ? <section className="terminology__card" aria-labelledby="terminology-settings">
        <h2 id="terminology-settings">{copy.choose}</h2>
        <form className="terminology__form" onSubmit={event => {
          event.preventDefault();
          start(state.scope);
        }}>
          <label className="wb-field">
            <span className="wb-field-label">{copy.scope}</span>
            <select className="wb-input" id="terminology-scope" value={state.scope} onChange={event => {
              const scope = terminologyScopes.find(option => option === event.target.value);
              if (scope) save(old => ({ ...old, scope }));
            }}>
              {terminologyScopes.map(scope => <option key={scope} value={scope}>{terminologyScopeLabel(scope, locale)}</option>)}
            </select>
          </label>
          <div className="terminology__actions">
            <Button id="terminology-start" type="submit">{copy.start}</Button>
            {run && !run.complete && <Button id="terminology-resume" variant="secondary"
              onClick={() => go({ scope: run.round.scope, choosing: false })}>{copy.resume}</Button>}
          </div>
        </form>
      </section> : run.complete ? <section className="terminology__card" aria-labelledby="terminology-complete">
        <h2 id="terminology-complete" tabIndex={-1}>{copy.complete}</h2>
        <div className="terminology__actions">
          <Button id="terminology-replay" onClick={() => start(run.round.scope)}>{copy.replay}</Button>
          <Button id="terminology-change" variant="secondary" onClick={() => go({ choosing: true })}>{copy.change}</Button>
        </div>
      </section> : <>
        <div className="terminology__round">
          <div className="terminology__place">
            <strong>{terminologyScopeLabel(run.round.scope, locale)}</strong>
            <span id="terminology-progress">{copy.question(run.index + 1, run.round.questions.length)}</span>
          </div>
          <Button id="terminology-change" variant="quiet" onClick={() => go({ choosing: true })}>{copy.change}</Button>
        </div>
        <QuestionPanel key={[locale, run.round.scope, run.round.sequence, run.index].join("/")}
          question={run.round.questions[run.index]} entry={run.entry} last={run.index + 1 === run.round.questions.length}
          update={entry => save(old => old.run ? { ...old, run: { ...old.run, entry } } : old)} next={advance} />
      </>}
      <PageLink to={referenceGuidePaths.operations} id="terminology-guide" className="journey-back terminology__guide" back={fromGuide}>
        {copy.guide}<WorkbookIcon name="next" />
      </PageLink>
    </article>
  </WorkbookLayout>;
}
