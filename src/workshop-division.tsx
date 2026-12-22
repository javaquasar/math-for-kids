import { divisionCases, divisionWords, type DivisionCase } from "./content/workshop-division";
import { useLanguage } from "./language";
import { useSaved } from "./learner";
import { divisionFields, gradeDivision, initialDivision, type DivisionDraft } from "./learning/workshop-division";
import { divisionTotal, trayModel, type TrayModel } from "./math/workshop-division";
import { Button, TextField } from "./ui";
import { useWorkshopCases, workshopStorage } from "./workshop-cases";
import { WorkshopResponse } from "./workshop-response";
import "./workshop-division.css";

export function WorkshopDivision() {
  const { item, position, navigation } = useWorkshopCases("d27", divisionCases);
  return <>{position}<DivisionPuzzle key={item.id} item={item} />{navigation}</>;
}

function DivisionPuzzle({ item }: { item: DivisionCase }) {
  const { locale } = useLanguage();
  const copy = divisionWords(locale);
  const [draft, save] = useSaved(workshopStorage + "/d27/" + item.id, () => initialDivision(item.size));
  const result = draft.phase === "checked" ? gradeDivision(item, draft.answers) : null;
  const done = draft.phase === "worked" || result?.kind === "right";
  const edit = (changes: Partial<DivisionDraft>) => save(prev => ({ ...prev, ...changes }));
  const explored = item.kind === "group" && draft.explore ? trayModel(item.total, draft.size) : null;
  const heading = item.kind === "group" ? copy.question(item.total, item.size)
    : copy.rebuild(item.size, item.groups, item.loose);
  return <section className="dw-puzzle" data-case={item.id} data-phase={draft.phase} aria-labelledby="dw-question">
    <h3 id="dw-question" tabIndex={-1}>{heading}</h3>
    {item.kind === "group" && <p>{copy.direction}</p>}
    <div className="dw-number-fields">
      {divisionFields(item).map(field => {
        const invalid = result && result.kind !== "right" && result.field === field;
        return <TextField key={field} id={"dw-" + field} label={copy.field[field]} inputMode="numeric"
          autoComplete="off" maxLength={3} value={draft.answers[field]} readOnly={done}
          aria-invalid={invalid || undefined} aria-describedby={invalid ? "dw-feedback" : undefined}
          onChange={event => {
            const value = event.currentTarget.value;
            save(prev => ({ ...prev, phase: "open", answers: { ...prev.answers, [field]: value } }));
          }} />;
      })}
    </div>
    {item.kind === "group" && <div className="dw-explore">
      <Button id="dw-explore" variant="secondary" aria-expanded={draft.explore} aria-controls="dw-tray-panel"
        onClick={() => edit({ explore: !draft.explore })}>{draft.explore ? copy.hideExplore : copy.explore}</Button>
      <div id="dw-tray-panel" hidden={!draft.explore}>
        {explored && <>
          <p>{copy.compare(item.size)}</p>
          <div className="dw-actions">
            {item.sizes.map(size => <Button variant="secondary" key={size} id={"dw-size-" + size}
              aria-pressed={draft.size === size} onClick={() => edit({ size })}>{copy.traySize(size)}</Button>)}
          </div>
          <div role="status">
            <WorkshopTrays model={explored} />
            <p>{copy.removeWork(explored.removeEquation)}</p>
            <p>{copy.addWork(explored.addEquation)}</p>
          </div>
        </>}
      </div>
    </div>}
    <WorkshopResponse result={draft.phase === "worked" ? "worked" : result?.kind ?? null}
      feedback={result ? copy[result.kind] : ""} done={done}
      hint={item.kind === "group" ? copy.hint : copy.rebuildHint} hintOpen={draft.hint}
      onHint={() => edit({ hint: !draft.hint })} onCheck={() => edit({ phase: "checked" })}
      onReveal={() => edit({ phase: "worked" })} onRetry={() => save(initialDivision(item.size))}
      workedTitle={copy.worked}>
      {done && <DivisionWorked item={item} />}
    </WorkshopResponse>
  </section>;
}

export function WorkshopTrays({ model }: { model: TrayModel }) {
  const { locale } = useLanguage();
  const copy = divisionWords(locale);
  return <figure className="dw-tray-figure" data-total={model.total} data-size={model.size}>
    <div className="dw-trays" aria-hidden="true">
      {model.trays.map(tray => <span className="dw-tray" key={tray.index}>
        {tray.dots.map(dot => <i key={dot} />)}
      </span>)}
      {model.outside.length > 0 && <span className="dw-loose">
        {model.outside.map(dot => <i key={dot} />)}
      </span>}
    </div>
    <figcaption>{copy.diagram(model.size, model.full, model.loose)}</figcaption>
  </figure>;
}

function DivisionWorked({ item }: { item: DivisionCase }) {
  const { locale } = useLanguage();
  const copy = divisionWords(locale);
  const total = item.kind === "group" ? item.total : divisionTotal(item.size, item.groups, item.loose);
  const model = trayModel(total, item.size);
  return <>
    <WorkshopTrays model={model} />
    <p>{item.kind === "rebuild" ? copy.rebuildWork : copy.reason(model.size)}</p>
    <p className="dw-equation">{model.equation}</p>
    {item.kind === "group" && <>
      <p>{model.loose ? copy.changes : copy.exact}</p>
      <p>{copy.removeWork(model.removeEquation)}</p>
      <p>{copy.addWork(model.addEquation)}</p>
    </>}
  </>;
}
