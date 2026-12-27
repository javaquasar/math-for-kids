import { expect, test, vi } from "vitest";
import type { LibraryEdition, LibraryProblem } from "../../src/content/library";
import { libraryLaterCue } from "../../src/content/library-later-copy";
import * as relations from "../../src/content/library-related";
import type { Locale } from "../../src/content/publication";
import { readSlice, writeSlice } from "../../src/learner";
import {
  editLibraryLater, libraryLaterKey, libraryLaterOffer, resolveLibraryLater, type LibraryLaterAction,
} from "../../src/learning/library-later";
import { blankLibraryDraft, editLibraryDraft } from "../../src/learning/library";
import { blankProfile } from "../../src/storage/learner";

const locales = ["en", "uk", "ru"] as const;
const pairs = [
  ["M013", "M119"], ["M050", "M120"], ["M121", "M046"], ["M122", "M094"], ["M123", "M024"],
] as const;
const directions = pairs.flatMap(([first, second]) => [[first, second], [second, first]] as const);
const problemIds = [...pairs.flat(), "M001", "M102"];

function edition(locale: Locale, ids: readonly string[] = problemIds): LibraryEdition {
  const cases = (id: string): LibraryProblem => ({
    id, topic: "logic", level: 1, answer: 0, question: "Test question", hint: "Test hint", solution: "Test solution",
  });
  return { locale, problems: ids.map(cases) };
}

const save = (sourceId: string, targetId: string): LibraryLaterAction => ({ kind: "save", sourceId, targetId });

test.each(locales)("W26 resolves and saves all ten directed partners in %s", locale => {
  const active = edition(locale);
  const localProse = locale === "en" ? /[a-z]/i : /\p{Script=Cyrillic}/u;
  const otherScript = locale === "en" ? /\p{Script=Cyrillic}/u : /[a-z]{2,}/i;
  expect(directions).toHaveLength(10);
  for (const [source, target] of directions) {
    const offer = libraryLaterOffer(source, active);
    expect(offer?.id).toBe(target);
    expect(offer).toEqual(relations.relatedLibraryCase(source, locale));
    for (const line of [offer!.contrast, offer!.reflection]) {
      expect(line).toMatch(localProse);
      expect(line).not.toMatch(otherScript);
    }
    const saved = editLibraryLater(null, active, save(source, target));
    expect(saved).toBe(target);
    expect(resolveLibraryLater(saved, active)).toEqual(offer);
    expect(offer).not.toHaveProperty("answer");
    expect(editLibraryLater(saved, active, save(source, target))).toBeUndefined();
    expect(editLibraryLater(saved, active, { kind: "remove", targetId: target })).toBeNull();
  }
});

const cueAnchors = {
  M013: { en: /last shell loses/i, uk: /останню мушлю, програє/iu, ru: /последнюю ракушку, проигрывает/iu },
  M119: { en: /last star wins/i, uk: /виграє.*останню зірочку/iu, ru: /выигрывает.*последнюю звёздочку/iu },
  M050: { en: /must be odd/i, uk: /бути непарним/iu, ru: /быть нечётным/iu },
  M120: { en: /must be even/i, uk: /бути парним/iu, ru: /быть чётным/iu },
  M046: { en: /boat.*before A/i, uk: /перед човном A/iu, ru: /раньше лодки A/iu },
  M121: { en: /garage.*robots/i, uk: /гаража.*роботів/iu, ru: /гаража.*роботах/iu },
  M094: { en: /locker number/i, uk: /номері шафки/iu, ru: /номере шкафчика/iu },
  M122: { en: /letter.*badge.*shape/i, uk: /літери.*значку.*фігури/iu, ru: /буквы.*значке.*фигуры/iu },
  M024: { en: /opening move.*tray/i, uk: /першого ходу.*лоток/iu, ru: /первого хода.*лоток/iu },
  M123: { en: /apple tree/i, uk: /дереві з яблуками/iu, ru: /дереве с яблоками/iu },
} satisfies Record<typeof directions[number][number], Record<Locale, RegExp>>;

test.each(locales)("W26 recalls the chosen target's setting and rule in %s", locale => {
  const active = edition(locale);
  for (const [source, target] of directions) {
    const saved = editLibraryLater(null, active, save(source, target));
    const restored = resolveLibraryLater(saved, active);
    expect(restored?.id).toBe(target);
    expect(libraryLaterCue(locale, restored!.id), target).toMatch(cueAnchors[target][locale]);
  }
});

test("W26 reconstructs the original direction after reload and uses only the active language", () => {
  const source = "M121";
  const target = "M046";
  const en = edition("en");
  const saved = editLibraryLater(undefined, en, save(source, target));
  expect(JSON.stringify(saved)).toBe('"M046"');
  const restored = JSON.parse(JSON.stringify(saved)) as unknown;
  const offers = locales.map(locale => resolveLibraryLater(restored, edition(locale))!);
  expect(offers.map(({ id, kind }) => [id, kind]))
    .toEqual([[target, "foundation"], [target, "foundation"], [target, "foundation"]]);
  expect(new Set(offers.map(item => item.contrast)).size).toBe(3);
  expect(new Set(offers.map(item => item.reflection)).size).toBe(3);
  expect(offers.every(item => item.kind === "foundation" && item.direction === "challenge")).toBe(true);
  expect(resolveLibraryLater(source, en)).toMatchObject({ id: source, direction: "starter" });
});

test("W26 requires an explicit replacement or removal for the currently saved target", () => {
  const active = edition("en");
  const existing = "M119";
  const intended = { sourceId: "M121", targetId: "M046" };
  expect(editLibraryLater(existing, active, save(intended.sourceId, intended.targetId))).toBeUndefined();
  expect(editLibraryLater(existing, active, { kind: "replace", previousId: "M120", ...intended })).toBeUndefined();
  expect(editLibraryLater(null, active, { kind: "replace", previousId: existing, ...intended })).toBeUndefined();
  expect(editLibraryLater(existing, active, { kind: "remove", targetId: "M120" })).toBeUndefined();

  const replaced = editLibraryLater(existing, active, { kind: "replace", previousId: existing, ...intended });
  expect(replaced).toBe(intended.targetId);
  expect(editLibraryLater(replaced, active, { kind: "remove", targetId: existing })).toBeUndefined();
  expect(editLibraryLater(replaced, active, { kind: "remove", targetId: intended.targetId })).toBeNull();
  expect(editLibraryLater(null, active, { kind: "remove", targetId: intended.targetId })).toBeUndefined();
  expect(editLibraryLater(existing, active, { kind: "replace", previousId: existing, sourceId: "M013", targetId: existing }))
    .toBeUndefined();
});

test("W26 ignores malformed, unknown and unpaired stored values without acting on them", () => {
  const active = edition("en");
  const bogus = [
    null, undefined, "", "M013 ", "m013", "M13", "M013\n", "M999", "M001", "M102", "constructor",
    119, false, ["M119"], { id: "M119" }, { target: "M119" },
  ];
  for (const saved of bogus) {
    expect(resolveLibraryLater(saved, active)).toBeUndefined();
    expect(editLibraryLater(saved, active, { kind: "remove", targetId: "M119" })).toBeUndefined();
    expect(editLibraryLater(saved, active, { kind: "replace", previousId: "M119", sourceId: "M121", targetId: "M046" }))
      .toBeUndefined();
    expect(editLibraryLater(saved, active, save("M121", "M046"))).toBe("M046");
  }
  for (const request of [
    save("M013", "M013"), save("M013", "M120"), save("M013", "M119\n"), save("M013 ", "M119"),
    save("M001", "M119"), save("M999", "M119"),
  ]) {
    expect(editLibraryLater(null, active, request)).toBeUndefined();
  }
  expect(libraryLaterOffer({ id: "M013" }, active)).toBeUndefined();
});

test("W26 needs both endpoints in the active edition before offering, restoring or editing", () => {
  const source = "M013";
  const target = "M119";
  for (const active of [undefined, edition("ru", []), edition("ru", [source]), edition("ru", [target])]) {
    expect(libraryLaterOffer(source, active)).toBeUndefined();
    expect(resolveLibraryLater(target, active)).toBeUndefined();
    expect(editLibraryLater(null, active, save(source, target))).toBeUndefined();
    expect(editLibraryLater(target, active, { kind: "remove", targetId: target })).toBeUndefined();
  }
});

test("W26 rejects a self-link or an unreciprocated link even if the problems are present", () => {
  const active = edition("en");
  const link = relations.relatedLibraryCase("M013", "en")!;
  const lookup = vi.spyOn(relations, "relatedLibraryCase");
  try {
    lookup.mockReturnValue({ ...link, id: "M013" });
    expect(libraryLaterOffer("M013", active)).toBeUndefined();
    expect(resolveLibraryLater("M013", active)).toBeUndefined();

    lookup.mockImplementation(id => id === "M013" ? link : undefined);
    expect(libraryLaterOffer("M013", active)).toBeUndefined();
    expect(editLibraryLater(null, active, save("M013", "M119"))).toBeUndefined();

    lookup.mockImplementation(id => id === "M119" ? { ...link, id: "M013" } : undefined);
    expect(resolveLibraryLater("M119", active)).toBeUndefined();
  } finally {
    lookup.mockRestore();
  }
});

test("W26 writes only the target slot and keeps case drafts, navigation and review independent", () => {
  const active = edition("en");
  const original = {
    ...blankProfile(),
    slices: {
      "library-v1/case/M013": { ...blankLibraryDraft, value: "2", hint: true },
      "library-v1/case/M119": { ...blankLibraryDraft, value: "1", phase: "checked" },
      "library-v1/place": "M013",
      "library-v1/comparison": "M013",
      "library-v1/filters": { queries: { en: "shells" }, topic: "games" },
      "library-v1/page": 1,
      "library-v1/trail": null,
      "library-v1/creative": { open: false, activity: "cuts" },
    },
  };
  expect(libraryLaterKey).toBe("library-v1/later");
  const next = editLibraryLater(readSlice(original, libraryLaterKey, null), active, save("M013", "M119"));
  const saved = writeSlice(original, libraryLaterKey, next);
  expect(saved).toEqual({ ...original, slices: { ...original.slices, [libraryLaterKey]: "M119" } });
  expect(original.slices).not.toHaveProperty(libraryLaterKey);

  const draftKey = "library-v1/case/M119";
  const oldDraft = readSlice(saved, draftKey, blankLibraryDraft);
  const retried = writeSlice(saved, draftKey, editLibraryDraft(3, oldDraft, { kind: "retry" }));
  expect(readSlice(retried, libraryLaterKey, null)).toBe("M119");
  expect(readSlice(retried, draftKey, blankLibraryDraft)).toEqual(blankLibraryDraft);
  expect(retried.review).toBe(original.review);
  const removed = editLibraryLater(readSlice(retried, libraryLaterKey, null), active, { kind: "remove", targetId: "M119" });
  expect(writeSlice(retried, libraryLaterKey, removed))
    .toEqual({ ...retried, slices: { ...retried.slices, [libraryLaterKey]: null } });
});
