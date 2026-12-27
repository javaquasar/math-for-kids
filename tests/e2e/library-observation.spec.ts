import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, type Locale } from "./workshop-controls";

const libraryPath = "practice/library/";
const labels = {
  en: { problem: "Problem", hint: "Show hint" },
  uk: { problem: "Задача", hint: "Показати підказку" },
  ru: { problem: "Задача", hint: "Показать подсказку" },
} satisfies Record<Locale, { problem: string; hint: string }>;
const element = (page: Page, id: string) => page.locator("#library-" + id);
const heading = (page: Page) => element(page, "question");
const answer = (page: Page) => element(page, "answer");
const results = (page: Page) => page.locator(".library-results");
const saved = (page: Page, id: string) => element(page, "later-" + id);

async function openCatalogue(page: Page, locale: Locale) {
  expect((await page.goto(libraryPath))?.status()).toBe(200);
  await ready(page);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await expect(element(page, "search")).toBeVisible();
  await expect(heading(page)).toHaveCount(0);
}

async function startVisit(page: Page, locale: Locale) {
  await startLocale(page, locale);
  await openCatalogue(page, locale);
}

async function returnVisit(page: Page, locale: Locale) {
  const context = page.context();
  await ready(page);
  await page.close();
  const next = await context.newPage();
  await openCatalogue(next, locale);
  return next;
}

async function returnToCatalogue(page: Page) {
  await page.locator(".library-list-return").press("Enter");
  await expect(element(page, "search")).toBeVisible();
}

async function expectCase(page: Page, locale: Locale, id: string) {
  await expect(heading(page)).toHaveText(labels[locale].problem + " " + id);
  await expect(heading(page)).toBeFocused();
}

async function exactResult(page: Page, id: string) {
  const result = results(page).getByRole("button");
  await expect(result).toHaveCount(1);
  await expect(result).toHaveAttribute("id", "library-item-" + id);
  return result;
}

async function findCase(page: Page, locale: Locale, id: string) {
  await element(page, "search").fill(id);
  await (await exactResult(page, id)).press("Enter");
  await expectCase(page, locale, id);
}

const hintToggle = (page: Page, locale: Locale) =>
  page.getByRole("button", { name: labels[locale].hint, exact: true });

async function expectCaseHelpClosed(page: Page, locale: Locale) {
  await expect(hintToggle(page, locale)).toHaveAttribute("aria-expanded", "false");
  await expect(element(page, "hint")).toHaveCount(0);
  await expect(element(page, "strategy-panel")).toHaveCount(0);
  await expect(element(page, "solution-heading")).toHaveCount(0);
  await expect(element(page, "path-context")).toHaveCount(0);
  await expect(element(page, "path-reflection")).toHaveCount(0);
  await expect(element(page, "feedback")).toBeEmpty();
}

async function requestHint(page: Page, locale: Locale) {
  await hintToggle(page, locale).press("Enter");
  await expect(element(page, "hint")).toBeVisible();
  await expect(element(page, "strategy-panel")).toHaveCount(0);
  await expect(element(page, "solution-heading")).toHaveCount(0);
  await expect(element(page, "feedback")).toBeEmpty();
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The optional problem library is absent.");

for (const locale of ["en", "uk", "ru"] as const) {
  test("W27 independent route keeps the return problem unexposed during the first visit in " + locale, async ({ page }) => {
    await startVisit(page, locale);
    const evidence = await getEvidence(page);
    await element(page, "search").fill("M051");
    const first = await exactResult(page, "M051");
    const firstPreview = await first.innerText();
    const firstPreviewForSpeech = await results(page).ariaSnapshot();
    await expect(element(page, "item-M052")).toHaveCount(0);
    await first.press("Enter");
    await expectCase(page, locale, "M051");
    await expect(element(page, "strategy-toggle")).toHaveAttribute("aria-expanded", "false");
    await expectCaseHelpClosed(page, locale);
    await expect(answer(page)).toHaveValue("");
    await answer(page).fill("01");
    await returnToCatalogue(page);
    await exactResult(page, "M051");

    const next = await returnVisit(page, locale);
    await expect(element(next, "search")).toHaveValue("M051");
    await exactResult(next, "M051");
    await expect(element(next, "item-M052")).toHaveCount(0);
    await expect(saved(next, "card")).toHaveCount(0);
    const resumedPreviewForSpeech = await results(next).ariaSnapshot();

    await findCase(next, locale, "M052");
    const targetQuestion = await next.locator(".library-problem-text").innerText();
    expect(targetQuestion.trim()).not.toBe("");
    expect(firstPreview).not.toContain(targetQuestion);
    expect(firstPreviewForSpeech).not.toContain(targetQuestion);
    expect(resumedPreviewForSpeech).not.toContain(targetQuestion);
    await expect(element(next, "strategy-toggle")).toHaveAttribute("aria-expanded", "false");
    await expectCaseHelpClosed(next, locale);
    await expect(answer(next)).toHaveValue("");

    await answer(next).fill("02");
    await expectCaseHelpClosed(next, locale);
    await requestHint(next, locale);
    await returnToCatalogue(next);
    await findCase(next, locale, "M051");
    await expect(answer(next)).toHaveValue("01");
    await expectCaseHelpClosed(next, locale);
    await returnToCatalogue(next);
    await findCase(next, locale, "M052");
    await expect(answer(next)).toHaveValue("02");
    await expect(element(next, "hint")).toBeVisible();
    expect(await getEvidence(next)).toEqual(evidence);
  });

  test("W27 supported route shows the chosen cue on both visits in " + locale, async ({ page }) => {
    await startVisit(page, locale);
    const evidence = await getEvidence(page);
    await expect(saved(page, "card")).toHaveCount(0);
    await findCase(page, locale, "M121");
    await expectCaseHelpClosed(page, locale);
    await expect(answer(page)).toHaveValue("");
    await answer(page).fill("01");

    await expect(saved(page, "case-cue")).toHaveCount(0);
    await expect(saved(page, "save")).toHaveAccessibleName(/M046/);
    await saved(page, "save").press("Enter");
    await expect(saved(page, "case-remove")).toBeFocused();
    await expect(heading(page)).toHaveText(labels[locale].problem + " M121");
    await expectCaseHelpClosed(page, locale);
    const firstCue = saved(page, "case-cue");
    await expect(firstCue).toBeVisible();
    const cueText = await firstCue.innerText();
    expect(cueText.trim()).not.toBe("");
    await returnToCatalogue(page);
    await exactResult(page, "M121");

    const next = await returnVisit(page, locale);
    await expect(element(next, "search")).toHaveValue("M121");
    await exactResult(next, "M121");
    await expect(element(next, "item-M046")).toHaveCount(0);
    await expect(saved(next, "cue")).toBeVisible();
    await expect(saved(next, "cue")).toHaveText(cueText);
    await expect(saved(next, "open")).toHaveAccessibleName(/M046/);
    expect(await getEvidence(next)).toEqual(evidence);

    await saved(next, "open").press("Enter");
    await expectCase(next, locale, "M046");
    await expectCaseHelpClosed(next, locale);
    await expect(answer(next)).toHaveValue("");
    await answer(next).fill("02");
    await expectCaseHelpClosed(next, locale);
    await requestHint(next, locale);
    await returnToCatalogue(next);
    await expect(saved(next, "open")).toBeFocused();
    await expect(element(next, "search")).toHaveValue("M121");

    await (await exactResult(next, "M121")).press("Enter");
    await expectCase(next, locale, "M121");
    await expect(answer(next)).toHaveValue("01");
    await expectCaseHelpClosed(next, locale);
    await returnToCatalogue(next);
    await saved(next, "open").press("Enter");
    await expectCase(next, locale, "M046");
    await expect(answer(next)).toHaveValue("02");
    await expect(element(next, "hint")).toBeVisible();
    expect(await getEvidence(next)).toEqual(evidence);
  });
}
