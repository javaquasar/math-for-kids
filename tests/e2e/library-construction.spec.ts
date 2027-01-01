import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";
import { restartProblem } from "./library-restart-controls";

const question = (page: Page) => page.locator("#library-question");
const search = (page: Page) => page.locator("#library-search");
const caseView = (page: Page) => page.locator(".library-case");
const paperInput = (page: Page) => page.locator("#library-answer");
const paperStatus = (page: Page) => page.locator("#library-feedback");
const solution = (page: Page) => page.locator("#library-solution-heading");
const toggle = (page: Page) => page.locator("#library-construction-toggle");
const work = (page: Page) => page.locator("#library-construction-work");
const input = (page: Page) => page.locator("#library-construction-input");
const check = (page: Page) => page.locator("#library-construction-check");
const reset = (page: Page) => page.locator("#library-construction-reset");
const status = (page: Page) => work(page).getByRole("status");
const key = (page: Page, symbol: string) => work(page).locator('[data-symbol="' + symbol + '"]');
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const words = {
  en: { count: "Try a bead count", expression: "Build an expression", check: "Check work", reset: "Clear trial",
    keys: "Expression symbols", open: "Open parenthesis" },
  uk: { count: "Перевірити кількість намистин", expression: "Скласти вираз", check: "Перевірити спробу", reset: "Очистити спробу",
    keys: "Знаки для виразу", open: "Відкрити дужку" },
  ru: { count: "Проверить количество бусин", expression: "Составить выражение", check: "Проверить попытку", reset: "Очистить попытку",
    keys: "Знаки для выражения", open: "Открыть скобку" },
} as const;

async function selectCase(page: Page, locale: Locale, id: string) {
  await search(page).fill(id);
  await page.locator("#library-item-" + id).press("Enter");
  await expect(question(page)).toHaveText(libraryWords(locale).problem + " " + id);
  await expect(question(page)).toBeFocused();
}

async function start(page: Page, locale: Locale, id: string) {
  await startLocale(page, locale);
  expect((await page.goto("practice/library/"))?.status()).toBe(200);
  await ready(page);
  await selectCase(page, locale, id);
}

async function openWork(page: Page, label: string) {
  await expect(toggle(page)).toHaveAccessibleName(label);
  await expect(toggle(page)).toHaveAttribute("aria-expanded", "false");
  await expect(work(page)).toHaveCount(0);
  await toggle(page).press("Enter");
  await expect(toggle(page)).toBeFocused();
  await expect(toggle(page)).toHaveAttribute("aria-controls", "library-construction-work");
  await expect(toggle(page)).toHaveAttribute("aria-expanded", "true");
  await expect(status(page)).toHaveAttribute("aria-atomic", "true");
}

async function tryValue(page: Page, value: string) {
  await input(page).fill(value);
  await expect(status(page)).toBeEmpty();
  await check(page).press("Enter");
  await expect(status(page)).not.toBeEmpty();
  await expect(solution(page)).toHaveCount(0);
  return status(page).textContent();
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The authorised W15 package is optional and its source file is absent.");

test("W20 checks the learner's own ticket list and keeps ordinary numeric work independent", async ({ page }) => {
  await start(page, "en", "M020");
  await expect(caseView(page).locator(".library-problem-text")).toContainText(/must start with a nonzero digit/i);
  const evidence = await getEvidence(page);
  await paperInput(page).fill("5");
  await button(page, "Check answer").press("Enter");
  await expect(paperStatus(page)).toHaveAttribute("data-result", "incorrect");
  await openWork(page, "Check a list");

  await expect(input(page)).toHaveAccessibleName("Your list");
  await expect(input(page)).toHaveValue("");
  await expect(work(page)).not.toContainText(/\b(?:366|660|663|666|669|966)\b/u);
  await check(page).press("Enter");
  await expect(status(page)).not.toBeEmpty();
  const blank = await status(page).textContent();

  const invalid = await tryValue(page, "066, 660");
  await expect(status(page)).toContainText(/must start with a nonzero digit/i);
  await expect(status(page)).toHaveAttribute("data-result", "list-invalid");
  await expect(input(page)).toHaveAttribute("aria-invalid", "true");
  const emptyEntry = await tryValue(page, "660, , 663");
  const duplicate = await tryValue(page, "660; 660");
  await expect(status(page)).toHaveAttribute("data-result", "list-duplicate");
  const incomplete = await tryValue(page, "660");
  await expect(status(page)).toHaveAttribute("data-result", "list-incomplete");
  expect(new Set([blank, invalid, duplicate, incomplete]).size).toBe(4);
  expect(emptyEntry).not.toBe(incomplete);
  await expect(status(page)).not.toContainText(/\b(?:366|663|666|669|966|6)\b/u);

  await input(page).fill("966; 660, 666");
  await input(page).press("End");
  await input(page).press("Enter");
  await expect(input(page)).toHaveValue("966; 660, 666\n");
  await expect(status(page)).toBeEmpty();
  const completeList = "966; 660, 666\n669 663 366";
  const complete = await tryValue(page, completeList);
  await expect(status(page)).toHaveAttribute("data-result", "correct");
  expect(complete).not.toBe(incomplete);
  await expect(paperInput(page)).toHaveValue("5");
  await expect(paperStatus(page)).toHaveAttribute("data-result", "incorrect");

  await button(page, "Back to the list").press("Enter");
  await selectCase(page, "en", "M021");
  await expect(toggle(page)).toHaveCount(0);
  await button(page, "Back to the list").press("Enter");
  await selectCase(page, "en", "M020");
  await expect(toggle(page)).toHaveAttribute("aria-expanded", "true");
  await expect(input(page)).toHaveValue(completeList);
  await expect(status(page)).toHaveAttribute("data-result", "correct");

  await reset(page).press("Enter");
  await expect(input(page)).toBeFocused();
  await expect(input(page)).toHaveValue("");
  await expect(status(page)).toBeEmpty();
  await expect(paperInput(page)).toHaveValue("5");
  await expect(paperStatus(page)).toHaveAttribute("data-result", "incorrect");
  expect(await getEvidence(page)).toEqual(evidence);
});

test("W20 tests bead counts without disclosing the Yes or No answer", async ({ page }) => {
  await start(page, "en", "M067");
  const figure = caseView(page).getByRole("img");
  await expect(figure).toHaveAccessibleName(/the question mark asks whether dividing by 24 also gives a whole number\./i);
  await page.getByRole("radio", { name: "Yes", exact: true }).press("Space");
  await openWork(page, words.en.count);
  await expect(work(page)).not.toContainText(/\b(?:36|72|108)\b|counterexample/i);

  const firstCondition = await tryValue(page, "12");
  await expect(status(page)).toHaveAttribute("data-result", "counter-only-12");
  const lastCondition = await tryValue(page, "72");
  await expect(status(page)).toHaveAttribute("data-result", "counter-all-three");
  const counterexample = await tryValue(page, "108");
  expect(new Set([firstCondition, lastCondition, counterexample]).size).toBe(3);
  await expect(status(page)).toHaveAttribute("data-result", "correct");
  await expect(page.getByRole("radio", { name: "Yes", exact: true })).toBeChecked();
  await expect(paperStatus(page)).toBeEmpty();
  await expect(figure).toBeVisible();
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await expect(toggle(page)).toHaveAttribute("aria-expanded", "true");
  await expect(input(page)).toHaveValue("108");
  await expect(status(page)).toHaveText(counterexample ?? "");

  let previousFeedback = counterexample;
  for (const [from, to] of [["en", "uk"], ["uk", "ru"], ["ru", "en"]] as const) {
    await switchLanguage(page, from, to);
    await expect(question(page)).toHaveText(libraryWords(to).problem + " M067");
    await expect(toggle(page)).toHaveAccessibleName(words[to].count);
    await expect(check(page)).toHaveAccessibleName(words[to].check);
    await expect(reset(page)).toHaveAccessibleName(words[to].reset);
    await expect(input(page)).toHaveValue("108");
    await expect(status(page)).toHaveAttribute("data-result", "correct");
    const localized = await status(page).textContent();
    expect(localized).not.toBe(previousFeedback);
    previousFeedback = localized;
    await expect(page.getByRole("radio", { name: libraryWords(to).yes, exact: true })).toBeChecked();
    await expect(figure).toBeVisible();
    await expect(solution(page)).toHaveCount(0);
  }

  await button(page, "Check answer").press("Enter");
  await expect(paperStatus(page)).toHaveAttribute("data-result", "incorrect");
  await restartProblem(page, "confirm");
  await expect(toggle(page)).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("radio", { name: "Yes", exact: true })).not.toBeChecked();
  await expect(paperStatus(page)).toBeEmpty();
  await openWork(page, words.en.count);
  await expect(input(page)).toHaveValue("");
  await expect(status(page)).toBeEmpty();
});

test("W20 keeps active pasted text local and reports overlong input to the learner", async ({ page }) => {
  await start(page, "en", "M054");
  await openWork(page, words.en.expression);
  const ownWords = "try this";
  await input(page).fill(ownWords);
  await expect(input(page)).toHaveValue(ownWords);
  await ready(page);
  await switchLanguage(page, "en", "uk");
  await expect(input(page)).not.toHaveValue(ownWords);
  await expect(status(page)).toBeEmpty();

  await tryValue(page, "(4+4):4" + " ".repeat(120));
  await expect(status(page)).toHaveAttribute("data-result", "too-long");
  await expect(input(page)).toHaveAttribute("aria-invalid", "true");

  await tryValue(page, "4+4-4");
  await expect(status(page)).toHaveAttribute("data-result", "expression-wrong-value");
  await input(page).fill("((4+4):4)");
  await expect(status(page)).toBeEmpty();
  await input(page).press("Enter");
  await expect(status(page)).toHaveAttribute("data-result", "correct");
  await expect(paperStatus(page)).toBeEmpty();
});

test("W20 appends palette symbols on reopening and inserts at the caret after editing", async ({ page }) => {
  await start(page, "en", "M054");
  await openWork(page, words.en.expression);
  await input(page).fill("(4+4)");
  await toggle(page).press("Enter");
  await toggle(page).press("Enter");
  await key(page, "÷").press("Enter");
  await expect(input(page)).toHaveValue("(4+4)÷");
  await key(page, "4").press("Enter");
  await expect(input(page)).toHaveValue("(4+4)÷4");
  await expect(status(page)).toBeEmpty();

  await input(page).fill("4+4)÷4");
  await input(page).press("Home");
  await key(page, "(").press("Enter");
  await expect(input(page)).toHaveValue("(4+4)÷4");
  await expect(key(page, "(")).toBeFocused();
});

test.describe("W20 expression controls at 320 CSS px and 200% text", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 640 } });

  for (const locale of ["en", "uk", "ru"] as const) {
    test("builds an expression by touch in " + locale, async ({ page }) => {
      await start(page, locale, "M054");
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      const noOverflow = () => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      await noOverflow();
      await expect(toggle(page)).toHaveAccessibleName(words[locale].expression);
      await toggle(page).tap();
      await noOverflow();
      await expect(input(page)).toHaveValue("");
      const keys = work(page).getByRole("group", { name: words[locale].keys, exact: true });
      await expect(keys.getByRole("button")).toHaveCount(7);
      await expect(key(page, "(")).toHaveAccessibleName(words[locale].open);
      await expect(check(page)).toHaveAccessibleName(words[locale].check);
      await expect(reset(page)).toHaveAccessibleName(words[locale].reset);
      await expect(work(page)).not.toContainText(/\(4\s*\+\s*4\)/u);
      await expect(solution(page)).toHaveCount(0);
      for (const control of [toggle(page), input(page), check(page), reset(page), ...await keys.getByRole("button").all()]) {
        const bounds = await control.boundingBox();
        expect(bounds?.width).toBeGreaterThanOrEqual(44);
        expect(bounds?.height).toBeGreaterThanOrEqual(44);
      }

      await input(page).press("Tab");
      await expect(key(page, "4")).toBeFocused();
      await expect(key(page, "4")).toHaveCSS("outline-style", "solid");
      for (const symbol of ["(", "4", "+", "4", ")", "÷", "4"]) await key(page, symbol).tap();
      await expect(input(page)).toHaveValue("(4+4)÷4");
      await expect(status(page)).toBeEmpty();
      await check(page).tap();
      await expect(status(page)).toHaveAttribute("data-result", "correct");
      await expect(paperStatus(page)).toBeEmpty();
      await expect(solution(page)).toHaveCount(0);
      await noOverflow();
    });
  }
});
