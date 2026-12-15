import { cpSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { expect, test } from "vitest";
import { loadSharing } from "../../src/content/load-sharing";
import { resolveSharing } from "../../src/content/sharing";
import { sharingSchema, type Sharing } from "../../src/content/sharing-schema";
import { completeSharing } from "../../src/math/sharing";

const key = { id: "C04", revision: 1, caseId: "A", locale: "en", phase: "prompt" } as const;

test("loads the reviewed static views without disclosing later phases or answer records", () => {
  const pkg = loadSharing("content");
  expect(pkg.teaching.map(s => [s.phase, s.caseId])).toEqual([["study", "S"], ["guided", "C"]]);
  for (const caseId of ["A", "B"]) {
    const prompt = pkg.cardView({ ...key, caseId });
    expect(prompt.illustrations.map(use => use.assetId)).toEqual([caseId]);
    expect(prompt.blocks.map(b => b.kind)).toEqual(["text", "figure", "choices"]);
    expect(JSON.stringify(prompt)).not.toMatch(/answerSetId|optionId|explanation|final\.svg|clue/);
    const clue = pkg.cardView({ ...key, caseId, phase: "clue" });
    expect(clue.blocks.map(b => b.kind)).toEqual(["text"]);
    expect(clue.illustrations).toHaveLength(0);
    const result = pkg.cardView({ ...key, caseId, phase: "explanation" });
    expect(result.illustrations.map(use => use.assetId)).toEqual([caseId, caseId + "-final"]);
    expect(result.illustrations[0].id).not.toBe(prompt.illustrations[0].id);
  }
  for (const mismatch of [{ caseId: "C" }, { id: "C06" }, { revision: 2 }, { locale: "uk" }]) {
    expect(() => pkg.cardView({ ...key, ...mismatch })).toThrow(/unavailable/);
  }
});

test("conserves oranges, permits unfinished proposals and keeps a zero remainder", () => {
  expect(completeSharing({ total: 17, plates: 4, each: 3, outside: 5 })).toEqual(
    { total: 17, plates: 4, each: 4, outside: 1 });
  expect(completeSharing({ total: 12, plates: 3, each: 3, outside: 3 }).outside).toBe(0);
  for (const total of [0, 24]) {
    expect(completeSharing({ total, plates: 6, each: 0, outside: total }).each).toBe(total / 6);
  }
  for (const plates of [0, 7, 2.5]) {
    expect(() => completeSharing({ total: 0, plates, each: 0, outside: 0 })).toThrow(/range/);
  }
});

const corruptions: [string, (pkg: Sharing) => void, RegExp][] = [
  ["duplicate concept", p => p.concepts.push(p.concepts[0]), /duplicate.*equal-groups/i],
  ["cycle", p => p.concepts[0].prerequisiteIds.push("remainder-bound"), /equal-groups -> remainder-bound -> equal-groups/],
  ["ambiguous check", p => p.catalog.checks.push(p.catalog.checks[0]), /duplicate.*C04@1/i],
  ["case range", p => { p.catalog.cases[0].parameters!.plates = 7; }, /C04@1.*en\/A.*range/],
  ["case identity", p => { p.catalog.cases[1].equivalenceId = "sharing-round-A"; }, /B.*equivalence/],
  ["skill", p => { p.catalog.checks[0].skillId = "other"; }, /C04@1.*check/],
  ["wrong decision", p => { Object.assign(p.catalog.answers[0], { optionId: "equal" }); }, /A.*decision/],
  ["foreign edition", p => { p.editions[1].locale = "ru"; }, /C04@1.*locale/],
  ["unreviewed edition", p => { Object.assign(p.editions[1], { status: "draft" }); }, /reviewed/],
  ["hidden prompt correction", p => { p.figures[2].assetId = "A-final"; }, /A\/prompt.*figure 1/],
  ["wrong figure revision", p => { p.figures[4].assetRevision++; }, /A\/explanation.*figure 2/],
  ["swapped figures", p => p.editions[1].sections[2].blocks.reverse(), /A\/explanation.*figure 1/],
  ["missing second block", p => p.editions[1].sections[2].blocks.pop(), /A\/explanation.*figure 2.*a-final.svg/],
  ["missing second use", p => p.figures.pop(), /B\/explanation.*figure 2.*b-final.svg/],
  ["duplicate block", p => { p.editions[1].sections[1].blocks[0].id = "A-ask"; }, /duplicate ID A-ask/],
  ["missing description", p => { p.figures[0].description = " "; }, /description/],
  ["incorrect zero", p => { p.assets[5].arrangement.outside = 1; }, /B\/explanation.*figure 2.*total/],
  ["unsafe path", p => { p.assets[0].relativePath = "../unrelated.svg"; }, /relativePath/],
];

test.each(corruptions)("rejects %s at the content boundary", (_, change, diagnostic) => {
  const pkg = sharingSchema.parse(JSON.parse(readFileSync("content/sharing.json", "utf8")));
  change(pkg);
  expect(() => resolveSharing(pkg, () => {})).toThrow(diagnostic);
});

function sandbox() {
  const root = mkdtempSync(join(tmpdir(), "sharing-test-"));
  cpSync("content", join(root, "content"), { recursive: true });
  return root;
}

test("the actual build gate stops on an absent second image and identifies its owner", ({ onTestFinished }) => {
  const root = sandbox();
  onTestFinished(() => rmSync(root, { recursive: true, force: true }));
  unlinkSync(join(root, "content/media/a-final.svg"));
  const run = spawnSync(process.execPath, [join(process.cwd(), "scripts/content.mjs")], { cwd: root, encoding: "utf8" });
  expect(run.status).toBe(1);
  expect(run.stderr).toMatch(/C04@1\/another-round\/en\/A\/explanation\/figure 2.*A-final.*media\/a-final.svg.*missing file/);
});

test("checks exact path case, file review, source revision and publication selection", ({ onTestFinished }) => {
  const root = sandbox();
  onTestFinished(() => rmSync(root, { recursive: true, force: true }));
  const dir = join(root, "content");
  const source = join(dir, "sharing.json");
  const original = readFileSync(source, "utf8");
  writeFileSync(source, original.replace("media/b.svg", "media/B.svg"));
  expect(() => loadSharing(dir)).toThrow(/wrong path case.*B.svg/);
  writeFileSync(source, original.replace("Can we stop", "Should we stop"));
  expect(() => loadSharing(dir)).toThrow(/differs from review/);
  writeFileSync(source, original);
  writeFileSync(join(dir, "media/b.svg"), "<svg/>");
  expect(() => loadSharing(dir)).toThrow(/B\/prompt.*changed media/);
  const review = join(dir, "review.json");
  writeFileSync(review, JSON.stringify({ ...JSON.parse(readFileSync(review, "utf8")), published: ["en"] }));
  expect(() => loadSharing(dir)).toThrow(/published/);
});
