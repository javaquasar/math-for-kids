import { expect, test, type Page } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import { libraryEdition, readLibrary } from "../../src/content/library-publication";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";
import { restartProblem } from "./library-restart-controls";

const source = readLibrary("content");
const heading = (page: Page) => page.locator("#library-question");
const answer = (page: Page) => page.locator("#library-answer");
const status = (page: Page) => page.locator("#library-feedback");
const hint = (page: Page) => page.locator("#library-hint");
const hintToggle = (page: Page) => page.locator("#library-hint-toggle");
const solution = (page: Page) => page.locator("#library-solution-heading");
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const check = (page: Page, locale: Locale) => button(page, libraryWords(locale).check).press("Enter");

function caseText(id: string, locale: Locale) {
  const item = libraryEdition(source ?? [], locale).problems.find(problem => problem.id === id);
  if (!item) throw new Error("Missing " + id + " in " + locale);
  return item;
}

async function start(page: Page, id: string, locale: Locale) {
  await startLocale(page, locale);
  await page.goto("practice/library/");
  await ready(page);
  await page.locator("#library-search").fill(id);
  await page.locator("#library-item-" + id).press("Enter");
  await expect(heading(page)).toHaveText(libraryWords(locale).problem + " " + id);
  await expect(heading(page)).toBeFocused();
}

async function construction(page: Page, trials: readonly (readonly [string, string])[]) {
  await page.locator("#library-construction-toggle").press("Enter");
  for (const [value, outcome] of trials) {
    await page.locator("#library-construction-input").fill(value);
    await page.locator("#library-construction-check").press("Enter");
    await expect(page.locator("#library-construction-feedback")).toHaveAttribute("data-result", outcome);
    await expect(solution(page)).toHaveCount(0);
  }
}

test.skip(!source, "The authorised W15 source file is absent.");
test.use({ reducedMotion: "reduce" });

test("W46 M020 keeps ticket feedback and the optional list independent", async ({ page }) => {
  await start(page, "M020", "en");
  const evidence = await getEvidence(page);
  const feedback = caseText("M020", "en").mistakeFeedback!.text;
  await check(page, "en");
  await expect(status(page)).toHaveAttribute("data-result", "blank");
  await answer(page).fill("07");
  await expect(status(page)).toBeEmpty();
  await check(page, "en");
  await expect(status(page)).toHaveAttribute("data-coaching", "true");
  await expect(status(page)).toHaveText(feedback);
  await expect(answer(page)).toHaveAccessibleDescription(feedback);
  await expect(hint(page)).toHaveCount(0);

  await construction(page, [["066", "list-invalid"], ["660, , 663", "list-invalid"],
    ["366 660 663 666 669 966", "correct"]]);
  await expect(answer(page)).toHaveValue("07");
  await expect(status(page)).toHaveText(feedback);

  await answer(page).fill("6");
  await expect(status(page)).toBeEmpty();
  await check(page, "en");
  await expect(status(page)).toHaveAttribute("data-result", "correct");
  await expect(solution(page)).toBeFocused();
  expect(await getEvidence(page)).toEqual(evidence);
});

test("W46 M104 restores an open pairing hint and checked feedback in the selected language", async ({ page }) => {
  await start(page, "M104", "uk");
  const evidence = await getEvidence(page);
  await answer(page).fill("11");
  await check(page, "uk");
  await expect(status(page)).toHaveText(libraryWords("uk").incorrect);
  await answer(page).fill("7");
  await check(page, "uk");
  await expect(status(page)).toHaveText(caseText("M104", "uk").mistakeFeedback!.text);
  await expect(hint(page)).toHaveCount(0);
  await hintToggle(page).press("Enter");
  await expect(hintToggle(page)).toBeFocused();
  await expect(hint(page)).toHaveText(caseText("M104", "uk").hint);
  await expect(solution(page)).toHaveCount(0);
  await ready(page);
  await page.reload();
  await ready(page);

  await switchLanguage(page, "uk", "ru");
  await expect(answer(page)).toHaveValue("7");
  await expect(status(page)).toHaveText(caseText("M104", "ru").mistakeFeedback!.text);
  await expect(hint(page)).toHaveText(caseText("M104", "ru").hint);
  await expect(solution(page)).toHaveCount(0);

  await button(page, libraryWords("ru").reveal).press("Enter");
  await expect(status(page)).toHaveAttribute("data-result", "revealed");
  await expect(solution(page)).toBeFocused();
  await restartProblem(page, "direct");
  await expect(heading(page)).toBeFocused();
  await expect(answer(page)).toHaveValue("");
  await expect(hint(page)).toHaveCount(0);
  expect(await getEvidence(page)).toEqual(evidence);
});

test("W46 M054 leaves the operation open and checks the expression separately", async ({ page }) => {
  await start(page, "M054", "ru");
  const clue = caseText("M054", "ru").hint;
  const copy = libraryWords("ru");
  const selection = page.getByRole("radio", { name: copy.no, exact: true });
  await selection.press("Space");
  await check(page, "ru");
  await expect(status(page)).toHaveText(copy.incorrect);
  await expect(hint(page)).toHaveCount(0);
  expect(await page.locator(".library-case").ariaSnapshot()).not.toContain(clue);
  await hintToggle(page).press("Space");
  await expect(hintToggle(page)).toBeFocused();
  await expect(hint(page)).toHaveText(clue);

  await construction(page, [["4/(4+4", "expression-syntax"], ["(4+4)/4", "correct"]]);
  await expect(selection).toBeChecked();
  await expect(status(page)).toHaveText(copy.incorrect);
  await expect(hint(page)).toHaveText(clue);

  await page.getByRole("radio", { name: copy.yes, exact: true }).press("Space");
  await check(page, "ru");
  await expect(status(page)).toHaveAttribute("data-result", "correct");
  await expect(solution(page)).toBeFocused();
});

test("W46 M066 keeps a requested sharing clue independent of blank, Yes and No", async ({ page }) => {
  await start(page, "M066", "en");
  const evidence = await getEvidence(page);
  const copy = libraryWords("en");
  const clue = caseText("M066", "en").hint;
  await check(page, "en");
  await expect(status(page)).toHaveText(copy.choose);
  await hintToggle(page).press("Enter");
  await expect(hint(page)).toHaveText(clue);
  await page.getByRole("radio", { name: copy.yes, exact: true }).press("Space");
  await check(page, "en");
  await expect(status(page)).toHaveText(copy.incorrect);
  await expect(status(page)).not.toHaveAttribute("data-coaching", "true");
  await expect(hint(page)).toHaveText(clue);
  await expect(solution(page)).toHaveCount(0);
  await page.getByRole("radio", { name: copy.no, exact: true }).press("Space");
  await expect(status(page)).toBeEmpty();
  await ready(page);
  await switchLanguage(page, "en", "uk");
  await expect(page.getByRole("radio", { name: libraryWords("uk").no, exact: true })).toBeChecked();
  await expect(hint(page)).toHaveText(caseText("M066", "uk").hint);
  await expect(solution(page)).toHaveCount(0);
  await check(page, "uk");
  await expect(status(page)).toHaveAttribute("data-result", "correct");
  await expect(solution(page)).toBeFocused();
  expect(await getEvidence(page)).toEqual(evidence);
});
