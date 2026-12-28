import { describe, expect, it } from "vitest";
import { libraryEdition, readLibrary } from "../../src/content/library-publication";
import { libraryRecallWords } from "../../src/content/library-recall-words";
import { blankLibraryDraft, editLibraryDraft, libraryMistakeFeedback, libraryResult } from "../../src/learning/library";

const source = readLibrary("content");
const cues = {
  M020: {
    en: [/first digit/iu, /both lists/iu],
    uk: [/першу цифру/iu, /обох списках/iu],
    ru: [/первую цифру/iu, /обоих списках/iu],
  },
  M104: {
    en: [/one mark.*tally/iu, /same lamp.*different snapshots/iu],
    uk: [/одна риска.*підрахунку/iu, /ту саму лампу.*різних знімках/iu],
    ru: [/одна чёрточка.*подсчёте/iu, /ту же лампу.*разных снимках/iu],
  },
} as const;

const clueChecks = {
  M054: {
    en: { action: /could you do with two of the 4s first/iu, spoiler: /divid|division|add|subtract|multip|[+÷×=]|\b[28]\b/iu },
    uk: { action: /спочатку.*з двома четвірками/iu, spoiler: /ділен|поділ|дода|віднім|множ|[+÷×=]|\b[28]\b/iu },
    ru: { action: /сначала.*с двумя четвёрками/iu, spoiler: /делен|раздел|слож|вычит|умнож|[+÷×=]|\b[28]\b/iu },
  },
  M066: {
    en: { action: /one pack.*total from all the packs/iu, spoiler: /each child one|one (?:sticker|each)|\b(?:4|20)\b/iu },
    uk: { action: /в одній пачці.*загальну кількість у всіх пачках/iu, spoiler: /дитин\p{L}*.*(?:одну|по одній)|\b(?:4|20)\b/iu },
    ru: { action: /в одной пачке.*общ(?:ее|ем) количеств(?:о|е) во всех пачках/iu, spoiler: /реб[её]н\p{L}*.*(?:одну|по одной)|\b(?:4|20)\b/iu },
  },
} as const;

describe.skipIf(!source).each(["en", "uk", "ru"] as const)("W46 assistance in %s", locale => {
  const { problems } = libraryEdition(source ?? [], locale);

  it.each(["M020", "M104"] as const)("%s offers its check question only after submitting 7", id => {
    const item = problems.find(problem => problem.id === id)!;
    expect(item.mistakeFeedback?.value).toBe(7);
    const feedback = item.mistakeFeedback!.text;
    for (const cue of cues[id][locale]) expect(feedback).toMatch(cue);
    expect(feedback).toContain("?");
    expect(feedback).not.toMatch(/[0-9]|digit sum|сум\p{L}* цифр/iu);

    for (const [value, result, targeted] of [
      ["7", "incorrect", true], ["07", "incorrect", true], ["11", "incorrect", false],
      ["", "blank", false], ["7.0", "invalid", false], [String(item.answer), "correct", false],
    ] as const) {
      const entered = editLibraryDraft(item.answer, blankLibraryDraft, { kind: "enter", value });
      const checked = editLibraryDraft(item.answer, entered, { kind: "check" });
      expect(libraryMistakeFeedback(item, entered)).toBeUndefined();
      expect(libraryResult(item.answer, checked)).toBe(result);
      expect(libraryMistakeFeedback(item, checked)).toBe(targeted ? feedback : undefined);
      const edited = editLibraryDraft(item.answer, checked, { kind: "enter", value: "" });
      expect(libraryMistakeFeedback(item, edited)).toBeUndefined();
    }

    expect(libraryRecallWords(id, locale, "hint")).toEqual(id === "M020" ? ["C15"] : []);
    expect(item.hints).toBeUndefined();
  });

  it.each(["M054", "M066"] as const)("%s leaves a choice for the learner in the requested clue", id => {
    const item = problems.find(problem => problem.id === id)!;
    const { action, spoiler } = clueChecks[id][locale];
    expect(item.hint).toMatch(action);
    expect(item.hint).toContain("?");
    expect(item.hint).not.toMatch(spoiler);
    expect(item.hints).toBeUndefined();
    expect(item.mistakeFeedback).toBeUndefined();
    expect(libraryRecallWords(id, locale, "hint")).toEqual([]);
  });
});
