import { existsSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";
import { studySnapshot } from "./workbook-study";

const route = "practice/library/";
const locales = ["en", "uk", "ru"] as const;
const text = {
  en: { model: "Boards and visual models", clear: "Search all activities", all: "Any activity", foundation: "First steps",
    advice: "No boards or visual models match. Choose Any activity to look for games and experiments too.",
    protected: /\bremainders?\b/iu },
  uk: { model: "Дошки й наочні моделі", clear: "Шукати серед усіх видів роботи", all: "Будь-яка", foundation: "Перші кроки",
    advice: "Серед дощок і наочних моделей збігів немає. Обери «Будь-яка», щоб шукати також ігри й досліди.", protected: /остач\p{L}*/iu },
  ru: { model: "Доски и наглядные модели", clear: "Искать среди всех видов работы", all: "Любая", foundation: "Первые шаги",
    advice: "Среди досок и наглядных моделей совпадений нет. Выбери «Любая», чтобы поискать и среди игр и опытов.", protected: /остат(?:ок|к\p{L}*)/iu },
};
const modelIds = ["M071", "M079", "M102", "M104", "M107", "M113"];
const foundationIds = ["M121", "M122", "M123"];
const ticketQueries = {
  en: { shared: "sorter", originalOnly: "remainder", previewOnly: "eight slots" },
  uk: { shared: "сортувальник", originalOnly: "остачею", previewOnly: "вісім комірок" },
  ru: { shared: "сортировщик", originalOnly: "остатком", previewOnly: "восемь ячеек" },
};
const local = (page: Page, id: string) => page.locator("#library-" + id);
const search = (page: Page) => local(page, "search");
const activity = (page: Page) => local(page, "activity");
const subject = (page: Page) => local(page, "subject");
const caption = (page: Page) => activity(page).locator("..").locator(".library-filter-caption");
const matching = (page: Page) => page.locator(".library-results .library-result");
const result = (page: Page, id: string) => local(page, "item-" + id);
const recovery = (page: Page) => local(page, "show-all-activities");
const advice = (page: Page) => local(page, "activity-discovery");
const facet = (page: Page, locale: Locale, name: "topic" | "level" | "pictures") =>
  page.getByRole("combobox", { name: libraryWords(locale)[name], exact: true });
const activate = (loc: Locator, touch: boolean) => touch ? loc.tap() : loc.press("Enter");

async function enter(page: Page, locale: Locale) {
  await startLocale(page, locale);
  expect((await page.goto(route))?.status()).toBe(200);
  await ready(page);
  await expect(activity(page)).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
}
async function empty(page: Page, adviceVisible = false) {
  await expect(matching(page)).toHaveCount(0);
  await expect(advice(page)).toHaveCount(adviceVisible ? 1 : 0);
  await expect(recovery(page)).toHaveCount(adviceVisible ? 1 : 0);
  await expect(page.locator(".library-count[role=status]")).toBeVisible();
}
async function preserve(page: Page, locale: Locale, id: string, subjectKey: string) {
  await expect(search(page)).toHaveValue(id);
  await expect(subject(page)).toHaveValue(subjectKey);
  await expect(facet(page, locale, "topic")).toHaveValue("games");
  await expect(facet(page, locale, "level")).toHaveValue("3");
  await expect(facet(page, locale, "pictures")).toHaveValue("with");
}
async function ids(page: Page, expected: readonly string[]) {
  await expect(matching(page)).toHaveCount(expected.length);
  expect(await matching(page).evaluateAll(items => items.map(item => item.id.replace(/^library-item-/u, "")))).toEqual(expected);
}
async function assertCaption(page: Page, locale: Locale) {
  await expect(activity(page).locator('option[value="interactive"]')).toHaveText(text[locale].model);
  await expect(caption(page)).toHaveText(text[locale].model);
  await expect(caption(page)).toBeVisible();
  await page.evaluate(async () => { await document.fonts.ready; });
  const geometry = await caption(page).evaluate(el => {
    const container = el.closest(".library-filter-picker")!.getBoundingClientRect();
    const visible = el.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(el);
    const rects = [...range.getClientRects()];
    const excess = rects.some(r => r.left < container.left - 1 || r.right > container.right - 1 ||
      r.top < visible.top - 1 || r.bottom > visible.bottom + 1);
    return { lines: rects.length, excess, pageWidth: document.documentElement.scrollWidth, viewport: innerWidth };
  });
  expect(geometry.lines).toBeGreaterThan(0);
  expect(geometry.excess).toBe(false);
  expect(geometry.pageWidth).toBeLessThanOrEqual(geometry.viewport);
}
async function recover(page: Page, locale: Locale, touch: boolean, focused: string) {
  await empty(page, true);
  await expect(advice(page)).toHaveText(text[locale].advice);
  await expect(page.locator(".library-count[role=status]")).toHaveText(text[locale].advice);
  await expect(page.locator(".library-clear")).toHaveAttribute("data-variant", "quiet");
  await expect(page.locator(".library-count[role=status]").locator("#library-activity-discovery")).toHaveCount(1);
  await expect(recovery(page)).toHaveAccessibleName(text[locale].clear);
  expect(await page.locator(".library-count[role=status]").ariaSnapshot()).toContain(text[locale].advice);
  await activate(recovery(page), touch);
  await expect(activity(page)).toHaveValue("");
  await expect(caption(page)).toHaveText(text[locale].all);
  await expect(result(page, focused)).toBeFocused();
  await expect(local(page, "question")).toHaveCount(0);
  await expect(advice(page)).toHaveCount(0);
  await expect(recovery(page)).toHaveCount(0);
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The optional problem library is absent.");

for (const locale of locales) {
  test(`W62 keeps Activity membership and only relaxes conflicting Activity in ${locale}`, async ({ page }, info) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await enter(page, locale);
    const assessment = await getEvidence(page);
    await activity(page).press("ArrowDown");
    await expect(activity(page)).toHaveValue("interactive");
    await expect(activity(page)).toBeFocused();
    await assertCaption(page, locale);
    await activity(page).locator("..").screenshot({ path: info.outputPath(`w62-${locale}-1440-activity.png`) });
    await page.setViewportSize({ width: 1280, height: 900 });
    await assertCaption(page, locale);
    await activity(page).locator("..").screenshot({ path: info.outputPath(`w62-${locale}-1280-activity.png`) });
    await page.setViewportSize({ width: 1440, height: 1000 });
    await ids(page, modelIds);
    for (const id of modelIds) await expect(result(page, id).locator(".library-interactive-badge")).toHaveText(text[locale].model);
    await expect(advice(page)).toHaveCount(0);
    await expect(recovery(page)).toHaveCount(0);
    await activity(page).selectOption("foundation");
    await ids(page, foundationIds);
    for (const id of foundationIds) await expect(result(page, id).locator(".library-foundation-badge")).toHaveText(text[locale].foundation);
    await expect(page.locator(".library-interactive-badge")).toHaveCount(0);
    await facet(page, locale, "topic").selectOption("games");
    await facet(page, locale, "level").selectOption("3");
    await facet(page, locale, "pictures").selectOption("with");
    for (const [id, subjectKey, tool] of [["M013", "games", "game-toggle"], ["M118", "probability", "probability-toggle"]]) {
      await subject(page).selectOption(subjectKey);
      await search(page).fill(id);
      await activity(page).selectOption("interactive");
      await assertCaption(page, locale);
      await preserve(page, locale, id, subjectKey);
      if (id === "M013") {
        await activity(page).press("Home");
        await expect(activity(page)).toHaveValue("");
        await expect(activity(page)).toBeFocused();
        await ids(page, [id]);
        await activity(page).press("ArrowDown");
        await expect(activity(page)).toHaveValue("interactive");
      }
      const blocked = await studySnapshot(page);
      await recover(page, locale, false, id);
      await ids(page, [id]);
      await preserve(page, locale, id, subjectKey);
      const recovered = await studySnapshot(page);
      expect(recovered).not.toEqual(blocked);
      await result(page, id).press("Enter");
      await expect(local(page, "question")).toContainText(id);
      await expect(local(page, tool)).toBeVisible();
      await page.locator(".library-list-return").press("Enter");
      await expect(result(page, id)).toBeFocused();
      await preserve(page, locale, id, subjectKey);
      await ready(page);
      expect((await page.reload())?.status()).toBe(200);
      await ready(page);
      await ids(page, [id]);
      await preserve(page, locale, id, subjectKey);
      await expect(activity(page)).toHaveValue("");
    }
    expect(await getEvidence(page)).toEqual(assessment);
  });
}

for (const locale of locales) {
  test(`W62 keeps genuine misses and protected M078 wording separate in ${locale}`, async ({ page }) => {
    await startLocale(page, locale);
    expect((await page.goto("review/C06/"))?.status()).toBe(200);
    await page.locator("#text").fill("synthetic");
    await ready(page);
    const priorEvidence = await getEvidence(page);
    expect((await page.goto(route))?.status()).toBe(200);
    await ready(page);
    await subject(page).selectOption("games");
    await activity(page).selectOption("interactive");
    await search(page).fill("M999");
    await empty(page);
    await expect(page.locator(".library-count")).toHaveText(libraryWords(locale).noResults);
    await search(page).fill("M013");
    await empty(page, true);
    await facet(page, locale, "topic").selectOption("logic");
    await empty(page);
    await expect(page.locator(".library-count")).toHaveText(libraryWords(locale).noResults);
    await activity(page).selectOption("");
    await empty(page);
    await page.locator(".library-clear").press("Enter");
    await expect(search(page)).toBeFocused();
    await expect(page.locator(".library-count strong")).toHaveText("123");
    await activity(page).selectOption("interactive");
    const queries = ticketQueries[locale];
    for (const word of [queries.originalOnly, queries.previewOnly]) {
      await search(page).fill("M078 " + word);
      await empty(page);
    }
    await search(page).fill("M078 " + queries.shared);
    await recover(page, locale, false, "M078");
    await expect(search(page)).toHaveValue("M078 " + queries.shared);
    await ids(page, ["M078"]);

    await facet(page, locale, "topic").selectOption("logic");
    await subject(page).selectOption("pigeonhole");
    await search(page).fill("M078");
    await activity(page).selectOption("foundation");
    await empty(page);
    await activity(page).selectOption("interactive");
    await empty(page, true);
    const status = page.locator(".library-count[role=status]");
    await expect(status).not.toContainText(text[locale].protected);
    expect(await status.ariaSnapshot()).not.toMatch(text[locale].protected);
    await recover(page, locale, false, "M078");
    await ids(page, ["M078"]);
    await expect(result(page, "M078").locator(".library-preview")).toHaveText(/\S/u);
    await expect(result(page, "M078")).not.toContainText(text[locale].protected);
    expect(await result(page, "M078").ariaSnapshot()).not.toMatch(text[locale].protected);
    expect(await getEvidence(page)).toEqual(priorEvidence);
    expect((await page.goto("review/C06/"))?.status()).toBe(200);
    await expect(page.locator("#text")).toHaveValue("synthetic");
  });
}

async function storedFilters(page: Page) {
  const [profiles] = await studySnapshot(page) as [{ slices: Record<string, Record<string, unknown>> }[]];
  return profiles[0].slices["library-v1/filters"];
}

test("W62 preserves legacy value, filters and per-language query while focusing the first recovered result", async ({ page }) => {
  await enter(page, "en");
  await activity(page).selectOption("interactive");
  await subject(page).selectOption("games");
  await search(page).fill("M013");
  await empty(page, true);
  const previous = await storedFilters(page);
  expect(previous.activity).toBe("interactive");
  expect((await page.reload())?.status()).toBe(200);
  await ready(page);
  await expect(activity(page)).toHaveValue("interactive");
  await expect(search(page)).toHaveValue("M013");
  await expect(subject(page)).toHaveValue("games");
  await empty(page, true);
  await switchLanguage(page, "en", "uk");
  await expect(search(page)).toHaveValue("");
  await expect(activity(page)).toHaveValue("interactive");
  await assertCaption(page, "uk");
  await search(page).fill("M119");
  await empty(page, true);
  await switchLanguage(page, "uk", "ru");
  await expect(search(page)).toHaveValue("");
  await expect(activity(page)).toHaveValue("interactive");
  await assertCaption(page, "ru");
  await empty(page, true);
  await switchLanguage(page, "ru", "en");
  await expect(search(page)).toHaveValue("M013");
  const blocked = await storedFilters(page);
  await recover(page, "en", false, "M013");
  expect(await storedFilters(page)).toEqual({ ...blocked, activity: "" });
  await switchLanguage(page, "en", "uk");
  await expect(search(page)).toHaveValue("M119");
  await ids(page, ["M119"]);
  await search(page).fill("");
  await activity(page).selectOption("interactive");
  await recover(page, "uk", false, "M013");
  await expect(matching(page).first()).toHaveAttribute("id", "library-item-M013");
});

test.describe("W62 emulated touch and two-times text", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 680 } });
  for (const locale of locales) {
    test(`W62 reads the complete selected Activity and recovers on touch in ${locale}`, async ({ page }, info) => {
      await enter(page, locale);
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      await expect(page.locator("html")).toHaveCSS("font-size", "32px");
      for (const [id, subjectKey] of [["M013", "games"], ["M118", "probability"]]) {
        await subject(page).selectOption(subjectKey);
        await search(page).fill(id);
        await activity(page).selectOption("interactive");
        await empty(page, true);
        await assertCaption(page, locale);
        await activity(page).locator("..").screenshot({ path: info.outputPath(`w62-${locale}-${id}-320-activity.png`) });
        const box = await recovery(page).boundingBox();
        expect(box?.width).toBeGreaterThanOrEqual(44);
        expect(box?.height).toBeGreaterThanOrEqual(44);
        await page.locator(".library-count").screenshot({ path: info.outputPath(`w62-${locale}-${id}-320-advice.png`) });
        await recover(page, locale, true, id);
        await expect(search(page)).toHaveValue(id);
        await expect(subject(page)).toHaveValue(subjectKey);
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
    });
  }
});
