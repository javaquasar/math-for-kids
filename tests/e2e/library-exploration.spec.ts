import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";
import { restartProblem } from "./library-restart-controls";

const caseView = (page: Page) => page.locator(".library-case");
const question = (page: Page) => page.locator("#library-question");
const search = (page: Page) => page.locator("#library-search");
const answer = (page: Page) => page.locator("#library-answer");
const board = (page: Page) => page.locator("[data-library-model]");
const solution = (page: Page) => page.locator("#library-solution-heading");
const original = (page: Page) => page.locator(".library-model-original");
const frame = (page: Page, slot: "current" | "previous") => board(page).locator('[data-snapshot="' + slot + '"]');
const step = (page: Page) => page.locator("#library-exploration-next");
const undo = (page: Page) => page.locator("#library-exploration-undo");
const reset = (page: Page) => page.locator("#library-exploration-reset");
const row = (page: Page) => page.locator("#library-tray-row");
const column = (page: Page) => page.locator("#library-tray-column");
const place = (page: Page) => page.locator("#library-tray-place");
const feedback = (page: Page) => board(page).getByRole("status");
const nextBar = (page: Page) => board(page).locator("[data-next-bar]");
const cell = (page: Page, r: number, c: number) =>
  board(page).locator('[data-tray-cell][data-row="' + r + '"][data-column="' + c + '"]');
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const first = ["lit", "dark", "lit", "lit", "lit", "dark"];
const second = ["dark", "lit", "dark", "dark", "dark", "lit"];

async function selectCase(page: Page, locale: Locale, id: "M104" | "M113") {
  await search(page).fill(id);
  await page.locator("#library-item-" + id).press("Enter");
  await expect(question(page)).toHaveText(libraryWords(locale).problem + " " + id);
  await expect(question(page)).toBeFocused();
  await expect(board(page)).toHaveAttribute("data-library-model", id === "M104" ? "snapshots" : "tray");
}

async function start(page: Page, locale: Locale, id: "M104" | "M113") {
  await startLocale(page, locale);
  expect((await page.goto("practice/library/"))?.status()).toBe(200);
  await ready(page);
  await selectCase(page, locale, id);
}

async function expectFrame(page: Page, slot: "current" | "previous", number: number) {
  const panel = frame(page, slot);
  await expect(panel).toHaveAttribute("data-number", String(number));
  const lamps = panel.locator("[data-lamp]");
  await expect(lamps).toHaveCount(6);
  expect(await lamps.evaluateAll(elements => elements.map(element => element.getAttribute("data-lamp")))).toEqual(
    number % 2 ? first : second,
  );
}

async function tryPosition(page: Page, tryRow: number, tryColumn: number) {
  await row(page).selectOption(String(tryRow));
  await column(page).selectOption(String(tryColumn));
  await place(page).press("Enter");
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The optional problem library is absent.");

test("W21 lets the learner compare consecutive snapshots one step at a time", async ({ page }) => {
  await start(page, "en", "M104");
  const evidence = await getEvidence(page);
  await expectFrame(page, "current", 1);
  await expect(frame(page, "previous")).toHaveCount(0);
  await expect(undo(page)).toBeDisabled();
  await expect(step(page)).toBeEnabled();
  await expect(original(page).getByRole("img")).toHaveCount(0);
  await original(page).locator("summary").press("Enter");
  await expect(original(page).getByRole("img")).toHaveAccessibleName(/Top row lit, dark, lit/i);

  await answer(page).fill("12");
  for (let number = 2; number <= 7; number++) {
    await step(page).press("Enter");
    await expect(step(page)).toBeFocused();
    await expectFrame(page, "current", number);
    await expectFrame(page, "previous", number - 1);
  }
  await expect(step(page)).toBeDisabled();
  await expect(board(page)).toContainText("How did it change from the previous snapshot to this one?");
  await expect(board(page)).not.toContainText("Take the next snapshot");
  await page.keyboard.press("Enter");
  await expectFrame(page, "current", 7);
  await expect(caseView(page)).not.toContainText(/\b22\b/u);
  expect(await caseView(page).ariaSnapshot()).not.toMatch(/\b22\b/u);
  await expect(solution(page)).toHaveCount(0);
  await expect(answer(page)).toHaveValue("12");
  await expect(original(page).getByRole("img")).toHaveAccessibleName(/Top row lit, dark, lit/i);

  await undo(page).press("Space");
  await expectFrame(page, "current", 6);
  await expectFrame(page, "previous", 5);
  await expect(board(page)).toContainText("Take the next snapshot");
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await expectFrame(page, "current", 6);
  await expectFrame(page, "previous", 5);
  await switchLanguage(page, "en", "uk");
  await expect(step(page)).toHaveAccessibleName("Наступний знімок");
  await expectFrame(page, "current", 6);
  await expect(frame(page, "current").getByRole("img", { name: "Ряд 1, стовпчик 1, не світиться", exact: true })).toBeVisible();
  await switchLanguage(page, "uk", "ru");
  await expect(step(page)).toHaveAccessibleName("Следующий снимок");
  await expectFrame(page, "current", 6);
  await reset(page).press("Enter");
  await expectFrame(page, "current", 1);
  await expect(frame(page, "previous")).toHaveCount(0);
  await expect(answer(page)).toHaveValue("12");
  expect(await getEvidence(page)).toEqual(evidence);
});

test("W21 reports illegal tray moves and accepts either completed arrangement", async ({ page }) => {
  await start(page, "en", "M113");
  const evidence = await getEvidence(page);
  await expect(nextBar(page)).toHaveAttribute("data-next-bar", "A");
  await expect(place(page)).toBeDisabled();
  await expect(cell(page, 2, 4)).toHaveAttribute("data-state", "fixed");
  await expect(cell(page, 2, 5)).toHaveAttribute("data-state", "fixed");
  await expect(board(page).locator("td button")).toHaveCount(0);
  for (const [id, length] of [["A", 3], ["B", 2], ["C", 3]] as const) {
    await expect(board(page).locator('[data-bar="' + id + '"] .library-tray-strip > span')).toHaveCount(length);
  }
  await original(page).locator("summary").press("Enter");
  await expect(original(page).getByRole("img")).toHaveAccessibleName(/bottom has cells 4 and 5 filled/i);

  for (const [r, c, result] of [[1, 4, "out-of-bounds"], [2, 3, "overlap"], [1, 1, "unsupported"]] as const) {
    await tryPosition(page, r, c);
    await expect(feedback(page)).toHaveAttribute("data-result", result);
    await expect(feedback(page)).toContainText("Bar A, row " + r + ", column " + c);
    await expect(nextBar(page)).toHaveAttribute("data-next-bar", "A");
    await expect(board(page).locator('td[data-state="A"]')).toHaveCount(0);
  }

  await answer(page).fill("5");
  await tryPosition(page, 2, 1);
  await expect(nextBar(page)).toHaveAttribute("data-next-bar", "B");
  await expect(board(page).locator('td[data-state="A"]')).toHaveCount(3);
  await tryPosition(page, 1, 2);
  await expect(nextBar(page)).toHaveAttribute("data-next-bar", "C");
  await tryPosition(page, 1, 1);
  await expect(feedback(page)).toHaveAttribute("data-result", "overlap");
  await undo(page).press("Enter");
  await expect(board(page).locator('td[data-state="B"]')).toHaveCount(0);

  for (const [b, c, end] of [[1, 3, 5], [4, 1, 3]] as const) {
    await tryPosition(page, 1, b);
    await tryPosition(page, 1, c);
    await expect(feedback(page)).toHaveAttribute("data-result", "complete");
    await expect(feedback(page)).toHaveText("The tray is filled. Where is the right end of C? Could it go farther left if you moved B? Why?");
    await expect(cell(page, 1, end)).toHaveAttribute("data-state", "C");
    await expect(place(page)).toBeDisabled();
    await expect(solution(page)).toHaveCount(0);
    await expect(answer(page)).toHaveValue("5");
    await expect(page.locator("#library-feedback")).toBeEmpty();
    await undo(page).press("Enter");
    await undo(page).press("Enter");
  }

  await button(page, "Back to the list").press("Enter");
  await selectCase(page, "en", "M113");
  await expect(board(page).locator('td[data-state="A"]')).toHaveCount(3);
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await expect(nextBar(page)).toHaveAttribute("data-next-bar", "B");
  await switchLanguage(page, "en", "uk");
  await expect(place(page)).toHaveAccessibleName("Покласти брусок B");
  await expect(board(page).locator('td[data-state="A"]')).toHaveCount(3);
  await switchLanguage(page, "uk", "ru");
  await expect(place(page)).toHaveAccessibleName("Положить брусок B");
  await reset(page).press("Enter");
  await expect(nextBar(page)).toHaveAttribute("data-next-bar", "A");
  await expect(board(page).locator('td[data-state="fixed"]')).toHaveCount(2);
  await expect(row(page)).toHaveValue("");
  await expect(column(page)).toHaveValue("");
  await expect(answer(page)).toHaveValue("5");
  expect(await getEvidence(page)).toEqual(evidence);

  await tryPosition(page, 2, 1);
  await button(page, libraryWords("ru").reveal).press("Enter");
  await expect(solution(page)).toBeFocused();
  await restartProblem(page, "confirm");
  await expect(question(page)).toBeFocused();
  await expect(nextBar(page)).toHaveAttribute("data-next-bar", "A");
  await expect(row(page)).toHaveValue("");
  await expect(column(page)).toHaveValue("");
  await expect(answer(page)).toHaveValue("");
});

test.describe("W21 boards at 320 CSS px and 200% text", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 640 } });

  for (const locale of ["en", "uk", "ru"] as const) {
    test("keeps the snapshots and tray controls reachable in " + locale, async ({ page }) => {
      await start(page, locale, "M104");
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      const noOverflow = () => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      await noOverflow();
      await step(page).tap();
      await expectFrame(page, "previous", 1);
      await noOverflow();
      await original(page).locator("summary").tap();
      await expect(original(page).getByRole("img")).toBeVisible();
      await noOverflow();

      await button(page, libraryWords(locale).backToList).press("Enter");
      await selectCase(page, locale, "M113");
      await noOverflow();
      for (const control of [row(page), column(page), place(page), undo(page), reset(page), original(page).locator("summary")]) {
        const bounds = await control.boundingBox();
        expect(bounds?.width).toBeGreaterThanOrEqual(44);
        expect(bounds?.height).toBeGreaterThanOrEqual(44);
      }
      await row(page).selectOption("2");
      await column(page).selectOption("1");
      const caption = row(page).locator("..").locator(".library-filter-caption");
      await expect(caption).toBeVisible();
      await expect(caption).toContainText("2");
      await place(page).tap();
      await expect(nextBar(page)).toHaveAttribute("data-next-bar", "B");
      await undo(page).press("Tab");
      await expect(reset(page)).toBeFocused();
      await expect(reset(page)).toHaveCSS("outline-style", "solid");
      await reset(page).tap();
      await expect(nextBar(page)).toHaveAttribute("data-next-bar", "A");
      await expect(solution(page)).toHaveCount(0);
      await noOverflow();
    });
  }
});
