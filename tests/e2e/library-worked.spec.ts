import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import type { LibraryEdition } from "../../src/content/library";
import { libraryWords } from "../../src/content/library-copy";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";
import { studySnapshot } from "./workbook-study";

const route = "practice/library/";
const ids = ["M045", "M081", "M090"] as const;
const finish = {
  en: "Finish the walkthrough and show the solution",
  uk: "Завершити розбір і показати розв’язок",
  ru: "Завершить разбор и показать решение",
};
const ui = (page: Page, id: string) => page.locator("#library-" + id);
const worked = (page: Page, id: string) => ui(page, "worked-" + id);
const explained = (page: Page) => worked(page, "panel").locator("[data-worked-explanation]");
const solution = (page: Page) => ui(page, "solution-heading");
const answer = (page: Page) => ui(page, "answer");
const question = (page: Page) => ui(page, "question");
const wording = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const description = (page: Page) => page.locator(".library-problem-text");
const caseView = (page: Page) => page.locator(".library-case");

async function enter(page: Page, locale: Locale) {
  await startLocale(page, locale);
  expect((await page.goto(route))?.status()).toBe(200);
  await ready(page);
}
async function selectCase(page: Page, id: string) {
  await ui(page, "search").fill(id);
  await ui(page, "item-" + id).press("Enter");
  await expect(question(page)).toContainText(id);
  await expect(question(page)).toBeFocused();
}
async function openWorked(page: Page, step = 0) {
  await worked(page, "toggle").press("Enter");
  await expect(worked(page, "toggle")).toHaveAttribute("aria-expanded", "true");
  await expect(worked(page, "prediction")).toBeFocused();
  await expect(worked(page, "panel")).toHaveAttribute("data-revealed", String(step));
}
async function step(page: Page, number: number) {
  await worked(page, "next").press("Enter");
  await expect(worked(page, "panel")).toHaveAttribute("data-revealed", String(number));
  await expect(explained(page)).toHaveCount(number);
  await expect(worked(page, "explanation-" + number)).toBeFocused();
}
async function assertClosed(page: Page) {
  await expect(worked(page, "toggle")).toHaveAttribute("aria-expanded", "false");
  await expect(worked(page, "panel")).toHaveCount(0);
  await expect(solution(page)).toHaveCount(0);
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The optional problem library is absent.");

for (const locale of ["en", "uk", "ru"] as const) {
  for (const id of ids) {
    test("W29 " + id + " reveals two reasoning steps and uses the ordinary solution in " + locale, async ({ page }) => {
      await enter(page, locale);
      await selectCase(page, id);
      const baseline = await studySnapshot(page);
      const initialQuestion = await description(page).textContent();
      const edition = await (await page.request.get("steps/library-" + locale + ".json")).json() as LibraryEdition;
      const item = edition.problems.find(problem => problem.id === id);
      if (!item?.workedReasoning) throw new Error("Missing packaged reasoning plan " + id + " " + locale);
      const plan = item.workedReasoning;
      const predictions = [...plan.steps.map(step => step.prompt), plan.final.prompt];
      const explanations = plan.steps.map(step => step.explanation);
      const hidden = [...predictions, ...explanations, item.solution, ...(plan.final.bridge ? [plan.final.bridge] : [])];
      const initialTree = await caseView(page).ariaSnapshot();
      for (const text of hidden) {
        expect(initialTree).not.toContain(text);
        await expect(caseView(page)).not.toContainText(text);
      }
      await assertClosed(page);
      await openWorked(page);
      await expect(explained(page)).toHaveCount(0);
      await expect(worked(page, "reveal")).toHaveCount(0);
      await expect(worked(page, "prompt")).toHaveText(predictions[0]);
      const initialPanel = await worked(page, "panel").ariaSnapshot();
      for (const text of hidden.slice(1)) {
        expect(initialPanel).not.toContain(text);
        await expect(worked(page, "panel")).not.toContainText(text);
      }
      await expect(worked(page, "panel").locator("textarea,input,[contenteditable]")).toHaveCount(0);
      for (const n of [1, 2]) {
        await step(page, n);
        await expect(worked(page, "prompt")).toHaveText(predictions[n]);
        await expect(explained(page).nth(n - 1)).toContainText(explanations[n - 1]);
        await expect(explained(page).nth(n - 1)).toHaveAttribute("data-worked-explanation", plan.steps[n - 1].key);
        for (const text of [...predictions.slice(n + 1), ...explanations.slice(n), ...(plan.final.bridge ? [plan.final.bridge] : [])]) {
          await expect(worked(page, "panel")).not.toContainText(text);
          expect(await worked(page, "panel").ariaSnapshot()).not.toContain(text);
        }
        await expect(solution(page)).toHaveCount(0);
        if (id === "M081" && locale === "en") {
          await expect(worked(page, "panel")).not.toContainText(/\bfactors?\b/iu);
          expect(await worked(page, "panel").ariaSnapshot()).not.toMatch(/\bfactors?\b/iu);
        }
        await expect(worked(page, "panel")).not.toContainText(item.solution);
        expect(await worked(page, "panel").ariaSnapshot()).not.toContain(item.solution);
        await expect(description(page)).toHaveText(initialQuestion ?? "");
        if (item.figure) await expect(caseView(page).getByRole("img", { name: item.figure.alt, exact: true })).toBeVisible();
      }
      expect(new Set(predictions).size).toBe(3);
      await expect(worked(page, "next")).toHaveCount(0);
      await expect(worked(page, "reveal")).toHaveAccessibleName(finish[locale]);
      expect(await studySnapshot(page)).toEqual(baseline);

      await worked(page, "reveal").press("Enter");
      await expect(ui(page, "feedback")).toHaveAttribute("data-result", "revealed");
      await expect(solution(page)).toBeFocused();
      await expect(page.locator(".library-solution")).toContainText(item.solution);
      if (plan.final.bridge) await expect(worked(page, "resolution")).toHaveText(plan.final.bridge);
      await expect(worked(page, "next")).toHaveCount(0);
      await expect(worked(page, "reveal")).toHaveCount(0);
      await expect(worked(page, "restart")).toHaveCount(0);
      await wording(page, libraryWords(locale).retry).press("Enter");
      await expect(question(page)).toBeFocused();
      await assertClosed(page);
      await expect(answer(page)).toHaveValue("");
      await openWorked(page);
      await expect(explained(page)).toHaveCount(0);
    });
  }
}

test("W29 closing and revisiting the question preserve visit-only steps and the checked draft", async ({ page }) => {
  await enter(page, "en");
  await selectCase(page, "M045");
  const copy = libraryWords("en");
  const evidence = await getEvidence(page);
  await answer(page).fill("09");
  await wording(page, copy.check).press("Enter");
  await expect(ui(page, "feedback")).toHaveAttribute("data-result", "incorrect");
  const firstHint = page.getByRole("button", { name: "Reminder", exact: true });
  await firstHint.press("Enter");
  await expect(ui(page, "hint-step")).toBeVisible();
  const saved = await studySnapshot(page);

  await openWorked(page);
  await step(page, 1);
  await worked(page, "back").press("Enter");
  await expect(question(page)).toBeFocused();
  await expect(worked(page, "panel")).toHaveAttribute("data-revealed", "1");
  await worked(page, "close").press("Enter");
  await assertClosed(page);
  await expect(worked(page, "toggle")).toBeFocused();
  await openWorked(page, 1);
  await worked(page, "next").press("Escape");
  await assertClosed(page);
  await expect(worked(page, "toggle")).toBeFocused();
  await openWorked(page, 1);
  await worked(page, "restart").press("Enter");
  await expect(worked(page, "prediction")).toBeFocused();
  await expect(explained(page)).toHaveCount(0);
  expect(await studySnapshot(page)).toEqual(saved);
  await step(page, 1);

  await switchLanguage(page, "en", "ru");
  await assertClosed(page);
  await expect(answer(page)).toHaveValue("09");
  await expect(ui(page, "feedback")).toHaveAttribute("data-result", "incorrect");
  await expect(ui(page, "hint-step")).toBeVisible();
  await openWorked(page);
  await step(page, 1);
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await assertClosed(page);
  await expect(answer(page)).toHaveValue("09");

  await page.locator(".library-list-return").press("Enter");
  await selectCase(page, "M102");
  await expect(worked(page, "toggle")).toHaveCount(0);
  await page.locator(".library-list-return").press("Enter");
  await selectCase(page, "M045");
  await assertClosed(page);
  await openWorked(page);
  expect(await getEvidence(page)).toEqual(evidence);
  await wording(page, libraryWords("ru").retry).press("Enter");
  await assertClosed(page);
  await expect(answer(page)).toHaveValue("");
});

test("W29 ordinary checking and direct Show solution still work without reading a guided step", async ({ page }) => {
  await enter(page, "en");
  await selectCase(page, "M081");
  const copy = libraryWords("en");
  await openWorked(page);
  await wording(page, copy.reveal).first().press("Enter");
  await expect(solution(page)).toBeFocused();
  await expect(ui(page, "feedback")).toHaveAttribute("data-result", "revealed");
  await wording(page, copy.retry).press("Enter");
  await assertClosed(page);
  await answer(page).fill("170");
  await wording(page, copy.check).press("Enter");
  await expect(ui(page, "feedback")).toHaveAttribute("data-result", "correct");
  await expect(solution(page)).toBeFocused();
});

for (const finishing of ["direct solution", "correct answer"] as const) {
  test("W29 M045 keeps the carry connection after a " + finishing + " following both explanations", async ({ page }) => {
    await enter(page, "en");
    await selectCase(page, "M045");
    const copy = libraryWords("en");
    await wording(page, copy.reveal).press("Enter");
    await expect(solution(page)).toBeFocused();
    await expect(worked(page, "resolution")).toHaveCount(0);
    await wording(page, copy.retry).press("Enter");
    await openWorked(page);
    await step(page, 1);
    await step(page, 2);
    await expect(worked(page, "resolution")).toHaveCount(0);
    await worked(page, "close").press("Enter");
    if (finishing === "correct answer") {
      await answer(page).fill("2");
      await wording(page, copy.check).press("Enter");
      await expect(ui(page, "feedback")).toHaveAttribute("data-result", "correct");
    } else {
      await wording(page, copy.reveal).press("Enter");
      await expect(ui(page, "feedback")).toHaveAttribute("data-result", "revealed");
    }
    await expect(solution(page)).toBeFocused();
    await expect(worked(page, "resolution")).toContainText(/5 × A = 10.*A = 2/iu);
    await expect(page.locator(".library-solution")).toContainText("21 × 6 = 126");
  });
}

test.describe("W29 narrow touch and enlarged text", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 640 } });
  for (const locale of ["en", "uk", "ru"] as const) {
    test("preserves the original figure and reaches each action in " + locale, async ({ page }) => {
      await enter(page, locale);
      await selectCase(page, "M045");
      await page.addStyleTag({ content: "html { font-size: 200% !important }" });
      await worked(page, "toggle").tap();
      await expect(worked(page, "prediction")).toBeFocused();
      for (const n of [1, 2]) {
        const controls = [worked(page, "next"), worked(page, "back"), worked(page, "close")];
        for (const control of controls) {
          const box = await control.boundingBox();
          expect(box?.width).toBeGreaterThanOrEqual(44);
          expect(box?.height).toBeGreaterThanOrEqual(44);
        }
        await controls[0].tap();
        await expect(explained(page)).toHaveCount(n);
        await expect(worked(page, "explanation-" + n)).toBeFocused();
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      }
      await worked(page, "back").tap();
      await expect(question(page)).toBeFocused();
      await expect(caseView(page).getByRole("img")).toBeVisible();
      await expect(worked(page, "panel")).toHaveAttribute("data-revealed", "2");
    });
  }
});
