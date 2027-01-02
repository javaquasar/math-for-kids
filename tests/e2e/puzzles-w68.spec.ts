import { expect, test, type Page } from "@playwright/test";
import { openPuzzles, puzzleNode as node, puzzlePress as press } from "./puzzle-controls";
import { getEvidence, ready } from "./workshop-controls";

const rows = (page: Page) => node(page, "pairs-list").locator("li");
const cell = (page: Page, board: "source" | "target", key: string) =>
  page.locator(`[data-board="${board}"] [data-cell="${key}"]`);
const feedback = (page: Page, puzzle: string) => node(page, puzzle + "-feedback");

test.use({ hasTouch: true, reducedMotion: "reduce" });

async function addPair(page: Page, first: string, second: string) {
  await node(page, "pairs-first").selectOption(first);
  await node(page, "pairs-second").selectOption(second);
  await press(page, "pairs-add");
}

async function openPicnic(page: Page) {
  await openPuzzles(page, "en");
  for (let example = 0; example < 3; example++) await press(page, "puzzles-next");
  await expect(node(page, "puzzles-question")).toContainText("picnic");
}

async function reloadSaved(page: Page) {
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await ready(page);
}

async function requestRestart(page: Page, prefix: string) {
  await press(page, prefix + "-restart");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(node(page, prefix + "-restart-keep")).toBeFocused();
  return dialog;
}

async function expectDismissed(page: Page, prefix: string) {
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(node(page, prefix + "-restart")).toBeFocused();
}

test("W68 preserves the checked picnic list when the learner continues", async ({ page }) => {
  await openPicnic(page);
  const before = await getEvidence(page);
  await addPair(page, "apple", "pear");
  await addPair(page, "pear", "peach");
  await press(page, "pairs-check");
  await expect(feedback(page, "pairs")).toHaveAttribute("data-result", "incomplete");
  await expect(feedback(page, "pairs")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(node(page, "pairs-continue")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(rows(page)).toHaveCount(2);
  await expect(node(page, "pairs-first")).toBeFocused();
  await addPair(page, "peach", "plum");
  const restart = await requestRestart(page, "pairs");
  await expect(restart).toHaveAccessibleDescription(/Different roles/);
  await page.keyboard.press("Enter");
  await expectDismissed(page, "pairs");
  await reloadSaved(page);
  await expect(rows(page)).toHaveCount(3);
  await requestRestart(page, "pairs");
  await press(page, "pairs-restart-confirm");
  await expect(node(page, "pairs-first")).toBeFocused();
  await reloadSaved(page);
  await expect(rows(page)).toHaveCount(0);
  expect(await getEvidence(page)).toEqual(before);
});

test("W68 keeps 19 of 20 and the opposite mode through cancellation, reveal and restart", async ({ page }) => {
  test.setTimeout(60_000);
  await openPicnic(page);
  await press(page, "pairs-mode-unordered");
  await addPair(page, "grapes", "plum");
  await press(page, "pairs-hint");
  await press(page, "pairs-mode-ordered");
  const fruits = ["apple", "pear", "peach", "grapes", "plum"];
  const ordered = fruits.flatMap(first => fruits.filter(second => second !== first).map(second => [first, second]));
  for (const [first, second] of ordered.slice(0, -1)) await addPair(page, first, second);
  await press(page, "pairs-check");
  await expect(feedback(page, "pairs")).toHaveAttribute("data-result", "incomplete");
  await node(page, "pairs-second").selectOption("");
  await press(page, "pairs-continue");
  await expect(node(page, "pairs-second")).toBeFocused();
  await requestRestart(page, "pairs");
  await page.keyboard.press("Escape");
  await expectDismissed(page, "pairs");
  await reloadSaved(page);
  await expect(rows(page)).toHaveCount(19);
  await expect(node(page, "pairs-second")).toHaveValue("");
  await press(page, "pairs-show");
  await expect(feedback(page, "pairs")).toHaveAttribute("data-result", "revealed");
  await requestRestart(page, "pairs");
  await node(page, "pairs-restart-keep").tap();
  await expectDismissed(page, "pairs");
  await expect(node(page, "pairs-worked")).toBeVisible();
  await expect(rows(page)).toHaveCount(19);
  await requestRestart(page, "pairs");
  await press(page, "pairs-restart-confirm");
  await reloadSaved(page);
  await expect(rows(page)).toHaveCount(0);
  await expect(node(page, "pairs-worked")).toBeHidden();
  await press(page, "pairs-mode-unordered");
  await expect(rows(page)).toHaveCount(1);
  await expect(rows(page).first()).toContainText("Grapes");
  await expect(node(page, "pairs-hint")).toHaveAttribute("aria-expanded", "true");
  const unorderedRestart = await requestRestart(page, "pairs");
  await expect(unorderedRestart).toHaveAccessibleDescription(/Choose a pair/);
  await press(page, "pairs-restart-confirm");
  await expect(node(page, "pairs-first")).toBeFocused();
  await reloadSaved(page);
  await expect(rows(page)).toHaveCount(0);
  await expect(node(page, "pairs-hint")).toHaveAttribute("aria-expanded", "false");
});

test("W68 returns to a conflicting grid mark and restarts only the current grid", async ({ page }) => {
  await openPuzzles(page, "en");
  await press(page, "puzzles-topic-logic-grid");
  await press(page, "puzzles-next");
  await press(page, "logic-cell-nina-blue");
  await press(page, "puzzles-previous");
  await press(page, "logic-cell-ada-window");
  await press(page, "logic-cell-ada-door");
  await press(page, "logic-hint");
  await press(page, "logic-check");
  await expect(feedback(page, "logic")).toHaveAttribute("data-result", "conflict");
  await press(page, "logic-continue");
  await expect(node(page, "logic-cell-ada-window")).toBeFocused();
  await expect(feedback(page, "logic")).toHaveAttribute("data-result", "conflict");
  await requestRestart(page, "logic");
  await page.keyboard.press("Escape");
  await expectDismissed(page, "logic");
  await reloadSaved(page);
  await expect(node(page, "logic-cell-ada-door")).toHaveAttribute("data-mark", "yes");
  await expect(node(page, "logic-hint-1")).toBeVisible();
  await press(page, "logic-cell-ada-door");
  await expect(node(page, "logic-cell-ada-window")).toHaveAttribute("data-mark", "yes");
  await press(page, "logic-check");
  await expect(feedback(page, "logic")).toHaveAttribute("data-result", "incomplete");
  await press(page, "logic-continue");
  await expect(node(page, "logic-cell-taras-window")).toBeFocused();
  await requestRestart(page, "logic");
  await press(page, "logic-restart-confirm");
  await expect(node(page, "logic-cell-ada-window")).toBeFocused();
  await reloadSaved(page);
  await expect(node(page, "logic-cell-ada-window")).toHaveAttribute("data-mark", "unknown");
  await expect(node(page, "logic-cell-ada-door")).toHaveAttribute("data-mark", "unknown");
  await expect(node(page, "logic-hint-1")).toBeHidden();
  await press(page, "puzzles-next");
  await expect(node(page, "logic-cell-nina-blue")).toHaveAttribute("data-mark", "yes");
});

test("W68 keeps geometry's cut, placement and preview available until a confirmed restart", async ({ page }) => {
  await openPuzzles(page, "en");
  await press(page, "puzzles-topic-geometry");
  await press(page, "geometry-check");
  await press(page, "geometry-continue");
  await expect(cell(page, "source", "0,0")).toBeFocused();
  await cell(page, "source", "0,0").press("Enter");
  await cell(page, "source", "1,0").press("Enter");
  await press(page, "geometry-cut");
  await press(page, "geometry-turn");
  await cell(page, "target", "0,0").press("Enter");
  await press(page, "geometry-place");
  await press(page, "geometry-check");
  await press(page, "geometry-continue");
  await expect(node(page, "geometry-piece-2")).toBeFocused();
  await page.keyboard.press("Enter");
  await cell(page, "target", "0,2").press("Enter");
  await press(page, "geometry-check");
  await expect(feedback(page, "geometry")).toHaveAttribute("data-result", "pendingPreview");
  await press(page, "geometry-continue");
  await expect(node(page, "geometry-place")).toBeFocused();
  await requestRestart(page, "geometry");
  await page.keyboard.press("Escape");
  await expectDismissed(page, "geometry");
  await reloadSaved(page);
  await expect(node(page, "geometry-piece-1")).toHaveAttribute("data-placed", "true");
  await expect(cell(page, "target", "0,2")).toHaveAttribute("data-anchor", "true");
  await press(page, "geometry-cancel");
  await press(page, "geometry-undo");
  await expect(cell(page, "source", "0,0")).toHaveAttribute("aria-pressed", "true");
  await expect(cell(page, "source", "1,0")).toHaveAttribute("aria-pressed", "true");
  await press(page, "geometry-cut");
  await press(page, "geometry-show");
  await expect(node(page, "geometry-worked")).toBeVisible();
  await requestRestart(page, "geometry");
  await press(page, "geometry-restart-confirm");
  await expect(cell(page, "source", "0,0")).toBeFocused();
  await reloadSaved(page);
  await expect(cell(page, "source", "0,0")).toHaveAttribute("aria-pressed", "false");
  await expect(cell(page, "source", "1,0")).toHaveAttribute("aria-pressed", "false");
  await expect(node(page, "geometry-worked")).toBeHidden();
});

const controls = {
  en: { keep: "Keep my work", pairs: "Clear this list", logic: "Clear this grid", geometry: "Start this puzzle over" },
  uk: { keep: "Залишити як є", pairs: "Очистити цей список", logic: "Очистити цю таблицю", geometry: "Почати цю головоломку заново" },
  ru: { keep: "Оставить как есть", pairs: "Очистить этот список", logic: "Очистить эту таблицу", geometry: "Начать эту головоломку заново" },
} as const;

for (const locale of ["en", "uk", "ru"] as const) {
  test(`W68 ${locale} correction and restart fit 320×680 at 200% text`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 320, height: 680 });
    await openPuzzles(page, locale);
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    for (const [topic, prefix] of [["combinations", "pairs"], ["logic-grid", "logic"], ["geometry", "geometry"]] as const) {
      await node(page, "puzzles-topic-" + topic).tap();
      await node(page, prefix + "-check").tap();
      const continuation = node(page, prefix + "-continue");
      const restart = node(page, prefix + "-restart");
      await expect(continuation).toHaveAccessibleName(/\S/);
      await expect(restart).toHaveAccessibleName(controls[locale][prefix]);
      await restart.press("Enter");
      const dialog = page.getByRole("dialog");
      const keep = node(page, prefix + "-restart-keep");
      const confirm = node(page, prefix + "-restart-confirm");
      await expect(keep).toBeFocused();
      await expect(keep).toHaveAccessibleName(controls[locale].keep);
      await expect(dialog).toHaveAccessibleName(controls[locale][prefix] + "?");
      await page.screenshot({ path: testInfo.outputPath(prefix + "-320-200-restart.png") });
      const clipped = await dialog.evaluate(element => {
        const dialogBounds = element.getBoundingClientRect();
        return [...element.querySelectorAll("h2, p, button")].flatMap(part => {
          const text = document.createRange();
          text.selectNodeContents(part);
          const outer = getComputedStyle(part).overflowY === "visible" ? dialogBounds : part.getBoundingClientRect();
          const partBounds = part.getBoundingClientRect();
          const clips = [partBounds, ...text.getClientRects()].some(bounds => (
            bounds.top < Math.max(outer.top, dialogBounds.top, 0) - 1 ||
            bounds.bottom > Math.min(outer.bottom, dialogBounds.bottom, innerHeight) + 1 ||
            bounds.left < Math.max(outer.left, dialogBounds.left, 0) - 1 ||
            bounds.right > Math.min(outer.right, dialogBounds.right, innerWidth) + 1
          ));
          return clips ? [part.textContent] : [];
        });
      });
      expect(clipped).toEqual([]);
      await page.keyboard.press("Tab");
      await expect(confirm).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(dialog.locator(".wb-dialog-description")).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(keep).toBeFocused();
      for (const control of [keep, confirm]) {
        const bounds = await control.boundingBox();
        expect(bounds?.width).toBeGreaterThanOrEqual(44);
        expect(bounds?.height).toBeGreaterThanOrEqual(44);
      }
      await keep.tap();
      await expectDismissed(page, prefix);
      for (const control of [continuation, restart]) {
        const bounds = await control.boundingBox();
        expect(bounds?.width).toBeGreaterThanOrEqual(44);
        expect(bounds?.height).toBeGreaterThanOrEqual(44);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    }
  });
}

test("W68 shorter dialog keeps a readable, keyboard-scrollable warning", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 320, height: 480 });
  await openPuzzles(page, "ru");
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  await press(page, "puzzles-topic-geometry");
  const dialog = await requestRestart(page, "geometry");
  const warning = dialog.locator(".wb-dialog-description");
  await page.keyboard.press("Shift+Tab");
  await expect(warning).toBeFocused();
  await expect(warning).toBeInViewport({ ratio: 0.99 });
  const measured = await warning.evaluate(element => ({
    height: element.clientHeight,
    twoLines: 2 * parseFloat(getComputedStyle(element).lineHeight),
    content: element.scrollHeight,
  }));
  expect(measured.height).toBeGreaterThanOrEqual(measured.twoLines);
  expect(measured.content).toBeGreaterThan(measured.height);
  await page.screenshot({ path: testInfo.outputPath("geometry-320x480-warning.png") });
  await page.keyboard.press("End");
  await expect.poll(() => warning.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
  await page.keyboard.press("Escape");
  await expectDismissed(page, "geometry");
});
