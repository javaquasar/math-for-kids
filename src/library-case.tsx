import { useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { useProgress, useSaved } from "./learner";
import { blankLibraryDraft, editLibraryDraft, libraryIntegerEntry, libraryMistakeFeedback, libraryResult, openLibraryHint,
  type LibraryDraft } from "./learning/library";
import { blankLibraryModel, editLibraryModel } from "./learning/library-model";
import { blankLibraryConstruction, constructionForLibraryProblem, editLibraryConstruction } from "./learning/library-construction";
import { arrangementForLibraryProblem, editLibraryArrangement, readLibraryArrangement } from "./learning/library-arrangement";
import { balanceForLibraryProblem, editLibraryBalance, readLibraryBalance } from "./learning/library-balance";
import { editLibraryGeometry, geometryForLibraryProblem, readLibraryGeometry } from "./learning/library-geometry";
import { editLibraryGame, gameForLibraryProblem, readLibraryGame } from "./learning/library-game";
import { editLibraryGraph, graphForLibraryProblem, readLibraryGraph } from "./learning/library-graph";
import { editLibraryProbability, probabilityForLibraryProblem, readLibraryProbability } from "./learning/library-probability";
import { editLibraryProducts, productsForLibraryProblem, readLibraryProducts } from "./learning/library-products";
import { Button } from "./ui";
import type { LibraryCopy } from "./content/library-copy";
import { isLibraryArgumentWalkthrough, libraryHintLevels, type LibraryHintLevel, type LibraryProblem } from "./content/library";
import { libraryModelWords } from "./content/library-model-copy";
import { explorationForLibraryProblem, hasLibraryJumpModel, modelForLibraryProblem } from "./content/library-models";
import { libraryJumpsWords } from "./content/library-jumps-copy";
import { libraryExplorationWords } from "./content/library-exploration-copy";
import { editLibraryExploration, viewLibraryExploration } from "./learning/library-exploration";
import { editLibraryJumps, viewLibraryJumps } from "./learning/library-jumps";
import { strategyCardForProblem } from "./content/library-strategy-cards";
import type { Locale } from "./content/publication";
import { isFoundationLibraryProblem } from "./content/library-related";
import { LibraryArrangement } from "./library-arrangement";
import { LibraryBalance } from "./library-balance";
import { LibraryConstruction } from "./library-construction";
import { LibraryExplorationBoard } from "./library-exploration";
import { LibraryJumps } from "./library-jumps";
import { LibraryFigureView } from "./library-figure";
import { LibraryGame } from "./library-game";
import { LibraryGeometry } from "./library-geometry";
import { LibraryGraph } from "./library-graph";
import { LibraryModelBoard } from "./library-model";
import { LibraryProbability } from "./library-probability";
import { LibraryProducts } from "./library-products";
import { LibraryStrategyCardView } from "./library-strategy-card";
import { LibraryWorkedReasoning } from "./library-worked-reasoning";
import { LibraryMethodReview } from "./library-method-review";
import { libraryMethodReview } from "./content/library-method-review";
import { libraryWorkedReasoningWords } from "./content/library-worked-reasoning-copy";
import { LibraryVariants } from "./library-variants";
import { LibraryFirstSteps } from "./library-first-steps";
import { libraryDraftKey } from "./learning/library-answer-edits";
import { useLibraryAnswerRecovery } from "./library-answer-recovery";
import { libraryWorkAtRisk, type LibraryWorkAtRisk } from "./learning/library-restart";
import { libraryRestartWords } from "./content/library-restart-copy";
import { LibraryRestartDialog } from "./library-restart-dialog";
import { libraryRecallWords } from "./content/library-recall-words";
import { ReferenceGuideWords, useWordConfirmation } from "./reference";

type RestartFocus = "answer" | "question";
type RestartSave = {
  visit: string;
  draft: LibraryDraft;
  focus: RestartFocus;
  opener: HTMLButtonElement;
};
type RestartRequest = RestartSave & { exampleAnswers: boolean; work: LibraryWorkAtRisk[] };

function LibraryHints({ item, copy, draft, toggle }: {
  item: LibraryProblem; copy: LibraryCopy; draft: LibraryDraft; toggle: (level: LibraryHintLevel) => void;
}) {
  const hint = libraryHintLevels.map(level => ({ level, text: openLibraryHint(item, draft, level) }))
    .find(step => step.text !== undefined);

  return <section className="library-hints" aria-labelledby="library-hints-heading">
    <h3 id="library-hints-heading">{copy.hintsHeading}</h3>
    <div className="library-hint-choices">
      {libraryHintLevels.map(level => {
        const open = hint?.level === level;
        return <Button key={level} variant="secondary" aria-expanded={open}
          aria-controls={open ? "library-hint-step" : undefined} onClick={() => toggle(level)}>
          <span>{copy.hintLevels[level]}</span><span aria-hidden="true">{open ? "−" : "+"}</span>
        </Button>;
      })}
    </div>
    <div aria-live="polite" aria-atomic="true">
      {hint && <p id="library-hint-step">{hint.text}</p>}
    </div>
  </section>;
}

export function LibraryCase({ item, copy, locale, leave, contextId, practiceNote }: {
  item: LibraryProblem; copy: LibraryCopy; locale: Locale; leave: () => void; contextId?: string; practiceNote?: string;
}) {
  const [savedDraft, save] = useSaved(libraryDraftKey(item.id), blankLibraryDraft);
  const { status } = useProgress();
  const [restartSave, setRestartSave] = useState<RestartSave>();
  const visit = [useLocation().key, item.id, locale, contextId].join("/");
  const waitingForRestart = restartSave?.visit === visit && (status === "saving" || status === "draftFailed");
  // Keep the working view mounted while the blank draft is only an optimistic write.
  const draft = waitingForRestart ? restartSave.draft : savedDraft;
  const model = modelForLibraryProblem(item);
  const exploration = explorationForLibraryProblem(item);
  const construction = constructionForLibraryProblem(item.id);
  const arrangement = arrangementForLibraryProblem(item.id);
  const products = productsForLibraryProblem(item.id);
  const balance = balanceForLibraryProblem(item.id);
  const geometry = geometryForLibraryProblem(item);
  const game = gameForLibraryProblem(item.id);
  const graph = graphForLibraryProblem(item.id);
  const probability = probabilityForLibraryProblem(item);
  const modelCopy = libraryModelWords(locale);
  const strategy = strategyCardForProblem(item.id, locale);
  const retryNoteId = draft.model?.found.length ? "library-case-retry-note" : undefined;
  const retryNote = retryNoteId && <p id={retryNoteId} className="library-case-retry-note">{modelCopy.retryNote}</p>;
  // Keep the text being edited local to this case and edition.
  const [input, setInput] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [workedShown, setWorkedShown] = useState(0);
  const [hintApproved, setHintApproved] = useState(false);
  const [solutionApproved, setSolutionApproved] = useState(false);
  const [solutionHidden, setSolutionHidden] = useState(false);
  const [exampleAnswers, setExampleAnswers] = useState(false);
  const [restartRequest, setRestartRequest] = useState<RestartRequest>();
  const restartCopy = libraryRestartWords(locale);
  const activeVisit = useRef<string | null>(null);
  const modalFocus = useRef<{ visit: string; opener: HTMLButtonElement } | null>(null);
  const restartFocus = useRef<RestartFocus | null>(null);
  const activeRestart = restartRequest?.visit === visit && restartRequest.draft === draft &&
    restartRequest.exampleAnswers === exampleAnswers ? restartRequest : undefined;
  const { confirm, dialog } = useWordConfirmation();
  const questionWords = [...new Set([
    ...libraryRecallWords(item.id, locale, "question"),
    ...(item.figure ? libraryRecallWords(item.id, locale, "figure") : []),
  ])].join(" ");
  const hintWords = libraryRecallWords(item.id, locale, "hint").join(" ");
  const solutionWords = libraryRecallWords(item.id, locale, "solution").join(" ");
  const entry = libraryIntegerEntry(input);
  const draftInput = typeof draft.value === "string" ? libraryIntegerEntry(draft.value).value ?? "" : "";
  const displayedInput = entry.value === draft.value && entry.invalid === draft.invalid ? input : draftInput;
  const act = (action: Parameters<typeof editLibraryDraft>[2]) => save(old => editLibraryDraft(item.answer, old, action));
  const result = libraryResult(item.answer, draft);
  const done = result === "correct" || result === "revealed";
  const mistake = libraryMistakeFeedback(item, draft);
  const choice = typeof item.answer === "boolean";
  const argumentCopy = item.workedReasoning && isLibraryArgumentWalkthrough(item.id) ? libraryWorkedReasoningWords(locale) : undefined;
  const feedback = mistake ?? (result === "blank" && choice ? copy.choose
    : result === "correct" && argumentCopy ? (choice ? argumentCopy.checkedChoice : argumentCopy.checkedNumber)
    : result && result !== "revealed" ? copy[result] : "");
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const answerField = useRef<HTMLInputElement>(null);
  const noAnswer = useRef<HTMLInputElement>(null);
  const solution = useRef<HTMLHeadingElement>(null);
  const requested = useRef(false);
  const { stage, recovery } = useLibraryAnswerRecovery(item, locale, answerField, questionHeading);

  useLayoutEffect(() => {
    activeVisit.current = visit;
    return () => { activeVisit.current = null; };
  }, [visit]);

  useLayoutEffect(() => {
    if (restartRequest && !activeRestart) setRestartRequest(undefined);
  }, [restartRequest, activeRestart]);

  useLayoutEffect(() => {
    if (!restartSave || waitingForRestart) return;
    setRestartSave(undefined);
    if (restartSave.visit !== visit) return;
    if (status !== "ready" || savedDraft !== blankLibraryDraft) {
      if (restartSave.opener.isConnected) restartSave.opener.focus();
      return;
    }
    restartFocus.current = restartSave.focus;
    setInput("");
    setWorkedShown(0);
    setHintApproved(false);
    setSolutionApproved(false);
    setSolutionHidden(false);
    setAttempt(value => value + 1);
  }, [restartSave, waitingForRestart, visit, status, savedDraft]);

  useLayoutEffect(() => {
    const target = restartFocus.current;
    if (!target) return;
    restartFocus.current = null;
    (target === "answer" ? answerField.current : questionHeading.current)?.focus();
  }, [attempt]);

  useLayoutEffect(() => {
    if (requested.current && done) solution.current?.focus();
    requested.current = false;
  }, [done, draft, solutionHidden]);

  const focusProblem = () => questionHeading.current?.focus();

  function reveal() {
    confirm(solutionWords, () => {
      requested.current = true;
      setSolutionApproved(true);
      setSolutionHidden(false);
      if (!done) act({ kind: "reveal" });
    });
  }

  function toggleHint() {
    if (draft.hint) {
      setHintApproved(false);
      act({ kind: "hint" });
      return;
    }
    confirm(hintWords, () => {
      setHintApproved(true);
      act({ kind: "hint" });
    });
  }

  function retry(request: RestartSave) {
    let accepted = false;
    // The coordinator evaluates this edit against its current view before queuing a write.
    save(old => {
      if (old !== request.draft) return old;
      const reset = editLibraryDraft(item.answer, old, { kind: "retry" });
      accepted = reset !== old;
      return reset;
    });
    if (accepted) setRestartSave(request);
  }

  function requestRestart(focus: RestartFocus, opener: HTMLButtonElement) {
    if (waitingForRestart) return;
    const request = { visit, draft, focus, opener };
    const work = libraryWorkAtRisk(item, draft, exampleAnswers);
    if (!work.length) {
      retry(request);
      return;
    }
    modalFocus.current = { visit, opener };
    setRestartRequest({ ...request, exampleAnswers, work });
  }

  function confirmRestart() {
    setRestartRequest(undefined);
    if (!activeRestart || activeVisit.current !== activeRestart.visit || !activeRestart.opener.isConnected) return;
    retry(activeRestart);
  }

  function returnRestartFocus() {
    const target = modalFocus.current;
    modalFocus.current = null;
    if (!target || target.visit !== activeVisit.current) return;
    if (target.opener.isConnected && !target.opener.closest("[inert]")) target.opener.focus();
  }

  const worked = item.workedReasoning;
  const methodReview = done && libraryMethodReview(item, locale);
  const workedResolution = done && worked && workedShown === worked.steps.length ? worked.final.bridge : undefined;

  const exercise = <>
    <div className="library-restart-content" inert={waitingForRestart}>
    <p className="library-problem-text">{item.question}</p>
    {model && <LibraryModelBoard model={model} draft={draft.model ?? blankLibraryModel(model)} copy={modelCopy}
      edit={action => save(old => ({ ...old, model: editLibraryModel(model, old.model, action) }))} />}
    {exploration && <LibraryExplorationBoard key={"exploration-" + attempt} view={viewLibraryExploration(exploration, draft.exploration)}
      copy={libraryExplorationWords(locale)} boardCopy={modelCopy}
      edit={action => save(old => ({ ...old, exploration: editLibraryExploration(exploration, old.exploration, action) }))} />}
    {item.figure && (model || exploration ? <details className="library-model-original">
      <summary>{modelCopy.original}</summary>
      <LibraryFigureView figure={item.figure} problemId={item.id} />
    </details> : <LibraryFigureView figure={item.figure} problemId={item.id} />)}

    {recovery}
    {!done && <form className="library-answer" onSubmit={event => {
      event.preventDefault();
      requested.current = true;
      act({ kind: "check" });
    }}>
      {choice ? <fieldset className="library-fieldset" aria-describedby={feedback ? "library-feedback" : undefined}>
        <legend>{copy.answer}</legend>
        <div className="library-options">
          {[true, false].map(value =>
            <label key={String(value)} className="library-option">
              <input id={value ? "library-answer-yes" : "library-answer-no"} ref={value ? answerField : noAnswer}
                type="radio" name="library-answer"
                checked={draft.value === value} onChange={() => act({ kind: "enter", value })} />
              {value ? copy.yes : copy.no}
            </label>)}
        </div>
      </fieldset> : <label className="wb-field library-answer-field">
        {copy.answer}
        <input id="library-answer" className="wb-input" ref={answerField} type="text" inputMode="numeric"
          autoComplete="off" spellCheck={false} aria-invalid={result === "invalid" || undefined}
          aria-describedby={feedback ? "library-feedback" : undefined}
          value={displayedInput}
          onChange={event => {
            const value = event.target.value;
            setInput(value);
            stage?.(value, event.currentTarget);
          }} />
      </label>}
      <Button type="submit">{copy.check}</Button>
    </form>}

    <div id="library-feedback" className="library-feedback" role="status" aria-atomic="true"
      data-result={result} data-coaching={mistake ? true : undefined}>
      {feedback}
    </div>

    {hasLibraryJumpModel(item) && <LibraryJumps view={viewLibraryJumps(draft.jumps)} copy={libraryJumpsWords(locale)}
      edit={action => save(old => ({ ...old, jumps: editLibraryJumps(old.jumps, action) }))} />}

    {construction && <LibraryConstruction kind={construction} locale={locale}
      draft={draft.construction ?? blankLibraryConstruction} open={draft.constructionOpen ?? false}
      toggle={() => save(old => ({ ...old, constructionOpen: !old.constructionOpen }))}
      edit={action => save(old => ({ ...old, construction: editLibraryConstruction(construction, old.construction, action) }))} />}

    {arrangement && <LibraryArrangement key={"arrangement-" + attempt} draft={readLibraryArrangement(arrangement, draft.arrangement)} locale={locale}
      edit={action => save(old => ({ ...old, arrangement: editLibraryArrangement(arrangement, old.arrangement, action) }))} />}

    {products && <LibraryProducts key={"products-" + attempt} draft={readLibraryProducts(products, draft.products)} locale={locale}
      edit={action => save(old => ({ ...old, products: editLibraryProducts(products, old.products, action) }))} />}

    {balance && <LibraryBalance key={"balance-" + attempt} draft={readLibraryBalance(draft.balance)} locale={locale}
      edit={action => save(old => ({ ...old, balance: editLibraryBalance(old.balance, action) }))} />}

    {geometry && <LibraryGeometry key={"geometry-" + attempt} draft={readLibraryGeometry(geometry, draft.geometry)} locale={locale}
      edit={action => save(old => ({ ...old, geometry: editLibraryGeometry(geometry, old.geometry, action) }))} />}

    {game && <LibraryGame key={"game-" + attempt} draft={readLibraryGame(game, draft.game)} rule={game} locale={locale}
      edit={action => save(old => ({ ...old, game: editLibraryGame(game, old.game, action) }))} />}

    {graph && <LibraryGraph key={"graph-" + attempt} draft={readLibraryGraph(draft.graph)} locale={locale}
      edit={action => save(old => ({ ...old, graph: editLibraryGraph(old.graph, action) }))} />}

    {probability && <LibraryProbability key={"probability-" + attempt} draft={readLibraryProbability(draft.probability)} locale={locale}
      answerDisclosed={result === "correct" || (result === "revealed" && !solutionHidden && (solutionApproved || !solutionWords))}
      edit={action => save(old => ({ ...old, probability: editLibraryProbability(old.probability, action) }))} />}

    {!done && <div className="library-help">
      {item.hints ? <LibraryHints item={item} copy={copy} draft={draft}
        toggle={level => act({ kind: "toggleHint", level })} />
        : <Button id="library-hint-toggle" variant="secondary" aria-expanded={draft.hint}
          aria-controls={draft.hint ? "library-hint" : undefined} onClick={toggleHint}>
          {draft.hint ? copy.hideHint : copy.hint}
        </Button>}
      <Button variant="quiet" onClick={reveal}>{copy.reveal}</Button>
      {!item.hints && draft.hint && <div id="library-hint">
        <ReferenceGuideWords ids={hintWords} inline approved={hintApproved} cancel={() => {
          toggleHint();
          document.getElementById("library-hint-toggle")?.focus();
        }}>
          <p>{item.hint}</p>
        </ReferenceGuideWords>
      </div>}
    </div>}

    {!done && item.firstSteps && <LibraryFirstSteps key={"first-steps-" + attempt} plan={item.firstSteps} locale={locale}
      focusAnswer={() => answerField.current?.focus()} />}

    {!done && worked && <LibraryWorkedReasoning key={"worked-" + attempt} plan={worked} locale={locale}
      shown={workedShown} onShownChange={setWorkedShown} focusProblem={focusProblem} reveal={reveal} />}

    {strategy && <LibraryStrategyCardView key={contextId ?? "catalogue"} card={strategy} locale={locale} />}

    {done && (solutionHidden ? <Button id="library-reopen-solution" variant="secondary" onClick={reveal}>
      {copy.reveal}
    </Button> : <ReferenceGuideWords ids={solutionWords} inline focusWarning approved={solutionApproved} cancel={() => {
      setSolutionHidden(true);
      focusProblem();
    }}>
    <section className="library-solution" aria-labelledby="library-solution-heading">
      <h3 ref={solution} id="library-solution-heading" tabIndex={-1}>{copy.solution}</h3>
      {workedResolution && <p id="library-worked-resolution">{workedResolution}</p>}
      <p>{item.solution}</p>
      {argumentCopy && <p id="library-worked-reflection">{argumentCopy.reflection}</p>}
      {practiceNote && <p id="library-mixed-solution-note">{practiceNote}</p>}
      {methodReview && <LibraryMethodReview steps={methodReview} locale={locale} />}
      {retryNote}
      <Button id="library-restart" variant="secondary" aria-describedby={retryNoteId}
        onClick={event => requestRestart("question", event.currentTarget)}>{restartCopy.restart}</Button>
      {item.variants && <LibraryVariants variants={item.variants} locale={locale} copy={copy}
        focusSource={() => solution.current?.focus()} reportAnswers={setExampleAnswers} />}
    </section></ReferenceGuideWords>)}
    {!done && result === "incorrect" && <>
      {retryNote}
      <div className="library-restart-actions">
        <Button id="library-edit-answer" variant="secondary" onClick={() => {
          (choice && draft.value === false ? noAnswer.current : answerField.current)?.focus();
        }}>{restartCopy.edit}</Button>
        <Button id="library-restart" variant="quiet" className="library-retry" aria-describedby={retryNoteId}
          onClick={event => requestRestart("answer", event.currentTarget)}>{restartCopy.restart}</Button>
      </div>
    </>}
    </div>
    {dialog}
    <LibraryRestartDialog locale={locale} work={activeRestart?.work} dismiss={() => setRestartRequest(undefined)}
      confirm={confirmRestart} returnFocus={returnRestartFocus} />
  </>;

  return <>
    <p className="library-meta">{copy.topics[item.topic]} <span>{copy.level} {item.level}</span>
      {isFoundationLibraryProblem(item.id) && <span className="library-foundation-badge">{modelCopy.foundation}</span>}
    </p>
    <h2 id="library-question" ref={questionHeading} tabIndex={-1} aria-describedby={contextId}>{copy.problem} {item.id}</h2>
    <ReferenceGuideWords ids={questionWords} inline cancel={leave}>{exercise}</ReferenceGuideWords>
  </>;
}
