import { expect, test, type Page } from "@playwright/test";
import { openPuzzles, puzzleAsset, puzzleNode as node, puzzlePress as press, startLocale } from "./puzzle-controls";
import { checkLayout, getEvidence, openWorkshop, ready, switchLanguage } from "./workshop-controls";

const first = (page: Page) => node(page, "pairs-first");
const second = (page: Page) => node(page, "pairs-second");
const list = (page: Page) => node(page, "pairs-list");
const worked = (page: Page) => node(page, "pairs-worked");
const result = (page: Page, value: string) => expect(node(page, "pairs-feedback")).toHaveAttribute("data-result", value);
const notice = (page: Page, value: string) => expect(node(page, "pairs-notice")).toHaveAttribute("data-result", value);
const directions = ["en", "uk", "en", "ru", "uk", "ru", "en"] as const;

async function pick(page: Page, left: string, right: string) {
  await first(page).selectOption(left);
  await second(page).selectOption(right);
}

const selectCombinations = (page: Page) => press(page, "puzzles-topic-combinations");

test.use({ hasTouch: true, reducedMotion: "reduce", viewport: { width: 360, height: 744 } });

test("D30 uses a lazy project-prefixed route, restores the Practice entry and keeps the divisibility workshop", async ({ page }) => {
  await startLocale(page, "en");
  const requests: string[] = [];
  page.on("request", req => {
    if (puzzleAsset(new URL(req.url()))) requests.push(req.url());
  });
  expect((await page.goto("practice/"))?.status()).toBe(200);
  await ready(page);
  await expect(node(page, "puzzles-link")).toHaveAccessibleName("Puzzles");
  expect(requests).toEqual([]);
  await press(page, "puzzles-link");
  await expect(page).toHaveURL(/\/math-for-kids\/practice\/puzzles\/$/);
  await expect(node(page, "puzzles-heading")).toBeVisible();
  expect(requests).toHaveLength(1);
  expect((await page.reload())?.status()).toBe(200);
  await expect(node(page, "puzzles-heading")).toBeVisible();
  await press(page, "puzzles-back");
  await expect(node(page, "puzzles-link")).toBeFocused();
  await press(page, "puzzles-link");
  await expect(node(page, "puzzles-heading")).toBeVisible();
  await press(page, "puzzles-back");
  await expect(node(page, "puzzles-link")).toBeFocused();
  await press(page, "divisibility-link");
  await openWorkshop(page);
  const topics = page.locator(".dw-topics").getByRole("button");
  await expect(topics).toHaveCount(6);
  for (const id of ["d24", "d25", "d26", "d27", "d28", "d29"]) {
    await expect(node(page, "dw-topic-" + id)).toBeVisible();
  }
});

test("D30 a withheld lazy chunk leaves a return and can recover", async ({ page }) => {
  await startLocale(page, "en");
  await page.goto("practice/");
  await expect(node(page, "puzzles-link")).toBeVisible();
  let failures = 0;
  await page.route(puzzleAsset, route => {
    failures++;
    return route.abort("failed");
  });
  await press(page, "puzzles-link");
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(node(page, "puzzles-back")).toBeVisible();
  expect(failures).toBeGreaterThan(0);
  await page.unroute(puzzleAsset);
  await ready(page);
  await press(page, "puzzles-load-retry");
  await expect(node(page, "puzzles-topic-combinations")).toBeVisible();
  await expect(page.getByRole("alert")).toBeHidden();
  await press(page, "puzzles-back");
  await expect(node(page, "puzzles-link")).toBeFocused();
});

test("D30 distinguishes the swapped pair only when roles differ", async ({ page }) => {
  await openPuzzles(page, "en");
  await selectCombinations(page);
  await press(page, "pairs-mode-ordered");
  await expect(worked(page)).toBeHidden();
  await press(page, "pairs-add");
  await notice(page, "blank");
  await pick(page, "star", "star");
  await press(page, "pairs-add");
  await notice(page, "same");
  await expect(list(page).getByRole("button")).toHaveCount(0);
  await pick(page, "star", "moon");
  await node(page, "pairs-add").tap();
  await expect(list(page).getByRole("button")).toHaveCount(1);
  await pick(page, "star", "moon");
  await press(page, "pairs-add");
  await notice(page, "duplicate");
  await press(page, "pairs-check");
  await result(page, "incomplete");
  await press(page, "pairs-hint");
  await expect(node(page, "pairs-hint")).toHaveAttribute("aria-expanded", "true");
  await expect(worked(page)).toBeHidden();
  await pick(page, "star", "moon");
  await press(page, "pairs-swap");
  await expect(first(page)).toHaveValue("moon");
  await expect(second(page)).toHaveValue("star");
  await press(page, "pairs-add");
  await expect(list(page).getByRole("button")).toHaveCount(2);
  await press(page, "pairs-check");
  await result(page, "complete");
  await expect(worked(page)).toBeVisible();

  await press(page, "pairs-mode-unordered");
  await pick(page, "star", "moon");
  await press(page, "pairs-add");
  await pick(page, "moon", "star");
  await press(page, "pairs-add");
  await notice(page, "duplicate");
  await expect(list(page).getByRole("button")).toHaveCount(1);
  await list(page).getByRole("button", { name: /remove/i }).press("Enter");
  await expect(list(page).getByRole("button")).toHaveCount(0);
  await press(page, "pairs-show");
  await result(page, "revealed");
  await expect(worked(page)).toBeVisible();
  await press(page, "pairs-restart");
  await press(page, "pairs-restart-confirm");
  await expect(first(page)).toBeFocused();
  await expect(worked(page)).toBeHidden();
  await expect(list(page).getByRole("button")).toHaveCount(0);
  await press(page, "pairs-mode-ordered");
  await result(page, "complete");
  await press(page, "pairs-restart");
  await page.keyboard.press("Escape");
  await expect(node(page, "pairs-restart")).toBeFocused();
  await result(page, "complete");
  await press(page, "pairs-restart");
  await press(page, "pairs-restart-confirm");
  await expect(first(page)).toBeFocused();
  await expect(list(page).locator("li")).toHaveCount(0);
});

test("D30 keeps the current case, hint and local draft through all six language switches and reload", async ({ page }) => {
  await openPuzzles(page, "en");
  const before = await getEvidence(page);
  await selectCombinations(page);
  await press(page, "puzzles-next");
  await press(page, "pairs-mode-unordered");
  await pick(page, "fox", "owl");
  await press(page, "pairs-add");
  await pick(page, "hare", "fox");
  await press(page, "pairs-hint");
  const labels = new Map<string, string>();
  for (const [index, locale] of directions.entries()) {
    if (index > 0) await switchLanguage(page, directions[index - 1], locale);
    await ready(page);
    await expect(first(page)).toHaveValue("hare");
    await expect(second(page)).toHaveValue("fox");
    await expect(list(page).getByRole("button")).toHaveCount(1);
    await expect(node(page, "pairs-hint")).toHaveAttribute("aria-expanded", "true");
    const option = await first(page).locator('option[value="hare"]').innerText();
    expect(option).toBeTruthy();
    if (labels.has(locale)) expect(option).toBe(labels.get(locale));
    labels.set(locale, option);
  }
  expect(new Set(labels.values()).size).toBe(3);
  await press(page, "puzzles-next");
  await expect(list(page).getByRole("button")).toHaveCount(0);
  await press(page, "puzzles-previous");
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await expect(first(page)).toHaveValue("hare");
  await expect(second(page)).toHaveValue("fox");
  await expect(list(page).getByRole("button")).toHaveCount(1);
  await press(page, "pairs-show");
  await result(page, "revealed");
  expect(await getEvidence(page)).toEqual(before);
});

for (const locale of ["en", "uk", "ru"] as const) {
  test(`D30 ${locale} keyboard and touch targets fit all four sizes`, async ({ page }, testInfo) => {
    await openPuzzles(page, locale);
    await selectCombinations(page);
    await checkLayout(page, [
      "puzzles-topic-combinations", "pairs-mode-ordered", "pairs-mode-unordered",
      "pairs-first", "pairs-second", "pairs-swap", "pairs-add", "pairs-check", "pairs-hint", "pairs-show",
    ]);
    await page.setViewportSize({ width: 944, height: 720 });
    await page.screenshot({ path: testInfo.outputPath("pairs-944.png"), fullPage: true });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await node(page, "pairs-check").press("Tab");
    await expect(node(page, "pairs-hint")).toBeFocused();
    expect(await node(page, "pairs-hint").evaluate(el => el.matches(":focus-visible"))).toBe(true);
    await page.keyboard.press("Enter");
    await expect(node(page, "pairs-hint")).toHaveAttribute("aria-expanded", "true");
    await expect(worked(page)).toBeHidden();
    await node(page, "pairs-show").tap();
    await result(page, "revealed");
    await expect(worked(page)).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.screenshot({ path: testInfo.outputPath("pairs-worked-320-200.png"), fullPage: true });
  });
}
