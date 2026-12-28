import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { base, output } from "../../site.mjs";
import { startLocale } from "./puzzle-controls";
import { getEvidence, languages, ready, switchLanguage, type Locale } from "./workshop-controls";

const gardenRequest = (locale: Locale) => (url: URL) => url.pathname === base + "steps/problems-" + locale + ".json";
const copy = {
  en: { proceed: "Continue", title: "Practice", retry: "Try loading again", message: /Garden club can’t open/ },
  uk: { proceed: "Продовжити", title: "Практика", retry: "Завантажити ще раз", message: /«Садівничий гурток» поки не відкривається/ },
  ru: { proceed: "Продолжить", title: "Практика", retry: "Загрузить ещё раз", message: /«Садовый кружок» пока не открывается/ },
};
const library = existsSync(output + "/practice/library/index.html");
const activities = [
  ...(library ? [{ route: "library", back: "library-back" }] : []),
  { route: "puzzles", back: "puzzles-back" },
  { route: "terminology", back: "terminology-back" },
  { route: "divisibility", back: "back" },
];
const search = (page: Page) => page.locator("#problem-search");

async function expectPractice(page: Page, locale: Locale) {
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await expect(page.getByRole("main").getByRole("heading", { name: copy[locale].title, exact: true })).toBeVisible();
  for (const { route } of activities) await expect(page.locator("#" + route + "-link")).toBeVisible();
  if (!library) await expect(page.locator("#library-link")).toHaveCount(0);
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(copy[locale].message);
  await expect(search(page)).toHaveCount(0);
}

test.use({ hasTouch: true, viewport: { width: 360, height: 720 } });

for (const locale of ["en", "uk", "ru"] as const) {
  test("W34 opens Practice and retries only Garden in " + locale, async ({ page }) => {
    let blocked: 404 | 503 | undefined = 404;
    await page.route(gardenRequest(locale), route => blocked
      ? route.fulfill({ status: blocked }) : route.continue());
    await page.goto("practice/");
    const picker = page.getByRole("dialog");
    await picker.getByRole("radio", { name: languages[locale].name, exact: true }).tap();
    await picker.getByRole("button", { name: copy[locale].proceed, exact: true }).tap();
    await expectPractice(page, locale);

    for (const [index, { route, back }] of activities.entries()) {
      const link = page.locator("#" + route + "-link");
      if (index % 2 === 0) await link.press("Enter");
      else await link.tap();
      await expect(page).toHaveURL(url => url.pathname === base + "practice/" + route + "/");
      await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toBeVisible();
      await page.locator("#" + back).press("Enter");
      await expect(link).toBeFocused();
    }
    await expectPractice(page, locale);

    const retry = page.getByRole("button", { name: copy[locale].retry, exact: true });
    blocked = undefined;
    await retry.press("Enter");
    await expect(search(page)).toBeFocused();
    await search(page).fill("P01");
    await page.locator("#problem-pictures").selectOption("with");
    await ready(page);

    blocked = 503;
    await page.reload();
    await expectPractice(page, locale);
    blocked = undefined;
    await retry.tap();
    await expect(search(page)).toHaveValue("P01");
    await expect(page.locator("#problem-pictures")).toHaveValue("with");
    await expect(page).toHaveURL(url => url.pathname === base + "practice/");
    expect(await getEvidence(page)).toMatchObject({ attempts: [], pending: [] });
  });

  test("W34 switches to an edition with an unavailable Garden in " + locale, async ({ page }) => {
    const from = locale === "en" ? "uk" : "en";
    await startLocale(page, from);
    await page.route(gardenRequest(locale), route => route.fulfill({ status: 503 }));
    await page.goto("practice/");
    await expect(search(page)).toBeVisible();
    await switchLanguage(page, from, locale);
    await expectPractice(page, locale);
    await expect(page.locator("#language")).toBeFocused();
    expect(await page.evaluate(() => localStorage.getItem("math-for-kids.language"))).toBe(locale);
  });
}

test("W34 keeps an incomplete Garden question out of grading", async ({ page }) => {
  await startLocale(page, "en");
  await page.route("**/steps/problem-en-P01-A-prompt.json", route => route.fulfill({ status: 503 }), { times: 1 });
  await page.goto("problems/P01/");
  const retry = page.getByRole("button", { name: "Try loading again", exact: true });
  await expect(retry).toBeVisible();
  await expect(page.locator("#problem-check")).toHaveCount(0);
  expect(await getEvidence(page)).toMatchObject({ attempts: [], pending: [] });
  await retry.press("Enter");
  await expect(page.locator("#problem-check")).toBeEnabled();
  expect(await getEvidence(page)).toMatchObject({ attempts: [], pending: [] });
});
