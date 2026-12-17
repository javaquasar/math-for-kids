import { useLanguage } from "./language";
import { useProfileRefresh, useProgress } from "./learner";
import { PageLink } from "./navigation";
import { usePractice, type CardInfo } from "./practice-session";
import { labEntry } from "./review-catalog";

export function LabCardLink({ card, describedBy }: { card: CardInfo; describedBy?: string }) {
  useProfileRefresh();
  const { profile } = useProgress();
  const { workbook, t } = useLanguage();
  const { runs } = usePractice();
  const { mode } = labEntry(card, workbook, profile, runs[card.id]?.index);
  return <PageLink to={card.path} id="lab-card" aria-describedby={describedBy}
    fresh={mode === "fresh"} className="wb-button journey-action" data-variant="primary">
    {t(mode === "resume" ? "labReturnCard" : mode === "fresh" ? "labFreshCard" : "labHelpCard")}
    <span aria-hidden="true">→</span>
  </PageLink>;
}
