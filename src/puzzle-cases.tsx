import { useLayoutEffect, useRef } from "react";
import { useLanguage } from "./language";
import { useSaved } from "./learner";
import { workshopWords } from "./content/divisibility-workshop";
import { Button } from "./ui";

export const puzzlesStorage = "puzzles-v1";
export const puzzleQuestionId = "puzzles-question";

export function usePuzzleCase<T extends { id: string }>(topic: string, cases: readonly [T, ...T[]]) {
  const [position, save] = useSaved(`${puzzlesStorage}/${topic}/position`, cases[0].id);
  const index = Math.max(0, cases.findIndex(item => item.id === position));
  const pendingFocus = useRef(false);
  function showQuestion() {
    document.getElementById(puzzleQuestionId)?.focus();
  }
  useLayoutEffect(() => {
    if (!pendingFocus.current) return;
    pendingFocus.current = false;
    showQuestion();
  }, [index]);
  function move(to: number) {
    if (!cases[to] || to === index) return;
    pendingFocus.current = true;
    save(cases[to].id);
  }
  return { item: cases[index], index, length: cases.length, move, showQuestion };
}

export function PuzzleCaseNav({ index, length, move }: { index: number; length: number; move: (to: number) => void }) {
  const { locale } = useLanguage();
  const copy = workshopWords(locale);
  return <div className="puzzles-case-nav">
    <p>{copy.example} <span className="puzzles-case-count">{index + 1} / {length}</span></p>
    <Button id="puzzles-previous" variant="quiet" disabled={index === 0} onClick={() => move(index - 1)}>
      <span aria-hidden="true">←</span> {copy.previous}
    </Button>
    <Button id="puzzles-next" variant="secondary" disabled={index === length - 1} onClick={() => move(index + 1)}>
      {copy.next} <span aria-hidden="true">→</span>
    </Button>
  </div>;
}
