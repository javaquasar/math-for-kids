import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const release = "27e91f0705a882263048d95566f584c0f5b7e7dd";
const paths = ["digits", "arrays", "sharing"] as const;
const copy = {
  en: {
    edition: /English/i, skip: /skip/i, stop: /stop/i,
    interval: /hours?/i, days: /days?/i, unknown: /unknown|not known/i,
    unseen: /unseen|not (?:yet )?seen|never seen|hasn.t seen/i,
    privacy: /no names|without names|do not (?:record|write).*names/i,
    recall: /\b(?:remainders?|factors?|digit sums?|sums? of (?:the )?digits)\b/i,
  },
  uk: {
    edition: /українськ/i, skip: /пропуст|пропуск/i, stop: /зупин|припин/i,
    interval: /годин/i, days: /дні|днів|доб/i, unknown: /невідом|не відом/i,
    unseen: /не бачи|не бач|не показув|незнайом|ще не/i,
    privacy: /без імен|не запис.*імен|не збира.*імен/i,
    recall: /остач[а-яіїє]*|множник[а-яіїє]*|сум[а-яіїє]* цифр/i,
  },
  ru: {
    edition: /русск/i, skip: /пропуст|пропуск/i, stop: /останов|прекрат/i,
    interval: /час/i, days: /дни|дней|сут/i, unknown: /неизвест|не извест/i,
    unseen: /не видел|не вид|не показыва|незнаком|ещё не/i,
    privacy: /без им[её]н|не запис.*им[её]н|не собира.*им[её]н/i,
    recall: /остат(?:ок|к[а-я]*)|множител[а-я]*|сумм[а-я]* цифр/i,
  },
} as const;
const starterAnswers = /\b(?:4314|9756|5624|5724|1344|1404)\b|\b67\s*[−-]\s*7\s*=|\b(?:3\s*×\s*6|2\s*×\s*9)\s*=\s*18\b/;

test.use({ viewport: { width: 320, height: 640 }, offline: true });

for (const language of ["en", "uk", "ru"] as const) {
  test(`D16 ${language} uses two answer-free, offline observer sheets and prints both on A4`, async ({ page }) => {
    const words = copy[language];
    const suffix = language === "en" ? "" : "-" + language;
    const inventory: { lessons: { id: string; title: string }[] } =
      JSON.parse(await readFile(resolve("content/inventory" + suffix + ".json"), "utf8"));
    const directory = resolve("tools/divisibility");
    const guide = pathToFileURL(resolve(directory, language + ".html"));
    const style = pathToFileURL(resolve(directory, "style.css"));
    const requests: string[] = [];
    const errors: string[] = [];
    page.on("request", request => requests.push(request.url()));
    page.on("pageerror", error => errors.push(error.message));

    await page.goto(guide.href);
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await expect(page.locator("[lang]:not(html)")).toHaveCount(0);
    await expect(page.locator("script, input, textarea, select, form, [contenteditable], iframe, object, embed")).toHaveCount(0);
    expect(await page.locator("a[href]").evaluateAll(links => links.map(link => link.getAttribute("href"))))
      .toEqual(["#visit-1", "#visit-2"]);
    await expect(page.locator("body")).toContainText(words.privacy);
    await page.addStyleTag({ content: "@media screen { html { font-size: 200% !important } }" });

    const visits = [page.locator("section#visit-1"), page.locator("section#visit-2")];
    for (const [index, visit] of visits.entries()) {
      await page.locator(`a[href="#visit-${index + 1}"]`).press("Enter");
      await expect(page).toHaveURL(new RegExp(`#visit-${index + 1}$`));
      await expect(visit).toBeVisible();
      await expect(visit.locator("[data-release]")).toHaveText(release);
      await expect(visit.locator("[data-edition]")).toContainText(words.edition);
      await expect(visit.locator("[data-case]")).toContainText(/\S/);
      await expect(visit.locator("[data-d10]")).toContainText(words.skip);
      await expect(visit.locator("[data-d10] [data-original]")).toContainText(/\S/);
      await expect(visit.locator("[data-stop]")).toContainText(words.stop);
      for (const category of ["condition", "method", "outcome", "barrier"]) {
        await expect(visit.locator(`[data-${category}]`)).toContainText(/\S/);
      }
      await expect(visit.locator("[data-path]")).toHaveCount(3);
      const prompts: string[] = [];
      for (const path of paths) {
        const prompt = visit.locator(`[data-path="${path}"]`);
        await expect(prompt).toContainText(/\S/);
        const lesson = inventory.lessons.find(item => item.id === path);
        expect(lesson).toBeDefined();
        await expect(prompt).toContainText(lesson!.title);
        const accessible = await prompt.ariaSnapshot();
        expect(accessible).not.toMatch(words.recall);
        expect(accessible).not.toMatch(starterAnswers);
        prompts.push(await prompt.innerText());
      }
      expect(new Set(prompts).size).toBe(paths.length);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      expect(await visit.evaluate(sheet => sheet.scrollWidth - sheet.clientWidth)).toBeLessThanOrEqual(1);
    }

    await expect(visits[0].locator("[data-interval], [data-fresh]")).toHaveCount(0);
    await expect(visits[1].locator("[data-return] [data-missing-draft]")).toContainText(/\S/);
    const interval = visits[1].locator('[data-interval="visit"]');
    await expect(interval).toContainText(words.interval);
    await expect(interval).toContainText(words.days);
    await expect(interval).toContainText(words.unknown);
    const fresh = visits[1].locator("[data-fresh]");
    await expect(fresh).toContainText(words.unseen);
    await expect(fresh).toContainText(words.unknown);
    await expect(fresh.locator("[data-no-case]")).toContainText(/\S/);

    await page.emulateMedia({ media: "print" });
    for (const visit of visits) {
      await expect(visit).toBeVisible();
      await expect(visit.locator("[data-release]")).toBeVisible();
      await expect(visit.locator("[data-path]:visible")).toHaveCount(3);
    }
    expect(await page.evaluate(() =>
      getComputedStyle(document.getElementById("visit-1")!).breakAfter === "page" ||
      getComputedStyle(document.getElementById("visit-2")!).breakBefore === "page",
    )).toBe(true);
    const pdf = (await page.pdf({ preferCSSPageSize: true })).toString("latin1");
    expect(pdf).toMatch(/^%PDF-/);
    expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
    const boxes = [...pdf.matchAll(/\/MediaBox\s*\[0\s+0\s+([\d.]+)\s+([\d.]+)\]/g)];
    expect(boxes).toHaveLength(2);
    for (const [, width, height] of boxes) {
      expect(Math.abs(Number(width) - 595.28)).toBeLessThan(2);
      expect(Math.abs(Number(height) - 841.89)).toBeLessThan(2);
    }
    expect(await page.evaluate(async () => [
      localStorage.length, sessionStorage.length, (await indexedDB.databases()).length,
    ])).toEqual([0, 0, 0]);
    expect([...new Set(requests)].sort()).toEqual([guide.href, style.href].sort());
    expect(errors).toEqual([]);
  });
}
