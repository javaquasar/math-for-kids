import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import type { LibraryEdition, LibraryProblem } from "../../src/content/library";
import { libraryWords } from "../../src/content/library-copy";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";
import { restartProblem } from "./library-restart-controls";

const libraryPath = "practice/library/";
const caseView = (page: Page) => page.locator(".library-case");
const question = (page: Page) => page.locator("#library-question");
const answer = (page: Page) => page.locator("#library-answer");
const status = (page: Page) => caseView(page).getByRole("status");
const solution = (page: Page) => page.locator("#library-solution-heading");
const panel = (page: Page) => page.locator("#library-hint-step");
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const words = {
  en: { heading: "Hints", choices: ["Reminder", "Next step", "Specific clue"] },
  uk: { heading: "Підказки", choices: ["Нагадування", "Наступний крок", "Точніша підказка"] },
  ru: { heading: "Подсказки", choices: ["Напоминание", "Следующий шаг", "Более точная подсказка"] },
} as const;
const locales = ["en", "uk", "ru"] as const;
const stagedCases = [["M045", /\b(?:2|21|126)\b/u], ["M081", /\b170\b/u], ["M090", /\b7\b/u]] as const;
const mistakes = [
  { id: "M080", target: "17", correct: "7", nextAction: { en: /add/i, uk: /додати/i, ru: /добавить/i } },
  { id: "M081", target: "86", correct: "170", nextAction: { en: /total|size/i, uk: /понад|більше|кількіст/i, ru: /больше|количеств/i } },
  { id: "M088", target: "8", correct: "16", nextAction: { en: /empty|spaces/i, uk: /вільн|порожн/i, ru: /свободн|пуст/i } },
  { id: "M090", target: "6", correct: "7", nextAction: {
    en: /divide the result evenly by 5 again/i, uk: /результат знову ділиться на 5/i, ru: /результат на 5 нацело ещё раз/i,
  } },
  { id: "M103", target: "6", correct: "5", nextAction: { en: /four-digit/i, uk: /чотирицифров/i, ru: /четырёхзнач|четырехзнач/i } },
] as const;

const hints = (page: Page, locale: Locale) => caseView(page).getByRole("region", { name: words[locale].heading, exact: true });

async function openCase(page: Page, locale: Locale, id: string) {
  await startLocale(page, locale);
  expect((await page.goto(libraryPath))?.status()).toBe(200);
  await ready(page);
  await page.locator("#library-search").fill(id);
  await page.locator("#library-item-" + id).press("Enter");
  await expect(question(page)).toHaveText(libraryWords(locale).problem + " " + id);
  await expect(question(page)).toBeFocused();
}

async function caseFromEdition(page: Page, locale: Locale, id: string): Promise<LibraryProblem> {
  const response = await page.request.get("steps/library-" + locale + ".json");
  expect(response.ok()).toBe(true);
  const edition = await response.json() as LibraryEdition;
  expect(edition.locale).toBe(locale);
  const item = edition.problems.find(problem => problem.id === id);
  if (!item) throw new Error("Missing " + id + " in " + locale);
  return item;
}

function omitHeadingLevel(snapshot: string) {
  // Playwright includes heading levels as metadata after the accessible name.
  return snapshot.replace(/^([ \t]*- heading "(?:[^"\\]|\\.)*"(?: \[[\w=-]+\])*) \[level=2\]/gmu, "$1");
}

async function expectClosed(page: Page, locale: Locale, clueTexts: readonly string[]) {
  await expect(hints(page, locale).getByRole("button", { expanded: false })).toHaveCount(3);
  await expect(panel(page)).toHaveCount(0);
  await expect(solution(page)).toHaveCount(0);
  for (const clue of clueTexts) await expect(caseView(page)).not.toContainText(clue);
  const accessible = await caseView(page).ariaSnapshot();
  for (const clue of clueTexts) expect(accessible).not.toContain(clue);
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The authorised W15 package is optional and its source file is absent.");

for (const locale of locales) {
  for (const [id, answerMarker] of stagedCases) {
    test("W18 opens one clue at a time for " + id + " in " + locale, async ({ page }) => {
      await openCase(page, locale, id);
      const copy = libraryWords(locale);
      const item = await caseFromEdition(page, locale, id);
      const clueTexts = item.hints;
      if (!clueTexts) throw new Error("Expected three packaged hints for " + id);
      expect(clueTexts).toHaveLength(3);
      expect(new Set(clueTexts).size).toBe(3);
      for (const clue of clueTexts) expect(clue).not.toMatch(answerMarker);
      const originalFigure = item.figure ? caseView(page).getByRole("img", { name: item.figure.alt, exact: true }) : null;

      const choices = hints(page, locale).getByRole("button");
      await expect(choices).toHaveCount(3);
      for (const [index, label] of words[locale].choices.entries()) {
        await expect(choices.nth(index)).toHaveAccessibleName(label);
      }
      await expectClosed(page, locale, clueTexts);
      await expect(caseView(page)).not.toContainText(answerMarker);
      if (id === "M045") {
        expect(omitHeadingLevel(await caseView(page).ariaSnapshot())).not.toMatch(answerMarker);
      }
      if (originalFigure) {
        await expect(originalFigure).toBeVisible();
        await expect(originalFigure).not.toHaveAccessibleName(answerMarker);
      }

      // Reveal from a fresh draft before reading any hint.
      await button(page, copy.reveal).press("Enter");
      await expect(status(page)).toHaveAttribute("data-result", "revealed");
      await expect(solution(page)).toBeFocused();
      await expect(caseView(page)).toContainText(item.solution);
      await restartProblem(page, "direct");
      await expect(question(page)).toBeFocused();
      await expectClosed(page, locale, clueTexts);

      // Start with the deepest clue, then move to each of the others.
      for (const index of [2, 0, 1]) {
        const control = button(page, words[locale].choices[index]);
        await control.press(index === 2 ? "Space" : "Enter");
        await expect(control).toBeFocused();
        await expect(control).toHaveAttribute("aria-expanded", "true");
        await expect(control).toHaveAttribute("aria-controls", "library-hint-step");
        await expect(hints(page, locale).getByRole("button", { expanded: true })).toHaveCount(1);
        await expect(panel(page)).toHaveText(clueTexts[index]);
        await expect(solution(page)).toHaveCount(0);
        await expect(caseView(page)).not.toContainText(answerMarker);
        const accessible = await caseView(page).ariaSnapshot();
        expect(id === "M045" ? omitHeadingLevel(accessible) : accessible).not.toMatch(answerMarker);
        for (const [otherIndex, clue] of clueTexts.entries()) {
          if (otherIndex === index) continue;
          await expect(caseView(page)).not.toContainText(clue);
          expect(accessible).not.toContain(clue);
        }
        if (originalFigure) await expect(originalFigure).toBeVisible();
      }
      await button(page, words[locale].choices[1]).press("Space");
      await expectClosed(page, locale, clueTexts);
    });
  }

  for (const { id, target, correct, nextAction } of mistakes) {
    test("W19 responds to the submitted " + target + " for " + id + " in " + locale, async ({ page }) => {
      await openCase(page, locale, id);
      const copy = libraryWords(locale);
      const item = await caseFromEdition(page, locale, id);
      const coaching = item.mistakeFeedback;
      expect(coaching?.value).toBe(Number(target));
      if (!coaching) throw new Error("Missing packaged feedback for " + id);
      const check = () => button(page, copy.check).press("Enter");

      await check();
      await expect(status(page)).toHaveAttribute("data-result", "blank");
      await expect(status(page)).toHaveText(copy.blank);

      await answer(page).fill(target);
      await expect(status(page)).toBeEmpty();
      await check();
      await expect(status(page)).toHaveAttribute("data-result", "incorrect");
      await expect(status(page)).toHaveAttribute("aria-atomic", "true");
      await expect(status(page)).toHaveText(nextAction[locale]);
      await expect(status(page)).toHaveText(coaching.text);
      if (id === "M090") await expect(status(page)).not.toContainText(/\bfactors?\b|множник|множител/iu);
      await expect(status(page)).not.toHaveText(copy.incorrect);
      await expect(status(page)).not.toContainText(new RegExp("\\b" + correct + "\\b"));
      await expect(answer(page)).toHaveAccessibleDescription(nextAction[locale]);
      await expect(solution(page)).toHaveCount(0);
      await expect(panel(page)).toHaveCount(0);

      await answer(page).fill("1");
      await expect(status(page)).toBeEmpty();
      await check();
      await expect(status(page)).toHaveAttribute("data-result", "incorrect");
      await expect(status(page)).toHaveText(copy.incorrect);
      await expect(solution(page)).toHaveCount(0);

      await answer(page).fill("2.5");
      await check();
      await expect(status(page)).toHaveAttribute("data-result", "invalid");
      await expect(status(page)).toHaveText(copy.invalid);

      await answer(page).fill(correct);
      await check();
      await expect(status(page)).toHaveAttribute("data-result", "correct");
      await expect(status(page)).toHaveText(copy.correct);
      await expect(solution(page)).toBeFocused();
    });
  }
}

test("W18 saves disclosure per case and restores the current translation on reload and language switch", async ({ page }) => {
  await openCase(page, "en", "M081");
  const evidence = await getEvidence(page);
  await answer(page).fill("86");
  await button(page, libraryWords("en").check).press("Enter");
  await expect(status(page)).toHaveAttribute("data-result", "incorrect");
  await button(page, words.en.choices[2]).press("Enter");
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await expect(button(page, words.en.choices[2])).toHaveAttribute("aria-expanded", "true");

  for (const [from, to] of [["en", "uk"], ["uk", "ru"], ["ru", "en"]] as const) {
    const before = await panel(page).textContent();
    await switchLanguage(page, from, to);
    await expect(question(page)).toHaveText(libraryWords(to).problem + " M081");
    await expect(answer(page)).toHaveValue("86");
    await expect(button(page, words[to].choices[2])).toHaveAttribute("aria-expanded", "true");
    const switched = await caseFromEdition(page, to, "M081");
    if (!switched.hints || !switched.mistakeFeedback) throw new Error("Missing M081 help in " + to);
    await expect(panel(page)).toHaveText(switched.hints[2]);
    await expect(status(page)).toHaveText(switched.mistakeFeedback.text);
    expect(await panel(page).textContent()).not.toBe(before);
  }

  await button(page, words.en.choices[2]).press("Enter");
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await expect(answer(page)).toHaveValue("86");
  await expect(panel(page)).toHaveCount(0);
  await expect(hints(page, "en").getByRole("button", { expanded: false })).toHaveCount(3);
  await button(page, "Back to the list").press("Enter");
  await page.locator("#library-search").fill("M093");
  await page.locator("#library-item-M093").press("Enter");
  await expect(hints(page, "en")).toHaveCount(0);
  await button(page, "Show hint").press("Enter");
  await expect(page.locator("#library-hint")).toBeVisible();
  expect(await getEvidence(page)).toEqual(evidence);
});

test.describe("W18 touch and keyboard at 320 CSS px and 200% text", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 640 } });

  for (const locale of locales) {
    test("keeps all clue controls and the solution reachable in " + locale, async ({ page }) => {
      await openCase(page, locale, "M045");
      const copy = libraryWords(locale);
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      const noOverflow = () => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      await noOverflow();

      const controls = words[locale].choices.map(name => button(page, name));
      const reveal = button(page, copy.reveal);
      for (const control of [...controls, reveal]) {
        const bounds = await control.boundingBox();
        expect(bounds?.width).toBeGreaterThanOrEqual(44);
        expect(bounds?.height).toBeGreaterThanOrEqual(44);
      }

      await page.keyboard.press("Tab");
      await expect(answer(page)).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(button(page, copy.check)).toBeFocused();
      for (const control of controls) {
        await page.keyboard.press("Tab");
        await expect(control).toBeFocused();
        await expect(control).toHaveCSS("outline-style", "solid");
      }
      await page.keyboard.press("Tab");
      await expect(reveal).toBeFocused();

      await controls[2].tap();
      await expect(panel(page)).toBeVisible();
      await expect(caseView(page).getByRole("img")).toBeVisible();
      await noOverflow();
      await controls[2].tap();
      await expect(panel(page)).toHaveCount(0);
      await reveal.tap();
      await expect(solution(page)).toBeFocused();
      await noOverflow();
    });
  }
});
