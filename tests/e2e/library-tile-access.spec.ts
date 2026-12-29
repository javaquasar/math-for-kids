import { existsSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import { libraryModelWords } from "../../src/content/library-model-copy";
import { startLocale } from "./puzzle-controls";
import { ready } from "./workshop-controls";

const start = ["■", "□", "□", "■", "■", "■", "□", "□", "■"];
const target = ["□", "■", "□", "■", "■", "■", "□", "■", "□"];
const descriptions = {
  en: "Two boards, each with three rows and three columns. At the start the middle row, top left and bottom right are filled. In the target the middle row, top middle and bottom middle are filled.",
  uk: "Дві дошки 3 на 3. Спочатку заповнені середній ряд, верхня ліва та нижня права клітинки. На зразку заповнені середній ряд і середні клітинки верхнього та нижнього рядів.",
  ru: "Две доски 3 на 3. В начале заполнены средний ряд, верхняя левая и нижняя правая клетки. На образце заполнены средний ряд и средние клетки верхнего и нижнего рядов.",
};

const original = (page: Page) => page.locator("details.library-model-original");
const answer = (page: Page) => page.locator("#library-answer");
const moveCount = (page: Page) => page.locator("#library-move-count");

async function expectOriginal(figure: Locator) {
  await expect(figure).toBeVisible();
  const boards = figure.locator(".library-figure-grid");
  await expect(boards).toHaveCount(2);
  await expect(boards.nth(0).locator("[data-cell]")).toHaveText(start);
  await expect(boards.nth(1).locator("[data-cell]")).toHaveText(target);
  await expect(figure.locator(".library-tile-move > span")).toHaveText("→");
}

async function expectCompactMarks(page: Page, figure: Locator, scale: number) {
  await expect(page.locator("html")).toHaveCSS("font-size", scale === 100 ? "16px" : "32px");
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.evaluate(() => document.fonts.ready);
  const shapes = await figure.locator("[data-cell]").evaluateAll(cells => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Missing browser canvas");
    context.textAlign = "center";
    context.textBaseline = "middle";
    return cells.map(cell => {
      const css = getComputedStyle(cell);
      const rect = cell.getBoundingClientRect();
      const mark = cell.textContent ?? "";
      context.font = css.fontWeight + " " + css.fontSize + " " + css.fontFamily;
      const ink = context.measureText(mark);
      const innerWidth = rect.width - parseFloat(css.borderLeftWidth) - parseFloat(css.borderRightWidth);
      const innerHeight = rect.height - parseFloat(css.borderTopWidth) - parseFloat(css.borderBottomWidth);
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.fillText(mark, 32, 32);
      return {
        mark,
        clearX: innerWidth - ink.actualBoundingBoxLeft - ink.actualBoundingBoxRight,
        clearY: innerHeight - ink.actualBoundingBoxAscent - ink.actualBoundingBoxDescent,
        inkAtCenter: context.getImageData(32, 32, 1, 1).data[3],
      };
    });
  });
  for (const shape of shapes) {
    // At least two CSS pixels of space on either side prevent the white tile mark merging with its edge.
    expect(shape.clearX, "horizontal ink clearance for " + shape.mark).toBeGreaterThanOrEqual(4);
    expect(shape.clearY, "vertical ink clearance for " + shape.mark).toBeGreaterThanOrEqual(4);
    if (shape.mark === "■") expect(shape.inkAtCenter).toBeGreaterThan(0);
    else expect(shape.inkAtCenter).toBe(0);
  }
  const grids = figure.locator(".library-figure-grid");
  const first = await grids.nth(0).boundingBox();
  const second = await grids.nth(1).boundingBox();
  expect(second!.x).toBeGreaterThan(first!.x + first!.width);
  expect(second!.y).toBeCloseTo(first!.y, 0);
}

test.skip(!existsSync("content/library.json"), "The optional problem library is absent.");
test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 680 }, reducedMotion: "reduce" });

for (const locale of ["en", "uk", "ru"] as const) {
  test("W48 M102 original stays legible and independent of a saved move in " + locale, async ({ page }) => {
    await startLocale(page, locale);
    await page.goto("practice/library/");
    await ready(page);
    await page.locator("#library-search").fill("M102");
    await page.locator("#library-item-M102").press("Enter");
    await expect(page.locator("#library-question")).toHaveText(libraryWords(locale).problem + " M102");
    await expect(page.locator("#library-question")).toBeFocused();
    const copy = libraryModelWords(locale);
    const summary = original(page).locator("summary");
    await expect(summary).toHaveText(copy.original);
    await summary.press("Enter");
    await expect(summary).toBeFocused();
    const figure = original(page).getByRole("img", { name: descriptions[locale], exact: true });
    await expectOriginal(figure);
    await expectCompactMarks(page, figure, 100);

    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await expectCompactMarks(page, figure, 200);
    const editable = page.getByRole("group", { name: copy.start, exact: true });
    const targetBoard = page.getByRole("group", { name: copy.target, exact: true });
    await expect(targetBoard.locator('[data-state="filled"]')).toHaveCount(5);
    const cells = editable.locator("button[data-row][data-column]");
    await expect(cells).toHaveCount(9);
    for (const control of [...await cells.all(), summary,
      page.getByRole("button", { name: copy.undo, exact: true }),
      page.getByRole("button", { name: copy.reset, exact: true }),
    ]) {
      const bounds = await control.boundingBox();
      expect(bounds?.width).toBeGreaterThanOrEqual(44);
      expect(bounds?.height).toBeGreaterThanOrEqual(44);
    }

    const from = cells.nth(0);
    const to = cells.nth(2);
    await from.press("Space");
    await expect(from).toBeFocused();
    await expect(from).toHaveAccessibleName(copy.position(1, 1) + ", " + copy.filled + ", " + copy.selected);
    await to.press("Space");
    await expect(to).toBeFocused();
    await expect(to).toHaveAccessibleName(copy.position(1, 3) + ", " + copy.filled);
    await expect(from).toHaveAccessibleName(copy.position(1, 1) + ", " + copy.empty);
    await expect(moveCount(page)).toHaveText(copy.moveCount(1));
    await expect(answer(page)).toHaveValue("");
    await expectOriginal(figure);
    await expectCompactMarks(page, figure, 200);

    await page.setViewportSize({ width: 640, height: 800 });
    await expectOriginal(figure);
    await expect(moveCount(page)).toHaveText(copy.moveCount(1));
    await page.setViewportSize({ width: 320, height: 680 });
    await expectOriginal(figure);
    await expectCompactMarks(page, figure, 200);
    await ready(page);
    await page.reload();
    await ready(page);
    await expect(moveCount(page)).toHaveText(copy.moveCount(1));
    await expect(to).toHaveAttribute("data-state", "filled");
    await expect(from).toHaveAttribute("data-state", "empty");
    await summary.press("Enter");
    await expectOriginal(figure);
    await expectCompactMarks(page, figure, 100);
    await expect(page.locator("#library-solution-heading")).toHaveCount(0);
  });
}
