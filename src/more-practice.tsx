import { useId, useRef, type ReactNode } from "react";
import { contrasts } from "./content/contrasts";
import { useLanguage } from "./language";
import { useSaved } from "./learner";
import { claims, fitReasons, judgeClaim, judgeTray, selectTray, trays, type Claim, type FitReason } from "./learning/contrast";
import { rectangleKey } from "./learning/model-exposure";
import { useModels } from "./models-session";
import { Button } from "./ui";
import "./lesson-contrast.css";

function Extra({ title, open, toggle, children }: {
  title: string; open: boolean; toggle: () => void; children: ReactNode;
}) {
  const { t } = useLanguage();
  const id = useId();
  return <section className="contrast" aria-labelledby={id}>
    <h2><button id={id} className="contrast-toggle" aria-expanded={open} aria-controls={id + "-body"} onClick={toggle}>
      {t(title)}<span aria-hidden="true">{open ? "−" : "+"}</span>
    </button></h2>
    <div id={id + "-body"} hidden={!open}>{open && <div className="study-copy contrast-body">{children}</div>}</div>
  </section>;
}

type ClaimView = { open: boolean; claim?: Claim; example?: number };

export function LastDigitComparison() {
  const { t, locale } = useLanguage();
  const [view, save] = useSaved<ClaimView>("contrast/C14/v1/" + locale, { open: false });
  const first = useRef<HTMLButtonElement>(null);
  const { pair: [a, b], candidates } = contrasts.lastDigit;
  const result = view.claim && view.example ? judgeClaim(view.claim, view.example) : undefined;
  const question = t("claimText", { a, b });
  return <Extra title="claimTitle" open={view.open} toggle={() => save({ ...view, open: !view.open })}>
    <p>{t("practiceNote")}</p>
    <strong>{question}</strong>
    <div role="group" aria-label={question} className="contrast-choices">
      {claims.map((claim, i) => <Button key={claim} variant="secondary" ref={i ? undefined : first}
        aria-disabled={!!view.claim} aria-pressed={view.claim === claim}
        onClick={() => !view.claim && save({ ...view, claim })}>{t(claim)}</Button>)}
    </div>
    {view.claim && <>
      <strong>{t("breakRule")}</strong>
      <div role="group" aria-label={t("breakRule")} className="contrast-choices">
        {candidates.map(example => <Button key={example} variant="secondary" aria-disabled={!!result}
          aria-pressed={view.example === example} onClick={() => !result && save({ ...view, example })}>{example}</Button>)}
      </div>
    </>}
    <div role="status" aria-atomic="true">{result && <div className="contrast-report">
      <strong>{t(result.correct ? "contrastRight" : "contrastCompare")}</strong>
      <p>{t("claimWhy", { a, b, sa: result.sums[0], sb: result.sums[1], c: result.counterexample, sc: result.sums[2] })}</p>
    </div>}</div>
    {result && <Button variant="quiet" onClick={() => { save({ open: true }); first.current?.focus(); }}>
      {t("contrastReset")}
    </Button>}
  </Extra>;
}

type TrayView = { open: boolean; index?: number; familiar?: boolean; count: string; reason?: FitReason; checked?: boolean };

function SeedlingTray({ index, solved }: { index: number; solved: boolean }) {
  const { t } = useLanguage();
  const plant = useId();
  const tray = trays[index];
  const { rows, columns, supply, spare, product } = tray;
  const label = solved ? t("trayAfter", { ...tray }) : t("trayBefore", { ...tray });
  return <svg className="prediction-tray" role="img" aria-label={label} viewBox="0 0 360 172">
    <defs>
      <g id={plant} stroke="#225845" strokeWidth="1.2" strokeLinejoin="round">
        <path d="M0 8V0Q-8 1 -8 -6Q0 -6 0 0Q1 -8 8 -8Q9 -1 0 1" fill="#58ad71" />
        <path d="M-5 8Q0 3 5 8Z" fill="#cd9057" />
      </g>
    </defs>
    <rect x="3" y="6" width="181" height="160" rx="14" fill="#d5e7cc" stroke="#517452" strokeWidth="2" />
    <rect x="193" y="6" width="164" height="160" rx="14" fill="#fff5de" stroke="#887454" strokeDasharray="5 4" strokeWidth="2" />
    {Array.from({ length: product }, (_, i) =>
      <g key={i} data-space="" transform={`translate(${93 - (columns - 1) * 12 + i % columns * 24} ${86 - (rows - 1) * 15 + Math.floor(i / columns) * 30})`}>
        <rect x="-10" y="-12" width="20" height="24" rx="5" fill="#fffefa" stroke="#517452" />
        {solved && i >= supply && <rect x="-10" y="-12" width="20" height="24" rx="5"
          fill="#fff1d2" stroke="#8b460c" strokeWidth="2.5" strokeDasharray="5 3" />}
        {solved && i < supply && <use href={"#" + plant} />}
      </g>)}
    {Array.from({ length: solved ? spare : supply }, (_, i) =>
      <use key={i} data-seedling="" href={"#" + plant} x={219 + (i % 5) * 28} y={24 + Math.floor(i / 5) * 25} />)}
  </svg>;
}

export function TrayComparison() {
  const { t, locale } = useLanguage();
  const { seen, remember } = useModels();
  const [view, save] = useSaved<TrayView>("contrast/P03/v1/" + locale, { open: false, count: "" });
  const input = useRef<HTMLInputElement>(null);
  const index = view.index ?? 0;
  const tray = trays[index];
  const decision = judgeTray(index, view.count, view.reason);
  const result = view.checked && decision;
  const toggle = () => {
    if (view.index !== undefined) return save({ ...view, open: !view.open });
    const fresh = selectTray(seen);
    save({ ...view, open: true, index: fresh ?? 0, familiar: fresh === undefined });
  };
  return <Extra title="trayTitle" open={view.open} toggle={toggle}>
    <p>{t(view.familiar ? "seenTray" : "practiceNote")}</p>
    <form className="contrast-task" onSubmit={event => {
      event.preventDefault();
      if (!decision || view.checked) return;
      save({ ...view, checked: true });
      remember([rectangleKey(tray.supply, tray.rows, tray.columns)]);
    }}>
      <div className="contrast-picture">
        <SeedlingTray index={index} solved={!!result} />
        {result ? <p className="practice-equation">{tray.rows} × {tray.columns} = {tray.product}</p> :
          <p>{t("trayBefore", { ...tray })}</p>}
      </div>
      <div className="study-copy">
        <label className="wb-field">{t("gardenCapacity")}
          <input ref={input} className="wb-input" inputMode="numeric" autoComplete="off" value={view.count}
            readOnly={!!result} onChange={event => save({ ...view, count: event.target.value })} />
        </label>
        <strong>{t("trayQuestion")}</strong>
        <div className="contrast-choices" role="group" aria-label={t("trayQuestion")}>
          {fitReasons.map(reason => <Button key={reason} variant="secondary" aria-pressed={view.reason === reason}
            aria-disabled={!!result} onClick={() => !result && save({ ...view, reason })}>{t(reason)}</Button>)}
        </div>
        <Button type="submit" disabled={!decision} aria-disabled={!!result}>{t("Check")}</Button>
        <div role="status" aria-atomic="true">{result && <div className="contrast-report">
          <strong>{t(result.correct ? "contrastRight" : "contrastCompare")}</strong>
          <p>{t("trayAfter", { ...result })}</p>
          <p>{t("trayWhy")}</p>
        </div>}</div>
        {result && <Button variant="quiet" onClick={() => {
          save({ open: true, index, count: "", familiar: true });
          input.current?.focus();
        }}>{t("contrastReset")}</Button>}
      </div>
    </form>
  </Extra>;
}
