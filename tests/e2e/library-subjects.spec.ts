import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";

const path = "practice/library/";
const subject = (page: Page) => page.locator("#library-subject");
const search = (page: Page) => page.locator("#library-search");
const item = (page: Page, id: string) => page.locator("#library-item-" + id);
const cards = (page: Page) => page.locator(".library-results .library-result");
const answer = (page: Page) => page.locator("#library-answer");
const count = (page: Page) => page.locator(".library-count strong");
const clear = (page: Page) => page.locator(".library-clear");
const results = (page: Page, n: number) => expect(count(page)).toHaveText(String(n));
const facet = (page: Page, name: string) => page.getByRole("combobox", { name, exact: true });
const subjectKeys = {
  sequences: ["M001", "M097"], digits: ["M023", "M031", "M045"], arithmetic: ["M012", "M091"],
  divisibility: ["M073", "M075"], primes: ["M072", "M090"], counting: ["M051", "M052", "M118"],
  pigeonhole: ["M068", "M075", "M078"], graphs: ["M022", "M030"], games: ["M013", "M119"],
  logic: ["M046", "M121"], cryptarithms: ["M038", "M045"], grids: ["M071", "M079"],
  geometry: ["M100", "M115"], probability: ["M118"],
};
const protectedRemainder = { en: /\bremainders?\b/iu, uk: /остач[а-яіїє]*/iu, ru: /остат(?:ок|к[а-я]*)/iu };
const locales = ["en", "uk", "ru"] as const;
const subjectNames = {
  en: ["Subject", "All subjects"],
  uk: ["Математична ідея", "Усі математичні ідеї"],
  ru: ["Математическая идея", "Все математические идеи"],
};

async function open(page: Page, locale: Locale) {
  await startLocale(page, locale);
  expect((await page.goto(path))?.status()).toBe(200);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await ready(page);
  await expect(subject(page)).toBeVisible();
}

async function currentIds(page: Page) {
  return await cards(page).evaluateAll(nodes => nodes.map(node => node.id.replace("library-item-", "")));
}

async function collect(page: Page, nextLabel: string) {
  const size = Number(await count(page).innerText());
  expect(size).toBeGreaterThan(0);
  const seen: string[] = [];
  for (let offset = 0; offset < size; offset += 8) {
    await expect(cards(page)).toHaveCount(Math.min(8, size - offset));
    seen.push(...await currentIds(page));
    if (offset + 8 < size) {
      const first = seen[offset];
      await page.getByRole("button", { name: nextLabel, exact: false }).press("Enter");
      await expect(item(page, first)).toHaveCount(0);
      await expect(cards(page).first()).toBeFocused();
    }
  }
  expect(seen).toEqual([...new Set(seen)].sort());
  return seen;
}

async function seedOldFilters(page: Page, unknownSubject: boolean) {
  await ready(page);
  await page.evaluate(async invalid => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("math-for-kids");
      request.onupgradeneeded = () => request.transaction?.abort();
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction("state", "readwrite");
        const store = tx.objectStore("state");
        const request = store.get("profile");
        request.onsuccess = () => {
          const profile = request.result;
          store.put({
            ...profile, revision: profile.revision + 1,
            slices: {
              ...profile.slices, "library-v1/page": 99,
              "library-v1/filters": {
                queries: { en: "M118", uk: "M075" }, topic: "games", level: 3, pictures: "with",
                ...(invalid ? { subject: "unknown-subject" } : {}),
              },
            },
          });
        };
        tx.oncomplete = () => resolve();
        tx.onabort = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
  }, unknownSubject);
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The authorised W15 package is optional and its source file is absent.");

test("W51 reconciles all fourteen subject result sets in the three editions without recording evidence", async ({ browser, baseURL }) => {
  test.setTimeout(90000);
  const reference = new Map<string, string[]>();
  const translatedOptions = new Set<string>();
  for (const locale of locales) {
    const context = await browser.newContext({ baseURL, reducedMotion: "reduce", locale });
    try {
      const page = await context.newPage();
      await open(page, locale);
      await results(page, 123);
      const before = await getEvidence(page);
      const options = await subject(page).locator("option").evaluateAll(nodes =>
        nodes.map(node => ({ key: (node as HTMLOptionElement).value, label: node.textContent?.trim() })));
      expect(options.map(option => option.key)).toEqual(["", ...Object.keys(subjectKeys)]);
      expect(options.every(option => option.label)).toBe(true);
      await expect(subject(page)).toHaveAccessibleName(subjectNames[locale][0]);
      expect(options[0].label).toBe(subjectNames[locale][1]);
      expect(new Set(options.map(option => option.label)).size).toBe(15);
      translatedOptions.add(JSON.stringify(options.map(option => option.label)));
      expect(await subject(page).ariaSnapshot()).not.toMatch(protectedRemainder[locale]);
      const union = new Set<string>();
      for (const [key, examples] of Object.entries(subjectKeys)) {
        await subject(page).selectOption(key);
        const ids = await collect(page, libraryWords(locale).nextPage);
        expect(ids, key).toEqual(expect.arrayContaining(examples));
        if (reference.has(key)) expect(ids, key).toEqual(reference.get(key));
        else reference.set(key, ids);
        for (const id of ids) union.add(id);
      }
      expect([...union].sort()).toEqual(Array.from({ length: 123 }, (_, i) => "M" + String(i + 1).padStart(3, "0")));
      await subject(page).selectOption("pigeonhole");
      await search(page).fill("M078");
      await results(page, 1);
      const preview = item(page, "M078");
      await expect(preview.locator(".library-preview")).toHaveText(/\S/);
      expect(await preview.ariaSnapshot()).not.toMatch(protectedRemainder[locale]);
      expect(await getEvidence(page)).toEqual(before);
    } finally {
      await context.close();
    }
  }
  expect(translatedOptions.size).toBe(3);
});

test("W51 intersects all catalogue facets, clears an empty result and preserves the existing activity groups", async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await open(page, "en");
  const words = libraryWords("en");
  const topic = facet(page, words.topic);
  expect(await topic.locator("option").evaluateAll(nodes => nodes.map(node => (node as HTMLOptionElement).value)))
    .toEqual(["", "patterns", "numbers", "divisibility", "counting", "logic", "geometry", "games", "motion"]);
  await search(page).fill("M118");
  for (const key of ["counting", "probability"]) {
    await subject(page).selectOption(key);
    await results(page, 1);
    expect(await currentIds(page)).toEqual(["M118"]);
  }
  await topic.selectOption("games");
  await facet(page, words.level).selectOption("3");
  await facet(page, words.pictures).selectOption("with");
  await results(page, 1);
  await expect(item(page, "M118")).toBeVisible();
  if (process.env.W51_SCREENSHOTS) await info.attach("subject-en-1440-intersection", {
    body: await page.locator(".library-list").screenshot(), contentType: "image/png",
  });
  await page.locator("#library-activity").selectOption("interactive");
  await expect(cards(page)).toHaveCount(0);
  await page.locator("#library-activity").selectOption("");
  await results(page, 1);
  await topic.selectOption("logic");
  await expect(cards(page)).toHaveCount(0);
  await clear(page).press("Enter");
  await expect(search(page)).toBeFocused();
  await results(page, 123);
  for (const picker of await page.locator(".library-filters select").all()) await expect(picker).toHaveValue("");
  await subject(page).selectOption("probability");
  await clear(page).press("Enter");
  await results(page, 123);
  const activity = page.locator("#library-activity");
  for (const [key, expected] of [
    ["interactive", ["M071", "M079", "M102", "M104", "M107", "M113"]],
    ["foundation", ["M121", "M122", "M123"]],
  ] as const) {
    await activity.selectOption(key);
    await results(page, expected.length);
    expect(await currentIds(page)).toEqual(expected);
  }
  await activity.selectOption("");
  const probabilityLabel = await subject(page).locator('option[value="probability"]').innerText();
  await search(page).fill(probabilityLabel);
  await expect(cards(page)).toHaveCount(0);
});

test("W51 restores an unfinished result on a later filtered page and keeps each language's query", async ({ page }) => {
  await open(page, "en");
  const words = libraryWords("en");
  await search(page).fill("M118");
  await switchLanguage(page, "en", "uk");
  await expect(search(page)).toHaveValue("");
  await search(page).fill("M075");
  await switchLanguage(page, "uk", "en");
  await expect(search(page)).toHaveValue("M118");
  await subject(page).selectOption("probability");
  await item(page, "M118").press("Enter");
  await answer(page).fill("39");
  await ready(page);
  await switchLanguage(page, "en", "uk");
  await expect(page.locator("#library-question")).toContainText("M118");
  await expect(answer(page)).toHaveValue("39");
  await page.locator(".library-list-return").first().press("Enter");
  await expect(page.locator("#library-list-heading")).toBeFocused();
  await expect(search(page)).toHaveValue("M075");
  await expect(subject(page)).toHaveValue("probability");
  await expect(subject(page)).toHaveAccessibleName(subjectNames.uk[0]);
  await expect(cards(page)).toHaveCount(0);
  await clear(page).press("Enter");
  await results(page, 123);
  await switchLanguage(page, "uk", "en");
  await expect(search(page)).toHaveValue("M118");

  await search(page).fill("");
  await subject(page).selectOption("counting");
  const next = page.getByRole("button", { name: words.nextPage, exact: false });
  await next.press("Enter");
  const laterPage = await currentIds(page);
  await expect(cards(page).first()).toBeFocused();
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await expect(subject(page)).toHaveValue("counting");
  expect(await currentIds(page)).toEqual(laterPage);
  await cards(page).first().press("Enter");
  await expect(page.locator("#library-question")).toContainText(laterPage[0]);
  await page.locator(".library-list-return").first().press("Enter");
  await expect(item(page, laterPage[0])).toBeFocused();
  expect(await currentIds(page)).toEqual(laterPage);
  await subject(page).selectOption("probability");
  await results(page, 1);
  await item(page, "M118").press("Enter");
  await expect(answer(page)).toHaveValue("39");
});

for (const unknown of [false, true]) {
  test("W51 retains legacy filters and clamps a saved page with " + (unknown ? "an unknown" : "no") + " subject", async ({ page }) => {
    await open(page, "en");
    await search(page).fill("seed saved state");
    await ready(page);
    await seedOldFilters(page, unknown);
    expect((await page.reload())?.status()).toBe(200);
    await expect(subject(page)).toHaveValue("");
    await expect(search(page)).toHaveValue("M118");
    const words = libraryWords("en");
    await expect(facet(page, words.topic)).toHaveValue("games");
    await expect(facet(page, words.level)).toHaveValue("3");
    await expect(facet(page, words.pictures)).toHaveValue("with");
    await results(page, 1);
    await expect(item(page, "M118")).toBeVisible();
    await expect(page.locator(".library-pager")).toHaveCount(0);
    await switchLanguage(page, "en", "uk");
    await expect(search(page)).toHaveValue("M075");
  });
}

test("W51 keeps a paused mixed set and shared case draft independently of the catalogue subject", async ({ page }) => {
  await open(page, "en");
  await subject(page).selectOption("probability");
  await results(page, 1);
  await page.locator("#library-mixed-entry").press("Enter");
  for (const topic of ["patterns", "geometry"]) {
    await page.locator('input[name="library-mixed-topic"][value="' + topic + '"]').press("Space");
  }
  await page.locator("#library-mixed-start").press("Enter");
  await page.locator("#library-mixed-step-M102").press("Enter");
  const heading = page.locator("#library-question");
  await expect(heading).toContainText("M102");
  await answer(page).fill("09");
  await ready(page);
  await page.locator("#library-back").press("Enter");
  await expect(page).toHaveURL(/\/practice\/$/);
  await page.locator("#library-mixed-return").press("Enter");
  await expect(heading).toContainText("M102");
  await expect(answer(page)).toHaveValue("09");
  await page.locator("#library-back").press("Enter");
  await page.locator("#library-link").press("Enter");
  await expect(subject(page)).toHaveValue("probability");
  await results(page, 1);
  await clear(page).press("Enter");
  await search(page).fill("M102");
  await item(page, "M102").press("Enter");
  await expect(answer(page)).toHaveValue("09");
});

test.describe("W51 narrow touch catalogue", () => {
  test.use({ viewport: { width: 320, height: 680 }, isMobile: true, hasTouch: true });

  for (const locale of locales) {
    test("wraps an actual long localized subject caption at 200% in " + locale, async ({ page }, info) => {
      await open(page, locale);
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      const longest = await subject(page).locator("option").evaluateAll(nodes =>
        nodes.map(node => ({ key: (node as HTMLOptionElement).value, label: node.textContent?.trim() ?? "" }))
          .filter(option => option.key).sort((a, b) => b.label.length - a.label.length)[0]);
      const visual = subject(page).locator("..");
      await expect(visual).toBeVisible();
      const bounds = await subject(page).boundingBox();
      expect(bounds?.width).toBeGreaterThanOrEqual(44);
      expect(bounds?.height).toBeGreaterThanOrEqual(44);
      await subject(page).tap();
      await subject(page).selectOption(longest.key);
      const caption = visual.locator(".library-filter-caption");
      await expect(caption).toHaveText(longest.label);
      await expect(caption).toBeVisible();
      const visualWidths = await visual.evaluate(node => ({ used: node.scrollWidth, available: node.clientWidth }));
      expect(visualWidths.used).toBeLessThanOrEqual(visualWidths.available + 1);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
      if (process.env.W51_SCREENSHOTS) await info.attach("subject-" + locale + "-320-200", {
        body: await visual.screenshot(), contentType: "image/png",
      });
      await clear(page).tap();
      await expect(search(page)).toBeFocused();
      await results(page, 123);
    });
  }
});