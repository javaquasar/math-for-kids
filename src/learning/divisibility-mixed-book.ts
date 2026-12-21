import { mixedExercise } from "../content/divisibility-mixed";
import { followUpFor, type FollowUp } from "./divisibility-followup";
import { workbookRounds, type Workbook } from "./divisibility-workbook";
import type { Divisor } from "../math/divisibility";

export type MixedDraft = {
  selected: Divisor[];
  rule: Divisor | null;
  stage: "pick" | "explain" | "worked";
  checked: boolean;
};
export type FollowUpDraft = {
  active: boolean;
  selected: Divisor[];
  answers: Partial<Record<Divisor, boolean>>;
  checked: boolean;
  worked: boolean;
};

export type MixedBook = Workbook<MixedDraft> & {
  followUp?: FollowUpDraft & { id: string; kind: FollowUp["kind"] };
};
export const blankMixed: MixedDraft = { selected: [], rule: null, stage: "pick", checked: false };

const rounds = workbookRounds(blankMixed, (seed, index) => {
  const q = mixedExercise(seed, index);
  return JSON.stringify([q.number, q.target, [...q.options].sort()]);
});
export const { initial: initialMixed, read: readMixed } = rounds;

export function clearFollowUp(book: MixedBook): MixedBook {
  if (!book.followUp) return book;
  const next = { ...book };
  delete next.followUp;
  return next;
}

export function updateMixed(book: MixedBook, patch: Partial<MixedDraft>): MixedBook {
  const draft = readMixed(book);
  // Moving between the two steps is not a new answer. Leave a dismissed offer dismissed.
  const revisiting = (patch.stage === "pick" || patch.stage === "explain")
    && draft.checked && draft.rule !== null && patch.rule === undefined && patch.selected === undefined;
  return rounds.edit(clearFollowUp(book), { checked: revisiting, ...patch });
}

export const moveMixed = (book: MixedBook, index: number): MixedBook => rounds.move(clearFollowUp(book), index);
export const freshMixed = (book: MixedBook): MixedBook => rounds.fresh(clearFollowUp(book));
export const swapMixed = (book: MixedBook): MixedBook => rounds.swap(clearFollowUp(book));

function suggestion(book: MixedBook) {
  const draft = readMixed(book);
  if (!draft.checked || draft.stage !== "explain" || draft.rule === null) return null;
  const source = mixedExercise(book.current.seed, book.current.index);
  const task = followUpFor(source, draft.selected, draft.rule);
  if (!task) return null;
  // A rollback may change the question while leaving unknown fields in the saved book.
  const setIndex = source.options.reduce((index, d) => index * 2 + Number(draft.selected.includes(d)), 0);
  const variant = setIndex * source.rules.length + source.rules.indexOf(draft.rule);
  const id = [source.id, "followup", "v1", variant, task.number].join("/");
  return { id, task };
}

export function activeFollowUp(book: MixedBook): FollowUp | null {
  if (!book.followUp) return null;
  const current = suggestion(book);
  return current && current.id === book.followUp.id && current.task.kind === book.followUp.kind ? current.task : null;
}

// Only the deliberate transition to a checked response can offer practice.
// Rendering an old draft or checking again after Skip cannot create a new invitation.
export function checkMixed(book: MixedBook): MixedBook {
  const draft = readMixed(book);
  if (draft.checked || draft.stage === "worked") return book;
  const next = updateMixed(book, { checked: true });
  const result = suggestion(next);
  if (!result) return next;
  return { ...next, followUp: {
    id: result.id, kind: result.task.kind, active: false, selected: [], answers: {}, checked: false, worked: false,
  } };
}

export function editFollowUp(book: MixedBook, patch: Partial<FollowUpDraft>): MixedBook {
  if (!book.followUp || !activeFollowUp(book)) return book;
  return { ...book, followUp: { ...book.followUp, checked: false, ...patch } };
}
