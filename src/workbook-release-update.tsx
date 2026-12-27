import { useLocation } from "react-router";
import { useLanguage } from "./language";
import { useLearner, useProgress } from "./learner";
import { useReloadWithReturn } from "./navigation";
import { ReleaseUpdate } from "./release-update";

type SaveView = ReturnType<ReturnType<typeof useLearner>["read"]>;
const settled = (view: SaveView) => (view.status === "ready" || view.status === "stale") && !view.event;
const hasRejectedWork = (view: SaveView) => view.rejectedGroupEdits.length > 0 || view.rejectedLibraryEdits.length > 0;

export function WorkbookReleaseUpdate() {
  const { locale, unsavedLanguage, choosingLanguage } = useLanguage();
  const { key } = useLocation();
  const progress = useProgress();
  const agent = useLearner();
  const reload = useReloadWithReturn();
  if (choosingLanguage) return null;
  const warnRejected = hasRejectedWork(progress);
  return <ReleaseUpdate key={key + locale} locale={locale} reload={reload} settled={settled(progress)}
    warnRejected={warnRejected} warnLanguage={unsavedLanguage} canReload={() => {
      const latest = agent.read();
      return settled(latest) && (warnRejected || !hasRejectedWork(latest));
    }} />;
}
