import { useLanguage } from "./language";
import { useSaved } from "./learner";
import { puzzlesWords } from "./content/puzzles-copy";
import { PairsPuzzle } from "./puzzle-pairs";
import { LogicGrid } from "./puzzle-logic-grid";
import { GeometryPuzzles } from "./puzzle-geometry";
import { puzzlesStorage } from "./puzzle-cases";
import { Button } from "./ui";
import "./divisibility-workshop.css";
import "./puzzles.css";

const topics = { combinations: PairsPuzzle, "logic-grid": LogicGrid, geometry: GeometryPuzzles };
type Topic = keyof typeof topics;
const topicIds = Object.keys(topics) as Topic[];

export function Puzzles() {
  const { locale } = useLanguage();
  const copy = puzzlesWords(locale);
  const [saved, select] = useSaved<Topic>(puzzlesStorage + "/topic", "combinations");
  const topic = topicIds.includes(saved) ? saved : "combinations";
  const Activity = topics[topic];

  return <>
    <nav className="puzzles-topics" aria-label={copy.topics}>
      {topicIds.map(id => <Button id={"puzzles-topic-" + id} key={id} variant="secondary"
        aria-pressed={topic === id} onClick={() => select(id)}>{copy[id]}</Button>)}
    </nav>
    <Activity key={topic} />
  </>;
}
