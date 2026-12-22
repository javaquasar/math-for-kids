import * as Dialog from "@radix-ui/react-dialog";
import { WorkbookDialogContent } from "./ui/dialog-content";
import { RoundSettings } from "./divisibility-settings";
import { useLayoutEffect, useRef } from "react";
import { useLanguage } from "./language";
import { useSaved } from "./learner";
import { useWorkshopNavigation } from "./navigation";
import { workshopWords } from "./content/divisibility-workshop";
import { Button } from "./ui";
import { roundSize, topics, type Level } from "./content/divisibility";
import { buildGoals, type BuildGoal } from "./content/divisibility-lab";
import { labWording } from "./content/divisibility-lab-copy";
import { wording } from "./content/divisibility-copy";
import { Setting } from "./divisibility-controls";
import { activeLab, editLab, initialLab, labExercise, moveLab, newLab, selectLab, swapLab,
  type LabBook, type LabMode, type LabDraft } from "./learning/divisibility-lab-book";
import { Combine } from "./divisibility-combine";
import { Builder } from "./divisibility-builder";

import { views, type View } from "./learning/divisibility-paths";

export function LabPicker({ view, choose }: { view: View; choose: (v: View) => void }) {
  const { locale } = useLanguage();
  const copy = labWording(locale);
  const { openWorkshop } = useWorkshopNavigation();
  const workshopOpened = useRef(false);
  const icons = {
    stories: <path d="M12 6q-4-4-10-1v14q6-3 10 1 4-4 10-1V5q-6-3-10 1v14M5 9h3m8 0h3m-14 4h3m8 0h3" />,
    solutions: <path d="M3 5l2 2 3-4m3 2h10M3 12l2 2 3-4m3 2h10M3 19l2 2 3-4m3 2h10" />,
    groups: <><rect x="2" y="5" width="13" height="14" rx="3" /><path d="M6 10h1m3 0h1m-5 4h1m3 0h1" />
      <circle cx="20" cy="12" r="2" /></>,
    mixed: <path d="M3 5h3c5 0 7 14 12 14h3m-3-3 3 3-3 3M3 19h3c1.8 0 3.2-1.6 4.5-4M14 9c1.3-2.4 2.5-4 4-4h3m-3-3 3 3-3 3" />,
    reason: <><circle cx="10" cy="10" r="7" /><path d="m15 15 6 6M8 8a2 2 0 1 1 3 2l-1 1m0 2h.01" /></>,
    practice: <path d="M5 4h14v16H5zM9 9h6m-6 5h4" />,
    combine: <><circle cx="8" cy="12" r="6.5" /><circle cx="16" cy="12" r="6.5" /></>,
    build: <path d="M3 12h8v8H3zm10 0h8v8h-8zM8 3h8v7H8z" />,
  };
  return <Dialog.Root>
    <Dialog.Trigger asChild>
      <Button id="dv-activities" variant="secondary" aria-label={copy("activity") + " · " + copy(view)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[view]}</svg>
        <span>{copy(view)}</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </Button>
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="wb-dialog-overlay" />
      <WorkbookDialogContent className="dv-dialog dv-picker" aria-describedby={undefined}
        onCloseAutoFocus={event => {
          if (workshopOpened.current) event.preventDefault();
          workshopOpened.current = false;
        }}>
        <Dialog.Title className="wb-dialog-title">{copy("activity")}</Dialog.Title>
        <div className="lab-picker">
          {views.map(v => <Dialog.Close key={v} asChild>
            <Button id={"dv-" + v} variant="secondary" aria-pressed={view === v} onClick={() => choose(v)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[v]}</svg>
              {copy(v)}
            </Button>
          </Dialog.Close>)}
        </div>
        <Dialog.Close asChild>
          <Button id="dv-workshop" variant="secondary" onClick={() => {
            workshopOpened.current = true;
            openWorkshop();
          }}>
            <span className="dw-picker-label">
              <strong>{workshopWords(locale).title}</strong>{workshopWords(locale).invitation}
            </span>
            <span aria-hidden="true">→</span>
          </Button>
        </Dialog.Close>
        <Dialog.Close asChild><Button variant="quiet">{copy("cancel")}</Button></Dialog.Close>
      </WorkbookDialogContent>
    </Dialog.Portal>
  </Dialog.Root>;
}

export function Lab({ mode, guided = false }: { mode: LabMode; guided?: boolean }) {
  const { locale } = useLanguage();
  const copy = wording(locale);
  const lab = labWording(locale);
  const [book, save] = useSaved<LabBook>(
    guided ? "divisibility-path-v1/work/" + mode : mode === "combine" ? "divisibility-lab-v2/combine" : "divisibility-lab-v1/build",
    () => initialLab(mode), !guided && mode === "combine" ? "divisibility-lab-v1/combine" : undefined,
  );
  const { topic, level, goal } = book;
  const { index, draft, hasPrevious } = activeLab(book);
  const q = labExercise(book);
  const format = (ds: readonly number[]) => new Intl.ListFormat(locale).format(ds.map(String));
  const target = format(q.ds);
  const focus = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (focus.current) document.getElementById(focus.current)?.focus();
    focus.current = null;
  }, [book]);
  const go = (next: LabBook, id = "lab-start") => {
    focus.current = id;
    save(next);
  };
  const update = (changes: Partial<LabDraft>, id?: string) => {
    focus.current = id ?? null;
    save(editLab(book, changes));
  };
  const props = { target, draft, update };
  return <div className="dv-lab" data-index={index} data-mode={mode}>
    {!guided && <RoundSettings current={{ topic, level, goal }}
      summary={["÷ " + target, ...(mode === "build" ? [lab(goal)] : []), copy("level") + " " + level]}
      apply={settings => save(old => selectLab(old, settings))}>
      {({ topic, level, goal }, edit) => <>
        <Setting label={copy("target")} selected={format(topics[topic])}>
          <select id="lab-topic" className="wb-input" value={topic}
            onChange={event => edit({ topic: Number(event.currentTarget.value) })}>
            {topics.map((ds, i) => (mode === "build" || ds.length > 1) &&
              <option value={i} key={i}>{format(ds)}</option>)}
          </select>
        </Setting>
        {mode === "build" && <Setting label={lab("goal")} selected={lab(goal)}>
          <select id="lab-goal" className="wb-input" value={goal}
            onChange={event => edit({ goal: event.currentTarget.value as BuildGoal })}>
            {buildGoals.map(g => <option value={g} key={g}>{lab(g)}</option>)}
          </select>
        </Setting>}
        <Setting label={copy("level")} selected={copy(`level${level}`)}>
          <select id="lab-level" className="wb-input" value={level}
            onChange={event => edit({ level: Number(event.currentTarget.value) as Level })}>
            {([1, 2, 3] as const).map(n => <option value={n} key={n}>{copy(`level${n}`)}</option>)}
          </select>
        </Setting>
      </>}
    </RoundSettings>}
    {!guided && <div className="dv-steps lab-toolbar">
      <strong id="lab-start" tabIndex={-1} aria-describedby="lab-question">{copy("example")} {index + 1} / {roundSize}</strong>
      {hasPrevious && <Button id="lab-swap" variant="quiet" onClick={() => go(swapLab(book))}>{copy("swap")}</Button>}
      <Button id="lab-new" variant="quiet" onClick={() => go(newLab(book))}>
        <span aria-hidden="true">↻</span>{copy("fresh")}
      </Button>
    </div>}
    {hasPrevious && <p className="dv-saved">{copy("saved")}</p>}
    {"prompt" in q ? <Combine key={q.id} q={q} {...props} /> : <Builder key={q.id} q={q} {...props} />}
    {!guided && <div className="dv-nav">
      <Button id="lab-prev" variant="quiet" disabled={index === 0} onClick={() => go(moveLab(book, index - 1))}>
        ← {copy("prev")}
      </Button>
      {index < roundSize - 1
        ? <Button id="lab-next" variant="secondary" onClick={() => go(moveLab(book, index + 1))}>{copy("next")} →</Button>
        : <Button variant="secondary" onClick={() => go(newLab(book))}>{copy("fresh")} →</Button>}
    </div>}
  </div>;
}
