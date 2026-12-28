import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { useLanguage } from "./language";
import { useProgress } from "./learner";
import { PageLink, useOrigin } from "./navigation";
import { Button } from "./ui";
import { useRetryClientAssets } from "./use-retry-client-assets";
import { trainerWords } from "./content/divisibility-navigation-copy";
import { workshopWords } from "./content/divisibility-workshop";
import { divisibilityPath } from "./divisibility-route";
import { readTrainer, readTrainerOnServer, startTrainer, subscribeToTrainer } from "./divisibility-loader";
import "./divisibility-entry.css";
import "./learner-saving.css";

function TrainerError() {
  const { locale } = useLanguage();
  const copy = trainerWords(locale);
  const { notice, retry } = useRetryClientAssets();
  const message = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const current = document.activeElement;
    if (current === document.body || current?.id === "dv-title") message.current?.focus();
  }, []);

  return <section className="dv-load" aria-label={copy("title")}>
    <p id="dv-load-error" ref={message} role="alert" tabIndex={-1}>{copy("loadError")}</p>
    <Button id="dv-load-retry" aria-disabled={notice === "checking"} onClick={() => void retry()}>{copy("retry")}</Button>
    <p id="dv-load-retry-status" role="status">{notice && copy(notice)}</p>
  </section>;
}

export function DivisibilityPage() {
  const { locale, workbook, t } = useLanguage();
  const origin = useOrigin();
  const internal = origin === divisibilityPath;
  const lesson = workbook.inventory.lessons.find(item => item.path === origin);
  const { status } = useProgress();
  const panel = useRef<HTMLDivElement>(null);
  const copy = trainerWords(locale);
  const trainer = useSyncExternalStore(subscribeToTrainer, readTrainer, readTrainerOnServer);
  useLayoutEffect(startTrainer, []);

  return <div className="dv" ref={panel}>
    <div role="status" className="learner-save-status" id="save-working">
      {status === "saving" && <span>{t("saveWorking")}</span>}
    </div>
    <div className="dv-shortcuts">
      {(!internal || trainer.kind !== "ready") && <PageLink to={internal ? divisibilityPath : lesson?.path ?? "/practice"}
        id="back" className="journey-back" back>
        ← {internal ? workshopWords(locale).back : lesson?.title ?? t("gardenPractice")}
      </PageLink>}
      {trainer.kind === "ready" && <Button id="dv-jump" variant="quiet" onClick={() => {
        const node = panel.current;
        (node?.querySelector<HTMLElement>("#dw-question") ?? node?.querySelector("h2"))?.focus();
      }}>
        {copy("jump")} ↓
      </Button>}
    </div>
    <div className="journey-title"><h1 id="dv-title" tabIndex={-1}>{copy("title")}</h1></div>
    {trainer.kind === "loading" && <p id="dv-load-status" className="dv-load" role="status">{copy("loading")}</p>}
    {trainer.kind === "error" && <TrainerError />}
    {trainer.kind === "ready" && <trainer.Trainer />}
  </div>;
}
