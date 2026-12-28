import { expect, test, type Page } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import { readLibrary } from "../../src/content/library-publication";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";

const question = (page: Page) => page.locator("#library-question");
const search = (page: Page) => page.locator("#library-search");
const answer = (page: Page) => page.locator("#library-answer");
const hint = (page: Page) => page.locator("#library-hint");
const solution = (page: Page) => page.locator("#library-solution-heading");
const panel = (page: Page) => page.locator("[data-library-related]");
const related = (page: Page) => page.locator("#library-related-open");
const back = (page: Page) => page.locator("#library-related-back");
const count = (page: Page) => page.locator(".library-count");
const item = (page: Page, id: string) => page.locator("#library-item-" + id);
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const selectPictures = (page: Page) => page.getByRole("combobox", { name: "Illustrations", exact: true });
const figure = (page: Page) => page.locator(".library-case").getByRole("img");

async function start(page: Page, locale: Locale = "en") {
  await startLocale(page, locale);
  expect((await page.goto("practice/library/"))?.status()).toBe(200);
  await ready(page);
  await expect(search(page)).toBeVisible();
}

async function openNamedCase(page: Page, id: string) {
  await search(page).fill(id);
  await item(page, id).press("Enter");
  await expect(question(page)).toContainText(id);
  await expect(question(page)).toBeFocused();
}

async function openRelated(page: Page, id: string) {
  await related(page).press("Enter");
  await expect(question(page)).toContainText(id);
  await expect(question(page)).toBeFocused();
  await expect(back(page)).toBeVisible();
}

test.use({ reducedMotion: "reduce" });
const source = readLibrary("content");
test.skip(!source, "The optional problem library is absent.");

test("W23 compares last-move rules and keeps the original shell draft and the new star draft apart", async ({ page }) => {
  await start(page);
  const evidence = await getEvidence(page);
  const shellGame = source?.find(item => item.id === "M013");
  if (!shellGame) throw new Error("Missing M013 shell game");
  await openNamedCase(page, "M013");
  await expect(figure(page)).toHaveAccessibleName(/Eighteen shells, shown in three rows of six/i);
  await expect(panel(page)).toContainText(/taking the last piece loses.*taking it wins/i);
  await expect(panel(page)).toContainText(/what you want to leave for the other player/i);
  await expect(related(page)).toHaveAccessibleName("Try problem M119");
  await expect(hint(page)).toHaveCount(0);
  await expect(solution(page)).toHaveCount(0);
  expect(await panel(page).ariaSnapshot()).not.toMatch(/leave (15|16)|take [23]\b/i);

  await answer(page).fill("4");
  await button(page, "Show hint").press("Enter");
  await expect(hint(page)).toHaveText(shellGame.en[1]);
  await expect(hint(page)).not.toContainText(/\b(?:5|11|16|five)\b/u);
  await openRelated(page, "M119");
  await expect(answer(page)).toHaveValue("");
  await expect(hint(page)).toHaveCount(0);
  await expect(solution(page)).toHaveCount(0);
  await expect(figure(page)).toHaveAccessibleName(/Eighteen wooden stars in two rows of nine.*one pile/i);
  await expect(figure(page).locator('[data-cell="★"]')).toHaveCount(18);

  await answer(page).fill("1");
  await button(page, "Check answer").press("Enter");
  await expect(page.locator("#library-feedback")).toHaveAttribute("data-result", "incorrect");
  await expect(solution(page)).toHaveCount(0);
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await expect(question(page)).toHaveText("Problem M119");
  await expect(back(page)).toHaveAccessibleName("Back to problem M013");
  await expect(answer(page)).toHaveValue("1");

  await switchLanguage(page, "en", "uk");
  await expect(question(page)).toHaveText("Задача M119");
  await expect(figure(page)).toHaveAccessibleName(/Вісімнадцять дерев’яних зірочок/i);
  await expect(back(page)).toHaveAccessibleName("Назад до задачі M013");
  await expect(panel(page)).toContainText(/програє.*виграє/iu);
  await switchLanguage(page, "uk", "ru");
  await expect(back(page)).toHaveAccessibleName("Назад к задаче M013");
  await back(page).press("Enter");
  await expect(question(page)).toHaveText("Задача M013");
  await expect(related(page)).toBeFocused();
  await expect(answer(page)).toHaveValue("4");
  await expect(hint(page)).toHaveText(shellGame.ru[1]);
  await expect(hint(page)).not.toContainText(/\b(?:5|11|16)\b|пят[ьи]/iu);
  await expect(solution(page)).toHaveCount(0);

  await switchLanguage(page, "ru", "en");
  await openRelated(page, "M119");
  await expect(answer(page)).toHaveValue("1");
  await expect(hint(page)).toHaveCount(0);
  await answer(page).fill("3");
  await button(page, "Check answer").press("Enter");
  await expect(solution(page)).toBeFocused();
  await expect(solution(page).locator("..")).toContainText("Take 3 to leave 15.");
  await related(page).press("Enter");
  await expect(question(page)).toHaveText("Problem M013");
  await expect(related(page)).toBeFocused();
  await expect(answer(page)).toHaveValue("4");
  await expect(solution(page)).toHaveCount(0);
  expect(await getEvidence(page)).toEqual(evidence);
});

test("W23 restores a filtered origin and its page when the related case is excluded", async ({ page }) => {
  await start(page);
  await expect(count(page)).toHaveText("Found 123");
  await selectPictures(page).selectOption("with");
  await expect(count(page)).toHaveText("Found 37");
  await selectPictures(page).selectOption("without");
  await expect(count(page)).toHaveText("Found 86");
  for (let pageNumber = 1; pageNumber < 6; pageNumber++) await button(page, "Next page").press("Enter");
  await expect(page.locator(".library-pager p")).toHaveText("Page 6 / 11");
  await item(page, "M050").press("Enter");
  await expect(question(page)).toHaveText("Problem M050");
  await expect(figure(page)).toHaveCount(0);
  await expect(panel(page)).toContainText(/asks for odd numbers.*asks for even numbers/);
  await answer(page).fill("7");

  await openRelated(page, "M120");
  await expect(figure(page)).toHaveAccessibleName(/Five tiles.*0, 2, 2, 5 and 8.*identical/i);
  await expect(figure(page).locator("[data-cell]")).toHaveText(["0", "2", "2", "5", "8"]);
  await expect(page.locator(".library-case")).not.toContainText(/\b39\b/u);
  expect(await page.locator(".library-case").ariaSnapshot()).not.toMatch(/\b39\b/u);
  await expect(page.locator(".library-pager")).toHaveCount(0);
  await expect(answer(page)).toHaveValue("");
  await answer(page).fill("38");

  await button(page, "Back to the list").press("Enter");
  await expect(item(page, "M050")).toBeFocused();
  await expect(selectPictures(page)).toHaveValue("without");
  await expect(count(page)).toHaveText("Found 86");
  await expect(page.locator(".library-pager p")).toHaveText("Page 6 / 11");
  await item(page, "M050").press("Enter");
  await expect(question(page)).toHaveText("Problem M050");
  await expect(back(page)).toHaveCount(0);
  await expect(answer(page)).toHaveValue("7");
  await openRelated(page, "M120");
  await expect(answer(page)).toHaveValue("38");
  await expect(solution(page)).toHaveCount(0);
});

test("W23 returns in the other direction to page fifteen", async ({ page }) => {
  await start(page);
  for (let pageNumber = 1; pageNumber < 15; pageNumber++) await button(page, "Next page").press("Enter");
  await expect(page.locator(".library-pager p")).toHaveText("Page 15 / 16");
  await expect(button(page, "Next page")).toBeEnabled();
  await item(page, "M120").press("Enter");
  await expect(related(page)).toHaveAccessibleName("Try problem M050");
  await openRelated(page, "M050");
  await expect(back(page)).toHaveAccessibleName("Back to problem M120");
  await back(page).press("Enter");
  await expect(question(page)).toHaveText("Problem M120");
  await expect(related(page)).toBeFocused();
  await expect(button(page, "Previous problem")).toBeEnabled();
  await expect(button(page, "Next problem")).toBeEnabled();

  await openRelated(page, "M050");
  await button(page, "Back to the list").press("Enter");
  await expect(item(page, "M120")).toBeFocused();
  await expect(page.locator(".library-pager p")).toHaveText("Page 15 / 16");
  await item(page, "M120").press("Enter");
  await button(page, "Previous problem").press("Enter");
  await expect(question(page)).toHaveText("Problem M119");
  await expect(related(page)).toHaveAccessibleName("Try problem M013");
  await button(page, "Previous problem").press("Enter");
  await expect(question(page)).toHaveText("Problem M118");
  await expect(panel(page)).toHaveCount(0);
});

test.describe("W23 at 320 CSS px and 200% text", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 640 } });

  for (const locale of ["en", "uk", "ru"] as const) {
    test("keeps comparison controls and both figures usable in " + locale, async ({ page }) => {
      await start(page, locale);
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      const noOverflow = () => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      for (const [source, target, cells] of [["M013", "M119", 18], ["M050", "M120", 5]] as const) {
        await openNamedCase(page, source);
        await noOverflow();
        for (const control of [related(page)]) {
          const box = await control.boundingBox();
          expect(box?.width).toBeGreaterThanOrEqual(44);
          expect(box?.height).toBeGreaterThanOrEqual(44);
        }
        await related(page).tap();
        await expect(question(page)).toContainText(target);
        await expect(question(page)).toBeFocused();
        await expect(figure(page).locator("[data-cell]")).toHaveCount(cells);
        const box = await back(page).boundingBox();
        expect(box?.width).toBeGreaterThanOrEqual(44);
        expect(box?.height).toBeGreaterThanOrEqual(44);
        await noOverflow();
        await back(page).press("Tab");
        await expect(button(page, libraryWords(locale).backToList)).toHaveCSS("outline-style", "solid");
        await back(page).tap();
        await expect(question(page)).toContainText(source);
        await expect(related(page)).toBeFocused();
        await button(page, libraryWords(locale).backToList).press("Enter");
        await expect(item(page, source)).toBeFocused();
      }
    });
  }
});
