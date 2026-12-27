import { expect, test } from "vitest";
import { blankLibraryDraft } from "../../src/learning/library";
import { latestLibraryAnswerEdits, libraryAnswerTarget, libraryDraftKey, readLibraryDraft, resolveLibraryAnswer,
  sameLibraryAnswerState, type LibraryAnswerEdit } from "../../src/learning/library-answer-edits";
import { blankProfile } from "../../src/storage/learner";

const item = { id: "M045", answer: 2 };
const target = libraryAnswerTarget(item, "en")!;
const edit = { ...target, input: "28" };
const resolve = resolveLibraryAnswer(item, "en");

test("accepts only the primary numeric answer on the same case, revision and edition", () => {
  const profile = blankProfile();
  expect(resolve(profile, edit)?.before).toEqual({ value: null, invalid: false, phase: "editing" });
  expect(resolve(profile, { ...edit, locale: "uk" })).toBeNull();
  expect(resolve(profile, { ...edit, revision: 2 })).toBeNull();
  expect(resolve(profile, { ...edit, caseId: "M081" })).toBeNull();
  expect(libraryAnswerTarget({ id: "M005", answer: false }, "en")).toBeNull();
  expect(libraryAnswerTarget({ id: "M081", answer: 170 }, "en")?.caseId).toBe("M081");
});

test("reapplied entry uses the latest profile and preserves help, boards and other case drafts", () => {
  const profile = blankProfile();
  const key = libraryDraftKey(item.id);
  const old = { ...blankLibraryDraft, value: "17", hintLevel: 3, constructionOpen: true };
  const slices = { [key]: old, [libraryDraftKey("M081")]: { value: "170" }, unknown: { a: 1 } };
  const latest = { ...profile, slices, revision: 9 };
  const original = resolve({ ...latest, slices: { ...slices, [key]: { ...old, hintLevel: 2 } } }, edit)!;
  const field = resolve(latest, edit)!;
  expect(sameLibraryAnswerState(field.before, original.before)).toBe(true);
  const changed = field.change(latest);
  expect(readLibraryDraft(changed, item.id)).toEqual({ ...old, value: "28" });
  expect(changed).toEqual({ ...latest, slices: { ...slices, [key]: { ...old, value: "28" } } });
  expect(changed.review).toBe(latest.review);
});

test("reapplication protects a changed value, invalid flag, check and disclosure", () => {
  const profile = blankProfile();
  const initial = resolve(profile, edit)!.before;
  expect(sameLibraryAnswerState(initial, { ...initial, value: "0" })).toBe(false);
  expect(sameLibraryAnswerState(initial, { ...initial, invalid: true })).toBe(false);
  expect(sameLibraryAnswerState(initial, { ...initial, phase: "checked" })).toBe(false);
  for (const draft of [
    { ...blankLibraryDraft, value: "2", phase: "checked" },
    { ...blankLibraryDraft, phase: "revealed" },
  ]) {
    expect(resolve({ ...profile, slices: { [libraryDraftKey(item.id)]: draft } }, edit)).toBeNull();
  }
});

test("coalesces queued keystrokes by case, revision, edition and field using the original value", () => {
  const before = resolve(blankProfile(), edit)!.before;
  const first: LibraryAnswerEdit = { ...edit, input: "2", before };
  const second: LibraryAnswerEdit = { ...edit, before: { ...before, value: "2" } };
  const anotherEdition: LibraryAnswerEdit = { ...second, locale: "ru" };
  const anotherRevision: LibraryAnswerEdit = { ...second, revision: 2 };
  const anotherCase: LibraryAnswerEdit = { ...second, caseId: "M081" };
  expect(latestLibraryAnswerEdits([first, anotherEdition, anotherRevision, anotherCase, second])).toEqual([
    { ...second, before }, anotherEdition, anotherRevision, anotherCase,
  ]);
});
