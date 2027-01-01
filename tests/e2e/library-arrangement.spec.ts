import { existsSync } from "node:fs";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";
import { restartProblem } from "./library-restart-controls";

const id = (page: Page, suffix: string) => page.locator("#library-arrangement-" + suffix);
const search = (page: Page) => page.locator("#library-search");
const answer = (page: Page) => page.locator("#library-answer");
const panel = (page: Page) => id(page, "work");
const status = (page: Page) => id(page, "feedback");
const cell = (page: Page, index: number) => id(page, "cell-" + index);
const letter = (page: Page, name: string) => id(page, "letter-" + name);
const locales = ["en", "uk", "ru"] as const;
const nearlySquare = [10, 6, 14, 2, 16, 12, 18, 8, 4];
const rotatedSquare = [8, 6, 16, 18, 10, 2, 4, 14, 12];
const interactive = ["M071", "M079", "M102", "M104", "M107", "M113"];
const equationNames = {
  en: "My trial. 4 9 4 plus 4 9 4 equals 9 8 8",
  uk: "Моя спроба. 4 9 4 плюс 4 9 4 дорівнює 9 8 8",
  ru: "Моя попытка. 4 9 4 плюс 4 9 4 равно 9 8 8",
};
const onesFeedback = {
  en: "Add the digits in the ones column and check the last digit of their sum.",
  uk: "Додай цифри в розряді одиниць і перевір останню цифру суми.",
  ru: "Сложи цифры в разряде единиц и проверь последнюю цифру суммы.",
};

async function screenshot(locator: Locator, info: TestInfo, name: string) {
  if (process.env.W52_SCREENSHOTS) await info.attach(name, {
    body: await locator.screenshot(), contentType: "image/png",
  });
}

async function start(page: Page, locale: Locale) {
  await startLocale(page, locale);
  expect((await page.goto("practice/library/"))?.status()).toBe(200);
  await ready(page);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await expect(search(page)).toBeVisible();
}

function activate(control: Locator, touch: boolean) {
  return touch ? control.tap() : control.press("Enter");
}

async function openCase(page: Page, code: string, touch = false) {
  await search(page).fill(code);
  await activate(page.locator("#library-item-" + code), touch);
  await expect(page.locator("#library-question")).toContainText(code);
}

async function openPanel(page: Page, kind: string, touch = false) {
  const toggle = id(page, "toggle");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toHaveAccessibleName(/\p{L}{3}/u);
  await expect(panel(page)).toBeHidden();
  await activate(toggle, touch);
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(toggle).toHaveAttribute("aria-controls", "library-arrangement-work");
  await expect(panel(page)).toHaveAttribute("data-kind", kind);
  await expect(status(page)).toHaveAttribute("role", "status");
}

async function checkTrial(page: Page, expected: string, touch = false) {
  await activate(id(page, "check"), touch);
  await expect(status(page)).toHaveAttribute("data-result", expected);
  await expect(status(page)).toHaveText(/\p{L}{2}/u);
  await expect(page.locator("#library-solution-heading")).toHaveCount(0);
}

async function place(page: Page, index: number, number: number, touch = false) {
  await activate(cell(page, index), touch);
  await expect(cell(page, index)).toHaveAttribute("aria-pressed", "true");
  await activate(id(page, "tile-" + number), touch);
  await expect(cell(page, index)).toHaveAttribute("data-value", String(number));
  if (!touch) await expect.poll(() => page.evaluate(() => {
    const active = document.activeElement;
    return Boolean(active?.closest("#library-arrangement-work") &&
      (!(active instanceof HTMLButtonElement) || !active.disabled));
  })).toBe(true);
}

async function fillBoard(page: Page, values: readonly number[], touch = false) {
  for (const [index, value] of values.entries()) await place(page, index, value, touch);
}

async function assign(page: Page, values: readonly number[]) {
  for (const [index, name] of ["A", "B", "C"].entries()) {
    await letter(page, name).selectOption(String(values[index]));
    await expect(letter(page, name)).toHaveValue(String(values[index]));
  }
}

async function expectEquation(page: Page, locale: Locale) {
  const equation = id(page, "equation");
  await expect(equation).toBeVisible();
  await expect(equation).toHaveAttribute("role", "img");
  await expect(equation).toHaveAccessibleName(equationNames[locale]);
  const rows = equation.locator(".library-arrangement-equation-row");
  await expect(rows).toHaveCount(3);
  for (const [index, digits] of [["4", "9", "4"], ["4", "9", "4"], ["9", "8", "8"]].entries()) {
    await expect(rows.nth(index).locator(".library-arrangement-glyph strong")).toHaveText(digits);
  }
}

async function verifyNoPaperResult(page: Page, value = "") {
  await expect(answer(page)).toHaveValue(value);
  await expect(page.locator("#library-feedback")).toBeEmpty();
  await expect(page.locator("#library-solution-heading")).toHaveCount(0);
}

async function assertNarrow(page: Page, targets: Locator[]) {
  for (const target of targets) {
    await expect(target).toBeVisible();
    const box = await target.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
  }
  expect(await page.evaluate(() => innerWidth)).toBe(320);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The authorised W15 package is optional and its source file is absent.");

test("W52 M003 finds the wrong diagonal, edits placements and accepts a rotated valid square", async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await start(page, "en");
  await openCase(page, "M003");
  const evidence = await getEvidence(page);
  await openPanel(page, "square");
  await checkTrial(page, "incomplete");
  await cell(page, 8).press("Enter");
  await expect(cell(page, 8)).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(id(page, "tile-2")).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(cell(page, 8)).toBeFocused();
  await place(page, 0, nearlySquare[0]);
  await activate(cell(page, 1), false);
  await expect(id(page, "tile-10")).toBeDisabled();
  await activate(cell(page, 0), false);
  await activate(id(page, "remove"), false);
  await expect(cell(page, 0)).toHaveAttribute("data-value", "");
  await activate(id(page, "undo"), false);
  await expect(cell(page, 0)).toHaveAttribute("data-value", "10");
  for (const [index, number] of nearlySquare.entries()) {
    if (index > 0) await place(page, index, number);
  }
  await checkTrial(page, "line");
  await expect(status(page)).toHaveAttribute("data-line", "diagonal");
  await expect(status(page)).toHaveAttribute("data-index", "1");
  await expect(id(page, "impact")).toBeVisible();
  await activate(id(page, "clear"), false);
  await checkTrial(page, "incomplete");
  await activate(id(page, "undo"), false);
  await expect(cell(page, 8)).toHaveAttribute("data-value", "4");
  await checkTrial(page, "line");
  await activate(id(page, "clear"), false);
  await fillBoard(page, rotatedSquare);
  await checkTrial(page, "correct");
  await screenshot(panel(page), info, "arrangement-M003-en-wide");
  await verifyNoPaperResult(page);
  expect(await getEvidence(page)).toEqual(evidence);
});

test("W52 M038 checks zero, duplicates and each column before verifying 494 plus 494", async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await start(page, "en");
  await openCase(page, "M038");
  const evidence = await getEvidence(page);
  await openPanel(page, "letters");
  for (const name of ["A", "B", "C"]) {
    await expect(letter(page, name)).toHaveAccessibleName(new RegExp(name, "u"));
    await expect(letter(page, name)).toHaveValue("");
  }
  expect(await panel(page).ariaSnapshot()).not.toMatch(/\b494\b|\b988\b/u);
  await checkTrial(page, "incomplete");
  await letter(page, "A").focus();
  await letter(page, "A").press("ArrowDown");
  await expect(letter(page, "A")).toHaveValue("0");
  await assign(page, [0, 9, 8]);
  await checkTrial(page, "leading-zero");
  await assign(page, [4, 0, 8]);
  await checkTrial(page, "leading-zero");
  await assign(page, [4, 4, 8]);
  await checkTrial(page, "duplicate");
  for (const [values, column] of [
    [[3, 7, 4], "ones"], [[3, 7, 6], "tens"], [[3, 8, 6], "hundreds"],
  ] as const) {
    await assign(page, values);
    await expect(status(page)).not.toHaveAttribute("data-result", "correct");
    await checkTrial(page, "addition");
    await expect(status(page)).toHaveAttribute("data-column", column);
    if (column === "ones") await expect(status(page)).toContainText(onesFeedback.en);
  }
  await assign(page, [4, 9, 8]);
  await checkTrial(page, "correct");
  await expectEquation(page, "en");
  const equation = id(page, "equation");
  for (const [name, digit] of [["A", "4"], ["B", "9"], ["C", "8"]]) {
    const glyphs = equation.locator('[data-letter="' + name + '"]');
    await expect(glyphs.first()).toHaveAttribute("data-value", digit);
    expect(await glyphs.evaluateAll(nodes => nodes.map(node => node.getAttribute("data-value")))).toEqual(
      Array(await glyphs.count()).fill(digit),
    );
  }
  await screenshot(panel(page), info, "arrangement-M038-en-wide");
  await verifyNoPaperResult(page);
  expect(await getEvidence(page)).toEqual(evidence);
});

test("W52 restores a draft after closing, reloading and switching language without changing ordinary work", async ({ page }) => {
  await start(page, "en");
  await openCase(page, "M038");
  const evidence = await getEvidence(page);
  await answer(page).fill("33");
  await page.locator("#library-hint-toggle").press("Enter");
  await expect(page.locator("#library-hint")).toBeVisible();
  await openPanel(page, "letters");
  await assign(page, [3, 7, 6]);
  await checkTrial(page, "addition");
  const original = await status(page).innerText();
  await id(page, "toggle").press("Enter");
  await expect(panel(page)).toBeHidden();
  await expect(id(page, "toggle")).toBeFocused();
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await expect(page.locator("#library-question")).toContainText("M038");
  await openPanel(page, "letters");
  await expect(letter(page, "A")).toHaveValue("3");
  await expect(letter(page, "B")).toHaveValue("7");
  await expect(letter(page, "C")).toHaveValue("6");
  await expect(status(page)).toHaveAttribute("data-column", "tens");
  await ready(page);
  await switchLanguage(page, "en", "uk");
  await expect(letter(page, "A")).toHaveValue("3");
  await expect(status(page)).toHaveAttribute("data-column", "tens");
  await expect(status(page)).not.toHaveText(original);
  await expect(answer(page)).toHaveValue("33");
  await expect(page.locator("#library-hint")).toBeVisible();
  await letter(page, "C").selectOption("8");
  await expect(status(page)).not.toHaveAttribute("data-result", "addition");
  await id(page, "undo").press("Enter");
  await expect(letter(page, "C")).toHaveValue("6");
  await id(page, "clear").press("Enter");
  await expect(letter(page, "A")).toHaveValue("");
  await id(page, "undo").press("Enter");
  await expect(letter(page, "A")).toHaveValue("3");
  await page.locator(".library-list-return").first().press("Enter");
  await openCase(page, "M003");
  await openPanel(page, "square");
  await expect(cell(page, 0)).toHaveAttribute("data-value", "");
  await page.locator(".library-list-return").first().press("Enter");
  await openCase(page, "M038");
  await expect(letter(page, "A")).toHaveValue("3");
  await verifyNoPaperResult(page, "33");
  expect(await getEvidence(page)).toEqual(evidence);
});

test("W52 access keeps the original six Activity results and shows a work panel only on its two cases", async ({ page }) => {
  await start(page, "en");
  await page.locator("#library-activity").selectOption("interactive");
  await expect(page.locator(".library-count strong")).toHaveText("6");
  const shown = await page.locator(".library-results .library-result").evaluateAll(nodes =>
    nodes.map(node => node.id.replace("library-item-", "")));
  expect(shown).toEqual(interactive);
  await page.locator(".library-clear").press("Enter");
  await openCase(page, "M007");
  await expect(id(page, "toggle")).toHaveCount(0);
  await page.locator(".library-list-return").first().press("Enter");
  await openCase(page, "M003");
  await expect(id(page, "toggle")).toBeVisible();
  await page.locator(".library-list-return").first().press("Enter");
  await openCase(page, "M038");
  await expect(id(page, "toggle")).toBeVisible();
});

test("W52 ordinary retry clears a Russian square trial and leaves the sibling letter draft intact", async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await start(page, "ru");
  await openCase(page, "M038");
  await openPanel(page, "letters");
  await letter(page, "A").selectOption("4");
  await ready(page);
  await page.locator(".library-list-return").first().press("Enter");
  await openCase(page, "M003");
  await openPanel(page, "square");
  await fillBoard(page, nearlySquare);
  await checkTrial(page, "line");
  await screenshot(page.locator(".library-case"), info, "arrangement-M003-ru-wide-diagonal-error");
  await id(page, "clear").press("Enter");
  await fillBoard(page, rotatedSquare);
  await checkTrial(page, "correct");
  await screenshot(page.locator(".library-case"), info, "arrangement-M003-ru-wide-filled");
  await answer(page).fill("10");
  const words = libraryWords("ru");
  await page.getByRole("button", { name: words.check, exact: true }).press("Enter");
  await expect(page.locator("#library-feedback")).toHaveAttribute("data-result", "correct");
  await expect(page.locator("#library-solution-heading")).toBeVisible();
  await restartProblem(page, "confirm");
  await verifyNoPaperResult(page);
  await openPanel(page, "square");
  for (let index = 0; index < 9; index++) await expect(cell(page, index)).toHaveAttribute("data-value", "");
  await page.locator(".library-list-return").first().press("Enter");
  await openCase(page, "M038");
  await expect(letter(page, "A")).toHaveValue("4");
  await expect(letter(page, "B")).toHaveValue("");
});

test.describe("W52 localized narrow touch", () => {
  test.use({ viewport: { width: 320, height: 680 }, isMobile: true, hasTouch: true });

  for (const locale of locales) {
    test("keeps both trials reachable at 320px and 200% in " + locale, async ({ page }, info) => {
      await start(page, locale);
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      await openCase(page, "M003", true);
      await openPanel(page, "square", true);
      await assertNarrow(page, [id(page, "toggle"), cell(page, 0), id(page, "tile-2"), id(page, "check")]);
      await fillBoard(page, rotatedSquare, true);
      await checkTrial(page, "correct", true);
      await expect(status(page)).toHaveText(locale === "en" ? /[a-z]{3}/iu : /\p{Script=Cyrillic}{3}/u);
      await verifyNoPaperResult(page);
      await screenshot(panel(page), info, "arrangement-M003-" + locale + "-320-200");

      await page.locator(".library-list-return").first().tap();
      await openCase(page, "M038", true);
      await openPanel(page, "letters", true);
      await assertNarrow(page, [id(page, "toggle"), letter(page, "A"), id(page, "check")]);
      await letter(page, "A").tap();
      await assign(page, [3, 7, 4]);
      await checkTrial(page, "addition", true);
      await expect(status(page)).toHaveAttribute("data-column", "ones");
      await expect(status(page)).toContainText(onesFeedback[locale]);
      await assign(page, [4, 9, 8]);
      await checkTrial(page, "correct", true);
      await expect(status(page)).toHaveText(locale === "en" ? /[a-z]{3}/iu : /\p{Script=Cyrillic}{3}/u);
      await verifyNoPaperResult(page);
      await expectEquation(page, locale);
      await screenshot(panel(page), info, "arrangement-M038-" + locale + "-320-200");
    });
  }
});
