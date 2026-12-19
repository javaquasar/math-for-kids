import { describe, expect, it } from "vitest";
import { initialLab, activeLab, editLab, newLab, swapLab, moveLab, labExercise } from "../../src/learning/divisibility-lab-book";
import { blockingRule } from "../../src/math/divisibility-lab";
import { topics } from "../../src/content/divisibility";

describe("The divisibility lab notebook", () => {
  it("explains an invariant, a blocked ending, or a failure of only the joint condition", () => {
    expect(blockingRule([0, 1, 1, 2], [4, 6])).toEqual({ kind: "total", divisor: 3, work: "0 + 1 + 1 + 2 = 4" });
    expect(blockingRule([1, 1, 3, 5], [2])).toEqual({ kind: "ending", divisor: 2, work: "1, 3, 5" });
    expect(blockingRule([1, 2, 4, 5], [20])).toBeNull();
    expect(blockingRule([0, 1, 1, 2], [4])).toBeNull();
  });

  it("has a stable starter and isolates all drafts, including each goal", () => {
    const start = initialLab("combine");
    expect(labExercise(start)).toMatchObject({ ds: [4, 6], prompt: "24?2" });
    const saved = editLab(start, { step: 1, selection: [4, 1], phase: "checked" });
    expect(activeLab({ ...saved, level: 2 }).draft.selection).toEqual([]);
    expect(activeLab({ ...saved, topic: 18 }).draft.step).toBe(0);
    expect(activeLab(moveLab(saved, 2)).draft.step).toBe(0);
    expect(activeLab(moveLab(moveLab(saved, 2), 0)).draft).toMatchObject({ step: 1, selection: [4, 1] });
    const built = editLab(initialLab("build"), { selection: [0, 3], none: true });
    expect(activeLab({ ...built, goal: "smallest" }).draft.none).toBe(false);
    expect(activeLab(built).draft.selection).toEqual([0, 3]);
    expect(activeLab(start).draft.selection).toEqual([]);
  });

  it("retains two rounds with independent choices and will not rewind when swapped", () => {
    for (const mode of ["build", "combine"] as const) {
      const first = editLab(moveLab(initialLab(mode), 4), { selection: [3], phase: "worked" });
      const second = newLab(first);
      expect(activeLab(second).index).toBe(0);
      expect(activeLab(second).draft.phase).toBe("open");
      const back = swapLab(second);
      expect(activeLab(back)).toMatchObject({ index: 4, draft: { selection: [3], phase: "worked" } });
      expect(swapLab(back)).toEqual(second);
      const third = newLab(back);
      expect(labExercise(third).id).not.toEqual(labExercise(second).id);
      expect(Object.keys(third.rounds)).toHaveLength(1);
      expect(activeLab(swapLab(third)).draft.phase).toBe("worked");
    }
  });

  it("changes the first displayed challenge, including after swapping back", () => {
    for (const mode of ["build", "combine"] as const) for (const topic of topics.keys()) {
      if (mode === "combine" && topics[topic].length === 1) continue;
      for (const level of [1, 2, 3] as const) {
        const a = { ...initialLab(mode), topic, level };
        const b = newLab(a);
        const c = newLab(swapLab(b));
        const values = [a, b, c].map(book => {
          const q = labExercise(book);
          return "prompt" in q ? q.prompt : q.tiles.join("");
        });
        expect(new Set(values).size).toBe(3);
      }
    }
  });
});
