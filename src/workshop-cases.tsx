import { useLayoutEffect, useRef } from "react";
import { useLanguage } from "./language";
import { useSaved } from "./learner";
import { workshopWords } from "./content/divisibility-workshop";
import { Button } from "./ui";

export const workshopStorage = "divisibility-workshop-v1";

type Case = { id: string };

export function useWorkshopCases<T extends Case>(topic: string, cases: readonly [T, ...T[]]) {
  const { locale } = useLanguage();
  const copy = workshopWords(locale);
  const [position, save] = useSaved(workshopStorage + "/" + topic + "/position", cases[0].id);
  const index = Math.max(0, cases.findIndex(item => item.id === position));
  const focus = useRef(false);
  useLayoutEffect(() => {
    if (!focus.current) return;
    focus.current = false;
    document.getElementById("dw-question")?.focus();
  }, [index]);
  function move(to: number) {
    focus.current = true;
    save(cases[to].id);
  }
  return {
    item: cases[index], index,
    position: <p className="dw-position">{copy.example} {index + 1} / {cases.length}</p>,
    navigation: <div className="dw-case-nav">
      <Button id="dw-prev" variant="quiet" disabled={index === 0} onClick={() => move(index - 1)}>
        <span aria-hidden="true">←</span> {copy.previous}
      </Button>
      <Button id="dw-next" variant="secondary" disabled={index === cases.length - 1} onClick={() => move(index + 1)}>
        {copy.next} <span aria-hidden="true">→</span>
      </Button>
    </div>,
  };
}
