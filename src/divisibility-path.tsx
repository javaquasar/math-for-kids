import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";
import { useLanguage } from "./language";
import { useSaved } from "./learner";
import { Badge, Position } from "./divisibility-entry";
import { Button } from "./ui";
import { beadTrays, pathWording, tileLayouts, pathDivisors } from "./content/divisibility-paths";
import { steps, type Path, type Step, type SavedPosition } from "./learning/divisibility-paths";
import { Lesson } from "./divisibility-lesson";
import { Lab } from "./divisibility-lab";
import { MixedPractice } from "./divisibility-mixed";
import { FullGroups } from "./divisibility-groups";
import { StoryProblems } from "./divisibility-stories";
import { Transfer } from "./divisibility-transfer";
import "./divisibility-path.css";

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
