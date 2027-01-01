import { spawnSync } from "node:child_process";
import {
  copyFileSync, cpSync, existsSync, mkdirSync, mkdtempDisposableSync, readFileSync, unlinkSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { expect, test } from "vitest";
import { inspectClient } from "../../scripts/artifact.mjs";
import { base, output } from "../../site.mjs";
import { libraryPath } from "../../src/library-route";
import type { LibraryEdition } from "../../src/content/library";

const routeUrl = base + libraryPath.slice(1) + "/";
const routeEntry = join(output, libraryPath.slice(1), "index.html");

function run(root: string, args: string[]) {
  return spawnSync(process.execPath, args, { cwd: root, encoding: "utf8" });
}

function packageClient(root: string, includeLibrary: boolean) {
  cpSync("content", join(root, "content"), {
    recursive: true,
    filter: path => includeLibrary || basename(path) !== "library.json",
  });
  const license = "node_modules/@fontsource-variable/nunito/LICENSE";
  mkdirSync(join(root, dirname(license)), { recursive: true });
  copyFileSync(license, join(root, license));

  // Supply a minimal application shell and have the real packager generate the public files.
  const asset = "assets/main-AbCd1234.js";
  mkdirSync(join(root, output, "assets"), { recursive: true });
  writeFileSync(join(root, output, asset), "export {};\n");
  writeFileSync(join(root, output, "index.html"), '<script src="' + base + asset + '"></script>\n');
  const packaged = run(root, [resolve("scripts/package.mjs")]);
  expect(packaged.status, packaged.stderr).toBe(0);
}

function expectReleaseRejection(root: string, message: string) {
  const failed = run(root, [resolve("scripts/verify-client.mjs")]);
  expect(failed.status).toBe(1);
  expect(failed.stderr).toContain(message);
  expect(failed.stdout).not.toContain("Testing");
}

test.skipIf(!existsSync("content/library.json"))("W50 checks the full public library and rejects isolated package faults before Playwright", async () => {
  using fixture = mkdtempDisposableSync(join(tmpdir(), "workbook-library-release-"));
  const root = fixture.path;
  packageClient(root, true);

  const release = { root, requireLibrary: true };
  const accepted = await inspectClient(release);
  expect(accepted.sha256).toMatch(/^[a-f0-9]{64}$/);
  for (const locale of ["en", "uk", "ru"]) {
    const bankPath = join(root, output, "steps", "library-" + locale + ".json");
    const original = readFileSync(bankPath);
    const bank: LibraryEdition = JSON.parse(original.toString());
    expect(bank.locale).toBe(locale);
    expect(bank.problems).toHaveLength(123);
    expect(bank.problems.filter(problem => problem.figure)).toHaveLength(37);
    expect(bank.problems.flatMap(problem => problem.variants ?? [])).toHaveLength(8);
    const shapeExamples = bank.problems.find(problem => problem.id === "M068")!.variants!;
    expect(shapeExamples.map(variant => [variant.key, variant.answer])).toEqual([["M068-v1", 9], ["M068-v2", 6]]);
    shapeExamples[1].solution[1] = shapeExamples[0].solution[1];
    writeFileSync(bankPath, JSON.stringify(bank));
    await expect(inspectClient(release)).rejects.toThrow("Library release " + locale + " M068 variants[1].solution[1] differs");
    writeFileSync(bankPath, original);
  }

  const bankPath = join(root, output, "steps", "library-uk.json");
  const original = readFileSync(bankPath);
  const bank: LibraryEdition = JSON.parse(original.toString());
  const caseId = "M067";
  writeFileSync(bankPath, JSON.stringify({ ...bank, problems: bank.problems.filter(problem => problem.id !== caseId) }));
  expectReleaseRejection(root, "Library release uk M067 is missing");

  const marker = "synthetic unreviewed figure description";
  const changed: LibraryEdition = {
    ...bank, problems: bank.problems.map(problem => problem.id === caseId && problem.figure
      ? { ...problem, figure: { ...problem.figure, alt: marker } }
      : problem),
  };
  writeFileSync(bankPath, JSON.stringify(changed));
  const changedFigure = inspectClient(release);
  await expect(changedFigure).rejects.toThrow("Library release uk M067 figure.alt differs");
  await expect(changedFigure).rejects.not.toThrow(marker);

  unlinkSync(bankPath);
  await expect(inspectClient(release)).rejects.toThrow("Missing library edition uk at " + base + "steps/library-uk.json");
  writeFileSync(bankPath, original);

  const route = join(root, routeEntry);
  const shell = readFileSync(route);
  unlinkSync(route);
  await expect(inspectClient(release)).rejects.toThrow("Missing library route " + routeUrl);
  writeFileSync(route, shell.toString().replace(base, "/"));
  await expect(inspectClient(release)).rejects.toThrow("Invalid project asset prefix at library route " + routeUrl);
  writeFileSync(route, shell);

  const extra = "steps/private-fixture.json";
  writeFileSync(join(root, output, extra), "{}");
  await expect(inspectClient(release)).rejects.toThrow("Unexpected item in public client: " + extra);
}, 90_000);

test("W50 rejects a fully absent library in release verification and preserves optional packaging", () => {
  using fixture = mkdtempDisposableSync(join(tmpdir(), "workbook-library-absent-"));
  const root = fixture.path;
  packageClient(root, false);
  expect(existsSync(join(root, routeEntry))).toBe(false);
  for (const locale of ["en", "uk", "ru"]) {
    expect(existsSync(join(root, output, "steps", "library-" + locale + ".json"))).toBe(false);
  }

  const optional = run(root, [resolve("scripts/artifact.mjs")]);
  expect(optional.status, optional.stderr).toBe(0);
  expectReleaseRejection(root, "Library release requires the complete approved library at " + routeUrl);
}, 90_000);
