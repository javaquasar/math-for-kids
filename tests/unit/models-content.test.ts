import { createHash } from "node:crypto";
import { mkdtempDisposableSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { loadModels } from "../../src/content/models";
import { publication } from "../../src/content/publication";
import { frame } from "../../src/math/arrays";
import { digits, replaceDigit } from "../../src/math/digits";

type Models = ReturnType<typeof loadModels>;
const source = readFileSync("content/models.json", "utf8").replaceAll("\r\n", "\n");
const review = JSON.parse(readFileSync("content/models-review.json", "utf8")) as Record<string, unknown>;

function checksum(bytes: string) {
  return createHash("sha256").update(bytes).digest("hex");
}

function writeModels(root: string, authored: string, manifest: unknown) {
  writeFileSync(join(root, "models.json"), authored);
  writeFileSync(join(root, "models-review.json"), JSON.stringify(manifest));
}

test("publishes the pinned English model identity, card bindings and starting values", () => {
  const lesson = loadModels("content");
  expect(lesson).toMatchObject({
    id: "arrays-and-digits", revision: 1, locale: "en",
    arrays: { card: "C10", supply: 18, rows: 3, columns: 6 },
    digits: { card: "C12", value: 132, place: "tens" },
  });
  const { workbook } = publication();
  expect(workbook.models).toEqual(lesson);
  const { supply, rows, columns } = workbook.models.arrays;
  expect(frame(supply, rows, columns)).toMatchObject({ product: 18, missing: 0, spare: 0, exact: true });
  expect(digits(workbook.models.digits.value)).toMatchObject({ digits: [1, 3, 2], sum: 6, divisible: true });
  expect(replaceDigit(workbook.models.digits.value, workbook.models.digits.place, 4))
    .toMatchObject({ value: 142, sum: 7, divisible: false });
});

test("checks one reviewed digest for both LF and CRLF authored bytes", () => {
  using fixture = mkdtempDisposableSync(join(tmpdir(), "workbook-model-newlines-"));
  const expected = loadModels("content");
  expect(review.sha256).toBe(checksum(source));
  for (const edition of [source, source.replaceAll("\n", "\r\n")]) {
    writeModels(fixture.path, edition, review);
    expect(loadModels(fixture.path)).toEqual(expected);
  }
});

test("rejects a valid source edit and an altered digest independently", () => {
  using fixture = mkdtempDisposableSync(join(tmpdir(), "workbook-model-digest-"));
  writeModels(fixture.path, source + "\n", review);
  expect(() => loadModels(fixture.path)).toThrow(/models\.json differs from its reviewed English edition/);
  writeModels(fixture.path, source, { ...review, sha256: "0".repeat(64) });
  expect(() => loadModels(fixture.path)).toThrow(/models\.json differs from its reviewed English edition/);
});

const invalidModels: [string, (models: Models) => void, RegExp][] = [
  ["model locale", (models) => { Object.assign(models, { locale: "uk" }); }, /locale/],
  ["array starter supply", (models) => { Object.assign(models.arrays, { supply: 19 }); }, /supply/],
  ["array card binding", (models) => { Object.assign(models.arrays, { card: "C09" }); }, /card/],
  ["digit place", (models) => { Object.assign(models.digits, { place: "ones" }); }, /place/],
  ["unknown field", (models) => { Object.assign(models.digits, { expectedAnswer: 6 }); }, /expectedAnswer/],
  ["blank copy", (models) => { models.digits.mark = " "; }, /mark/],
];

test.each(invalidModels)("rejects an incorrect %s with a matching digest", (_, mutate, expected) => {
  using fixture = mkdtempDisposableSync(join(tmpdir(), "workbook-model-schema-"));
  const models: Models = JSON.parse(source);
  mutate(models);
  const authored = JSON.stringify(models);
  writeModels(fixture.path, authored, { ...review, sha256: checksum(authored) });
  expect(() => loadModels(fixture.path)).toThrow(expected);
});

test.each([
  ["id", { id: "sharing-lab" }],
  ["revision", { revision: 2 }],
  ["scope", { scope: "public-pilot" }],
  ["reviewers", { reviewers: ["math-reviewer", "math-architect"] }],
] as const)("rejects an altered review %s while the authored bytes remain intact", (field, patch) => {
  using fixture = mkdtempDisposableSync(join(tmpdir(), "workbook-model-review-"));
  writeModels(fixture.path, source, { ...review, ...patch });
  expect(() => loadModels(fixture.path)).toThrow(new RegExp(field));
});
