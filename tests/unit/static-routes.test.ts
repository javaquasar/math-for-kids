import { spawnSync } from "node:child_process";
import {
  copyFileSync, cpSync, existsSync, mkdirSync, mkdtempDisposableSync, readFileSync, rmdirSync, unlinkSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { expect, test } from "vitest";
import { publicationInventory } from "../../scripts/artifact.mjs";
import { base } from "../../site.mjs";

test("keeps the original path case and permits a published route to contain another route", () => {
  const plan = publicationInventory({ routes: ["/review", "/review/C04"], media: ["media/a.svg"] });
  expect([...plan.routeEntries]).toEqual(["review/index.html", "review/C04/index.html"]);
  expect([...plan.directories]).toEqual(["assets", "review", "review/C04", "media"]);
});

test.each([
  ["/", /invalid published route/i],
  ["review/C04", /invalid published route/i],
  ["/review/C04/", /invalid published route/i],
  ["/review/../private", /invalid published route/i],
  ["/review/%43%30%34", /invalid published route/i],
  ["/review/index.html/child", /invalid published route/i],
  ["/review/NUL", /invalid published route/i],
  ["/math-for-kids/learn", /invalid published route/i],
  ["/review", /duplicate published route/i],
  ["/Review/C04", /route case collision/i],
] as const)("rejects ambiguous or unsafe published route %s", (path, error) => {
  expect(() => publicationInventory({ routes: ["/review", path], media: [] })).toThrow(error);
});

test("rejects case collisions in the generated paths, including intermediate directories", () => {
  expect(() => publicationInventory({
    routes: ["/learn/Sharing/one", "/learn/sharing/two"], media: [],
  })).toThrow(/learn\/Sharing.*learn\/sharing/);
  expect(() => publicationInventory({
    routes: [], media: ["media/a.svg", "media/A.svg"],
  })).toThrow(/media\/a\.svg.*media\/A\.svg/);
  expect(() => publicationInventory({
    routes: [], media: ["media/../sharing.json"],
  })).toThrow(/invalid published media path/i);
});

test("packages only approved files and detects any drift in the artifact", () => {
  using fixture = mkdtempDisposableSync(join(tmpdir(), "workbook-static-"));
  const root = fixture.path;
  const output = join(root, "build", "client");
  const asset = join(output, "assets", "main-AbCd1234.js");
  const shell = `<!doctype html><script src="${base}assets/main-AbCd1234.js"></script>\n`;
  mkdirSync(dirname(asset), { recursive: true });
  writeFileSync(asset, "export {};\n");
  writeFileSync(join(output, "index.html"), shell);
  cpSync("content", join(root, "content"), { recursive: true });
  const license = "node_modules/@fontsource-variable/nunito/LICENSE";
  mkdirSync(join(root, dirname(license)), { recursive: true });
  copyFileSync(license, join(root, license));

  function run(script: string) {
    return spawnSync(process.execPath, [resolve("scripts", script)], { cwd: root, encoding: "utf8" });
  }
  const packaged = run("package.mjs");
  expect(packaged.status, packaged.stderr).toBe(0);
  const entry = join(output, "review", "C04", "index.html");
  expect(readFileSync(entry, "utf8")).toBe(shell);
  const figure = join(output, "media", "a.svg");
  expect(readFileSync(figure)).toEqual(readFileSync("content/media/a.svg"));
  expect(existsSync(join(output, "media", "a-final.svg"))).toBe(true);
  expect(existsSync(join(output, "steps", "B-explanation.json"))).toBe(true);
  expect(existsSync(join(output, "steps", "uk-C06-A-prompt.json"))).toBe(true);
  expect(existsSync(join(output, "steps", "reference-ru.json"))).toBe(true);
  expect(readFileSync(join(output, "reference", "term", "factor", "index.html"), "utf8")).toBe(shell);
  for (const guide of ["divisibility", "operations"]) {
    expect(readFileSync(join(output, "reference", guide, "index.html"), "utf8")).toBe(shell);
  }
  for (const practice of ["puzzles", "terminology"]) {
    expect(readFileSync(join(output, "practice", practice, "index.html"), "utf8")).toBe(shell);
  }
  expect(existsSync(join(output, "sharing.json"))).toBe(false);
  expect(existsSync(join(output, "client-build.sha256"))).toBe(false);

  function assertRejected(message: string) {
    const result = run("artifact.mjs");
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(message);
  }
  unlinkSync(entry);
  assertRejected("Missing public file: review/C04/index.html");
  writeFileSync(entry, "Changed shell");
  assertRejected("Public file differs from expected bytes: review/C04/index.html");
  writeFileSync(entry, shell);

  const extraRoute = join(output, "review", "unknown", "index.html");
  mkdirSync(dirname(extraRoute));
  writeFileSync(extraRoute, shell);
  assertRejected("Unexpected item in public client: review/unknown");
  unlinkSync(extraRoute);
  rmdirSync(dirname(extraRoute));

  const extraMedia = join(output, "media", "c.svg");
  copyFileSync("content/media/c.svg", extraMedia);
  assertRejected("Unexpected item in public client: media/c.svg");
  unlinkSync(extraMedia);
  writeFileSync(figure, "<svg/>");
  assertRejected("Public file differs from expected bytes: media/a.svg");
  copyFileSync("content/media/a.svg", figure);

  const clue = join(output, "steps/A-clue.json");
  const original = readFileSync(clue);
  writeFileSync(clue, '"unreviewed"');
  assertRejected("Public file differs from expected bytes: steps/A-clue.json");
  writeFileSync(clue, original);

  const extraAsset = join(output, "assets", "extra-AbCd1234.js");
  writeFileSync(extraAsset, "export {};\n");
  assertRejected("Unexpected item in public client: assets/extra-AbCd1234.js");
  unlinkSync(extraAsset);
  writeFileSync(asset, "Changed script");
  assertRejected("Public file differs from expected bytes: assets/main-AbCd1234.js");
// Each isolated CLI invocation now validates the complete three-edition client.
}, 60_000);
