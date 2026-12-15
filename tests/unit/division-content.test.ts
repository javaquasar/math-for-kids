import { createHash } from "node:crypto";
import { mkdtempDisposableSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { loadDivision } from "../../src/content/division";
import type { Prompt, Solution } from "../../src/content/inventory-schema";
import { publication } from "../../src/content/publication";
import { completed, distribute, emptyBoard } from "../../src/math/division";

const source = readFileSync("content/division.json", "utf8").replaceAll("\r\n", "\n");
const review = JSON.parse(readFileSync("content/division-review.json", "utf8"));

function sha256(bytes: string) {
  return createHash("sha256").update(bytes).digest("hex");
}

function writeEdition(root: string, lesson: string, manifest: unknown) {
  writeFileSync(join(root, "division.json"), lesson);
  writeFileSync(join(root, "division-review.json"), JSON.stringify(manifest));
}

test("publishes the pinned English Sharing lab and its two starting states", () => {
  const lab = loadDivision("content");
  expect(lab).toMatchObject({
    id: "sharing-lab", revision: 1, locale: "en", step: "another-round", card: "C05",
    explore: { total: 14, plates: 3 },
    guided: { total: 12, plates: 3, end: 16 },
  });
  const { routes, workbook } = publication();
  expect(routes).toContain("/learn/sharing/another-round");
  expect(routes).toContain("/review/C05");
  expect(workbook.division).toEqual(lab);
});

test("rejects edited lesson bytes or an altered approval digest", () => {
  using fixture = mkdtempDisposableSync(join(tmpdir(), "workbook-division-review-"));
  writeEdition(fixture.path, source, review);
  expect(loadDivision(fixture.path)).toEqual(loadDivision("content"));
  writeEdition(fixture.path, source + "\n", review);
  expect(() => loadDivision(fixture.path)).toThrow(/differs from its reviewed English edition/);
  writeEdition(fixture.path, source, { ...review, sha256: "0".repeat(64) });
  expect(() => loadDivision(fixture.path)).toThrow(/differs from its reviewed English edition/);
});

test.each([
  ["source locale", { locale: "uk" }, {}, /locale/],
  ["source card binding", { card: "C06" }, {}, /card/],
  ["source step binding", { step: "other-step" }, {}, /step/],
  ["review revision", {}, { revision: 2 }, /revision/],
  ["reviewers", {}, { reviewers: ["math-architect", "math-developer"] }, /reviewers/],
] as const)("rejects an incorrect %s even with a matching lesson digest", (_, lessonChange, reviewChange, expected) => {
  using fixture = mkdtempDisposableSync(join(tmpdir(), "workbook-division-identity-"));
  const lesson = JSON.stringify({ ...JSON.parse(source), ...lessonChange });
  writeEdition(fixture.path, lesson, { ...review, sha256: sha256(lesson), ...reviewChange });
  expect(() => loadDivision(fixture.path)).toThrow(expected);
});

test("only C05 publishes a distribution identity and that metadata contains no answer", () => {
  const { workbook } = publication();
  const cards = JSON.parse(JSON.stringify(workbook.inventory.cards)) as typeof workbook.inventory.cards;
  expect(cards.filter(({ cases }) => cases.some((item) => item.distribution !== undefined)).map(({ id }) => id))
    .toEqual(["C05"]);

  const card = cards.find(({ id }) => id === "C05");
  expect(card?.cases.map(({ caseId, equivalenceId, distribution }) => ({ caseId, equivalenceId, distribution })))
    .toEqual([
      { caseId: "A", equivalenceId: "C05-A", distribution: "11/4" },
      { caseId: "B", equivalenceId: "C05-B", distribution: "12/4" },
    ]);
  for (const item of card?.cases ?? []) {
    expect(Object.keys(item).sort()).toEqual(["caseId", "clue", "distribution", "equivalenceId", "prompt", "solution"]);
    for (const resource of [item.prompt, item.clue, item.solution]) {
      expect(Object.keys(resource).sort()).toEqual(["path", "sha256"]);
    }
  }
});

test.each([["A", 11, 3], ["B", 12, 0]] as const)(
  "C05-%s starts empty and publishes the completed result from the same math",
  (caseId, total, outside) => {
    const { workbook, steps } = publication();
    const item = workbook.inventory.cards.find(({ id }) => id === "C05")?.cases.find((entry) => entry.caseId === caseId);
    if (!item) throw new Error("Missing C05 case " + caseId);

    const plates = 4;
    const start = emptyBoard(total, plates);
    const finished = distribute(total, plates);
    expect(item.distribution).toBe(`${start.total}/${start.plates}`);
    const promptBytes = steps[item.prompt.path];
    expect(sha256(promptBytes)).toBe(item.prompt.sha256);
    const prompt: Prompt = JSON.parse(promptBytes);
    expect(Object.keys(prompt).sort()).toEqual(["choices", "question", "scenes"]);
    expect(prompt.scenes).toEqual([{ kind: "sharing", plates: start.plates, each: 0, outside: start.loose }]);

    const solutionBytes = steps[item.solution.path];
    expect(sha256(solutionBytes)).toBe(item.solution.sha256);
    const solution: Solution = JSON.parse(solutionBytes);
    expect(completed(start)).toEqual({ total, plates, each: finished.counts[0], outside });
    expect(solution).toMatchObject({
      answer: outside, skillId: "division.find-remainder", checkId: "C05-check", scope: "mathematics",
      scenes: [{ kind: "sharing", plates, each: finished.counts[0], outside: finished.loose }],
      equation: `${total} = ${plates} × ${finished.counts[0]} + ${finished.loose}`,
    });
  },
);
