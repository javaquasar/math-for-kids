import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import { startLocale } from "./puzzle-controls";
import { ready, switchLanguage, type Locale } from "./workshop-controls";
import { studySnapshot } from "./workbook-study";
import { restartProblem } from "./library-restart-controls";

const route = "practice/library/";
const cases = {
  M045: { base: 2, variants: [5, 8] },
  M081: { base: 170, variants: [91, 242] },
  M090: { base: 7, variants: [6, 13] },
} as const;
const element = (page: Page, id: string) => page.locator("#library-" + id);
const variant = (page: Page, id: string) => element(page, "variant-" + id);
const panel = (page: Page) => element(page, "variants-panel");
const toggle = (page: Page) => element(page, "variants-toggle");
const choice = (page: Page, value: number) => panel(page).locator('input[name="library-variant"][value="' + value + '"]');
const response = (page: Page) => variant(page, "answer");
const feedback = (page: Page) => variant(page, "feedback");
const treatment = (page: Page) => variant(page, "solution");
const sourceAnswer = (page: Page) => element(page, "answer");
const sourceSolution = (page: Page) => element(page, "solution-heading");
const sourceFigure = (page: Page) => page.locator(".library-case").getByRole("img").first();
const baseActions = (page: Page, label: string) => page.locator(".library-case").getByRole("button", { name: label, exact: true }).first();

async function enter(page: Page, locale: Locale) {
  await startLocale(page, locale);
  expect((await page.goto(route))?.status()).toBe(200);
  await ready(page);
}
async function chooseCase(page: Page, id: string) {
  await element(page, "search").fill(id);
  await element(page, "item-" + id).press("Enter");
  await expect(element(page, "question")).toContainText(id);
  await expect(element(page, "question")).toBeFocused();
}
async function open(page: Page) {
  await toggle(page).press("Enter");
  await expect(toggle(page)).toHaveAttribute("aria-expanded", "true");
  await expect(element(page, "variants-title")).toBeFocused();
}
async function selectVariant(page: Page, selected: number) {
  const selector = choice(page, selected);
  await selector.focus();
  await selector.press("Space");
  await expect(selector).toBeChecked();
  await expect(selector).toBeFocused();
}
async function expectHiddenAnswer(page: Page, answer: number) {
  await expect(treatment(page)).toHaveCount(0);
  const number = new RegExp("(?<![\\p{L}\\p{N}])" + answer + "(?![\\p{L}\\p{N}])", "u");
  await expect(panel(page)).not.toContainText(number);
  const tree = (await panel(page).ariaSnapshot()).replace(/\[level=\d+\]/gu, "");
  expect(tree).not.toMatch(number);
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The optional problem library is absent.");

for (const locale of ["en", "uk", "ru"] as const) {
  for (const [id, values] of Object.entries(cases)) {
    test("W30 " + id + " checks two answer-free variants independently in " + locale, async ({ page }) => {
      await enter(page, locale);
      await chooseCase(page, id);
      const copy = libraryWords(locale);
      await expect(toggle(page)).toHaveCount(0);
      if (id === "M045") {
        await sourceAnswer(page).fill(String(values.base));
        await baseActions(page, copy.check).press("Enter");
        await expect(element(page, "feedback")).toHaveAttribute("data-result", "correct");
      } else if (id === "M090") {
        await element(page, "worked-toggle").press("Enter");
        for (const step of [1, 2]) {
          await element(page, "worked-next").press("Enter");
          await expect(page.locator("[data-worked-explanation]")).toHaveCount(step);
          await expect(toggle(page)).toHaveCount(0);
        }
        await element(page, "worked-reveal").press("Enter");
        await expect(element(page, "feedback")).toHaveAttribute("data-result", "revealed");
      } else {
        await baseActions(page, copy.reveal).press("Enter");
        await expect(element(page, "feedback")).toHaveAttribute("data-result", "revealed");
      }
      await expect(sourceSolution(page)).toBeFocused();
      await expect(toggle(page)).toHaveAttribute("aria-expanded", "false");
      await expect(panel(page)).toHaveCount(0);
      const baseline = await studySnapshot(page);
      const originalProblem = await page.locator(".library-problem-text").textContent();
      const originalSolution = await page.locator(".library-solution > p").first().textContent();
      const originalFigure = id === "M045" ? await sourceFigure(page).getAttribute("aria-label") : null;

      await open(page);
      await expect(panel(page).locator('input[name="library-variant"]')).toHaveCount(2);
      await expect(choice(page, 1)).toBeChecked();
      await expectHiddenAnswer(page, values.variants[0]);
      const firstQuestion = await variant(page, "question").innerText();
      const firstFigure = id === "M045" ? await panel(page).getByRole("img").getAttribute("aria-label") : null;
      await variant(page, "check").press("Enter");
      await expect(feedback(page)).toHaveAttribute("data-result", "blank");
      await expect(treatment(page)).toHaveCount(0);
      await expect(response(page)).toBeFocused();
      await response(page).fill("1?x");
      await variant(page, "check").press("Enter");
      await expect(feedback(page)).toHaveAttribute("data-result", "invalid");
      await expect(treatment(page)).toHaveCount(0);
      await response(page).fill("00");
      await variant(page, "check").press("Enter");
      await expect(feedback(page)).toHaveAttribute("data-result", "incorrect");
      await expect(response(page)).toBeFocused();
      await expectHiddenAnswer(page, values.variants[0]);

      await selectVariant(page, 2);
      await expect(response(page)).toHaveValue("");
      await expect(variant(page, "question")).not.toHaveText(firstQuestion);
      await expectHiddenAnswer(page, values.variants[1]);
      if (originalFigure) {
        const secondFigure = await panel(page).getByRole("img").getAttribute("aria-label");
        expect(firstFigure).toBeTruthy();
        expect(secondFigure).toBeTruthy();
        expect(secondFigure).not.toEqual(firstFigure);
        expect(secondFigure).not.toEqual(originalFigure);
        expect(firstFigure).not.toEqual(originalFigure);
        await expect(sourceFigure(page)).toHaveAttribute("aria-label", originalFigure);
      }
      await response(page).fill("01");
      await element(page, "variants-close").press("Enter");
      await expect(panel(page)).toHaveCount(0);
      await expect(sourceSolution(page)).toBeFocused();
      await open(page);
      await expect(choice(page, 2)).toBeChecked();
      await expect(response(page)).toHaveValue("01");
      await variant(page, "reveal").press("Enter");
      await expect(feedback(page)).toHaveAttribute("data-result", "revealed");
      await expect(treatment(page)).toBeVisible();
      await expect(variant(page, "solution-heading")).toBeFocused();
      await expect(treatment(page)).toContainText(String(values.variants[1]));

      await selectVariant(page, 1);
      await expect(response(page)).toHaveValue("00");
      await expect(feedback(page)).toHaveAttribute("data-result", "incorrect");
      await expectHiddenAnswer(page, values.variants[0]);
      await response(page).fill(String(values.variants[0]));
      await variant(page, "check").press("Enter");
      await expect(feedback(page)).toHaveAttribute("data-result", "correct");
      await expect(treatment(page)).toBeVisible();
      await expect(variant(page, "solution-heading")).toBeFocused();
      await expect(treatment(page)).toContainText(String(values.variants[0]));
      await variant(page, "retry").press("Enter");
      await expect(treatment(page)).toHaveCount(0);
      await expect(response(page)).toHaveValue("");
      await expect(response(page)).toBeFocused();
      await selectVariant(page, 2);
      await expect(feedback(page)).toHaveAttribute("data-result", "revealed");
      await expect(treatment(page)).toBeVisible();
      expect(await studySnapshot(page)).toEqual(baseline);
      await expect(page.locator(".library-problem-text")).toHaveText(originalProblem ?? "");
      await expect(page.locator(".library-solution > p").first()).toHaveText(originalSolution ?? "");
    });
  }
}

test("W30 discards local variant state on a new edition, reload, another problem and original retry", async ({ page }) => {
  await enter(page, "en");
  await chooseCase(page, "M045");
  await baseActions(page, libraryWords("en").reveal).press("Enter");
  await open(page);
  await page.keyboard.press("Tab");
  await expect(choice(page, 1)).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(choice(page, 2)).toBeFocused();
  await expect(choice(page, 2)).toBeChecked();
  await page.keyboard.press("Tab");
  await expect(response(page)).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Tab");
  await expect(choice(page, 1)).toBeChecked();
  await expect(response(page)).toBeFocused();
  await response(page).fill("1");
  await selectVariant(page, 2);
  await response(page).fill("4");
  await switchLanguage(page, "en", "uk");
  await expect(panel(page)).toHaveCount(0);
  await open(page);
  await expect(choice(page, 1)).toBeChecked();
  await expect(response(page)).toHaveValue("");
  await selectVariant(page, 2);
  await expect(response(page)).toHaveValue("");
  await response(page).fill("4");
  expect((await page.reload())?.status()).toBe(200);
  await expect(panel(page)).toHaveCount(0);
  await open(page);
  await selectVariant(page, 2);
  await expect(response(page)).toHaveValue("");
  await response(page).fill("4");
  await page.locator(".library-list-return").press("Enter");
  await chooseCase(page, "M102");
  await expect(toggle(page)).toHaveCount(0);
  await page.locator(".library-list-return").press("Enter");
  await chooseCase(page, "M045");
  await expect(panel(page)).toHaveCount(0);
  await open(page);
  await selectVariant(page, 2);
  await expect(response(page)).toHaveValue("");
  await response(page).fill("4");
  await restartProblem(page, "confirm");
  await expect(toggle(page)).toHaveCount(0);
  await baseActions(page, libraryWords("uk").reveal).press("Enter");
  await open(page);
  await expect(choice(page, 1)).toBeChecked();
  await selectVariant(page, 2);
  await expect(response(page)).toHaveValue("");
});

test.describe("W30 narrow touch and enlarged text", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 640 } });
  for (const locale of ["en", "uk", "ru"] as const) {
    test("keeps its figure and controls readable at 320 CSS px in " + locale, async ({ page }) => {
      await enter(page, locale);
      await chooseCase(page, "M045");
      await baseActions(page, libraryWords(locale).reveal).tap();
      await page.addStyleTag({ content: "html { font-size: 200% !important }" });
      await toggle(page).tap();
      await expect(element(page, "variants-title")).toBeFocused();
      await choice(page, 2).locator("..").tap();
      await expect(choice(page, 2)).toBeChecked();
      const controls = [variant(page, "check"), variant(page, "reveal"), element(page, "variants-close")];
      for (const control of controls) {
        const box = await control.boundingBox();
        expect(box?.width).toBeGreaterThanOrEqual(44);
        expect(box?.height).toBeGreaterThanOrEqual(44);
      }
      await expect(panel(page).getByRole("img")).toBeVisible();
      const question = await variant(page, "question").boundingBox();
      expect(question?.width).toBeGreaterThanOrEqual(220);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      await variant(page, "reveal").tap();
      await expect(treatment(page)).toBeVisible();
      await expect(variant(page, "solution-heading")).toBeFocused();
      const explanation = await treatment(page).locator("li").first().boundingBox();
      expect(explanation?.width).toBeGreaterThanOrEqual(190);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    });
  }
});
