import { terminologyEntryCopy } from "./content/terminology-entry-copy";
import { useLanguage } from "./language";
import { PageLink } from "./navigation";
import { terminologyPath } from "./terminology-route";
import { WorkbookIcon } from "./workbook-layout";
import "./terminology-entry.css";

export function TerminologyLink({ id = "terminology-link", compact = false }: { id?: string; compact?: boolean }) {
  const { locale, t } = useLanguage();
  const copy = terminologyEntryCopy[locale];
  return <PageLink to={terminologyPath} id={id} className={"terminology-link" + (compact ? " practice-choice" : "")} aria-labelledby={id + "-label"}>
    <span className="terminology-link__mark" aria-hidden="true">7&nbsp;+&nbsp;3</span>
    <span><strong id={id + "-label"}>{compact ? t("practiceVocabulary") : copy.title}</strong>{!compact && copy.intro}</span>
    <WorkbookIcon name="next" />
  </PageLink>;
}
