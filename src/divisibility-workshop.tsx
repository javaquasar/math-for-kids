import { useLayoutEffect, useRef } from "react";
import { useLanguage } from "./language";
import { useSaved } from "./learner";
import { useWorkshopNavigation } from "./navigation";
import { workshopWords } from "./content/divisibility-workshop";
import { workshopStorage } from "./workshop-cases";
import { MissingDigits } from "./workshop-missing-digits";
import { NumberConstructor } from "./workshop-constructor";
import { DivisibilityLogic } from "./workshop-logic";
import { WorkshopDivision } from "./workshop-division";
import { WorkshopOperations } from "./workshop-operations";
import { WorkshopConditions } from "./workshop-conditions";
import { Button } from "./ui";
import "./divisibility-workshop.css";

const topics = { d24: MissingDigits, d25: NumberConstructor, d26: DivisibilityLogic, d27: WorkshopDivision, d28: WorkshopOperations, d29: WorkshopConditions };
const topicIds = Object.keys(topics) as (keyof typeof topics)[];

export function DivisibilityWorkshop() {
  const { locale } = useLanguage();
  const copy = workshopWords(locale);
  const { leaveWorkshop } = useWorkshopNavigation();
  const [selected, select] = useSaved<keyof typeof topics>(workshopStorage + "/topic", "d24");
  const topic = topicIds.includes(selected) ? selected : "d24";
  const Activity = topics[topic];
  const heading = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const frame = requestAnimationFrame(() => {
      const current = document.activeElement;
      if (current === document.body || current?.id === "dv-title") heading.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return <section className="dw" aria-labelledby="dw-heading">
    <div className="dw-header">
      <div>
        <h2 id="dw-heading" ref={heading} tabIndex={-1}>{copy.title}</h2>
        <p>{copy.invitation}</p>
      </div>
      <span className="dw-mark" aria-hidden="true"><b>2</b><b>?</b><b>4</b></span>
    </div>
    <div className="dw-topic-bar">
      <nav className="dw-topics" aria-label={copy.topics}>
        {topicIds.map(id => <Button id={"dw-topic-" + id} key={id} variant="secondary"
          aria-pressed={topic === id} onClick={() => select(id)}>{copy[id]}</Button>)}
      </nav>
      <Button id="dw-back" variant="quiet" onClick={leaveWorkshop}>
        <span aria-hidden="true">←</span> {copy.back}
      </Button>
    </div>
    <Activity key={topic} />
  </section>;
}
