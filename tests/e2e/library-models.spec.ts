import { existsSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage } from "./workshop-controls";
import { restartButton, restartProblem } from "./library-restart-controls";

type Cell = readonly [number, number];
const mosaicLayouts: readonly Cell[][] = [
  [[1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [2, 1], [2, 2], [2, 3], [3, 1], [3, 4], [4, 1]],
  [[1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [2, 1], [2, 2], [2, 4], [3, 1], [3, 3], [4, 1]],
  [[1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [2, 1], [2, 3], [2, 4], [3, 1], [3, 2], [4, 1]],
];
const lightsLayouts: readonly Cell[][] = [
  [[1, 2], [1, 3], [2, 1]],
  [[1, 2], [1, 4], [2, 1], [3, 1]],
  [[1, 2], [2, 1], [3, 2]],
];
const model = (page: Page) => page.locator("[data-library-model]");
const cell = (board: Locator, row: number, column: number) =>
  board.locator(`button[data-row="${row}"][data-column="${column}"]`);
const filled = (board: Locator) => board.locator('button[data-state="filled"]');
const saved = (board: Locator) => board.locator("button[data-layout]");
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const question = (page: Page) => page.locator("#library-question");
const moveCount = (page: Page) => page.locator("#library-move-count");
const answer = (page: Page) => page.locator("#library-answer");
const workedSolution = (page: Page) => page.locator("#library-solution-heading");
const checkLayout = (page: Page) => button(page, "Check and save layout").press("Enter");
const boardFeedback = (page: Page, kind: string) =>
  expect(page.locator("#library-model-feedback")).toHaveAttribute("data-result", kind);

async function openLibrary(page: Page) {
  await startLocale(page, "en");
  expect((await page.goto("practice/library/"))?.status()).toBe(200);
  await expect(page.locator("#library-search")).toBeVisible();
  await ready(page);
}

async function openCase(page: Page, id: string, operation: "mosaic" | "lights" | "moves") {
  await page.locator("#library-search").fill(id);
  await page.locator("#library-item-" + id).press("Enter");
  await expect(question(page)).toHaveText("Problem " + id);
  await expect(question(page)).toBeFocused();
  await expect(model(page)).toHaveAttribute("data-library-model", operation);
  await expect(workedSolution(page)).toHaveCount(0);
  await expect(page.locator("#library-hint")).toHaveCount(0);
}

async function toggleLayout(board: Locator, positions: readonly Cell[]) {
  for (const [row, column] of positions) await cell(board, row, column).press("Space");
}

async function screenshot(page: Page, name: string) {
  if (process.env.W16_SCREENSHOTS) await page.screenshot({
    path: join(process.env.W16_SCREENSHOTS, name),
    fullPage: true,
  });
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The optional problem library is absent.");

test("The library discovers six interactive cases and can clear and restore catalogue focus", async ({ page }) => {
  await openLibrary(page);
  const search = page.locator("#library-search");
  await expect(page.locator(".library-count")).toHaveText("Found 123");
  await page.getByRole("combobox", { name: "Activity", exact: true }).selectOption("interactive");
  await expect(page.locator(".library-count")).toHaveText("Found 6");
  for (const id of ["M071", "M079", "M102", "M104", "M107", "M113"]) {
    await expect(page.locator("#library-item-" + id).getByText("Boards and visual models", { exact: true })).toBeVisible();
  }
  const pictures = page.getByRole("combobox", { name: "Illustrations", exact: true });
  await pictures.selectOption("without");
  await expect(page.locator(".library-count")).toHaveText("Found 1");
  await expect(page.locator("#library-item-M107")).toBeVisible();
  await pictures.selectOption("with");
  await expect(page.locator(".library-count")).toHaveText("Found 5");
  await pictures.selectOption("");
  await page.getByRole("combobox", { name: "Topic", exact: true }).selectOption("geometry");
  await expect(page.locator(".library-count")).toHaveText("Found 2");
  await expect(page.locator("#library-item-M102")).toBeVisible();
  await expect(page.locator("#library-item-M113")).toBeVisible();
  await search.fill("M115");
  await expect(page.locator(".library-results")).toHaveCount(0);
  await button(page, "Clear filters").press("Enter");
  await expect(search).toBeFocused();
  await expect(page.locator(".library-count")).toHaveText("Found 123");
  await search.fill("M115");
  await page.locator("#library-item-M115").press("Enter");
  await expect(question(page)).toHaveText("Problem M115");
  await expect(model(page)).toHaveCount(0);
  await expect(answer(page)).toBeVisible();
});

test("W16 mosaic rejects an incomplete layout, records three different ones and deduplicates working marks", async ({ page }) => {
  await openLibrary(page);
  await openCase(page, "M071", "mosaic");
  const board = model(page);
  await expect(board.locator("button[data-row][data-column]")).toHaveCount(20);
  await cell(board, 1, 1).focus();
  await page.keyboard.press("Tab");
  await expect(cell(board, 1, 2)).toBeFocused();
  await checkLayout(page);
  await boardFeedback(page, "invalid");
  await expect(saved(board)).toHaveCount(0);
  await toggleLayout(board, mosaicLayouts[0]);
  await expect(filled(board)).toHaveCount(11);
  await checkLayout(page);
  await boardFeedback(page, "saved");
  await expect(saved(board)).toHaveCount(1);
  await screenshot(page, "M071-en-desktop.png");
  await button(page, "Mark off").press("Enter");
  await cell(board, 4, 5).press("Space");
  await expect(cell(board, 4, 5)).toHaveAttribute("data-state", "marked");
  await checkLayout(page);
  await boardFeedback(page, "duplicate");
  await expect(saved(board)).toHaveCount(1);
  await button(page, "Shade cells").press("Enter");

  for (const [index, layout] of mosaicLayouts.entries()) {
    if (!index) continue;
    await button(page, "Reset board").press("Enter");
    await expect(filled(board)).toHaveCount(0);
    await expect(saved(board)).toHaveCount(index);
    await toggleLayout(board, layout);
    await checkLayout(page);
    await expect(saved(board)).toHaveCount(index + 1);
  }
  await button(page, "Open layout 1").press("Enter");
  await boardFeedback(page, "opened");
  await expect(cell(board, 2, 3)).toHaveAttribute("data-state", "filled");
  await expect(cell(board, 2, 4)).toHaveAttribute("data-state", "empty");
  await expect(answer(page)).toHaveValue("");
  await expect(workedSolution(page)).toHaveCount(0);
  await answer(page).fill("3");
  await button(page, "Check answer").press("Enter");
  await expect(page.locator("#library-feedback")).toHaveAttribute("data-result", "correct");
  await expect(workedSolution(page)).toBeFocused();
  await expect(restartButton(page)).toHaveAccessibleDescription("Trying again clears this board and its saved layouts.");
  await restartProblem(page, "confirm");
  await expect(filled(board)).toHaveCount(0);
  await expect(saved(board)).toHaveCount(0);
  await expect(answer(page)).toHaveValue("");
});

test("W16 lamps enforce numbered and zero clues, preserve separate drafts and find three layouts", async ({ page }) => {
  await openLibrary(page);
  const priorEvidence = await getEvidence(page);
  await openCase(page, "M079", "lights");
  const board = model(page);
  await expect(board.locator("button[data-row][data-column]")).toHaveCount(8);
  for (const [row, column] of [[1, 1], [2, 2], [2, 3], [3, 4]]) {
    await expect(cell(board, row, column)).toHaveCount(0);
  }
  await toggleLayout(board, [[1, 2], [2, 1], [3, 3]]);
  await checkLayout(page);
  await boardFeedback(page, "invalid");
  await expect(saved(board)).toHaveCount(0);
  await cell(board, 3, 3).press("Space");
  await cell(board, 1, 3).press("Space");
  await checkLayout(page);
  await boardFeedback(page, "saved");
  await expect(saved(board)).toHaveCount(1);
  await answer(page).fill("2");
  await button(page, "Back to the list").press("Enter");
  await openCase(page, "M071", "mosaic");
  await expect(filled(board)).toHaveCount(0);
  await cell(board, 2, 5).press("Space");
  await button(page, "Back to the list").press("Enter");
  await openCase(page, "M079", "lights");
  await expect(filled(board)).toHaveCount(3);
  await expect(saved(board)).toHaveCount(1);
  await expect(answer(page)).toHaveValue("2");
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await expect(question(page)).toHaveText("Problem M079");
  await expect(filled(board)).toHaveCount(3);
  await expect(saved(board)).toHaveCount(1);
  await expect(answer(page)).toHaveValue("2");

  await switchLanguage(page, "en", "uk");
  await expect(question(page)).toHaveText("Задача M079");
  await expect(filled(board)).toHaveCount(3);
  await expect(saved(board)).toHaveCount(1);
  await expect(answer(page)).toHaveValue("2");
  await screenshot(page, "M079-uk-desktop.png");
  await switchLanguage(page, "uk", "ru");
  await expect(question(page)).toHaveText("Задача M079");
  await expect(filled(board)).toHaveCount(3);
  await expect(saved(board)).toHaveCount(1);
  await screenshot(page, "M079-ru-desktop.png");
  await switchLanguage(page, "ru", "en");

  for (const [index, layout] of lightsLayouts.entries()) {
    if (!index) continue;
    await button(page, "Reset board").press("Enter");
    await expect(answer(page)).toHaveValue("2");
    await toggleLayout(board, layout);
    await checkLayout(page);
    await expect(saved(board)).toHaveCount(index + 1);
  }
  await expect(answer(page)).toHaveValue("2");
  await expect(workedSolution(page)).toHaveCount(0);
  await screenshot(page, "M079-en-desktop.png");
  await button(page, "Back to the list").press("Enter");
  await openCase(page, "M071", "mosaic");
  await expect(cell(board, 2, 5)).toHaveAttribute("data-state", "filled");
  await expect(answer(page)).toHaveValue("");
  expect(await getEvidence(page)).toEqual(priorEvidence);
});

test("W16 mosaic localizes exclusion controls and keeps the mark across languages", async ({ page }) => {
  await openLibrary(page);
  await openCase(page, "M071", "mosaic");
  await switchLanguage(page, "en", "uk");
  await button(page, "Закреслити клітинку").press("Enter");
  const marked = cell(model(page), 4, 5);
  await marked.press("Space");
  await expect(marked).toHaveAttribute("data-state", "marked");
  await switchLanguage(page, "uk", "ru");
  await expect(button(page, "Зачеркнуть клетку")).toHaveAttribute("aria-pressed", "true");
  await expect(marked).toHaveAttribute("data-state", "marked");
});

test("W16 identifies a pending board save and can retry a failed write without duplicating a valid layout", async ({ page }) => {
  await openLibrary(page);
  await openCase(page, "M071", "mosaic");
  const board = model(page);
  await toggleLayout(board, mosaicLayouts[0]);
  await ready(page);
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      const request = put.apply(this, args);
      if (this.name !== "state" || args[0]?.id !== "profile") return request;
      IDBObjectStore.prototype.put = put;
      const transaction = this.transaction;
      const store = transaction.objectStore("state");
      function keepOpen() {
        if (sessionStorage.getItem("w16-abort-write")) transaction.abort();
        else store.get("profile").addEventListener("success", keepOpen, { once: true });
      }
      request.addEventListener("success", () => {
        sessionStorage.setItem("w16-held-write", "yes");
        keepOpen();
      }, { once: true });
      return request;
    };
  });
  try {
    await checkLayout(page);
    await page.waitForFunction(() => sessionStorage.getItem("w16-held-write") === "yes");
    await expect(page.locator('[data-save-state="saving"]')).toBeVisible();
    await expect(page.locator("#save-working")).toContainText(/saving/i);
    await expect(page.locator("#library-model-feedback")).toContainText("Valid layout. Added to your list.");
    await expect(saved(board)).toHaveCount(1);
  } finally {
    await page.evaluate(() => sessionStorage.setItem("w16-abort-write", "yes"));
  }
  await expect(page.locator('[data-save-state="draftFailed"]')).toBeVisible();
  await expect(saved(board)).toHaveCount(1);
  await page.locator("#retry-save").press("Enter");
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await expect(question(page)).toHaveText("Problem M071");
  await expect(saved(board)).toHaveCount(1);
  await expect(filled(board)).toHaveCount(11);
  await expect(workedSolution(page)).toHaveCount(0);
});

test("W16 moves use select and place, support undo and reset, and never grade an achieved target as a minimum", async ({ page }) => {
  await openLibrary(page);
  await openCase(page, "M102", "moves");
  const board = model(page);
  const move = async (from: Cell, to: Cell) => {
    await cell(board, ...from).press("Space");
    await expect(cell(board, ...from)).toHaveAttribute("aria-pressed", "true");
    await cell(board, ...to).press("Space");
  };
  await expect(board.locator("button[data-row][data-column]")).toHaveCount(9);
  await expect(board.locator('[data-board="editable"]')).toBeVisible();
  await expect(board.locator('[data-board="target"]')).toBeVisible();
  await expect(moveCount(page)).toContainText("0");
  await expect(button(page, "Undo")).toBeDisabled();
  await cell(board, 1, 1).press("Space");
  await expect(cell(board, 1, 1)).toHaveAttribute("aria-pressed", "true");
  await cell(board, 1, 1).press("Space");
  await expect(cell(board, 1, 1)).toHaveAttribute("aria-pressed", "false");
  await expect(moveCount(page)).toContainText("0");
  await move([1, 1], [1, 3]);
  await expect(moveCount(page)).toContainText("1");
  await expect(cell(board, 1, 1)).toHaveAttribute("data-state", "empty");
  await expect(cell(board, 1, 3)).toHaveAttribute("data-state", "filled");
  await button(page, "Undo").press("Enter");
  await expect(moveCount(page)).toContainText("0");
  await expect(cell(board, 1, 1)).toHaveAttribute("data-state", "filled");
  await expect(cell(board, 1, 3)).toHaveAttribute("data-state", "empty");
  await move([1, 1], [1, 3]);
  await move([1, 3], [1, 2]);
  await move([3, 3], [3, 2]);
  await expect(moveCount(page)).toContainText("3");
  await boardFeedback(page, "target");
  await expect(cell(board, 1, 2)).toHaveAttribute("data-state", "filled");
  await expect(cell(board, 3, 2)).toHaveAttribute("data-state", "filled");
  await expect(answer(page)).toHaveValue("");
  await expect(workedSolution(page)).toHaveCount(0);
  await screenshot(page, "M102-en-desktop.png");
  await answer(page).fill("3");
  await button(page, "Check answer").press("Enter");
  await expect(page.locator("#library-feedback")).toHaveAttribute("data-result", "incorrect");
  await button(page, "Reset board").press("Enter");
  await expect(moveCount(page)).toContainText("0");
  await expect(answer(page)).toHaveValue("3");
  await expect(cell(board, 1, 1)).toHaveAttribute("data-state", "filled");
  await expect(cell(board, 3, 3)).toHaveAttribute("data-state", "filled");
});

test("W16 revised explanations make their reasoning visible without a hint in each edition", async ({ page }) => {
  await openLibrary(page);
  const languages = {
    en: { show: "Show solution", back: "Back to the list", hint: "Show hint",
      sensorPrompt: "including a new one", rectangleHint: "joining equal edges" },
    uk: { show: "Показати розв’язок", back: "Назад до списку", hint: "Показати підказку",
      sensorPrompt: "новий з кожним наявним", rectangleHint: "з’єднуючи рівні сторони" },
    ru: { show: "Показать решение", back: "Назад к списку", hint: "Показать подсказку",
      sensorPrompt: "новый с каждым из имеющихся", rectangleHint: "соединяя равные стороны" },
  };
  const cases = [
    { id: "M009", steps: ["10 × 9 ÷ 2 = 45", "45 + 10 = 55"] },
    { id: "M100", steps: ["2", "8 × 2 = 16"] },
    { id: "M102", steps: ["2"], reasons: [/at least two/, /хоча б два/, /хотя бы два/] },
    { id: "M112", steps: ["1001 × A + 110 × B", "1661", "2552", "3663", "18", "36"] },
  ];
  const editions = ["en", "uk", "ru"] as const;
  for (const [index, locale] of editions.entries()) {
    if (index) await switchLanguage(page, editions[index - 1], locale);
    const copy = languages[locale];
    for (const { id, steps, reasons } of cases) {
      await page.locator("#library-search").fill(id);
      await page.locator("#library-item-" + id).press("Enter");
      await expect(question(page)).toContainText(id);
      if (id === "M009") await expect(page.locator(".library-problem-text")).toContainText(copy.sensorPrompt);
      await expect(page.locator("#library-hint")).toHaveCount(0);
      await expect(workedSolution(page)).toHaveCount(0);
      await button(page, copy.show).press("Enter");
      await expect(workedSolution(page)).toBeFocused();
      const explanation = workedSolution(page).locator("..").locator("p");
      for (const step of steps) await expect(explanation).toContainText(step);
      if (reasons) await expect(explanation).toContainText(reasons[index]);
      await restartProblem(page, "direct");
      await expect(question(page)).toBeFocused();
      if (id === "M100") {
        await button(page, copy.hint).press("Enter");
        await expect(page.locator("#library-hint")).toContainText(copy.rectangleHint);
        await button(page, copy.show).press("Enter");
        await restartProblem(page, "direct");
        await expect(question(page)).toBeFocused();
      }
      await button(page, copy.back).press("Enter");
      await expect(page.locator("#library-search")).toBeVisible();
    }
  }
});

test.describe("W16 touch at 320 CSS px and 200% root text", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 640 } });

  for (const [id, operation, row, column] of [
    ["M071", "mosaic", 1, 5], ["M079", "lights", 3, 2], ["M102", "moves", 1, 1],
  ] as const) {
    test(`${id} keeps every editable cell a 44px target and supports touch without page overflow`, async ({ page }) => {
      await openLibrary(page);
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      await openCase(page, id, operation);
      const board = model(page);
      const targets = await board.locator("button[data-row][data-column]").evaluateAll(buttons =>
        buttons.map(button => {
          const { width, height } = button.getBoundingClientRect();
          return { width, height };
        }));
      expect(targets.length).toBeGreaterThan(0);
      for (const target of targets) {
        expect(target.width).toBeGreaterThanOrEqual(44);
        expect(target.height).toBeGreaterThanOrEqual(44);
      }
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      if (operation === "mosaic") {
        const rowTarget = board.getByRole("img", { name: "Row 1 needs 5", exact: true });
        const leftCell = cell(board, 1, 1);
        async function expectVisibleInBoard(control: Locator) {
          await expect.poll(() => control.evaluate(element => {
            const viewport = element.closest(".library-model-scroll");
            if (!viewport) return false;
            const { left, right } = element.getBoundingClientRect();
            const clip = viewport.getBoundingClientRect();
            return left >= clip.left - 1 && right <= clip.right + 1;
          })).toBe(true);
        }
        await leftCell.scrollIntoViewIfNeeded();
        await expectVisibleInBoard(leftCell);
        await expectVisibleInBoard(rowTarget);
        await cell(board, row, column).tap();
        await expectVisibleInBoard(cell(board, row, column));
        await expectVisibleInBoard(rowTarget);
      } else {
        await cell(board, row, column).tap();
      }
      if (operation === "moves") {
        await expect(cell(board, row, column)).toHaveAttribute("aria-pressed", "true");
        await cell(board, 1, 2).tap();
        await expect(moveCount(page)).toContainText("1");
      } else {
        await expect(cell(board, row, column)).toHaveAttribute("data-state", "filled");
      }
      await expect(workedSolution(page)).toHaveCount(0);
      await screenshot(page, `${id}-en-320-text200.png`);
    });
  }
});
