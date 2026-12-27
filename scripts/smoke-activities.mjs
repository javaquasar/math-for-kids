import { expect } from "@playwright/test";
import assert from "node:assert/strict";

async function open(page, site, path) {
  const url = new URL(path, site).href;
  const response = await page.goto(url);
  assert.equal(response?.status(), 200, "HTTP status for " + url);
  assert.equal(page.url(), url, "Direct route for " + path);
}

async function checkFactors(page) {
  const comparison = page.locator("#factor-comparison");
  await comparison.locator('input[name="factor-total"][value="27"]').check();
  for (const [width, rows, loose, formula] of [[2, 13, 1, "13 × 2 + 1 = 27"], [3, 9, 0, "9 × 3 = 27"]]) {
    await comparison.locator('input[name="factor-width"][value="' + width + '"]').check();
    await expect(comparison.locator("#factor-comparison-formula")).toHaveText(formula);
    const tileRows = comparison.locator("[data-factor-row]");
    await expect(tileRows).toHaveCount(rows);
    assert.deepEqual(await tileRows.evaluateAll(items => items.map(row => row.querySelectorAll("[data-factor-tile]").length)),
      Array(rows).fill(width), "Tiles in each row");
    await expect(comparison.locator("[data-factor-tile]")).toHaveCount(27);
    await expect(comparison.locator("[data-factor-loose]")).toHaveCount(loose);
    await expect(comparison.getByRole("img")).toHaveAccessibleName(
      "Tiles in all: 27. Full rows: " + rows + ". Tiles per row: " + width + ". Outside the rows: " + loose + ".");
  }
}

function committedMixedDraft(page) {
  return page.evaluate(() => new Promise((resolve, reject) => {
    const open = globalThis.indexedDB.open("math-for-kids");
    open.onerror = () => reject(open.error);
    open.onupgradeneeded = () => open.transaction.abort();
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("state", "readonly");
      const record = tx.objectStore("state").get("profile");
      tx.oncomplete = () => {
        db.close();
        const slices = record.result?.slices;
        const draft = slices?.["library-v1/case/M101"];
        resolve({ mixed: slices?.["library-v1/mixed"], answer: draft?.value, phase: draft?.phase });
      };
      tx.onabort = () => {
        db.close();
        reject(tx.error);
      };
    };
  }));
}

async function checkMixedLibrary(page, site) {
  await open(page, site, "practice/");
  const entry = page.locator("#library-link");
  await expect(entry).toHaveAttribute("href", new URL("practice/library/", site).pathname);
  await open(page, site, "practice/library/");
  await page.locator("#library-mixed-entry").click();
  for (const topic of ["patterns", "geometry"]) {
    await page.locator('input[name="library-mixed-topic"][value="' + topic + '"]').check();
  }
  await page.locator("#library-mixed-start").click();
  for (const first of ["M027", "M104"]) {
    await page.locator("#library-mixed-next-set").click();
    await expect(page.locator("#library-mixed-steps button").first()).toHaveAttribute("id", "library-mixed-step-" + first);
  }
  await page.locator("#library-mixed-step-M101").click();

  const active = page.locator(".library-mixed-case");
  const answer = active.locator("#library-answer");
  await expect(active.locator("#library-question")).toHaveText("Problem M101");
  await expect(active.locator("#library-mixed-position")).toHaveText("Problem 4 of 4");
  await answer.fill("09");
  await expect(answer).toHaveValue("09");
  await expect(page.locator('[data-save-state="ready"]')).toBeVisible();
  await expect.poll(() => committedMixedDraft(page), { message: "M101's draft and mixed position are committed" }).toEqual({
    mixed: { topics: ["patterns", "geometry"], ids: ["M104", "M100", "M001", "M101"], index: 3, view: "problem" },
    answer: "09",
    phase: "editing",
  });
  const response = await page.reload();
  assert.equal(response?.status(), 200, "Reload mixed library problem");
  assert.equal(page.url(), new URL("practice/library/", site).href);
  await expect(active.locator("#library-question")).toHaveText("Problem M101");
  await expect(active.locator("#library-mixed-position")).toHaveText("Problem 4 of 4");
  await expect(answer).toHaveValue("09");
  await expect(active.locator("#library-solution-heading")).toHaveCount(0);

  const figure = active.getByRole("img", { name: "A and B are horizontal and parallel. C and D slant in opposite directions.", exact: true });
  const drawing = figure.locator("svg.library-drawing");
  await expect(drawing, "M101's original drawing is visible").toBeVisible();
  await expect(drawing.locator("text")).toHaveText(["A", "B", "C", "D"]);
  const geometry = await drawing.evaluate(async svg => {
    const paths = [...svg.querySelectorAll("path")].map(path => ({
      commands: path.getAttribute("d"),
      drawn: path.getTotalLength() > 0,
    }));
    const markup = new globalThis.XMLSerializer().serializeToString(svg);
    const url = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml" }));
    try {
      const image = new globalThis.Image();
      image.src = url;
      await image.decode();
      return { paths, decoded: image.naturalWidth > 0 && image.naturalHeight > 0 };
    } finally {
      URL.revokeObjectURL(url);
    }
  });
  assert.deepEqual(geometry, {
    paths: [
      { commands: "M56 30H242 M56 66H242", drawn: true },
      { commands: "M85 104L194 164 M195 104L86 164", drawn: true },
    ],
    decoded: true,
  }, "M101's parallel and crossing lines decode");
}

async function checkAbsentLibrary(page, site) {
  await open(page, site, "practice/");
  await expect(page.locator("#problem-P01")).toBeVisible();
  await expect(page.locator("#library-link")).toHaveCount(0);
  for (const path of ["practice/library/", "steps/library-en.json", "steps/library-uk.json", "steps/library-ru.json"]) {
    const response = await page.request.get(new URL(path, site).href, { maxRedirects: 0 });
    assert.equal(response.status(), 404, "Intentional library-free package at " + path);
  }
}

export async function checkActivities(page, site, expectLibrary, stage) {
  stage("Divisibility guide");
  await open(page, site, "reference/divisibility/");
  await expect(page.locator("#divisibility-guide-title")).toHaveText("Divisibility rules");
  const explorer = page.locator("[data-guide-explorer]");
  await explorer.locator("#divisibility-guide-number").fill("27");
  await explorer.locator("#divisibility-guide-divisor").selectOption("3");
  await explorer.getByRole("button", { name: "Show the steps", exact: true }).click();
  await expect(explorer.locator('[data-guide-live="27"][data-pass="true"] [data-guide-live-rule="3"]')).toBeVisible();

  stage("Operations guide and factor comparison");
  await open(page, site, "reference/operations/");
  await expect(page.getByRole("heading", { name: "Names of numbers in arithmetic", exact: true })).toBeVisible();
  await page.getByRole("radio", { name: "Multiplication", exact: true }).check();
  await checkFactors(page);

  stage("Arithmetic terminology");
  await open(page, site, "practice/terminology/");
  await page.locator("#terminology-scope").selectOption("addition");
  await page.locator("#terminology-start").click();
  await expect(page.locator('#terminology-equation [data-slot="first"]')).toHaveAttribute("data-highlighted", "true");
  await page.locator("#terminology-answer").fill("first addend");
  await page.locator("#terminology-check").click();
  await expect(page.locator("#terminology-feedback")).toHaveAttribute("data-result", "correct");

  stage("Math puzzles");
  await open(page, site, "practice/puzzles/");
  await page.locator("#puzzles-topic-combinations").click();
  await page.locator("#pairs-first").selectOption("star");
  await page.locator("#pairs-second").selectOption("moon");
  await page.locator("#pairs-add").click();
  await expect(page.locator("#pairs-list button")).toHaveCount(1);

  stage("Mixed library");
  if (expectLibrary === "absent") await checkAbsentLibrary(page, site);
  else await checkMixedLibrary(page, site);
}
