import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";
import { restartProblem } from "./library-restart-controls";

const question = (page: Page) => page.locator("#library-question");
const search = (page: Page) => page.locator("#library-search");
const answer = (page: Page) => page.locator("#library-answer");
const hint = (page: Page) => page.locator("#library-hint");
const solution = (page: Page) => page.locator("#library-solution-heading");
const feedback = (page: Page) => page.locator("#library-feedback");
const count = (page: Page) => page.locator(".library-count");
const activity = (page: Page) => page.locator("#library-activity");
const item = (page: Page, id: string) => page.locator("#library-item-" + id);
const related = (page: Page) => page.locator("#library-related-open");
const panel = (page: Page) => page.locator("[data-library-related]");
const back = (page: Page) => page.locator("#library-related-back");
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const select = (page: Page, name: string) => page.getByRole("combobox", { name, exact: true });
const figure = (page: Page) => page.locator(".library-case").getByRole("img");
const words = { en: "First steps", uk: "Перші кроки", ru: "Первые шаги" } as const;

const pairs = [
  { starter: "M121", challenge: "M046", topic: "logic", picture: "robots" },
  { starter: "M122", challenge: "M094", topic: "counting", picture: "choice-tiles" },
  { starter: "M123", challenge: "M024", topic: "games", picture: "apple-trees" },
] as const;

async function start(page: Page, locale: Locale = "en") {
  await startLocale(page, locale);
  expect((await page.goto("practice/library/"))?.status()).toBe(200);
  await ready(page);
  await expect(search(page)).toBeVisible();
}

async function openCase(page: Page, id: string, searchById = true) {
  if (searchById) await search(page).fill(id);
  await item(page, id).press("Enter");
  await expect(question(page)).toContainText(id);
  await expect(question(page)).toBeFocused();
}

async function follow(page: Page, id: string) {
  await related(page).press("Enter");
  await expect(question(page)).toContainText(id);
  await expect(question(page)).toBeFocused();
  await expect(back(page)).toBeVisible();
  await expect(page.locator(".library-pager")).toHaveCount(0);
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The optional problem library is absent.");

test("W24 finds exactly three first steps and keeps the six interactive cases distinct", async ({ page }) => {
  await start(page);
  await expect(count(page)).toHaveText("Found 123");
  await activity(page).selectOption("interactive");
  await expect(count(page)).toHaveText("Found 6");
  await expect(page.locator(".library-foundation-badge")).toHaveCount(0);
  await activity(page).selectOption("foundation");
  await expect(count(page)).toHaveText("Found 3");
  for (const { starter, challenge, topic } of pairs) {
    await expect(item(page, starter).locator(".library-foundation-badge")).toHaveText(words.en);
    await expect(item(page, challenge)).toHaveCount(0);
    await select(page, "Topic").selectOption(topic);
    await expect(count(page)).toHaveText("Found 1");
    await expect(item(page, starter)).toBeVisible();
    await select(page, "Topic").selectOption("");
  }

  await select(page, "Level").selectOption("1");
  await select(page, "Illustrations").selectOption("with");
  await expect(count(page)).toHaveText("Found 3");
  await search(page).fill("M122");
  await expect(count(page)).toHaveText("Found 1");
  await expect(item(page, "M122")).toBeVisible();
  await select(page, "Level").selectOption("2");
  await expect(count(page)).toHaveText("No problems match. Try a different word or clear the filters.");
  await select(page, "Level").selectOption("1");
  await select(page, "Illustrations").selectOption("without");
  await expect(page.locator(".library-results")).toHaveCount(0);
  await button(page, "Clear filters").press("Enter");
  await expect(search(page)).toBeFocused();
  await expect(count(page)).toHaveText("Found 123");

  for (let number = 1; number < 16; number++) await button(page, "Next page").press("Enter");
  await expect(page.locator(".library-pager p")).toHaveText("Page 16 / 16");
  await expect(button(page, "Next page")).toBeDisabled();
  for (const { starter } of pairs) await expect(item(page, starter)).toBeVisible();
});

test("W24 opens all three pairs both ways outside active filters and restores the result", async ({ page }) => {
  await start(page);
  await activity(page).selectOption("foundation");
  for (const { starter, challenge } of pairs) {
    await openCase(page, starter, false);
    await expect(panel(page)).toContainText("Take the next step");
    await expect(related(page)).toHaveAccessibleName("Try challenge " + challenge);
    await follow(page, challenge);
    await expect(panel(page)).toContainText("Start with a simpler example");
    await expect(back(page)).toHaveAccessibleName("Back to problem " + starter);
    await expect(solution(page)).toHaveCount(0);
    await button(page, "Back to the list").press("Enter");
    await expect(item(page, starter)).toBeFocused();
    await expect(activity(page)).toHaveValue("foundation");
    await expect(count(page)).toHaveText("Found 3");
  }

  await button(page, "Clear filters").press("Enter");
  for (const { starter, challenge } of pairs) {
    await openCase(page, challenge);
    await expect(related(page)).toHaveAccessibleName("Try first step " + starter);
    await follow(page, starter);
    await expect(related(page)).toHaveAccessibleName("Back to problem " + challenge);
    await related(page).press("Enter");
    await expect(question(page)).toHaveText("Problem " + challenge);
    await expect(related(page)).toBeFocused();
    await button(page, "Back to the list").press("Enter");
    await expect(item(page, challenge)).toBeFocused();
    await expect(search(page)).toHaveValue(challenge);
  }

  await openCase(page, "M013");
  await expect(related(page)).toHaveAccessibleName("Try problem M119");
});

test("W24 preserves an old logic draft while solving the new first step across reload and language", async ({ page }) => {
  await start(page);
  const evidence = await getEvidence(page);
  await openCase(page, "M046");
  await answer(page).fill("1");
  await button(page, "Show hint").press("Enter");
  await expect(hint(page)).toContainText("Build a chain through A.");
  await follow(page, "M121");
  await expect(answer(page)).toHaveValue("");
  await expect(hint(page)).toHaveCount(0);
  await expect(solution(page)).toHaveCount(0);
  await expect(figure(page)).toHaveAccessibleName(/(?=.*side by side)(?=.*park)/i);
  expect(await figure(page).ariaSnapshot()).not.toContain("3, then 1, then 2");
  await expect(figure(page).locator("[data-robot] > b")).toHaveText(["1", "2", "3"]);

  await answer(page).fill("3");
  await button(page, "Check answer").press("Enter");
  await expect(solution(page)).toBeFocused();
  await expect(solution(page).locator("..")).toContainText("Robot 3 leaves first.");
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await expect(question(page)).toHaveText("Problem M121");
  await expect(back(page)).toHaveAccessibleName("Back to problem M046");
  await switchLanguage(page, "en", "uk");
  await expect(back(page)).toHaveAccessibleName("Назад до задачі M046");
  await expect(solution(page)).toBeVisible();
  await switchLanguage(page, "uk", "ru");
  await expect(figure(page)).toHaveAccessibleName(/робот.*(?:стоянк|номер)/iu);
  await back(page).press("Enter");
  await expect(question(page)).toHaveText("Задача M046");
  await expect(related(page)).toBeFocused();
  await expect(answer(page)).toHaveValue("1");
  await expect(hint(page)).toContainText(/Построй цепочку/iu);
  await expect(solution(page)).toHaveCount(0);
  expect(await getEvidence(page)).toEqual(evidence);
});

test("W24 checks the badge count and all three apple-game input states through ordinary library controls", async ({ page }) => {
  await start(page);
  await openCase(page, "M122");
  await expect(figure(page)).toHaveAccessibleName(/(?=.*A and B)(?=.*circle)(?=.*triangle)(?=.*square)/i);
  await expect(figure(page).locator('[data-foundation-choice="letters"] [data-cell]')).toHaveText(["A", "B"]);
  await expect(figure(page).locator('[data-foundation-choice="shapes"] [data-cell]')).toHaveText(["○", "△", "□"]);
  await expect(figure(page)).not.toContainText(/\b6\b/u);
  await answer(page).fill("6");
  await button(page, "Check answer").press("Enter");
  await expect(solution(page)).toBeFocused();
  await expect(solution(page).locator("..")).toContainText("3 + 3 = 6 badges");
  await button(page, "Back to the list").press("Enter");

  await openCase(page, "M123");
  await expect(figure(page)).toHaveAccessibleName(/(?=.*tree 1.*two apples)(?=.*tree 2.*two apples)/i);
  await expect(figure(page).locator('[data-tree="1"] [data-cell="●"]')).toHaveCount(2);
  await expect(figure(page).locator('[data-tree="2"] [data-cell="●"]')).toHaveCount(2);
  await button(page, "Check answer").press("Enter");
  await expect(feedback(page)).toHaveAttribute("data-result", "blank");
  await page.getByRole("radio", { name: "No", exact: true }).press("Space");
  await button(page, "Check answer").press("Enter");
  await expect(feedback(page)).toHaveAttribute("data-result", "incorrect");
  await expect(solution(page)).toHaveCount(0);
  await page.getByRole("radio", { name: "Yes", exact: true }).press("Space");
  await button(page, "Check answer").press("Enter");
  await expect(solution(page)).toBeFocused();
  await restartProblem(page, "direct");
  await expect(question(page)).toBeFocused();
  await expect(page.getByRole("radio", { name: "Yes", exact: true })).not.toBeChecked();
  await expect(solution(page)).toHaveCount(0);
  await expect(figure(page)).toBeVisible();
});

test.describe("W24 at 320 CSS px and 200% text", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 640 } });

  for (const locale of ["en", "uk", "ru"] as const) {
    test("keeps all three figures and comparison controls reachable in " + locale, async ({ page }) => {
      await start(page, locale);
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      await activity(page).selectOption("foundation");
      await expect(activity(page).locator("option:checked")).toHaveText(words[locale]);
      await expect(page.locator(".library-foundation-badge")).toHaveCount(3);
      const noOverflow = () => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

      for (const { starter, challenge, picture } of pairs) {
        await item(page, starter).tap();
        await expect(question(page)).toContainText(starter);
        await expect(question(page)).toBeFocused();
        await expect(figure(page)).toHaveAttribute("data-library-figure", picture);
        await expect(figure(page)).toBeVisible();
        const spoken = await figure(page).ariaSnapshot();
        if (locale !== "en") expect(spoken).toMatch(/\p{Script=Cyrillic}/u);
        await noOverflow();

        const target = await related(page).boundingBox();
        expect(target?.width).toBeGreaterThanOrEqual(44);
        expect(target?.height).toBeGreaterThanOrEqual(44);
        await related(page).tap();
        await expect(question(page)).toContainText(challenge);
        await expect(question(page)).toBeFocused();
        const returnBox = await back(page).boundingBox();
        expect(returnBox?.width).toBeGreaterThanOrEqual(44);
        expect(returnBox?.height).toBeGreaterThanOrEqual(44);
        await noOverflow();

        await back(page).press("Tab");
        const listButton = button(page, libraryWords(locale).backToList);
        await expect(listButton).toBeFocused();
        await expect(listButton).toHaveCSS("outline-style", "solid");
        await back(page).tap();
        await expect(related(page)).toBeFocused();
        await listButton.press("Enter");
        await expect(item(page, starter)).toBeFocused();
        await expect(activity(page)).toHaveValue("foundation");
      }
    });
  }
});
