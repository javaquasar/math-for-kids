import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import { startLocale } from "./puzzle-controls";
import { ready, switchLanguage, type Locale } from "./workshop-controls";
import { studySnapshot } from "./workbook-study";
import { restartProblem } from "./library-restart-controls";

const route = "practice/library/";
const methods = {
  M045: ["bounds", "carry"],
  M081: ["group-together", "by-seven"],
  M090: ["list-fives", "count-rounds"],
} as const;
const protectedWords = {
  en: /\b(?:remainders?|factors?|digit sums?|sums? of (?:the )?digits)\b/i,
  uk: /остач[а-яіїє]*|множник[а-яіїє]*|сум[а-яіїє]* цифр/i,
  ru: /остат(?:ок|к[а-я]*)|множител[а-я]*|сумм[а-я]* цифр/i,
};
const el = (page: Page, id: string) => page.locator("#library-" + id);
const strategy = (page: Page, id: string) => el(page, "strategies-" + id);
const choice = (page: Page, value: string) =>
  strategy(page, "panel").locator('input[name="library-strategy-choice"][value="' + value + '"]');
const response = (page: Page) => el(page, "answer");
const why = (page: Page) => strategy(page, "why");
const comparison = (page: Page) => strategy(page, "comparison");
const explanation = (page: Page) => page.locator("[data-worked-explanation]");
const button = (page: Page, name: string) => page.locator(".library-case").getByRole("button", { name, exact: true }).first();

async function enter(page: Page, locale: Locale, id: string) {
  await startLocale(page, locale);
  expect((await page.goto(route))?.status()).toBe(200);
  await chooseCase(page, id);
}
async function chooseCase(page: Page, id: string) {
  await ready(page);
  await el(page, "search").fill(id);
  await el(page, "item-" + id).press("Enter");
  await expect(el(page, "question")).toContainText(id);
  await expect(el(page, "question")).toBeFocused();
}
async function open(page: Page) {
  await strategy(page, "toggle").press("Enter");
  await expect(strategy(page, "toggle")).toHaveAttribute("aria-expanded", "true");
  await expect(strategy(page, "heading")).toBeFocused();
}
async function verifyNoSpoiler(page: Page, locale: Locale, id: string) {
  const panel = strategy(page, "panel");
  const reading = [
    await panel.innerText(),
    (await panel.ariaSnapshot()).replace(/\[level=\d+\]/gu, ""),
  ].join("\n");
  expect(reading).not.toMatch(protectedWords[locale]);
  const answers = {
    M045: /(?:\bA\s*(?:=|is|дорівнює|равно|равна)\s*2\b|\b21\b|\b126\b)/iu,
    M081: /\b170\b/u,
    M090: /\b7\b/u,
  } as const;
  expect(reading).not.toMatch(answers[id as keyof typeof answers]);
  await expect(el(page, "solution-heading")).toHaveCount(0);
  await expect(el(page, "variants-toggle")).toHaveCount(0);
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The optional problem library is absent.");

for (const locale of ["en", "uk", "ru"] as const) {
  for (const [id, keys] of Object.entries(methods)) {
    test("W31 " + id + " offers equally selectable first steps in " + locale, async ({ page }) => {
      await enter(page, locale, id);
      const copy = libraryWords(locale);
      await response(page).fill("09");
      await button(page, copy.check).press("Enter");
      await expect(el(page, "feedback")).toHaveAttribute("data-result", "incorrect");
      await page.locator(".library-hint-choices button").first().press("Enter");
      await expect(el(page, "hint-step")).toBeVisible();
      await el(page, "worked-toggle").press("Enter");
      await el(page, "worked-next").press("Enter");
      await expect(explanation(page)).toHaveCount(1);
      const hint = await el(page, "hint-step").textContent();
      const worked = await explanation(page).textContent();
      const before = await studySnapshot(page);

      await expect(strategy(page, "toggle")).toHaveAttribute("aria-expanded", "false");
      await expect(strategy(page, "panel")).toHaveCount(0);
      await open(page);
      const panel = strategy(page, "panel");
      for (const [index, key] of keys.entries()) {
        const method = panel.locator('[data-strategy-method="' + key + '"]');
        await expect(method).toBeVisible();
        await expect(method.locator('input[value="' + (index + 1) + '"]')).not.toBeChecked();
      }
      await expect(choice(page, "own")).not.toBeChecked();
      await expect(why(page)).toHaveAttribute("role", "status");
      await expect(why(page)).toBeEmpty();
      await expect(comparison(page)).toHaveCount(0);
      await expect(panel.locator("input:not([type=radio]),textarea,[contenteditable=true]")).toHaveCount(0);
      await verifyNoSpoiler(page, locale, id);

      await strategy(page, "compare").press("Enter");
      await expect(comparison(page)).toBeVisible();
      await expect(why(page)).toBeEmpty();
      for (const pick of ["1", "2", "own"]) await expect(choice(page, pick)).not.toBeChecked();
      await verifyNoSpoiler(page, locale, id);
      await strategy(page, "compare").press("Enter");
      await expect(comparison(page)).toHaveCount(0);
      await strategy(page, "close").press("Enter");
      await open(page);
      await page.keyboard.press("Tab");
      await expect(choice(page, "1")).toBeFocused();
      await page.keyboard.press("Space");
      await expect(choice(page, "1")).toBeChecked();
      await expect(why(page)).toContainText("?");
      const whyFirst = await why(page).innerText();
      await page.keyboard.press("ArrowRight");
      await expect(choice(page, "2")).toBeFocused();
      await expect(choice(page, "2")).toBeChecked();
      await expect(why(page)).toContainText("?");
      await expect(why(page)).not.toHaveText(whyFirst);
      const whySecond = await why(page).innerText();
      await page.keyboard.press("ArrowRight");
      await expect(choice(page, "own")).toBeChecked();
      await expect(why(page)).toContainText("?");
      await expect(why(page)).not.toHaveText(whySecond);
      await expect(why(page)).not.toHaveText(whyFirst);
      await verifyNoSpoiler(page, locale, id);

      await expect(comparison(page)).toHaveCount(0);
      await strategy(page, "compare").press("Enter");
      await expect(strategy(page, "compare")).toHaveAttribute("aria-expanded", "true");
      await expect(strategy(page, "compare")).toBeFocused();
      await expect(comparison(page)).toBeVisible();
      await expect(choice(page, "own")).toBeChecked();
      await verifyNoSpoiler(page, locale, id);
      await strategy(page, "answer").press("Enter");
      await expect(response(page)).toBeFocused();
      await expect(response(page)).toHaveValue("09");
      await expect(comparison(page)).toBeVisible();
      await expect(el(page, "hint-step")).toHaveText(hint ?? "");
      await expect(explanation(page)).toHaveText(worked ?? "");
      await expect(el(page, "feedback")).toHaveAttribute("data-result", "incorrect");

      await strategy(page, "compare").press("Escape");
      await expect(strategy(page, "toggle")).toBeFocused();
      await expect(panel).toHaveCount(0);
      await open(page);
      await expect(choice(page, "own")).toBeChecked();
      await expect(comparison(page)).toHaveCount(0);
      await page.keyboard.press("Tab");
      await expect(choice(page, "own")).toBeFocused();
      expect(await studySnapshot(page)).toEqual(before);
      if (id === "M081") {
        await response(page).fill("170");
        await button(page, copy.check).press("Enter");
        await expect(el(page, "feedback")).toHaveAttribute("data-result", "correct");
      } else {
        await button(page, copy.reveal).press("Enter");
        await expect(el(page, "feedback")).toHaveAttribute("data-result", "revealed");
      }
      await expect(strategy(page, "toggle")).toHaveCount(0);
      await expect(panel).toHaveCount(0);
      await expect(el(page, "solution-heading")).toBeFocused();
      await expect(el(page, "variants-toggle")).toBeVisible();
    });
  }
}

test("W31 expires a choice on retry, reload, language and case changes", async ({ page }) => {
  await enter(page, "en", "M045");
  await open(page);
  const own = () => choice(page, "own").check();
  const reset = async () => {
    await expect(strategy(page, "panel")).toHaveCount(0);
    await open(page);
    for (const pick of ["1", "2", "own"]) await expect(choice(page, pick)).not.toBeChecked();
    await expect(why(page)).toBeEmpty();
    await expect(comparison(page)).toHaveCount(0);
  };
  await own();
  await response(page).fill("0");
  await response(page).fill("09");
  await expect(strategy(page, "toggle")).toHaveCount(1);
  await expect(choice(page, "own")).toBeChecked();
  await button(page, libraryWords("en").check).press("Enter");
  await expect(el(page, "feedback")).toHaveAttribute("data-result", "incorrect");
  await expect(strategy(page, "toggle")).toHaveCount(1);
  await expect(choice(page, "own")).toBeChecked();
  await restartProblem(page, "direct");
  await expect(strategy(page, "toggle")).toHaveCount(1);
  await reset();
  await own();
  await strategy(page, "compare").press("Enter");
  expect((await page.reload())?.status()).toBe(200);
  await reset();
  await own();
  await switchLanguage(page, "en", "uk");
  await reset();
  await own();
  await page.locator(".library-list-return").press("Enter");
  await chooseCase(page, "M102");
  await expect(strategy(page, "toggle")).toHaveCount(0);
  await page.locator(".library-list-return").press("Enter");
  await chooseCase(page, "M045");
  await reset();
});

test.describe("W31 enlarged touch", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 660 } });
  for (const locale of ["en", "uk", "ru"] as const) {
    test("keeps M081 controls and comparison usable at 320px and 200% in " + locale, async ({ page }) => {
      await enter(page, locale, "M081");
      await page.addStyleTag({ content: "html { font-size: 200% !important }" });
      await strategy(page, "toggle").tap();
      await choice(page, "2").locator("..").tap();
      await expect(choice(page, "2")).toBeChecked();
      await strategy(page, "compare").tap();
      await expect(comparison(page)).toBeVisible();
      for (const control of [choice(page, "1").locator(".."), choice(page, "2").locator(".."),
        choice(page, "own").locator(".."), strategy(page, "compare"), strategy(page, "answer"), strategy(page, "close")]) {
        const rect = await control.boundingBox();
        expect(rect?.width).toBeGreaterThanOrEqual(44);
        expect(rect?.height).toBeGreaterThanOrEqual(44);
      }
      for (const reading of await strategy(page, "panel").locator("[id$='-start'],#library-strategies-comparison dd").all()) {
        const rect = await reading.boundingBox();
        expect(rect?.width).toBeGreaterThanOrEqual(175);
      }
      const whyBox = await why(page).boundingBox();
      const comparisonBox = await comparison(page).boundingBox();
      expect(whyBox?.width).toBeGreaterThanOrEqual(195);
      expect(comparisonBox?.width).toBeGreaterThanOrEqual(195);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      await strategy(page, "answer").tap();
      await expect(response(page)).toBeFocused();
      await strategy(page, "close").tap();
      await expect(strategy(page, "panel")).toHaveCount(0);
      await expect(strategy(page, "toggle")).toBeFocused();
    });
  }
});
