import { expect, test } from "vitest";
import { editLibraryDraft, libraryResult } from "../../src/learning/library";
import { editLibraryGame, gameForLibraryProblem, readLibraryGame, viewLibraryGame,
  type LibraryGameAction, type LibraryGameRule,
} from "../../src/learning/library-game";
import { checkLibraryGamePlan, libraryGameLine, type LibraryGamePlan } from "../../src/math/library-game";

const amounts = [1, 2, 3, 4] as const;
const complement = { 1: 4, 2: 3, 3: 2, 4: 1 } as const;

test("the same legal game ends with opposite winners in M013 and M119", () => {
  expect(gameForLibraryProblem("M013")).toBe("last-loses");
  expect(gameForLibraryProblem("M119")).toBe("last-wins");
  expect(gameForLibraryProblem("M022")).toBeUndefined();

  const beforeLast = [4, 4, 4, 4];
  expect(libraryGameLine("last-wins", beforeLast)).toMatchObject({
    remaining: 2, turn: "learner", legal: [1, 2], winner: undefined,
  });
  const game = [...beforeLast, 2];
  expect(libraryGameLine("last-loses", game)).toMatchObject({ remaining: 0, legal: [], winner: "opponent" });
  expect(libraryGameLine("last-wins", game)).toMatchObject({ remaining: 0, legal: [], winner: "learner" });
  expect(libraryGameLine("last-wins", [...beforeLast, 3])).toBeUndefined();
  expect(libraryGameLine("last-wins", [...game, 1])).toBeUndefined();
});

test.each([
  { rule: "last-loses", correct: 2 },
  { rule: "last-wins", correct: 3 },
] as const)("checks all four replies and ensuing turns under $rule", ({ rule, correct }) => {
  expect(checkLibraryGamePlan(rule, { opening: null, replies: {} })).toEqual({ kind: "missing-opening" });
  for (const move of amounts) {
    const replies: LibraryGamePlan["replies"] = Object.fromEntries(
      Object.entries(complement).filter(([opponent]) => Number(opponent) !== move),
    );
    expect(checkLibraryGamePlan(rule, { opening: correct, replies })).toMatchObject({
      kind: "missing-reply", opponent: move,
    });
  }

  for (const opening of amounts) {
    for (const reply1 of amounts) {
      for (const reply2 of amounts) {
        for (const reply3 of amounts) {
          for (const reply4 of amounts) {
            const replies = { 1: reply1, 2: reply2, 3: reply3, 4: reply4 };
            const guarantee = opening === correct && reply1 === 4 && reply2 === 3 && reply3 === 2 && reply4 === 1;
            const result = checkLibraryGamePlan(rule, { opening, replies });
            if (guarantee) {
              expect(result).toEqual({ kind: "guaranteed" });
              continue;
            }

            if (result.kind !== "loss" && result.kind !== "illegal-reply") throw new Error(JSON.stringify({ result, opening, replies }));
            expect(result.moves[0]).toMatchObject({ amount: opening, player: "learner" });
            let remaining = 18;
            let turn = "learner";
            let lastOpposed = 0;
            for (const move of result.moves) {
              expect(move.player).toBe(turn);
              expect(move.amount).toBeLessThanOrEqual(remaining);
              if (turn === "opponent") lastOpposed = move.amount;
              else if (lastOpposed) expect(move.amount).toBe(replies[lastOpposed as keyof typeof replies]);
              remaining -= move.amount;
              expect(move.remaining).toBe(remaining);
              turn = turn === "opponent" ? "learner" : "opponent";
            }
            if (result.kind === "loss") {
              expect(remaining).toBe(0);
              expect(turn).toBe(rule === "last-loses" ? "opponent" : "learner");
            } else {
              expect(turn).toBe("learner");
              expect(remaining).toBeGreaterThan(0);
              expect(result.opponent).toBe(lastOpposed);
              expect(result.reply).toBe(replies[result.opponent]);
              expect(result.reply).toBeGreaterThan(remaining);
              expect(result.remaining).toBe(remaining);
            }
          }
        }
      }
    }
  }
});

test("played and checked strategies keep separate work through recovery, undo and reset", () => {
  const rule: LibraryGameRule = "last-wins";
  let draft = readLibraryGame(rule, undefined);
  const act = (action: LibraryGameAction) => { draft = editLibraryGame(rule, draft, action); };
  act({ kind: "open" });
  for (const amount of [4, 4, 4, 4, 2] as const) act({ kind: "take", amount });
  expect(viewLibraryGame(rule, draft)).toMatchObject({ line: { winner: "learner" }, result: undefined });
  act({ kind: "check" });
  expect(viewLibraryGame(rule, draft).result?.kind).toBe("missing-opening");

  act({ kind: "opening", amount: 3 });
  for (const opponent of amounts) act({ kind: "reply", opponent, amount: complement[opponent] });
  act({ kind: "check" });
  act({ kind: "newLine" });
  expect(viewLibraryGame(rule, draft)).toMatchObject({ line: { remaining: 18 }, result: { kind: "guaranteed" } });
  act({ kind: "undo" });
  expect(viewLibraryGame(rule, draft)).toMatchObject({ line: { winner: "learner" }, result: { kind: "guaranteed" } });
  act({ kind: "take", amount: 1 });
  expect(draft.moves).toEqual([4, 4, 4, 4, 2]);

  act({ kind: "close" });
  expect(viewLibraryGame(rule, draft).result).toBeUndefined();
  draft = readLibraryGame(rule, JSON.parse(JSON.stringify(draft)));
  act({ kind: "open" });
  expect(viewLibraryGame(rule, draft).result?.kind).toBe("guaranteed");
  act({ kind: "opening", amount: 1 });
  expect(viewLibraryGame(rule, draft).result).toBeUndefined();
  expect(draft.plan.replies).toEqual(complement);
  act({ kind: "reset" });
  expect(draft).toMatchObject({ moves: [], checked: false, plan: { opening: null, replies: {} } });
  act({ kind: "undo" });
  expect(draft).toMatchObject({ moves: [4, 4, 4, 4, 2], plan: { opening: 1, replies: complement } });
  expect(readLibraryGame(rule, { ...draft, moves: [4, 4, 4, 4, 4] })).toEqual(readLibraryGame(rule, undefined));

  const caseDraft = { value: "1", phase: "checked", invalid: false, hint: true, game: draft } as const;
  expect(libraryResult(3, caseDraft)).toBe("incorrect");
  expect(editLibraryDraft(3, caseDraft, { kind: "retry" })).toEqual({
    value: null, phase: "editing", invalid: false, hint: false,
  });
});

test("validates saved history and undo restores only game moves and the plan", () => {
  const rule = "last-loses";
  const empty = readLibraryGame(rule, undefined);
  const validWork = { moves: [1], plan: { opening: null, replies: {} } };
  const opened = editLibraryGame(rule, empty, { kind: "open" });
  const restored = editLibraryGame(rule, { ...opened, undo: [{ ...validWork, open: "bad" }] }, { kind: "undo" });
  expect(restored).toMatchObject({ open: true, moves: [1], undo: [] });
  expect(readLibraryGame(rule, restored)).toEqual(restored);
  expect(readLibraryGame(rule, { ...opened, undo: [{ ...validWork, moves: [5] }] })).toEqual(empty);
  expect(readLibraryGame(rule, { ...opened, undo: Array(21).fill(validWork) })).toEqual(empty);

  let edited = opened;
  for (let index = 0; index < 24; index++) {
    edited = editLibraryGame(rule, edited, { kind: "opening", amount: index % 2 ? 1 : 2 });
  }
  expect(edited.undo).toHaveLength(20);
});
