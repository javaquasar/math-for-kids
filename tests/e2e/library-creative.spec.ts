import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage } from "./workshop-controls";

type Lab = "cuts" | "game" | "tiles";
const entry = (page: Page) => page.locator("#library-creative-entry");
const area = (page: Page) => page.locator("#library-creative-heading");
const choice = (page: Page, id: Lab) => page.locator("#library-creative-choice-" + id);
const work = (page: Page, id: Lab) => page.locator(`[data-creative-lab="${id}"]`);
const action = (page: Page, id: string) => page.locator("#creative-" + id);
const board = (page: Page, id: string) => page.locator(`[data-creative-board="${id}"]`);
const cell = (page: Page, id: string, index: number) => board(page, id).locator(`[data-cell="${index}"]`);
const take = (page: Page, count: number) => page.locator(`[data-take="${count}"]`);
const feedback = (page: Page) => action(page, "feedback");
const explanation = (page: Page) => action(page, "explanation");

async function open(page: Page, locale: "en" | "uk" | "ru" = "en") {
  await startLocale(page, locale);
  expect((await page.goto("practice/library/"))?.status()).toBe(200);
  await ready(page);
  await entry(page).press("Enter");
  await expect(area(page)).toBeFocused();
}

async function choose(page: Page, id: Lab) {
  await choice(page, id).press("Enter");
  await expect(choice(page, id)).toHaveAttribute("aria-current", "true");
  await expect(work(page, id)).toBeVisible();
}

async function pressCells(page: Page, id: string, cells: readonly number[]) {
  for (const index of cells) await cell(page, id, index).press("Space");
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The authorized library is optional and its source file is absent.");

test("W25 checks the two pieces and the chosen boundary without disclosing the minimum", async ({ page }) => {
  await open(page);
  await choose(page, "cuts");
  const before = await getEvidence(page);
  await expect(board(page, "cut").locator("[data-cell]")).toHaveCount(12);
  await expect(explanation(page)).toHaveCount(0);
  await action(page, "check").press("Enter");
  await expect(feedback(page)).toHaveAttribute("data-result", "count");
  await pressCells(page, "cut", [1, 2, 3, 4, 5, 10]);
  await action(page, "check").press("Enter");
  await expect(feedback(page)).toHaveAttribute("data-result", "disconnected-both");
  await expect(board(page, "cut").locator("[data-edge]")).toHaveCount(0);
  await action(page, "reset").press("Enter");
  await pressCells(page, "cut", [1, 2, 3, 4, 5, 7]);
  await action(page, "check").press("Enter");
  await expect(feedback(page)).toHaveAttribute("data-result", "valid");
  await expect(board(page, "cut").locator("[data-edge]")).toHaveCount(7);
  await expect(explanation(page)).toHaveCount(0);
  await action(page, "why").press("Enter");
  await expect(explanation(page)).toBeVisible();
  await expect(explanation(page)).toContainText(/three unit edges/u);
  await action(page, "reset").press("Enter");
  await pressCells(page, "cut", [1, 2, 5, 6, 9, 10]);
  await action(page, "check").press("Enter");
  await expect(feedback(page)).toHaveAttribute("data-result", "valid");
  await expect(board(page, "cut").locator("[data-edge]")).toHaveCount(3);
  await expect(explanation(page)).toHaveCount(0);
  await action(page, "undo").press("Enter");
  await expect(cell(page, "cut", 10)).toHaveAttribute("aria-pressed", "false");
  expect(await getEvidence(page)).toEqual(before);
});

test("W25 plays an optimal reply and undoes a whole exchange even at a terminal turn", async ({ page }) => {
  await open(page);
  await choose(page, "game");
  const before = await getEvidence(page);
  const remaining = action(page, "remaining");
  const history = action(page, "history");
  await expect(remaining).toContainText(/\b11\b/u);
  await take(page, 1).press("Enter");
  await expect(remaining).toContainText(/\b8\b/u);
  await expect(history.locator("[data-actor]")).toHaveCount(2);
  await expect(history.locator("[data-actor]").last()).toContainText(/\b2\b/u);
  await action(page, "undo").press("Enter");
  await expect(remaining).toContainText(/\b11\b/u);
  await expect(history.locator("[data-actor]")).toHaveCount(0);
  await take(page, 3).press("Enter");
  await expect(remaining).toContainText(/\b6\b/u);
  await take(page, 2).press("Enter");
  await expect(remaining).toContainText(/\b3\b/u);
  await take(page, 3).press("Enter");
  await expect(remaining).toContainText(/\b0\b/u);
  await expect(history.locator("[data-actor]")).toHaveCount(5);
  await expect(explanation(page)).toHaveCount(0);
  await action(page, "undo").press("Enter");
  await expect(remaining).toContainText(/\b3\b/u);
  await expect(history.locator("[data-actor]")).toHaveCount(4);
  expect(await getEvidence(page)).toEqual(before);
});

test("W25 reaches a chosen tile goal by a detour, then preserves it for a retry", async ({ page }) => {
  await open(page);
  await choose(page, "tiles");
  const before = await getEvidence(page);
  await expect(board(page, "start").locator('[data-state="filled"]')).toHaveCount(5);
  await pressCells(page, "target", [2, 4, 5, 6, 9]);
  await action(page, "lock").press("Enter");
  await expect(board(page, "tiles")).toBeVisible();
  await pressCells(page, "tiles", [1, 3, 3, 2]);
  await expect(action(page, "moves")).toContainText(/\b2\b/u);
  await expect(cell(page, "tiles", 2)).toHaveAttribute("data-state", "filled");
  await expect(explanation(page)).toHaveCount(0);
  await action(page, "why").press("Enter");
  await expect(explanation(page)).toContainText(/\b1\b/u);
  await action(page, "undo").press("Enter");
  await expect(action(page, "moves")).toContainText(/\b1\b/u);
  await expect(explanation(page)).toHaveCount(0);
  await action(page, "retry").press("Enter");
  await expect(action(page, "moves")).toContainText(/\b0\b/u);
  await expect(cell(page, "target", 2)).toHaveAttribute("data-state", "filled");
  await expect(cell(page, "tiles", 1)).toHaveAttribute("data-state", "filled");
  await action(page, "edit-target").press("Enter");
  await expect(action(page, "lock")).toBeVisible();
  await expect(cell(page, "target", 2)).toHaveAttribute("aria-pressed", "true");
  expect(await getEvidence(page)).toEqual(before);
});

test("W25 restores each trial through view, language and page changes, and returns to the opener", async ({ page }) => {
  await open(page);
  await choose(page, "cuts");
  await pressCells(page, "cut", [1, 2, 5]);
  await choose(page, "game");
  await take(page, 1).press("Enter");
  await choose(page, "tiles");
  await pressCells(page, "target", [2, 4]);
  await choose(page, "cuts");
  await expect(board(page, "cut").locator('[aria-pressed="true"]')).toHaveCount(3);
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await expect(choice(page, "cuts")).toHaveAttribute("aria-current", "true");
  await expect(board(page, "cut").locator('[aria-pressed="true"]')).toHaveCount(3);
  await switchLanguage(page, "en", "uk");
  await choose(page, "game");
  await expect(action(page, "remaining")).toContainText(/\b8\b/u);
  await choose(page, "tiles");
  await expect(board(page, "target").locator('[aria-pressed="true"]')).toHaveCount(2);
  await page.locator("#library-creative-back").press("Enter");
  await expect(entry(page)).toBeFocused();
});

test.describe("W25 at 320 CSS px and 200% text", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 640 } });
  for (const locale of ["en", "uk", "ru"] as const) {
    test("keeps all three investigations reachable by touch in " + locale, async ({ page }) => {
      await open(page, locale);
      await page.addStyleTag({ content: "html {font-size:200% !important}" });
      for (const id of ["cuts", "game", "tiles"] as const) {
        await choice(page, id).tap();
        await expect(work(page, id)).toBeVisible();
        const primary = id === "cuts" ? cell(page, "cut", 1)
          : id === "game" ? take(page, 1) : cell(page, "target", 2);
        const bounds = await primary.boundingBox();
        expect(bounds?.width).toBeGreaterThanOrEqual(44);
        expect(bounds?.height).toBeGreaterThanOrEqual(44);
        await primary.tap();
        if (id === "game") await expect(action(page, "remaining")).toContainText(/\b8\b/u);
        else await expect(primary).toHaveAttribute("aria-pressed", "true");
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      }
    });
  }
});
