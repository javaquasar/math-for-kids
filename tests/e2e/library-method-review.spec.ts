import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import type { Profile } from "../../src/storage/learner";
import type { ReviewState } from "../../src/learning/review";
import type { LibraryEdition } from "../../src/content/library";
import { libraryWords } from "../../src/content/library-copy";
import { startLocale } from "./puzzle-controls";
import { studySnapshot } from "./workbook-study";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";

const path = "practice/library/";
const locales = ["en", "uk", "ru"] as const;
const ids = ["M045", "M081", "M090"] as const;
const answers = ["2", "170", "7"] as const;
const labels = {
  en: "Review the method", uk: "Повторити спосіб розв’язання", ru: "Повторить способ решения",
} as const;
const item = (page: Page, id: string) => page.locator("#library-" + id);
const method = (page: Page, id: string) => item(page, "method-review-" + id);
const worked = (page: Page, id: string) => item(page, "worked-" + id);
const step = (page: Page, n: number) => method(page, "step-" + n);
const solution = (page: Page) => page.locator(".library-solution");
const panel = (page: Page) => method(page, "panel");
const reveal = (page: Page, locale: Locale) => page.getByRole("button", { name: libraryWords(locale).reveal, exact: true });
const check = (page: Page, locale: Locale) => page.getByRole("button", { name: libraryWords(locale).check, exact: true });

async function enter(page: Page, locale: Locale) {
  await startLocale(page, locale);
  expect((await page.goto(path))?.status()).toBe(200);
  await expect(item(page, "search")).toBeVisible();
  await ready(page);
}
async function select(page: Page, id: string) {
  await item(page, "search").fill(id);
  await item(page, "item-" + id).press("Enter");
  await expect(item(page, "question")).toContainText(id);
}
function caseSnapshot(snapshot: unknown[], id: string) {
  const [profiles, attempts, pending] = snapshot;
  const [profile] = profiles as Profile[];
  return { entry: profile.slices["library-v1/case/" + id], attempts, pending };
}

async function evidenceCounts(page: Page) {
  const { attempts, pending, review } = await getEvidence(page) as { attempts: unknown[]; pending: unknown[]; review: ReviewState };
  return { attempts, pending, skills: review.skills };
}

async function closed(page: Page) {
  await expect(method(page, "toggle")).toHaveAttribute("aria-expanded", "false");
  await expect(panel(page)).toHaveCount(0);
}
async function firstStep(page: Page) {
  await method(page, "toggle").press("Enter");
  await expect(method(page, "heading")).toBeFocused();
  await expect(step(page, 1)).toBeVisible();
  await expect(step(page, 2)).toHaveCount(0);
  await expect(step(page, 3)).toHaveCount(0);
}
async function advance(page: Page, n: number) {
  await method(page, "next").press("Enter");
  await expect(step(page, n)).toBeFocused();
  await expect(step(page, n - 1)).toBeVisible();
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The optional problem library is absent.");

for (const [localeIndex, locale] of locales.entries()) {
  test("W40 reads all three solved methods without another attempt in " + locale, async ({ page }) => {
    await enter(page, locale);
    const response = await page.request.get("steps/library-" + locale + ".json");
    expect(response.ok()).toBe(true);
    const edition = await response.json() as LibraryEdition;
    const evidence = await evidenceCounts(page);
    for (const [index, id] of ids.entries()) {
      const problem = edition.problems.find(problem => problem.id === id);
      if (!problem?.workedReasoning) throw new Error("Missing packaged W29 plan");
      const plan = problem.workedReasoning;
      const finish = (localeIndex + index) % 3;
      await select(page, id);
      await expect(method(page, "toggle")).toHaveCount(0);
      await expect(solution(page)).toHaveCount(0);
      const original = page.locator(".library-problem-text");
      const originalText = await original.textContent();
      if (finish) {
        await worked(page, "toggle").press("Enter");
        for (let n = 1; n <= finish; n++) {
          await worked(page, "next").press("Enter");
          await expect(worked(page, "panel")).toHaveAttribute("data-revealed", String(n));
          await expect(method(page, "toggle")).toHaveCount(0);
        }
      }
      if (finish === 1) {
        await item(page, "answer").fill(answers[index]);
        await check(page, locale).press("Enter");
      } else if (finish === 2) await worked(page, "reveal").press("Enter");
      else await reveal(page, locale).press("Enter");
      await expect(item(page, "solution-heading")).toBeFocused();
      await expect(item(page, "feedback")).toHaveAttribute("data-result", finish === 1 ? "correct" : "revealed");
      await expect(solution(page)).toContainText(problem.solution);
      await expect(solution(page).locator("#library-method-review-toggle")).toHaveAccessibleName(labels[locale]);
      await closed(page);
      const saved = await studySnapshot(page);
      await firstStep(page);
      await advance(page, 2);
      await method(page, "next").press("Escape");
      await expect(method(page, "toggle")).toBeFocused();
      await closed(page);
      await method(page, "toggle").press("Enter");
      await expect(step(page, 2)).toBeVisible();
      await expect(step(page, 3)).toHaveCount(0);
      await advance(page, 3);
      await expect(method(page, "next")).toHaveCount(0);
      if (id === "M045") {
        await expect(item(page, "worked-resolution")).toHaveCount(finish === 2 ? 1 : 0);
        await expect(step(page, 3).locator("..")).toContainText("21 × 6 = 126");
      }
      await expect(panel(page).locator("input,textarea,form,[contenteditable],figure,img")).toHaveCount(0);
      const aria = await panel(page).ariaSnapshot();
      for (const prediction of [...plan.steps.map(s => s.prompt), plan.final.prompt]) {
        await expect(panel(page)).not.toContainText(prediction);
        expect(aria).not.toContain(prediction);
      }
      await expect(original).toHaveText(originalText ?? "");
      if (problem.figure) {
        const originalFigure = page.locator(".library-case").getByRole("img", { name: problem.figure.alt, exact: true });
        await expect(originalFigure).toHaveCount(1);
        await expect(originalFigure).toBeVisible();
      }
      expect(await studySnapshot(page)).toEqual(saved);
      await method(page, "close").press("Enter");
      await expect(method(page, "toggle")).toBeFocused();
      await closed(page);
      if (id === "M090") {
        expect((await page.reload())?.status()).toBe(200);
        await expect(item(page, "question")).toContainText(id);
        await expect(solution(page)).toContainText(problem.solution);
        await closed(page);
        await firstStep(page);
        expect(caseSnapshot(await studySnapshot(page), id)).toEqual(caseSnapshot(saved, id));
      }
      await page.locator(".library-list-return").press("Enter");
    }
    expect(await evidenceCounts(page)).toEqual(evidence);
  });
}

test("W40 review and language switch preserve the saved solution and isolate the W30 example draft", async ({ page }) => {
  await enter(page, "en");
  await select(page, "M045");
  await item(page, "answer").fill("2");
  await check(page, "en").press("Enter");
  await expect(item(page, "solution-heading")).toBeFocused();
  const saved = await studySnapshot(page);
  await item(page, "variants-toggle").press("Enter");
  await item(page, "variant-answer").fill("05");
  await firstStep(page);
  await advance(page, 2);
  await advance(page, 3);
  await expect(item(page, "variant-answer")).toHaveValue("05");
  await expect(item(page, "variant-solution")).toHaveCount(0);
  expect(await studySnapshot(page)).toEqual(saved);
  await switchLanguage(page, "en", "uk");
  await closed(page);
  await expect(item(page, "variants-panel")).toHaveCount(0);
  await expect(item(page, "feedback")).toHaveAttribute("data-result", "correct");
  await firstStep(page);
  await switchLanguage(page, "uk", "en");
  await closed(page);
  await expect(item(page, "variants-panel")).toHaveCount(0);
  await expect(item(page, "feedback")).toHaveAttribute("data-result", "correct");
  expect(caseSnapshot(await studySnapshot(page), "M045")).toEqual(caseSnapshot(saved, "M045"));
});

test("W40 a solved mixed question keeps its position across review and reload", async ({ page }) => {
  await enter(page, "en");
  await item(page, "mixed-entry").press("Enter");
  for (const topic of ["divisibility", "numbers"]) {
    await item(page, "mixed-chooser").locator('input[name="library-mixed-topic"][value="' + topic + '"]').press("Space");
  }
  await item(page, "mixed-start").press("Enter");
  for (let n = 0; n < 8; n++) await item(page, "mixed-next-set").press("Enter");
  await item(page, "mixed-step-M081").press("Enter");
  await expect(item(page, "question")).toContainText("M081");
  const originalPosition = await item(page, "mixed-position").innerText();
  await reveal(page, "en").press("Enter");
  await expect(item(page, "solution-heading")).toBeFocused();
  await expect(item(page, "mixed-solution-note")).toBeVisible();
  const saved = await studySnapshot(page);
  await firstStep(page);
  await advance(page, 2);
  await advance(page, 3);
  await expect(item(page, "mixed-position")).toHaveText(originalPosition);
  expect(await studySnapshot(page)).toEqual(saved);
  await page.reload();
  await expect(item(page, "question")).toContainText("M081");
  await expect(item(page, "mixed-position")).toHaveText(originalPosition);
  await closed(page);
  await item(page, "mixed-overview-back").press("Enter");
  await expect(item(page, "mixed-step-M081")).toBeFocused();
  await item(page, "mixed-step-M081").press("Enter");
  await closed(page);
  await firstStep(page);
  expect(caseSnapshot(await studySnapshot(page), "M081")).toEqual(caseSnapshot(saved, "M081"));
});

test("W40 respects C11 consent before a protected solution and adds no evidence after disclosure", async ({ page }) => {
  await startLocale(page, "en");
  await page.goto("review/C11/");
  await page.locator("#text").fill("fac");
  await ready(page);
  await page.goto(path);
  await select(page, "M081");
  const baseline = await getEvidence(page);
  await reveal(page, "en").press("Enter");
  const consent = page.getByRole("dialog");
  await expect(consent).toBeVisible();
  await expect(method(page, "toggle")).toHaveCount(0);
  expect(await page.locator(".library-case").ariaSnapshot()).not.toMatch(/\bfactors?\b/i);
  await consent.getByRole("button", { name: "Keep trying", exact: true }).press("Enter");
  await expect(consent).toHaveCount(0);
  await expect(reveal(page, "en")).toBeFocused();
  await expect(solution(page)).toHaveCount(0);
  await expect(method(page, "toggle")).toHaveCount(0);
  expect(await getEvidence(page)).toEqual(baseline);

  await page.goto("review/C11/");
  await expect(page.locator("#text")).toHaveValue("fac");
  await page.goto(path);
  await expect(item(page, "question")).toContainText("M081");
  await item(page, "answer").fill("170");
  await check(page, "en").press("Enter");
  await expect(item(page, "feedback")).toHaveAttribute("data-result", "correct");
  await expect(method(page, "toggle")).toHaveCount(0);
  await expect(solution(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Keep trying", exact: true }).press("Enter");
  await expect(item(page, "question")).toBeFocused();
  await expect(method(page, "toggle")).toHaveCount(0);
  expect(await getEvidence(page)).toEqual(baseline);

  await item(page, "reopen-solution").press("Enter");
  await consent.getByRole("button", { name: "Show the word", exact: true }).press("Enter");
  await expect(item(page, "solution-heading")).toBeFocused();
  await expect(solution(page)).toContainText(/\bfactors?\b/i);
  await closed(page);
  const saved = await studySnapshot(page);
  await firstStep(page);
  await advance(page, 2);
  await advance(page, 3);
  expect(await studySnapshot(page)).toEqual(saved);
});