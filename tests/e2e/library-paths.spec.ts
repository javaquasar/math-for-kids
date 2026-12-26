import { existsSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { libraryPaths, libraryPathWords } from "../../src/content/library-paths";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage } from "./workshop-controls";

const library = "practice/library/";
const entry = (page: Page) => page.locator("#library-paths-entry");
const chooser = (page: Page) => page.locator("#library-paths-heading");
const choice = (page: Page, id: string) => page.locator("#library-path-choice-" + id);
const heading = (page: Page) => page.locator("#library-path-heading");
const step = (page: Page, id: string) => page.locator("#library-path-step-" + id);
const back = (page: Page) => page.locator("#library-path-back");
const catalogue = (page: Page) => page.locator("#library-path-catalogue");
const question = (page: Page) => page.locator("#library-question");
const position = (page: Page) => page.locator("#library-path-position");
const reflection = (page: Page) => page.locator("#library-path-reflection");
const search = (page: Page) => page.locator("#library-search");
const answer = (page: Page) => page.locator("#library-answer");
const item = (page: Page, id: string) => page.locator("#library-item-" + id);
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const select = (page: Page, name: string) => page.getByRole("combobox", { name, exact: true });

async function screenshot(page: Page, file: string) {
  if (process.env.W17_SCREENSHOTS) await page.screenshot({
    path: join(process.env.W17_SCREENSHOTS, file),
    fullPage: true,
  });
}

async function openLibrary(page: Page, locale: "en" | "uk" | "ru" = "en") {
  await startLocale(page, locale);
  expect((await page.goto(library))?.status()).toBe(200);
  await ready(page);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await expect(search(page)).toBeVisible();
}

async function chooseTrail(page: Page, id: string) {
  await entry(page).press("Enter");
  await expect(chooser(page)).toBeFocused();
  await choice(page, id).press("Enter");
  await expect(heading(page)).toBeFocused();
}

async function openStep(page: Page, id: string) {
  await step(page, id).press("Enter");
  await expect(question(page)).toContainText(id);
  await expect(question(page)).toBeFocused();
}

async function expectTarget(control: Locator) {
  await expect(control).toBeVisible();
  const bounds = await control.boundingBox();
  expect(bounds?.width).toBeGreaterThanOrEqual(44);
  expect(bounds?.height).toBeGreaterThanOrEqual(44);
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The authorised W15 package is optional and its source file is absent.");

test("W17 offers six trail goals and ordered, directly selectable case lists", async ({ page }) => {
  await openLibrary(page);
  await entry(page).press("Enter");
  await expect(chooser(page)).toBeFocused();
  const trails = libraryPaths("en");
  await expect(page.locator('[id^="library-path-choice-"]')).toHaveCount(6);
  await screenshot(page, "01-chooser-en-desktop.png");
  for (const trail of trails) {
    await expect(choice(page, trail.id)).toContainText(trail.title);
    await expect(page.getByText(trail.goal, { exact: true }).first()).toBeVisible();
    await choice(page, trail.id).press("Enter");
    await expect(heading(page)).toHaveText(trail.title);
    await expect(heading(page)).toBeFocused();
    const list = page.locator("ol#library-path-steps");
    await expect(list.getByRole("listitem")).toHaveCount(trail.steps.length);
    expect(await list.locator("button").evaluateAll(steps => steps.map(step => step.id))).toEqual(
      trail.steps.map(step => "library-path-step-" + step.id),
    );
    await expect(page.locator("#library-hint, #library-solution-heading")).toHaveCount(0);
  }
  await screenshot(page, "02-cuts-list-en-desktop.png");
});

for (const locale of ["en", "uk", "ru"] as const) {
  test(`W17 keeps the C06 answer out of the trail chooser and step previews in ${locale}`, async ({ page }) => {
    await openLibrary(page, locale);
    await entry(page).press("Enter");
    const pathSection = page.locator(".library-paths");
    const protectedWord = /\bremainders?\b|остач|остат/iu;
    await expect(pathSection).not.toContainText(protectedWord);
    expect(await pathSection.ariaSnapshot()).not.toMatch(protectedWord);
    for (const trail of libraryPaths(locale)) {
      await choice(page, trail.id).press("Enter");
      await expect(heading(page)).toHaveText(trail.title);
      for (const { id, prompt } of trail.steps) {
        await expect(step(page, id).getByText(prompt, { exact: true })).toBeVisible();
      }
      await expect(pathSection).not.toContainText(protectedWord);
      expect(await pathSection.ariaSnapshot()).not.toMatch(protectedWord);
    }
  });
}

test("W17 opens the third remainder problem and moves by teaching order across descending IDs", async ({ page }) => {
  await openLibrary(page);
  const trail = libraryPaths("en").find(candidate => candidate.id === "remainders")!;
  await chooseTrail(page, trail.id);
  await openStep(page, "M080");
  await expect(position(page)).toHaveText(libraryPathWords("en").position(3, 4));
  await expect(question(page)).toHaveAccessibleDescription(/Work with leftovers.*Step 3 of 4/);
  await expect(reflection(page)).toHaveCount(1);
  await expect(reflection(page)).toContainText(trail.steps[2].prompt);
  await expect(page.locator("#library-hint, #library-solution-heading")).toHaveCount(0);
  await screenshot(page, "03-M080-en-desktop.png");

  await button(page, "Previous problem").press("Enter");
  await expect(question(page)).toHaveText("Problem M088");
  await expect(question(page)).toBeFocused();
  await button(page, "Previous problem").press("Enter");
  await expect(question(page)).toHaveText("Problem M073");
  await expect(button(page, "Previous problem")).toBeDisabled();
  for (const id of ["M088", "M080", "M095"]) {
    await button(page, "Next problem").press("Enter");
    await expect(question(page)).toHaveText("Problem " + id);
  }
  await expect(button(page, "Next problem")).toBeDisabled();
  await back(page).press("Enter");
  await expect(step(page, "M095")).toBeFocused();
  await catalogue(page).press("Enter");
  await expect(entry(page)).toBeFocused();
});

test("W17 resumes a trial across reload and language changes without creating assessment evidence", async ({ page }) => {
  await openLibrary(page);
  const before = await getEvidence(page);
  await chooseTrail(page, "remainders");
  await openStep(page, "M080");
  await answer(page).fill("7");
  await button(page, "Show hint").press("Enter");
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await expect(question(page)).toHaveText("Problem M080");
  await expect(answer(page)).toHaveValue("7");
  await expect(page.locator("#library-hint")).toBeVisible();
  for (const [from, to, label] of [["en", "uk", "Задача"], ["uk", "ru", "Задача"], ["ru", "en", "Problem"]] as const) {
    await switchLanguage(page, from, to);
    const trail = libraryPaths(to).find(candidate => candidate.id === "remainders")!;
    await expect(question(page)).toHaveText(label + " M080");
    await expect(position(page)).toHaveText(libraryPathWords(to).position(3, 4));
    await expect(reflection(page)).toContainText(libraryPathWords(to).reflection);
    await expect(reflection(page)).toContainText(trail.steps[2].prompt);
    await expect(answer(page)).toHaveValue("7");
    if (to === "uk") await screenshot(page, "04-M080-uk-desktop.png");
  }
  await button(page, "Check answer").press("Enter");
  await expect(page.locator("#library-feedback")).toHaveAttribute("data-result", "correct");
  await expect(page.locator("#library-solution-heading")).toBeFocused();
  await button(page, "Next problem").press("Enter");
  await expect(question(page)).toHaveText("Problem M095");
  expect(await getEvidence(page)).toEqual(before);
  await back(page).press("Enter");
  await expect(step(page, "M095")).toBeFocused();
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await expect(heading(page)).toHaveText(libraryPaths("en").find(trail => trail.id === "remainders")!.title);
  await expect(question(page)).toHaveCount(0);
});

test("W17 keeps catalogue filters and shares the W16 board and numeric draft between views", async ({ page }) => {
  await openLibrary(page);
  const before = await getEvidence(page);
  await search(page).fill("M102");
  for (const [name, value] of [["Topic", "geometry"], ["Level", "1"], ["Illustrations", "with"], ["Activity", "interactive"]]) {
    await select(page, name).selectOption(value);
  }
  await expect(page.locator(".library-count")).toHaveText("Found 1");
  await item(page, "M102").press("Enter");
  await expect(question(page)).toHaveText("Problem M102");
  await answer(page).fill("3");
  const board = page.locator("[data-library-model]");
  await board.locator('button[data-row="1"][data-column="1"]').press("Enter");
  await board.locator('button[data-row="1"][data-column="2"]').press("Enter");
  await expect(board.locator('button[data-row="1"][data-column="2"]')).toHaveAttribute("data-state", "filled");
  await button(page, "Back to the list").press("Enter");
  await expect(item(page, "M102")).toBeFocused();

  await chooseTrail(page, "boards");
  await openStep(page, "M102");
  await expect(answer(page)).toHaveValue("3");
  await expect(board.locator('button[data-row="1"][data-column="2"]')).toHaveAttribute("data-state", "filled");
  await screenshot(page, "05-M102-trail-en-desktop.png");
  await switchLanguage(page, "en", "uk");
  await expect(question(page)).toHaveText("Задача M102");
  await expect(board.locator('button[data-row="1"][data-column="2"]')).toHaveAttribute("data-state", "filled");
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await expect(question(page)).toHaveText("Задача M102");
  await expect(answer(page)).toHaveValue("3");
  await expect(board.locator('button[data-row="1"][data-column="2"]')).toHaveAttribute("data-state", "filled");
  await switchLanguage(page, "uk", "en");
  await button(page, "Next problem").press("Enter");
  await expect(question(page)).toHaveText("Problem M071");
  await expect(board).toBeVisible();
  await button(page, "Next problem").press("Enter");
  await expect(question(page)).toHaveText("Problem M079");
  await expect(board).toBeVisible();
  await expect(button(page, "Next problem")).toBeDisabled();
  await catalogue(page).press("Enter");
  await expect(entry(page)).toBeFocused();
  await expect(search(page)).toHaveValue("M102");
  for (const [name, value] of [["Topic", "geometry"], ["Level", "1"], ["Illustrations", "with"], ["Activity", "interactive"]]) {
    await expect(select(page, name)).toHaveValue(value);
  }
  await expect(page.locator(".library-count")).toHaveText("Found 1");
  await item(page, "M102").press("Enter");
  await expect(answer(page)).toHaveValue("3");
  await expect(board.locator('button[data-row="1"][data-column="2"]')).toHaveAttribute("data-state", "filled");
  expect(await getEvidence(page)).toEqual(before);
});

test("W17 preserves the catalogue page and opens from an empty search", async ({ page }) => {
  await openLibrary(page);
  await button(page, "Next page").press("Enter");
  await expect(item(page, "M009")).toBeFocused();
  await chooseTrail(page, "pairs");
  await catalogue(page).press("Enter");
  await expect(entry(page)).toBeFocused();
  await expect(item(page, "M009")).toBeVisible();
  await expect(item(page, "M001")).toHaveCount(0);
  await chooseTrail(page, "pairs");
  await openStep(page, "M058");
  await button(page, "Next problem").press("Enter");
  await expect(question(page)).toHaveText("Problem M009");
  await button(page, "Previous problem").press("Enter");
  await expect(question(page)).toHaveText("Problem M058");
  await catalogue(page).press("Enter");
  await search(page).fill("M999");
  await expect(page.locator(".library-count")).toContainText("No problems match");
  await chooseTrail(page, "reverse");
  await openStep(page, "M034");
  await catalogue(page).press("Enter");
  await expect(search(page)).toHaveValue("M999");
  await expect(page.locator(".library-count")).toContainText("No problems match");
});

test.describe("W17 at 320 CSS px and 200% root text", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 640 } });

  for (const locale of ["en", "uk", "ru"] as const) {
    test("keeps trail controls reachable by touch in " + locale, async ({ page }) => {
      await openLibrary(page, locale);
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      const noOverflow = () => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      await noOverflow();
      await expectTarget(entry(page));
      await entry(page).tap();
      await noOverflow();
      for (const trail of libraryPaths(locale)) await expectTarget(choice(page, trail.id));
      if (locale === "en") await screenshot(page, "06-chooser-en-320-text200.png");
      await choice(page, "cuts").tap();
      await noOverflow();
      for (const id of ["M007", "M070", "M043", "M041"]) await expectTarget(step(page, id));
      await expectTarget(catalogue(page));
      if (locale === "uk") await screenshot(page, "07-cuts-list-uk-320-text200.png");
      await step(page, "M043").tap();
      await expect(question(page)).toContainText("M043");
      await expect(reflection(page)).toBeVisible();
      await noOverflow();
      await expectTarget(back(page));
      await expectTarget(catalogue(page));
      const pager = page.locator(".library-pager button");
      await expect(pager).toHaveCount(2);
      for (const control of await pager.all()) await expectTarget(control);
      if (locale === "ru") await screenshot(page, "08-M043-ru-320-text200.png");
      await pager.last().tap();
      await expect(question(page)).toContainText("M041");
    });
  }
});
