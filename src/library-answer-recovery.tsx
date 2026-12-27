import { useLayoutEffect, useRef, type RefObject } from "react";
import type { LibraryProblem } from "./content/library";
import { libraryAnswerWords } from "./content/library-answer-copy";
import type { Locale } from "./content/publication";
import { useLearner, useProgress } from "./learner";
import { libraryAnswerTarget, readLibraryDraft, resolveLibraryAnswer, sameLibraryAnswerState,
  sameLibraryAnswerTarget, type LibraryAnswerEdit, type LibraryAnswerTarget } from "./learning/library-answer-edits";
import { Button } from "./ui";
import "./library-answer-recovery.css";

export function useLibraryAnswerRecovery(item: LibraryProblem, locale: Locale,
  answerField: RefObject<HTMLInputElement | null>, questionHeading: RefObject<HTMLHeadingElement | null>) {
  const learner = useLearner();
  const { confirmedProfile, rejectedLibraryEdits, status } = useProgress();
  const target = libraryAnswerTarget(item, locale);
  const rejected = target && rejectedLibraryEdits.find(edit => sameLibraryAnswerTarget(edit, target));
  const resolve = resolveLibraryAnswer(item, locale);
  const editedField = useRef<HTMLInputElement | null>(null);
  const notice = useRef<HTMLParagraphElement>(null);
  const active = useRef<LibraryAnswerTarget | null>(null);
  const previous = useRef<LibraryAnswerEdit | null | undefined>(null);

  useLayoutEffect(() => {
    active.current = libraryAnswerTarget(item, locale);
    return () => { active.current = null; };
  }, [item, locale]);

  useLayoutEffect(() => {
    const field = editedField.current;
    if (rejected && rejected !== previous.current && field &&
      (document.activeElement === field || !field.isConnected && document.activeElement === document.body)) {
      notice.current?.focus();
    }
    previous.current = rejected;
  }, [rejected]);

  const stage = target && ((input: string, field: HTMLInputElement) => {
    editedField.current = field;
    learner.editLibraryAnswer(target, input, resolve);
  });
  if (!rejected) return { stage, recovery: null };

  const copy = libraryAnswerWords(locale);
  const confirmed = readLibraryDraft(confirmedProfile, item.id);
  const field = resolve(confirmedProfile, rejected);
  const canReapply = field && sameLibraryAnswerState(field.before, rejected.before);
  const ready = status === "ready" || status === "stale";
  const focusAnswer = () => (answerField.current ?? questionHeading.current)?.focus();

  return { stage, recovery: <section id="library-answer-recovery" aria-labelledby="library-answer-recovery-title">
    <p id="library-answer-recovery-title" role="status" tabIndex={-1} ref={notice}>{copy.rejected}</p>
    <p>{copy.saved} <bdi data-confirmed-answer>{confirmed.invalid ? copy.invalid : confirmed.value ?? copy.empty}</bdi></p>
    <p>{copy.unsaved} <bdi data-rejected-answer>{rejected.input || copy.empty}</bdi></p>
    {!canReapply && <p>{copy.changed}</p>}
    <div className="library-answer-recovery-actions">
      {canReapply && <Button variant="secondary" disabled={!ready} onClick={() => {
        focusAnswer();
        void learner.reapplyLibraryEdit(rejected, () =>
          active.current !== null && sameLibraryAnswerTarget(active.current, rejected), resolve);
      }}>{copy.reapply}</Button>}
      {!canReapply && field && <Button variant="secondary" disabled={!ready} onClick={() => {
        focusAnswer();
        answerField.current?.select();
      }}>{copy.enter}</Button>}
      <Button variant="quiet" disabled={!ready} onClick={() => {
        focusAnswer();
        learner.discardLibraryEdit(rejected);
      }}>{copy.keep}</Button>
    </div>
  </section> };
}
