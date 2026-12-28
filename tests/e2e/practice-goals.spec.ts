import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { base, output } from "../../site.mjs";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, type Locale } from "./workshop-controls";

const library = existsSync(output + "/practice/library/index.html");
const activities = [
  ...(library ? [{ route: "library", back: "library-back" }] : []),
  { route: "puzzles", back: "puzzles-back" },
  { route: "terminology", back: "terminology-back" },
  { route: "divisibility", back: "back" },
];
const goal = (page: Page) => page.locator("#practice-goals");
const search = (page: Page) => page.locator("#problem-search");
const first = (page: Page) => goal(page).locator("a, button").first();
const covers = { en: ["The Math Workbook", "Workbook"], uk: ["Зошит з математики", "Зошит"], ru: ["Тетрадь по математике", "Тетрадь"] } as const;
const searchNames = {
  en: ["Search Garden club problems", "Search the library by number or word"],
  uk: ["Пошук у «Садівничому гуртку»", "Пошук у бібліотеці за номером або словом"],
  ru: ["Поиск в «Садовом кружке»", "Поиск в библиотеке по номеру или слову"],
} as const;
const gardenQueries = { en: "Five pots", uk: "П’ять горщиків", ru: "Пять горшков" } as const;
const retryCopy = {
  en: "Try loading again", uk: "Завантажити ще раз", ru: "Загрузить ещё раз",
} as const;

async function open(page: Page, locale: Locale) {
  await startLocale(page, locale);
  await page.goto("practice/");
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await expect(goal(page)).toBeVisible();
  await expect(goal(page).locator("a, button")).toHaveCount(activities.length + 1);
  if (!library) await expect(page.locator("#library-link")).toHaveCount(0);
}

async function targets(page: Page, viewportHeights: number) {
  const box = await first(page).boundingBox();
  expect(box).not.toBeNull();
  const viewport = page.viewportSize();
  if (!box || !viewport) throw new Error("Missing practice viewport");
  expect(box.y + box.height).toBeLessThanOrEqual(viewport.height * viewportHeights);
  const controls = await goal(page).locator("a, button").evaluateAll(nodes => nodes.map(node => {
    const { width, height } = node.getBoundingClientRect();
    return { width, height, clipped: node.scrollWidth > node.clientWidth + 1 };
  }));
  expect(controls.every(({ width, height, clipped }) => width >= 44 && height >= 44 && !clipped)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width + 1);
}

test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 680 } });

for (const locale of ["en", "uk", "ru"] as const) {
  test("W38 keeps the activity chooser near the top and returns to a named origin in " + locale, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await startLocale(page, locale);
    await page.goto(base);
    const long = page.locator(".workbook-name-long"), short = page.locator(".workbook-name-short");
    await expect(long).toBeVisible();
    await expect(long).toHaveText(covers[locale][0]);
    await expect(short).toBeHidden();
    await page.setViewportSize({ width: 320, height: 680 });
    await expect(long).toBeHidden();
    await expect(short).toBeVisible();
    await expect(short).toHaveText(covers[locale][1]);
    await page.goto("practice/");
    await expect(goal(page).locator("a, button")).toHaveCount(activities.length + 1);
    if (!library) await expect(page.locator("#library-link")).toHaveCount(0);
    await expect(search(page)).toHaveAccessibleName(searchNames[locale][0]);
    await page.evaluate(async () => { await document.fonts.ready; scrollTo(0, 0); });
    await targets(page, 1);
    const enlarged = await page.addStyleTag({ content: "html { font-size: 200% !important }" });
    await targets(page, 2);
    const splitWords = await goal(page).locator(".practice-choice strong").evaluateAll(labels => {
      const split: string[] = [];
      for (const label of labels) {
        const node = label.firstChild;
        if (!node?.textContent) continue;
        const range = document.createRange();
        for (const word of node.textContent.matchAll(/\S+/g)) {
          range.setStart(node, word.index);
          range.setEnd(node, word.index + word[0].length);
          if (range.getClientRects().length > 1) split.push(word[0]);
        }
      }
      return split;
    });
    expect(splitWords).toEqual([]);
    await enlarged.evaluate(style => style.parentNode?.removeChild(style));

    const menu = page.locator("#dv-menu");
    await menu.press("Enter");
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Tab");
    await expect(page.locator("#learn")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await menu.press("Enter");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(url => url.pathname === base + "learn/");
    await page.goBack();
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toBeFocused();

    const jump = goal(page).locator("#garden-search-jump");
    await jump.tap();
    await expect(search(page)).toBeFocused();
    await search(page).fill("qa-no-such-entry-197");
    await expect(search(page)).toHaveAccessibleName(searchNames[locale][0]);
    await expect(page.locator(".garden-list a")).toHaveCount(0);
    const reset = page.locator(".garden-actions button");
    await expect(reset).toBeVisible();
    await reset.press("Enter");
    await expect(search(page)).toHaveValue("");
    await expect(search(page)).toBeFocused();
    await search(page).fill(gardenQueries[locale]);
    await expect(page.locator("#problem-P01")).toBeVisible();
    await ready(page);

    for (const [index, item] of activities.entries()) {
      const link = goal(page).locator("#" + item.route + "-link");
      if (index % 2 === 0) await link.press("Enter");
      else await link.tap();
      await expect(page).toHaveURL(url => url.pathname === base + "practice/" + item.route + "/");
      await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toBeVisible();
      if (item.route === "library") {
        const librarySearch = page.locator("#library-search");
        await expect(librarySearch).toHaveAccessibleName(searchNames[locale][1]);
        await librarySearch.fill("M001");
        await expect(librarySearch).toHaveAccessibleName(searchNames[locale][1]);
        const result = page.locator("#library-item-M001");
        await expect(result).toBeVisible();
        await result.press("Enter");
        await expect(page.locator("#library-question")).toContainText("M001");
        await page.locator(".library-list-return").press("Enter");
        await expect(result).toBeFocused();
        await expect(librarySearch).toHaveValue("M001");
        await librarySearch.fill("qa-no-such-entry-197");
        await expect(page.locator(".library-results li")).toHaveCount(0);
        await page.locator(".library-clear").press("Enter");
        await expect(librarySearch).toHaveValue("");
        await expect(librarySearch).toBeFocused();
        await expect(page.locator(".library-results li")).toHaveCount(8);
      }
      if (item.route === "divisibility") await page.goBack();
      else await page.locator("#" + item.back).press("Enter");
      await expect(link).toBeFocused();
      await expect(search(page)).toHaveValue(gardenQueries[locale]);
      await expect(search(page)).toHaveAccessibleName(searchNames[locale][0]);
      await expect(menu).toHaveAttribute("aria-expanded", "false");
    }
    await page.reload();
    await expect(search(page)).toHaveValue(gardenQueries[locale]);
  });
}

test("W38 Garden jump stays usable during an isolated Garden outage", async ({ page }) => {
  let failing = true;
  let release!: () => void;
  const response = new Promise<void>(resolve => { release = resolve; });
  await page.route(url => url.pathname === base + "steps/problems-en.json", async route => {
    if (!failing) return route.continue();
    await response;
    return route.fulfill({ status: 503 });
  });
  const jump = goal(page).locator("#garden-search-jump");
  const section = page.locator("#garden-search-section");
  try {
    await open(page, "en");
    await jump.press("Enter");
    await expect(section).toBeFocused();
  } finally {
    release();
  }
  await expect(page.getByRole("main").getByRole("alert")).toBeVisible();
  const retry = section.getByRole("button", { name: retryCopy.en, exact: true });
  await expect(retry).toBeFocused();
  await expect(retry).toBeInViewport({ ratio: 1 });
  for (const item of activities) await expect(goal(page).locator("#" + item.route + "-link")).toBeVisible();
  failing = false;
  await retry.press("Enter");
  await expect(search(page)).toBeFocused();
  expect(await getEvidence(page)).toMatchObject({ attempts: [], pending: [] });
});

test("W38 Garden loading does not take focus back from another activity", async ({ page }) => {
  let release!: () => void;
  const response = new Promise<void>(resolve => { release = resolve; });
  await page.route(url => url.pathname === base + "steps/problems-en.json", async route => {
    await response;
    return route.continue();
  });
  const puzzles = goal(page).locator("#puzzles-link");
  try {
    await open(page, "en");
    await goal(page).locator("#garden-search-jump").press("Enter");
    await expect(page.locator("#garden-search-section")).toBeFocused();
    await puzzles.focus();
  } finally {
    release();
  }
  await expect(search(page)).toBeVisible();
  await expect(puzzles).toBeFocused();
});