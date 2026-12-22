import { operationsCases, operationsWords, type MissingOperationCase, type PredictionCase } from "./content/workshop-operations";
import { useLanguage } from "./language";
import { useSaved } from "./learner";
import { gradeMissingOperation, gradePrediction, initialOperations, predictionFields, type OperationsDraft } from "./learning/workshop-operations";
import { trayModel } from "./math/workshop-division";
import { missingOperationWork, operationSymbol, predictLoose } from "./math/workshop-operations";
import { Button, TextField } from "./ui";
import { useWorkshopCases, workshopStorage } from "./workshop-cases";
import { WorkshopTrays } from "./workshop-division";
import { WorkshopResponse } from "./workshop-response";

export function WorkshopOperations() {
  const { item, position, navigation } = useWorkshopCases("d28", operationsCases);
  return <>
    {position}
    {item.kind === "predict" ? <PredictionPuzzle key={item.id} item={item} /> : <MissingPuzzle key={item.id} item={item} />}
    {navigation}
  </>;
}

function useOperationDraft(id: string) {
  const [draft, save] = useSaved(workshopStorage + "/d28/" + id, initialOperations);
  return {
    draft,
    edit: (changes: Partial<OperationsDraft>) => save(prev => ({ ...prev, ...changes })),
    editPrediction: (field: keyof OperationsDraft["prediction"], value: string) => save(prev => ({
      ...prev, phase: "open", prediction: { ...prev.prediction, [field]: value },
    })),
    toggle: (candidate: number) => save(prev => ({
      ...prev, phase: "open", none: false,
      selected: prev.selected.includes(candidate)
        ? prev.selected.filter(number => number !== candidate) : [...prev.selected, candidate],
    })),
    retry: () => save(initialOperations),
  };
}

function PredictionPuzzle({ item }: { item: PredictionCase }) {
  const { locale } = useLanguage();
  const copy = operationsWords(locale);
  const { draft, edit, editPrediction, retry } = useOperationDraft(item.id);
  const result = draft.phase === "checked" ? gradePrediction(item, draft.prediction) : null;
  const done = draft.phase === "worked" || result?.kind === "right";
  return <section className="dw-puzzle" data-case={item.id} data-phase={draft.phase} aria-labelledby="dw-question">
    <h3 id="dw-question" tabIndex={-1}>{copy.question(item.left, item.right, item.size, operationSymbol(item.operation))}</h3>
    <p>{copy.start[item.operation]}</p>
    <div className="dw-number-fields">
      {[item.left, item.right].map((total, index) => <div className="dw-answers" key={index}>
        <p>{copy.pile(total)}</p>
        <WorkshopTrays model={trayModel(total, item.size)} />
      </div>)}
    </div>
    <div className="dw-number-fields">
      {predictionFields.map(field => {
        const invalid = result && result.kind !== "right" && result.field === field;
        const label = field === "intermediate" ? copy.intermediateLabel : copy.outsideLabel;
        return <TextField key={field} id={"dw-" + field} label={label} inputMode="numeric"
          autoComplete="off" maxLength={3} value={draft.prediction[field]} readOnly={done}
          aria-invalid={invalid || undefined} aria-describedby={invalid ? "dw-feedback" : undefined}
          onChange={event => editPrediction(field, event.currentTarget.value)} />;
      })}
    </div>
    <WorkshopResponse result={draft.phase === "worked" ? "worked" : result?.kind ?? null}
      feedback={result ? copy[result.kind] : ""} done={done} hint={copy.hint} hintOpen={draft.hint}
      onHint={() => edit({ hint: !draft.hint })} onCheck={() => edit({ phase: "checked" })}
      onReveal={() => edit({ phase: "worked" })} onRetry={retry} workedTitle={copy.worked}>
      {done && <PredictionWorked item={item} />}
    </WorkshopResponse>
  </section>;
}

function PredictionWorked({ item }: { item: PredictionCase }) {
  const { locale } = useLanguage();
  const copy = operationsWords(locale);
  const { whole, outside } = predictLoose(item.operation, item.left, item.right, item.size);
  return <>
    <p>{copy.reasoning[item.operation]}</p>
    <p className="dw-equation">{outside.calculation}</p>
    <WorkshopTrays model={trayModel(outside.value, item.size)} />
    <p className="dw-equation">{outside.regrouping}</p>
    <p>{copy.wholeWork}</p>
    <p className="dw-equation">{whole.calculation}. {whole.regrouping}</p>
  </>;
}

function MissingPuzzle({ item }: { item: MissingOperationCase }) {
  const { locale } = useLanguage();
  const copy = operationsWords(locale);
  const { draft, edit, toggle, retry } = useOperationDraft(item.id);
  const rows = missingOperationWork(item.operation, item.left, item.size, item.target);
  const result = draft.phase === "checked" ? gradeMissingOperation(item, draft) : null;
  const done = draft.phase === "worked" || result?.kind === "right";
  const feedback = result?.kind === "blank" ? copy.choose
    : result?.kind === "right" ? (draft.none ? copy.completeNone : copy.complete)
    : result?.kind === "missing" && draft.none ? copy.noneWrong
    : result ? copy[result.kind] : "";
  const solutions = rows.filter(row => row.fits);
  return <section className="dw-puzzle" data-case={item.id} data-phase={draft.phase} aria-labelledby="dw-question">
    <h3 id="dw-question" tabIndex={-1}>{copy.missingQuestion(item.left, item.size, item.target, operationSymbol(item.operation))}</h3>
    <p>{copy.range(rows[0].candidate, rows[rows.length - 1].candidate)}</p>
    <div className="dw-answers" role="group" aria-label={copy.choices}>
      <div className="dw-actions">
        {rows.map(({ candidate }) => <Button key={candidate} id={"dw-choice-" + candidate} variant="secondary"
          aria-pressed={draft.selected.includes(candidate)} onClick={() => toggle(candidate)} disabled={done}>{candidate}</Button>)}
      </div>
      <Button id="dw-none" variant="secondary" aria-pressed={draft.none}
        disabled={done || !!draft.selected.length} onClick={() => edit({ none: !draft.none, phase: "open" })}>{copy.none}</Button>
    </div>
    <WorkshopResponse result={draft.phase === "worked" ? "worked" : result?.kind ?? null}
      feedback={<>
        {feedback}
        {result?.wrongRows.length ? <ul>
          {result.wrongRows.map(row => <li key={row.candidate}>{row.calculation}. {row.regrouping}</li>)}
        </ul> : null}
      </>} done={done} hint={copy.missingHint} hintOpen={draft.hint}
      onHint={() => edit({ hint: !draft.hint })} onCheck={() => edit({ phase: "checked" })}
      onReveal={() => edit({ phase: "worked" })} onRetry={retry} workedTitle={copy.worked}>
      {done && <>
        <p>{copy.tryAll}</p>
        {solutions.length ? <ul className="dw-answer-list dw-solutions" id="dw-solution-list" aria-label={copy.solution}>
          {solutions.map(row => <li key={row.candidate} data-solution={row.candidate}>{row.candidate}</li>)}
        </ul> : <p>{copy.none}</p>}
        <ul className="dw-work-rows">
          {rows.map(row => <li key={row.candidate} data-value={row.candidate} data-pass={row.fits}>
            <b>{copy[row.fits ? "fits" : "fails"]}</b> {row.calculation}. {row.regrouping}
          </li>)}
        </ul>
      </>}
    </WorkshopResponse>
  </section>;
}
