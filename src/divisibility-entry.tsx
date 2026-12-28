import { useLanguage } from "./language";
import { useProgress } from "./learner";
import { PageLink } from "./navigation";
import { roundSize } from "./content/divisibility-topics";
import { trainerWords } from "./content/divisibility-navigation-copy";
import { workshopWords } from "./content/divisibility-workshop";
import { paths, savedWorkbook, type Path, type SavedPosition } from "./learning/divisibility-paths";
import "./divisibility-entry.css";

import { divisibilityPath, workshopPath } from "./divisibility-route";

export function Position({ position }: { position: SavedPosition }) {
  const { locale } = useLanguage();
  return <span id="dv-saved-position">
    {trainerWords(locale)("resume")} · {trainerWords(locale)(position.view)}
    {position.extra && <> · {trainerWords(locale)("label")}</>} · {position.index + 1} / {roundSize}
  </span>;
}

export function Badge({ path }: { path: Path }) {
  return <svg aria-hidden="true" width="32" height="32" viewBox="0 0 32 32" fill="none"
    stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
    {path === "digits" && <path d="M5 16h8m-4-5v.1m0 9.9v.1M19 9c9-4 12 7 3 7 9 0 7 12-4 7" />}
    {path === "arrays" && [4, 17].map(x => [4, 17].map(y =>
      <rect x={x} y={y} width="10" height="10" rx="2" key={x + "-" + y} />))}
    {path === "sharing" && [9, 23].map(x => <g key={x}>
      <circle cx={x} cy="10" r="3" /><circle cx={x} cy="18" r="3" />
      <path d={`M${x - 5} 23v3h10v-3`} /></g>)}
  </svg>;
}

function DivisibilityActivityLink({ position, compact = false }: { position?: SavedPosition | null; compact?: boolean }) {
  const { locale } = useLanguage();
  const text = trainerWords(locale);
  return <PageLink to={divisibilityPath} id="divisibility-link" className={"dv-entry" + (compact ? " practice-choice" : "")}
    aria-describedby={compact && position ? "dv-saved-position" : undefined}>
    <span className="dv-icon" aria-hidden="true"><b>2</b><b>3</b><b>5</b></span>
    <span><strong>{text("title")}</strong>{!compact && (position ? <Position position={position} /> : text("intro"))}</span>
    <span aria-hidden="true">→</span>
  </PageLink>;
}

export function DivisibilityPracticeLink() {
  const { profile } = useProgress();
  return <DivisibilityActivityLink compact position={savedWorkbook(profile.slices)} />;
}

export function DivisibilityLink({ lesson, pathsOnly = false }: { lesson?: string; pathsOnly?: boolean }) {
  const { locale } = useLanguage();
  const { profile } = useProgress();
  const position = savedWorkbook(profile.slices);
  const text = trainerWords(locale);
  const workshop = workshopWords(locale);
  return <div className="dp-entry">
    {pathsOnly ? (position && <p className="dp-saved"><Position position={position} /></p>)
      : <DivisibilityActivityLink position={position} />}
    <strong>{text("routes")}</strong>
    <div className="dp-links">
      {paths.filter(path => !lesson || lesson === path).map(path =>
        <PageLink key={path} to={divisibilityPath} workbookPath={path} id={"dv-path-" + path} data-path={path}>
          <Badge path={path} /><span>{text(path)}</span><span aria-hidden="true">→</span>
        </PageLink>)}
    </div>
    {!lesson && <PageLink to={divisibilityPath} workbookPath={workshopPath} id="dv-workshop-link" className="dv-entry">
      <span className="dv-icon" aria-hidden="true"><b>2</b><b>?</b><b>4</b></span>
      <span><strong>{workshop.title}</strong>{workshop.invitation}</span>
      <span aria-hidden="true">→</span>
    </PageLink>}
  </div>;
}
