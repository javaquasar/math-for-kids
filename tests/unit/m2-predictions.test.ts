import { predictionMessages } from "../../src/prediction-messages";
import { expect, test } from "vitest";
import { comparisons, explain, judgeClaim, judgeTray, selectTray, trays } from "../../src/learning/contrast";
import { rectangleKey } from "../../src/learning/model-exposure";

test("stopping and counting complete rounds require separate correct predictions", () => {
  for (const [i, rounds] of [0, 1, 1, 2].entries()) {
    const item = comparisons.sharing.items[i];
    expect(explain(item, rounds, rounds === 0).message).toBe("contrastRight");
    expect(explain(item, rounds, rounds !== 0).message).toBe("contrastCompare");
    expect(explain(item, rounds === 1 ? 2 : 1, rounds === 0).message).toBe("contrastCompare");
    const picture = item.after[0];
    if (!("board" in picture)) throw new Error("Missing final sharing picture");
    expect(picture.board.counts).toEqual(Array(4).fill(4 + rounds));
    expect(picture.board.loose).toBe([3, 0, 1, 0][i]);
  }
});

test("a true conclusion needs a valid reason and a counterexample", () => {
  expect(judgeClaim("reason", 163)).toMatchObject({ correct: true, sums: [9, 12, 10] });
  expect(judgeClaim("ending", 163).correct).toBe(false);
  expect(judgeClaim("reason", 153).correct).toBe(false);
});

test("a tray prediction checks capacity and reason together and avoids familiar lab quantities", () => {
  const seen = new Set<string>();
  for (const [i, tray] of trays.entries()) {
    const { rows, columns, supply, product } = tray;
    expect(selectTray(seen)).toBe(i);
    expect(judgeTray(i, "", "gap")).toBeNull();
    expect(judgeTray(i, String(product), undefined)).toBeNull();
    expect(judgeTray(i, String(product - 1), "gap")?.correct).toBe(false);
    expect(judgeTray(i, String(product), "spare")?.correct).toBe(false);
    expect(judgeTray(i, String(product), "gap")).toMatchObject({ correct: true, missing: product - supply, spare: 0 });
    seen.add(rectangleKey(supply, columns, rows));
  }
  expect(selectTray(seen)).toBeUndefined();
});

test("predictions never supply the word being recalled in C06 or C15", () => {
  for (const edition of Object.values(predictionMessages)) {
    const words = Object.values(edition).join(" ").toLowerCase();
    expect(words).not.toMatch(/remainder|остач|остат(ок|к)|digit sum|sum of (the )?digits|сум[аиыуі] циф/);
  }
});
