import { expect, test, type Locator, type Page } from "@playwright/test";
import type { ReviewDecision, ReviewState } from "../../src/learning/review";
import type { Submission } from "../../src/storage/learner";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";

const cards = [["C06", "abc"], ["C11", "def"], ["C15", "ghi"]] as const;
const date = new Date("2026-05-01T10:00:00Z");
const reference = "reference/";
const absent = "zzzz-917";
const entries = (page: Page) => page.locator(".reference-grid .reference-entry");
const filters = (page: Page) => page.locator(".reference-filters");
const search = (page: Page) => filters(page).getByRole("searchbox");
const field = (page: Page) => page.locator("#text");
const main = (page: Page) => page.getByRole("main");
const heading = (page: Page) => main(page).getByRole("heading", { level: 1 });
const button = (page: Page, name: string) => main(page).getByRole("button", { name, exact: true });

const words = {
  en: {
    query: "remainder", alias: "sum of the digits", check: "Check", keep: "Keep trying",
    showOne: "Show the word", one: "This will show the word.",
    hidden: /\bremainders?\b|\bfactors?\b|\bdigit sums?\b|\bsum of (?:the )?digits\b/iu,
  },
  uk: {
    query: "остача", alias: "остача від ділення", check: "Перевірити", keep: "Ще подумаю",
    showOne: "Показати слово", one: "Тут ти побачиш відповідь.",
    hidden: /остач[а-яіїє]*|множник[а-яіїє]*|сум[а-яіїє]* цифр/iu,
  },
  ru: {
    query: "остаток", alias: "остаток от деления", check: "Проверить", keep: "Ещё подумаю",
    showOne: "Показать слово", one: "Здесь ты увидишь ответ.",
    hidden: /остат(?:ок|к[а-я]*)|множител[а-я]*|сумм[а-я]* цифр/iu,
  },
} as const;

async function evidence(page: Page) {
  return await getEvidence(page) as {
    attempts: { attempt: Submission["attempt"]; decision: ReviewDecision }[];
    review: ReviewState;
    pending: unknown[];
  };
}

async function start(page: Page, locale: Locale) {
  await startLocale(page, locale);
  await page.clock.setFixedTime(date);
}

async function drafts(page: Page) {
  for (const [id, input] of cards) {
    await page.goto("review/" + id + "/");
    await field(page).fill(input);
    await ready(page);
  }
}

async function openReference(page: Page) {
  await page.goto("learn/");
  await page.locator("#reference").press("Enter");
  await expect(page).toHaveURL(/\/reference\/?$/u);
}

async function saveFilter(page: Page, locale: Locale, searchText: string, topic = "", kind = "") {
  await ready(page);
  // Load a previously saved filter without showing any of the protected titles in the setup.
  await page.evaluate(async ({ locale, searchText, topic, kind }) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const open = indexedDB.open("math-for-kids");
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction("state", "readwrite");
        const store = tx.objectStore("state");
        const request = store.get("profile");
        request.onsuccess = () => {
          const profile = request.result;
          profile.slices.filters = { ...profile.slices.filters, [locale]: { search: searchText, topic, kind } };
          store.put(profile);
        };
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
  }, { locale, searchText, topic, kind });
}
async function warning(page: Page, locale: Locale, focus = listWarning(page)) {
  await expect(focus).toBeFocused();
  await expect(listWarning(page)).toHaveText(listCopy[locale][0]);
  await expect(allow(page)).toHaveAccessibleName(listCopy[locale][1]);
  await expect(main(page)).toContainText(listCopy[locale][2]);
  await expect(button(page, words[locale].keep)).toBeVisible();
  await expect(heading(page)).not.toHaveText(words[locale].one);
  await expect(button(page, words[locale].showOne)).toHaveCount(0);
  await expect(entries(page)).toHaveCount(0);
  await expect(filters(page)).toHaveCount(0);
  await expect(main(page)).not.toContainText(words[locale].hidden);
  const accessible = await main(page).ariaSnapshot();
  expect(accessible).not.toMatch(words[locale].hidden);
  return accessible;
}

async function clickOrPress(control: Locator, touch: boolean) {
  if (touch) await control.tap();
  else await control.press("Enter");
}

async function expectOnlyCues(page: Page, before: Awaited<ReturnType<typeof evidence>>, ids: string[]) {
  await expect.poll(async () => Object.keys((await evidence(page)).review.cues).sort()).toEqual(ids);
  const actual = await evidence(page);
  expect(actual.attempts).toEqual(before.attempts);
  expect(actual.pending).toEqual(before.pending);
  expect(actual.review.skills).toEqual(before.review.skills);
  expect(actual.review.round).toEqual(before.review.round);
  expect(Object.keys(actual.review.cueEvents)).toHaveLength(Object.keys(before.review.cueEvents).length + ids.length);
  return actual;
}

const allow = (page: Page) => page.locator("#reference-list-allow");
const listTitle = (page: Page) => page.locator("#reference-list-title");
const listWarning = (page: Page) => page.locator("#reference-list-warning");

test.use({ timezoneId: "UTC", reducedMotion: "reduce" });

for (const locale of ["en", "uk", "ru"] as const) {
  test("W66 wording, consent across filters, and assisted submission in " + locale, async ({ page }) => {
    const copy = words[locale];
    await start(page, locale);
    await drafts(page);
    const before = await evidence(page);
    expect(before.review.cues).toEqual({});

    await saveFilter(page, locale, absent);
    await openReference(page);
    const missWarning = await warning(page, locale);
    await button(page, copy.keep).press("Enter");
    await expect(page.locator("#reference")).toBeFocused();
    expect(await evidence(page)).toEqual(before);

    await saveFilter(page, locale, copy.query);
    await openReference(page);
    expect(await warning(page, locale)).toBe(missWarning);
    await allow(page).press("Enter");
    await expect(listTitle(page)).toBeFocused();
    await expect(search(page)).toHaveValue(copy.query);
    await expect(entries(page)).toHaveCount(locale === "en" ? 2 : 1);
    await expect(page.locator("#open-remainder")).toBeVisible();
    if (locale === "en") await expect(page.locator("#open-R2")).toBeVisible();
    const remainderOnly = await expectOnlyCues(page, before, [locale + "/C06"]);

    await search(page).fill(absent);
    await expect(entries(page)).toHaveCount(0);
    expect(await evidence(page)).toEqual(remainderOnly);

    await search(page).fill("");
    await expect(entries(page)).toHaveCount(15);
    await expect(listWarning(page)).toHaveCount(0);
    const all = await expectOnlyCues(page, before, cards.map(([id]) => locale + "/" + id));
    await search(page).fill(copy.alias);
    await expect(entries(page)).toHaveCount(1);
    await expect(page.locator(locale === "en" ? "#open-digit-sum" : "#open-remainder")).toBeVisible();
    await search(page).fill("");
    await expect(entries(page)).toHaveCount(15);
    expect(await evidence(page)).toEqual(all);

    for (const [id, input] of cards) {
      await page.goto("review/" + id + "/");
      await expect(field(page)).toHaveValue(input);
    }
    await page.goto("review/C06/");
    await field(page).fill(copy.query);
    await button(page, copy.check).press("Enter");
    await expect.poll(async () => (await evidence(page)).attempts.length).toBe(1);
    const [saved] = (await evidence(page)).attempts;
    expect(saved.attempt).toMatchObject({ cardId: "C06", locale, helped: true });
    expect(saved.decision.outcome).toBe("assisted");
    expect(saved.decision.skill).toMatchObject({ attempts: 1, independent: 0, due: "2026-05-02" });
  });
}

test("W66 a failed Glossary load and a consented empty search give no help", async ({ page }) => {
  await start(page, "en");
  await drafts(page);
  const before = await evidence(page);
  await saveFilter(page, "en", absent, "arrays", "rule");
  await page.route("**/steps/reference-en.json", route => route.fulfill({ status: 503 }), { times: 1 });
  await openReference(page);
  await warning(page, "en");
  await allow(page).press("Enter");
  await expect(main(page).getByRole("alert")).toBeVisible();
  expect(await evidence(page)).toEqual(before);
  await main(page).locator(".picture-error button").press("Enter");
  await expect(search(page)).toHaveValue(absent);
  await expect(filters(page).getByRole("combobox").nth(0)).toHaveValue("arrays");
  await expect(filters(page).getByRole("combobox").nth(1)).toHaveValue("rule");
  await expect(entries(page)).toHaveCount(0);
  expect(await evidence(page)).toEqual(before);
  await button(page, "Clear search").press("Enter");
  await expect(entries(page)).toHaveCount(15);
  await expectOnlyCues(page, before, ["en/C06", "en/C11", "en/C15"]);
});

test("W66 scoped title aliases, unapproved language, and a fresh visit", async ({ page }) => {
  await start(page, "en");
  await drafts(page);
  await switchLanguage(page, "en", "uk");
  await page.goto("review/C06/");
  await field(page).fill("xyz");
  await ready(page);
  await switchLanguage(page, "uk", "en");
  const before = await evidence(page);
  await saveFilter(page, "en", "factor pairs", "arrays", "rule");
  await openReference(page);
  await warning(page, "en");
  await allow(page).press("Enter");
  await expect(entries(page)).toHaveCount(1);
  await expect(page.locator("#open-R4")).toBeVisible();
  await expectOnlyCues(page, before, ["en/C11"]);

  await switchLanguage(page, "en", "uk");
  await warning(page, "uk", page.locator("#language"));
  expect(Object.keys((await evidence(page)).review.cues)).toEqual(["en/C11"]);
  await switchLanguage(page, "uk", "en");
  await warning(page, "en", page.locator("#language"));
  await allow(page).press("Enter");
  await expect(search(page)).toHaveValue("factor pairs");
  await page.reload();
  await warning(page, "en");
  expect(Object.keys((await evidence(page)).review.cues)).toEqual(["en/C11"]);

  await page.goto(reference + "term/remainder/");
  await expect(heading(page)).toHaveText(words.en.one);
  await expect(button(page, words.en.showOne)).toBeVisible();
  await expect(allow(page)).toHaveCount(0);
  expect(Object.keys((await evidence(page)).review.cues)).toEqual(["en/C11"]);
});

const listCopy = {
  en: ["This list can show answers to several word cards.", "Show terms and rules",
    "Each answer shown counts as help on that card. Changing or clearing filters here may show more answers."],
  uk: ["У цьому списку можуть бути відповіді до кількох карток зі словами.", "Показати терміни й правила",
    "Кожна показана відповідь зараховується як підказка для цієї картки. Якщо змінити або скинути тут фільтри, можна побачити й інші відповіді."],
  ru: ["В этом списке могут быть ответы на несколько карточек со словами.", "Показать термины и правила",
    "Каждый показанный ответ считается подсказкой для этой карточки. Если изменить или сбросить фильтры, можно увидеть и другие ответы."],
} as const;

test("W66 an unfiltered first visit records presentation without creating a draft or attempt", async ({ page }) => {
  await start(page, "en");
  await page.goto("learn/");
  const before = await evidence(page);
  await page.locator("#reference").press("Enter");
  await expect(listWarning(page)).toHaveCount(0);
  await expect(entries(page)).toHaveCount(15);
  await expectOnlyCues(page, before, ["en/C06", "en/C11", "en/C15"]);
  await page.goto("review/C06/");
  await expect(field(page)).toHaveValue("");
});

test.describe("W66 320px with 200% text and a touch context", () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 680 } });
  for (const locale of ["en", "uk", "ru"] as const) {
    test("safe return and first disclosure in " + locale, async ({ page }, info) => {
      await start(page, locale);
      await drafts(page);
      const before = await evidence(page);
      await page.goto("learn/");
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      await expect(page.locator("html")).toHaveCSS("font-size", "32px");
      await clickOrPress(page.locator("#reference"), true);
      await warning(page, locale);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.screenshot({ path: info.outputPath(locale + "-warning.png") });
      await listWarning(page).locator("..").screenshot({ path: info.outputPath(locale + "-warning-region.png") });
      const keep = button(page, words[locale].keep);
      for (const control of [keep, allow(page)]) {
        const size = await control.boundingBox();
        expect(size?.width).toBeGreaterThanOrEqual(44);
        expect(size?.height).toBeGreaterThanOrEqual(44);
      }
      await clickOrPress(keep, true);
      await expect(page.locator("#reference")).toBeFocused();
      expect(await evidence(page)).toEqual(before);

      await clickOrPress(page.locator("#reference"), true);
      await warning(page, locale);
      await clickOrPress(allow(page), true);
      await expect(listTitle(page)).toBeFocused();
      await expect(entries(page)).toHaveCount(15);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await expectOnlyCues(page, before, cards.map(([id]) => locale + "/" + id));
      await page.screenshot({ path: info.outputPath(locale + "-terms.png") });
    });
  }
});

for (const trigger of ["window focus", "Clear search before window focus"] as const) {
  test("W66 a new pending card in a second tab is outside the already approved scope on " + trigger, async ({ page }) => {
    await start(page, "en");
    await page.goto("review/C06/");
    await field(page).fill("abc");
    await ready(page);
    await saveFilter(page, "en", absent);
    await openReference(page);
    const initialWarning = await warning(page, "en");
    await allow(page).press("Enter");
    await expect(search(page)).toHaveValue(absent);
    await expect(entries(page)).toHaveCount(0);
    const before = await evidence(page);

    const peer = await page.context().newPage();
    try {
      await peer.bringToFront();
      await peer.goto("review/C11/");
      await field(peer).fill("def");
      await ready(peer);
      expect(await evidence(peer)).toEqual(before);
      if (trigger === "window focus") {
        await page.bringToFront();
        // Headless Chromium does not consistently emit focus when switching pages.
        await page.evaluate(() => window.dispatchEvent(new Event("focus")));
      } else {
        await expect(search(page)).toHaveValue(absent);
        // Click without activating the background page, before any focus event can refresh the draft.
        await button(page, "Clear search").evaluate(control => {
          const observer = new MutationObserver(records => {
            if (records.some(record => [...record.addedNodes].some(node =>
              node instanceof Element && (node.matches(".reference-entry") || node.querySelector(".reference-entry"))))) {
              document.documentElement.dataset.scopeFlash = "yes";
              observer.disconnect();
            }
          });
          observer.observe(document.querySelector("main")!, { subtree: true, childList: true });
          (control as HTMLButtonElement).click();
        });
      }
      await expect(listWarning(page)).toBeVisible();
      expect(await warning(page, "en")).toBe(initialWarning);
      if (trigger === "Clear search before window focus") {
        await expect(page.locator('[data-save-state="stale"]')).toBeVisible();
        expect(await evidence(peer)).toEqual(before);
        await expect(page.locator("html")).not.toHaveAttribute("data-scope-flash", "yes");
      } else {
        expect(await evidence(page)).toEqual(before);
      }

      await allow(page).press("Enter");
      await expect(search(page)).toHaveValue(absent);
      await button(page, "Clear search").press("Enter");
      await expect(entries(page)).toHaveCount(15);
      await expectOnlyCues(page, before, ["en/C06", "en/C11", "en/C15"]);
    } finally {
      await peer.close();
    }
  });
}
