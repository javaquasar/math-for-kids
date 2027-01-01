import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";
import { restartProblem } from "./library-restart-controls";

const toggle = (page: Page) => page.locator("#library-jumps-toggle");
const panel = (page: Page) => page.locator("#library-jumps");
const add = (page: Page, length: number) => page.locator("#library-jump-add-" + length);
const remove = (page: Page, length: number) => page.locator("#library-jump-remove-" + length);
const status = (page: Page) => page.locator("#library-jumps-status");
const stops = (page: Page) => page.locator("#library-jumps-stops");
const answer = (page: Page) => page.locator("#library-answer");
const arcs = (page: Page) => panel(page).locator("svg path[data-jump-length]");

async function enter(page: Page, locale: Locale) {
  await startLocale(page, locale);
  await page.goto("practice/library/");
  await ready(page);
  await page.locator("#library-search").fill("M107");
  await page.locator("#library-item-M107").press("Enter");
  await expect(page.locator("#library-question")).toBeFocused();
  await expect(answer(page)).toBeVisible();
  await expect(toggle(page)).toHaveAttribute("aria-expanded", "false");
  await expect(panel(page)).toHaveCount(0);
}

async function pressAdd(page: Page, lengths: number[]) {
  for (const length of lengths) await add(page, length).press("Enter");
}

test.skip(!existsSync("content/library.json"), "The optional problem library is absent.");
test.use({ reducedMotion: "reduce" });

test("W47 M107 can be answered without opening the optional model", async ({ page }) => {
  await enter(page, "en");
  await expect(page.locator(".library-problem-text")).toContainText("exactly 10 spaces");
  await expect(page.locator(".library-case").getByRole("img")).toHaveCount(0);
  await answer(page).fill("4");
  await page.getByRole("button", { name: "Check answer", exact: true }).press("Enter");
  await expect(page.locator("#library-feedback")).toHaveAttribute("data-result", "correct");
  await expect(page.locator("#library-solution-heading")).toBeFocused();
  await expect(panel(page)).toHaveCount(0);
});

test("W47 M107 shows canonical arcs and target coincidence while keeping a separate saved answer", async ({ page }) => {
  await enter(page, "en");
  const evidence = await getEvidence(page);
  await answer(page).fill("8");
  await page.getByRole("button", { name: "Check answer", exact: true }).press("Enter");
  await toggle(page).press("Enter");
  await expect(toggle(page)).toBeFocused();
  await expect(status(page)).toHaveAttribute("data-distance", "0");
  await expect(remove(page, 4)).toHaveAttribute("aria-disabled", "true");
  await pressAdd(page, [2, 4, 4]);
  await expect(add(page, 4)).toHaveAttribute("aria-disabled", "true");
  await expect(status(page)).toHaveAttribute("data-distance", "10");
  await expect(status(page)).toHaveAttribute("data-relation", "at");
  await expect(status(page)).toHaveText("Distance 10 Target 10 At the target. Stops 0, 4, 8, 10");
  expect(await arcs(page).evaluateAll(paths => paths.map(path => [
    path.getAttribute("data-jump-length"), path.getAttribute("data-from"), path.getAttribute("data-to"),
  ]))).toEqual([["4", "0", "4"], ["4", "4", "8"], ["2", "8", "10"]]);
  await expect(answer(page)).toHaveValue("8");
  await expect(page.locator("#library-feedback")).toHaveAttribute("data-result", "incorrect");
  await expect(page.locator("#library-solution-heading")).toHaveCount(0);

  await pressAdd(page, [2, 1, 1, 2]);
  await expect(status(page)).toHaveAttribute("data-distance", "16");
  await expect(status(page)).toHaveAttribute("data-relation", "above");
  await expect(add(page, 1)).toHaveAttribute("aria-disabled", "true");
  await expect(add(page, 2)).toHaveAttribute("aria-disabled", "true");
  await ready(page);
  await page.reload();
  await ready(page);
  await expect(toggle(page)).toHaveAttribute("aria-expanded", "true");
  await expect(status(page)).toHaveAttribute("data-distance", "16");

  await switchLanguage(page, "en", "uk");
  await expect(add(page, 2)).toHaveAccessibleName("Додати стрибок довжиною 2");
  await expect(status(page)).toHaveText("Відстань 16 Ціль 10 Далі за ціль. Зупинки 0, 4, 8, 10, 12, 14, 15, 16");
  await page.locator("#library-jumps-undo").press("Enter");
  await expect(status(page)).toHaveAttribute("data-distance", "14");
  await page.locator("#library-jumps-reset").press("Enter");
  await expect(status(page)).toHaveAttribute("data-distance", "0");
  await expect(arcs(page)).toHaveCount(0);
  await expect(page.locator("#library-jumps-undo")).toHaveAttribute("aria-disabled", "true");
  await expect(answer(page)).toHaveValue("8");
  await pressAdd(page, [1]);
  await page.getByRole("button", { name: "Показати розв’язок", exact: true }).press("Enter");
  await restartProblem(page, "confirm");
  await expect(page.locator("#library-question")).toBeFocused();
  await expect(toggle(page)).toHaveAttribute("aria-expanded", "false");
  await expect(answer(page)).toHaveValue("");
  await toggle(page).press("Enter");
  await expect(status(page)).toHaveAttribute("data-distance", "0");
  expect(await getEvidence(page)).toEqual(evidence);
});

test("W47 M107 reads the stop at the target before an overshoot, then updates on undo and language change", async ({ page }) => {
  await enter(page, "en");
  await toggle(page).press("Enter");
  await expect(stops(page)).toHaveText("Stops 0");
  await pressAdd(page, [2, 1, 4, 2, 2]);
  await expect(stops(page)).toBeVisible();
  await expect(stops(page)).toHaveText("Stops 0, 4, 6, 8, 10, 11");
  await expect(status(page)).toHaveAttribute("data-relation", "above");
  expect(await status(page).ariaSnapshot()).toMatch(/Stops[\s\S]*0, 4, 6, 8, 10, 11/u);

  await page.locator("#library-jumps-undo").press("Enter");
  await expect(stops(page)).toHaveText("Stops 0, 4, 6, 8, 9");
  await expect(status(page)).toHaveAttribute("data-relation", "below");
  await ready(page);
  await switchLanguage(page, "en", "ru");
  await expect(stops(page)).toHaveText("Остановки 0, 4, 6, 8, 9");
  await expect(answer(page)).toHaveValue("");
});

test.describe("W47 M107 compact number line", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 680 } });
  for (const locale of ["en", "uk", "ru"] as const) {
    test("touch, readable controls and contained SVG in " + locale, async ({ page }) => {
      await enter(page, locale);
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      await toggle(page).tap();
      await add(page, 1).tap();
      await add(page, 4).tap();
      await expect(status(page)).toHaveAttribute("data-distance", "5");
      await expect(status(page)).toHaveAttribute("data-relation", "below");
      await expect(arcs(page)).toHaveCount(2);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      for (const control of await panel(page).getByRole("button").all()) {
        const box = await control.boundingBox();
        expect(box?.width).toBeGreaterThanOrEqual(44);
        expect(box?.height).toBeGreaterThanOrEqual(44);
      }
      const drawing = await panel(page).locator("svg").boundingBox();
      expect(drawing!.x).toBeGreaterThanOrEqual(0);
      expect(drawing!.x + drawing!.width).toBeLessThanOrEqual(320);
    });
  }
});
