import { expect, test, type Page } from "@playwright/test";
import { openPuzzles, puzzleNode as node, puzzlePress as press } from "./puzzle-controls";
import { checkLayout, getEvidence, ready, switchLanguage } from "./workshop-controls";

const caseOne = ["ada-window", "ada-shelf", "ada-door", "taras-window", "taras-shelf", "taras-door",
  "mira-window", "mira-shelf", "mira-door"].map(id => "logic-cell-" + id);
const firstColumnNames = {
  en: ["Window", "Shelf", "Door"],
  uk: ["Вікно", "Полиця", "Двері"],
  ru: ["Окно", "Полка", "Дверь"],
} as const;
const directions = ["en", "uk", "en", "ru", "uk", "ru", "en"] as const;
const topic = (page: Page) => press(page, "puzzles-topic-logic-grid");
const cell = (page: Page, row: string, column: string) => node(page, "logic-cell-" + row + "-" + column);
const result = (page: Page, value: string) => expect(node(page, "logic-feedback")).toHaveAttribute("data-result", value);
const worked = (page: Page) => node(page, "logic-worked");

test.use({ viewport: { width: 360, height: 744 }, hasTouch: true, reducedMotion: "reduce" });

test("D31 cycles the same editable cell and detects row conflict, column conflict and a clue violation", async ({ page }) => {
  await openPuzzles(page, "en");
  await topic(page);
  await expect(worked(page)).toBeHidden();
  const adaDoor = cell(page, "ada", "door");
  await expect(adaDoor).toHaveAttribute("data-mark", "unknown");
  const unknownName = await adaDoor.getAttribute("aria-label");
  await adaDoor.press("Space");
  await expect(adaDoor).toHaveAttribute("data-mark", "yes");
  expect(await adaDoor.getAttribute("aria-label")).not.toBe(unknownName);
  await adaDoor.tap();
  await expect(adaDoor).toHaveAttribute("data-mark", "no");
  await adaDoor.press("Enter");
  await expect(adaDoor).toHaveAttribute("data-mark", "unknown");
  await press(page, "logic-check");
  await result(page, "incomplete");
  await expect(worked(page)).toBeHidden();

  await adaDoor.press("Space");
  const adaWindow = cell(page, "ada", "window");
  await adaWindow.press("Space");
  await press(page, "logic-check");
  await result(page, "conflict");
  await adaWindow.press("Space");
  await adaWindow.press("Space");
  const tarasDoor = cell(page, "taras", "door");
  await tarasDoor.press("Space");
  await press(page, "logic-check");
  await result(page, "conflict");
  await tarasDoor.press("Space");
  await tarasDoor.press("Space");
  await cell(page, "taras", "shelf").press("Space");
  const miraWindow = cell(page, "mira", "window");
  await miraWindow.press("Space");
  await press(page, "logic-check");
  await result(page, "clue");
  await expect(worked(page)).toBeHidden();

  await press(page, "logic-hint");
  await expect(node(page, "logic-hint-1")).toBeVisible();
  await expect(worked(page)).toBeHidden();
  await press(page, "logic-hint");
  await expect(node(page, "logic-hint-2")).toBeVisible();
  await expect(worked(page)).toBeHidden();
  await miraWindow.press("Space");
  await adaDoor.press("Space");
  await adaWindow.press("Space");
  await cell(page, "mira", "door").press("Space");
  await expect(cell(page, "taras", "window")).toHaveAttribute("data-mark", "unknown");
  await press(page, "logic-check");
  await result(page, "complete");
  await expect(worked(page)).toBeVisible();
  await press(page, "logic-restart");
  await press(page, "logic-restart-confirm");
  await expect(cell(page, "ada", "window")).toBeFocused();
  await expect(worked(page)).toBeHidden();
  await expect(cell(page, "ada", "window")).toHaveAttribute("data-mark", "unknown");
});

test("D31 saves marks and help by case and keeps assessed evidence across all six language switch directions", async ({ page }) => {
  await openPuzzles(page, "en");
  const evidence = await getEvidence(page);
  await topic(page);
  await press(page, "puzzles-next");
  const ninaBlue = cell(page, "nina", "blue");
  const leoGold = cell(page, "leo", "gold");
  await ninaBlue.press("Space");
  await ninaBlue.press("Space");
  await leoGold.tap();
  await press(page, "logic-hint");
  for (const [index, locale] of directions.entries()) {
    if (index > 0) await switchLanguage(page, directions[index - 1], locale);
    await ready(page);
    await expect(ninaBlue).toHaveAttribute("data-mark", "no");
    await expect(leoGold).toHaveAttribute("data-mark", "yes");
    await expect(node(page, "logic-hint-1")).toBeVisible();
  }
  await press(page, "puzzles-topic-combinations");
  await expect(node(page, "pairs-first")).toBeVisible();
  await topic(page);
  await expect(leoGold).toHaveAttribute("data-mark", "yes");
  await press(page, "puzzles-next");
  await expect(cell(page, "ivan", "water")).toHaveAttribute("data-mark", "unknown");
  await press(page, "puzzles-previous");
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await expect(ninaBlue).toHaveAttribute("data-mark", "no");
  await expect(leoGold).toHaveAttribute("data-mark", "yes");
  await press(page, "logic-show");
  await result(page, "revealed");
  await expect(worked(page)).toBeVisible();
  expect(await getEvidence(page)).toEqual(evidence);
});

for (const locale of ["en", "uk", "ru"] as const) {
  test(`D31 ${locale} cell targets and keyboard order work at all four sizes`, async ({ page }, testInfo) => {
    await openPuzzles(page, locale);
    await topic(page);
    await checkLayout(page, [...caseOne, "logic-check", "logic-hint", "logic-show"]);
    await page.setViewportSize({ width: 944, height: 720 });
    await page.screenshot({ path: testInfo.outputPath("logic-944.png"), fullPage: true });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    const key = page.locator(".logic-column-key");
    const table = page.locator(".logic-grid");
    await expect(key).toBeVisible();
    for (const name of firstColumnNames[locale]) {
      await expect(key.getByText(name)).toBeVisible();
      await expect(table.getByRole("columnheader", { name, exact: true })).toHaveCount(1);
    }
    const panel = await page.locator(".logic-puzzle").boundingBox();
    const grid = await table.boundingBox();
    expect(panel).not.toBeNull();
    expect(grid).not.toBeNull();
    expect(grid!.x).toBeGreaterThanOrEqual(panel!.x);
    expect(grid!.x + grid!.width).toBeLessThanOrEqual(panel!.x + panel!.width);
    await node(page, caseOne[0]).press("Tab");
    await expect(node(page, caseOne[1])).toBeFocused();
    expect(await node(page, caseOne[1]).evaluate(el => el.matches(":focus-visible"))).toBe(true);
    await page.keyboard.press("Space");
    await expect(node(page, caseOne[1])).toHaveAttribute("data-mark", "yes");
    await node(page, "logic-show").tap();
    await result(page, "revealed");
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.screenshot({ path: testInfo.outputPath("logic-worked-320-200.png"), fullPage: true });
    if (locale === "ru") {
      await press(page, "puzzles-next");
      await press(page, "puzzles-next");
      await expect(cell(page, "ivan", "water")).toBeVisible();
      for (const name of ["Полить", "Посадить", "Подписать"]) {
        await expect(key.getByText(name)).toBeVisible();
        await expect(table.getByRole("columnheader", { name, exact: true })).toHaveCount(1);
      }
      const garden = await page.locator(".logic-puzzle").boundingBox();
      const gardenGrid = await table.boundingBox();
      expect(gardenGrid!.x + gardenGrid!.width).toBeLessThanOrEqual(garden!.x + garden!.width);
      const gardenCells = await table.locator("button").evaluateAll(buttons =>
        buttons.map(button => {
          const { width, height } = button.getBoundingClientRect();
          return [width, height];
        }));
      expect(gardenCells).toHaveLength(9);
      expect(gardenCells.every(([width, height]) => width >= 44 && height >= 44)).toBe(true);
      await page.screenshot({ path: testInfo.outputPath("logic-ru-garden-320-200.png"), fullPage: true });
    }
  });
}
