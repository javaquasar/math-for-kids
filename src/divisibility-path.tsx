import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";
import { useLanguage } from "./language";
import { useProgress, useSaved } from "./learner";
import { PageLink } from "./navigation";
import { Button } from "./ui";
import { roundSize } from "./content/divisibility";
import { wording } from "./content/divisibility-copy";
import { labWording } from "./content/divisibility-lab-copy";
import { followUpWording } from "./content/divisibility-followup-copy";
import { beadTrays, pathWording, tileLayouts, pathDivisors } from "./content/divisibility-paths";
import { paths, steps, savedWorkbook, type Path, type Step, type SavedPosition } from "./learning/divisibility-paths";
import { Lesson } from "./divisibility-lesson";
import { Lab } from "./divisibility-lab";
import { MixedPractice } from "./divisibility-mixed";
import { FullGroups } from "./divisibility-groups";
import { StoryProblems } from "./divisibility-stories";
import { Transfer } from "./divisibility-transfer";
import "./divisibility-path.css";

export const divisibilityPath = "/practice/divisibility";

function Position({ position }: { position: SavedPosition }) {
  const { locale } = useLanguage();
  return <span id="dv-saved-position">
    {pathWording(locale)("resume")} · {labWording(locale)(position.view)}
    {position.extra && <> · {followUpWording(locale)("label")}</>} · {position.index + 1} / {roundSize}
  </span>;
}

function Badge({ path }: { path: Path }) {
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

export function DivisibilityLink({ lesson }: { lesson?: string }) {
  const { locale } = useLanguage();
  const { profile } = useProgress();
  const position = savedWorkbook(profile.slices);
  const copy = wording(locale);
  const text = pathWording(locale);
  return <div className="dp-entry">
    <PageLink to={divisibilityPath} id="divisibility-link" className="dv-entry">
      <span className="dv-icon" aria-hidden="true"><b>2</b><b>3</b><b>5</b></span>
      <span><strong>{copy("title")}</strong>{position ? <Position position={position} /> : copy("intro")}</span>
      <span aria-hidden="true">→</span>
    </PageLink>
    <strong>{text("routes")}</strong>
    <div className="dp-links">
      {paths.filter(path => !lesson || lesson === path).map(path =>
        <PageLink key={path} to={divisibilityPath} workbookPath={path} id={"dv-path-" + path} data-path={path}>
          <Badge path={path} /><span>{text(path)}</span><span aria-hidden="true">→</span>
        </PageLink>)}
    </div>
  </div>;
}

function Explore({ path }: { path: Path }) {
  const { locale } = useLanguage();
  const text = pathWording(locale);
  if (path === "digits") return <Lesson ds={pathDivisors} />;
  const tiles = path === "arrays";
  return <section className="dv-task dp-explore">
    <h2 tabIndex={-1}>{text(tiles ? "tiles" : "trays")}</h2>
    <p>{text(tiles ? "tilesAsk" : "traysAsk")}</p>
    <div className="dp-pictures">
      {tiles ? tileLayouts.map(({ columns, total, equation }) => <div key={columns}>
        <div className={"dp-tiles dp-cols-" + columns} aria-hidden="true">
          {Array.from({ length: total }, (_, i) => <i key={i} />)}
        </div>
        <strong>{equation}</strong>
      </div>) : <div className="dp-trays" role="img" aria-label={text("beads")}>
        {Array.from({ length: beadTrays.count }, (_, i) => <div key={i}>
          {Array.from({ length: beadTrays.each }, (_, k) => <i key={k} />)}
        </div>)}
      </div>}
    </div>
    <details><summary>{text("why")}</summary><p>{text(tiles ? "tilesWhy" : "traysWhy")}</p></details>
  </section>;
}

export function LearningPath({ path, position, practice }: {
  path: Path; position: SavedPosition | null; practice: ReactNode;
}) {
  const { locale } = useLanguage();
  const text = pathWording(locale);
  const location = useLocation();
  const navigate = useNavigate();
  const content = useRef<HTMLDivElement>(null);
  const [step, choose] = useSaved<Step>("divisibility-path-v1/" + path, "intro");
  const order: readonly Step[] = steps[path];
  const next = order[order.indexOf(step) + 1];
  const previous = useRef(step);
  useLayoutEffect(() => {
    if (previous.current !== step) content.current?.querySelector("h2")?.focus();
    previous.current = step;
  }, [step]);
  return <div id="dv-path" data-path={path}>
    <div className="dp-title">
      <strong><Badge path={path} />{text(path)}</strong>
      <Button variant="quiet" id="path-resume" onClick={() => {
        void navigate(location.pathname, { replace: true, state: { ...location.state, workbookPath: null } });
      }}>{position ? <Position position={position} /> : text("open")} →</Button>
    </div>
    <nav className="dp-steps" aria-label={text(path)}>
      {order.map((item, index) => <Button variant="secondary" key={item} id={"path-step-" + item}
        aria-current={item === step ? "step" : undefined} onClick={() => choose(item)}>
        <span>{index + 1}</span> {text(item)}
      </Button>)}
    </nav>
    <div ref={content}>
      {step === "intro" && <Explore path={path} />}
      {step === "practice" && practice}
      {step === "mixed" && <MixedPractice guided />}
      {(step === "combine" || step === "build") && <Lab mode={step} key={step} guided />}
      {step === "groups" && <FullGroups guided />}
      {step === "stories" && <StoryProblems guided />}
      {step === "transfer" && <Transfer path={path} />}
    </div>
    {next && <div className="dp-next"><Button id="path-next" variant="secondary" onClick={() => choose(next)}>
      {text("next")} · {text(next)} →
    </Button></div>}
  </div>;
}
