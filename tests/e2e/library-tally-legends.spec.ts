import { expect, test, type Page } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import { libraryExplorationWords } from "../../src/content/library-exploration-copy";
import { libraryEdition, readLibrary } from "../../src/content/library-publication";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";
import { restartProblem } from "./library-restart-controls";

const source = readLibrary("content");
const mark = (page: Page) => page.locator("#library-snapshot-mark");
const notes = (page: Page) => page.locator("[data-tally-frame]");
const current = (page: Page) => page.locator('[data-snapshot="current"]');
const answer = (page: Page) => page.locator("#library-answer");
const status = (page: Page) => page.locator("#library-feedback");
const exactButton = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

function problem(id: string, locale: Locale) {
  const item = libraryEdition(source ?? [], locale).problems.find(entry => entry.id === id);
  if (!item) throw new Error("Missing " + id + " in " + locale);
  return item;
}

async function start(page: Page, id: string, locale: Locale) {
  await startLocale(page, locale);
  expect((await page.goto("practice/library/", { waitUntil: "domcontentloaded" }))?.status()).toBe(200);
  const search = page.locator('[data-save-state="ready"] #library-search');
  await expect(search, "Library search after the learner and catalogue have opened").toBeEditable({ timeout: 15_000 });
  await search.fill(id);
  await page.locator("#library-item-" + id).press("Enter");
  await expect(page.locator("#library-question")).toHaveText(libraryWords(locale).problem + " " + id);
}

const noteValues = (page: Page) => notes(page).evaluateAll(items =>
  items.map(item => item.getAttribute("data-tally-value")));

test.skip(!source, "The authorised W15 source file is absent.");
test.use({ reducedMotion: "reduce" });

test("M104 keeps a manual tally separate from the checked answer and original", async ({ page }) => {
  await start(page, "M104", "en");
  const evidence = await getEvidence(page);
  const original = page.locator(".library-model-original");
  const feedback = problem("M104", "en").mistakeFeedback!.text;
  await answer(page).fill("07");
  await exactButton(page, libraryWords("en").check).press("Enter");
  await expect(status(page)).toHaveText(feedback);
  await expect(mark(page)).toHaveValue("");
  await expect(notes(page)).toHaveCount(7);
  expect(await noteValues(page)).toEqual(["", "", "", "", "", "", ""]);

  const reset = page.locator("#library-exploration-reset");
  await reset.press("Tab");
  await expect(mark(page)).toBeFocused();
  await mark(page).press("ArrowDown");
  await expect(mark(page)).toHaveValue("0");
  for (let value = 1; value <= 6; value++) {
    await page.locator("#library-exploration-next").press("Enter");
    await expect(mark(page)).toHaveValue("");
    await mark(page).selectOption(String(value));
  }
  await expect(current(page)).toHaveAttribute("data-number", "7");
  expect(await noteValues(page)).toEqual(["0", "1", "2", "3", "4", "5", "6"]);
  const board = page.locator('[data-library-model="snapshots"]');
  await expect(board).not.toContainText(/\b(?:21|22)\b/u);
  expect(await board.ariaSnapshot()).not.toMatch(/\b(?:21|22)\b/u);

  await page.locator("#library-exploration-undo").press("Enter");
  await mark(page).selectOption("");
  await expect(notes(page).nth(5)).toHaveAttribute("data-tally-value", "");
  await expect(status(page)).toHaveText(feedback);
  await expect(answer(page)).toHaveValue("07");
  await ready(page);
  await page.reload();
  await ready(page);
  await expect(current(page)).toHaveAttribute("data-number", "6");
  await expect(mark(page)).toHaveValue("");
  await switchLanguage(page, "en", "uk");
  await expect(mark(page)).toHaveAccessibleName(libraryExplorationWords("uk").snapshots.mark(6));
  expect(await noteValues(page)).toEqual(["0", "1", "2", "3", "4", "", "6"]);
  await expect(status(page)).toHaveText(problem("M104", "uk").mistakeFeedback!.text);
  await expect(answer(page)).toHaveValue("07");
  await expect(page.locator("#library-solution-heading")).toHaveCount(0);
  await original.locator("summary").press("Enter");
  await expect(original.getByRole("img")).toHaveAccessibleName(problem("M104", "uk").figure!.alt);

  await reset.press("Enter");
  await expect(current(page)).toHaveAttribute("data-number", "1");
  expect(await noteValues(page)).toEqual(["", "", "", "", "", "", ""]);
  await expect(status(page)).toHaveText(problem("M104", "uk").mistakeFeedback!.text);
  await expect(answer(page)).toHaveValue("07");

  await mark(page).selectOption("1");
  await exactButton(page, libraryWords("uk").reveal).press("Enter");
  await restartProblem(page, "confirm");
  await expect(mark(page)).toHaveValue("");
  await expect(answer(page)).toHaveValue("");
  expect(await noteValues(page)).toEqual(["", "", "", "", "", "", ""]);
  expect(await getEvidence(page)).toEqual(evidence);
});

test.describe("W47 compact originals and tally", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 640 } });

  for (const locale of ["en", "uk", "ru"] as const) {
    test("keeps all labels and controls available at 200% in " + locale, async ({ page }) => {
      await start(page, "M065", locale);
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      const noOverflow = () => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(320);
      for (const id of ["M065", "M067"]) {
        const alt = problem(id, locale).figure!.alt;
        const figure = page.getByRole("img", { name: alt, exact: true });
        const legend = figure.locator("figcaption.library-figure-legend");
        await expect(figure).toHaveCount(1);
        await expect(legend).toBeVisible();
        await expect(legend).toHaveText(alt);
        await expect(legend).toHaveAttribute("aria-hidden", "true");
        await noOverflow();
        await exactButton(page, libraryWords(locale).backToList).press("Enter");
        const nextId = id === "M065" ? "M067" : "M104";
        await page.locator("#library-search").fill(nextId);
        await page.locator("#library-item-" + nextId).press("Enter");
        await expect(page.locator("#library-question")).toHaveText(libraryWords(locale).problem + " " + nextId);
      }
      await expect(mark(page)).toHaveAccessibleName(libraryExplorationWords(locale).snapshots.mark(1));
      const size = await mark(page).boundingBox();
      expect(size?.width).toBeGreaterThanOrEqual(44);
      expect(size?.height).toBeGreaterThanOrEqual(44);
      await mark(page).selectOption("0");
      await page.locator("#library-exploration-next").tap();
      await expect(current(page)).toHaveAttribute("data-number", "2");
      await expect(notes(page).first()).toHaveAttribute("data-tally-value", "0");
      await expect(mark(page)).toHaveValue("");
      await noOverflow();
    });
  }
});
