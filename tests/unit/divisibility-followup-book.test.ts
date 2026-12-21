import { describe, expect, it } from "vitest";
import {
  activeFollowUp, checkMixed, clearFollowUp, editFollowUp, freshMixed, initialMixed,
  moveMixed, readMixed, swapMixed, updateMixed, type MixedBook, type MixedDraft,
} from "../../src/learning/divisibility-mixed-book";

function answer(patch: Partial<MixedDraft> = {}) {
  return updateMixed(initialMixed(), { stage: "explain", selected: [2, 3, 6], rule: 6, ...patch });
}

describe("optional practice in Mixed practice", () => {
  it("only offers a different exercise after a deliberate, complete miss", () => {
    for (const book of [
      initialMixed(), answer({ selected: [] }), answer({ rule: null }), answer({ rule: 12 }),
      answer({ stage: "worked" }), answer({ checked: true }),
    ]) {
      expect(activeFollowUp(book)).toBeNull();
      expect(checkMixed(book).followUp).toBeUndefined();
    }
    expect(activeFollowUp(checkMixed(answer()))?.kind).toBe("rule");
    expect(activeFollowUp(checkMixed(answer({ selected: [2] })))?.kind).toBe("missing");
    expect(activeFollowUp(checkMixed(answer({ selected: [2, 4] })))?.kind).toBe("extra");
  });

  it("keeps a single local draft and never backfills a skipped or older checked response", () => {
    const checked = checkMixed(answer());
    const source = readMixed(checked);
    const practice = editFollowUp(checked, { active: true, answers: { 6: true } });
    const saved: MixedBook = JSON.parse(JSON.stringify(practice));
    expect(activeFollowUp(saved)).toEqual(activeFollowUp(checked));
    expect(saved.followUp?.answers).toEqual({ 6: true });
    expect(checkMixed(saved)).toBe(saved);
    const wrong = editFollowUp(saved, { checked: true });
    const edited = editFollowUp(wrong, { answers: { 6: true, 12: false } });
    expect(edited.followUp?.checked).toBe(false);
    const shown = editFollowUp(edited, { worked: true });
    expect(readMixed(shown)).toEqual(source);
    expect(shown.followUp?.worked).toBe(true);
    for (const draft of [checked, saved, shown]) {
      const cleared = clearFollowUp(draft);
      expect(cleared).not.toHaveProperty("followUp");
      expect(readMixed(cleared)).toEqual(source);
      expect(checkMixed(cleared)).toBe(cleared);
      expect(editFollowUp(cleared, { active: true })).toBe(cleared);
    }
  });

  it("keeps a dismissed offer closed while revisiting both steps without editing the answer", () => {
    const checked = checkMixed(answer({ selected: [2], rule: 12 }));
    for (const book of [checked, editFollowUp(checked, { active: true })]) {
      const pick = updateMixed(clearFollowUp(book), { stage: "pick" });
      const back = updateMixed(pick, { stage: "explain" });
      expect(readMixed(back)).toEqual(readMixed(checked));
      expect(checkMixed(back)).not.toHaveProperty("followUp");
      expect(checkMixed(updateMixed(back, { rule: 6 })).followUp?.kind).toBe("missing");
    }
  });

  it("drops the suggestion on source changes while preserving ordinary round drafts", () => {
    const first = checkMixed(answer());
    for (const other of [
      updateMixed(first, { stage: "worked" }), updateMixed(first, { rule: 12 }),
      updateMixed(first, { stage: "pick" }), moveMixed(first, 1), freshMixed(first),
    ]) expect(other).not.toHaveProperty("followUp");
    const back = swapMixed(freshMixed(first));
    expect(readMixed(back)).toEqual(readMixed(first));
    expect(activeFollowUp(back)).toBeNull();
    const next = checkMixed(updateMixed(back, { rule: 15 }));
    expect(activeFollowUp(next)?.options).toContain(15);
    expect(swapMixed(next)).not.toHaveProperty("followUp");
    // A previous client may have edited the source without understanding the optional field.
    expect(activeFollowUp({ ...next, followUp: first.followUp })).toBeNull();
    const omitted = checkMixed(answer({ selected: [2, 3], rule: 12 }));
    const sameOmission = checkMixed(answer({ selected: [2, 3], rule: 15 }));
    expect(activeFollowUp({ ...sameOmission, followUp: omitted.followUp })).toBeNull();
    expect(activeFollowUp({ ...moveMixed(first, 1), followUp: first.followUp })).toBeNull();
  });
});
