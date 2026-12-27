import { expect, test } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const words = {
  en: {
    independent: /independent/i, supported: /supported/i, exact: /exact.*search/i, previews: /previews/i,
    unseen: /unseen/i, known: /unknown/i, choice: /freely saved/i, cue: /practice|cue/i,
    hours: /hours/i, days: /days/i, clock: /leave the clock alone|do not change.*clock/i,
    privacy: /no names.*codes.*dates.*clock times.*answers.*quotes/i, stop: /stop|skip/i,
  },
  uk: {
    independent: /самостій/i, supported: /з підтримкою/i, exact: /точним номером/i, previews: /перегляд/i,
    unseen: /нова|незнайома/i, known: /невідом/i, choice: /зберегла.*сама/i, cue: /практик|підказ/i,
    hours: /год/i, days: /днів/i, clock: /не переводьте годинник|не змінюйте час/i,
    privacy: /без імен.*кодів.*дат.*точного часу.*відповідей.*цитат/i, stop: /зупинитися|пропустити/i,
  },
  ru: {
    independent: /самостоят/i, supported: /с поддержкой/i, exact: /точному номеру/i, previews: /предпросмотр|предварительн\S* просмотр/i,
    unseen: /новая|незнакомая/i, known: /неизвест/i, choice: /сохранил.*сам/i, cue: /практик|подсказ/i,
    hours: /^(?:ч|час\S*)$/i, days: /дней/i, clock: /не переводите часы|не меняйте время/i,
    privacy: /без им[её]н.*кодов.*дат.*точного времени.*ответов.*цитат/i, stop: /остановиться|пропустить/i,
  },
} as const;
const measurements = ["exposure", "start", "reasoning", "help", "navigation", "outcome", "barrier"];
const answerKeys = /\b(?:35|36)\b|\b3\s*[,→]\s*1\s*[,→]\s*2\b|(?:robot|робот)\s+3\s+(?:leaves first|виїжджає першим|выезжает первым)/iu;

test.use({ viewport: { width: 320, height: 640 }, offline: true });

for (const locale of ["en", "uk", "ru"] as const) {
  test("W27 " + locale + " adult sheets keep both visits private, offline and printable", async ({ page }) => {
    const copy = words[locale];
    const kit = resolve("tools/library");
    const guide = pathToFileURL(resolve(kit, locale + ".html")).href;
    const style = pathToFileURL(resolve(kit, "style.css")).href;
    const requests: string[] = [];
    const errors: string[] = [];
    page.on("request", request => requests.push(request.url()));
    page.on("pageerror", error => errors.push(error.message));

    await page.goto(guide);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.locator("[lang]:not(html)")).toHaveCount(0);
    await expect(page.locator(
      "script, button, form, input, textarea, select, [contenteditable], [tabindex], a[href], iframe, object, embed",
    )).toHaveCount(0);
    expect(await page.locator("*").evaluateAll(nodes =>
      nodes.flatMap(node => node.getAttributeNames().filter(name => /^on[a-z]/u.test(name))),
    )).toEqual([]);

    await page.addStyleTag({ content: "@media screen { html { font-size: 200% !important } }" });
    const first = page.locator('article[data-visit="1"]');
    const next = page.locator('article[data-visit="2"]');
    await expect(page.locator("main > article")).toHaveCount(2);
    for (const [visit, independent, supported] of [[first, "M051", "M121"], [next, "M052", "M046"]] as const) {
      await expect(visit.getByRole("heading", { level: 2 })).toBeVisible();
      await expect(visit.locator("[data-route]")).toHaveCount(2);
      const routeA = visit.locator('[data-route="A"]');
      const routeB = visit.locator('[data-route="B"]');
      await expect(routeA.getByRole("heading")).toContainText(copy.independent);
      await expect(routeB.getByRole("heading")).toContainText(copy.supported);
      await expect(routeA.locator(".case-key")).toContainText(independent);
      await expect(routeB.locator(".case-key")).toContainText(supported);
      await expect(routeA).toContainText(copy.exact);
      await expect(routeA).toContainText(copy.previews);
      for (const measure of measurements) {
        await expect(visit.locator('[data-measure="' + measure + '"]')).toBeVisible();
      }
      await expect(visit.locator('[data-measure="exposure"]')).toContainText(copy.known);
      await expect(visit.locator(".sheet-footer")).toContainText(copy.privacy);
      await expect(visit.locator(".sheet-footer")).toContainText(copy.stop);
      expect(await visit.ariaSnapshot()).not.toMatch(answerKeys);
      expect(await visit.evaluate(sheet => sheet.scrollWidth - sheet.clientWidth)).toBeLessThanOrEqual(1);
    }
    await expect(page.locator("body")).not.toContainText(answerKeys);
    await expect(first.locator("[data-interval]")).toHaveCount(0);
    await expect(next.locator(".sheet-note")).toContainText(copy.clock);
    await expect(next.locator('[data-route="A"] .case-key')).toContainText(copy.unseen);
    await expect(next.locator('[data-route="B"] .case-key')).toContainText(copy.choice);
    await expect(next.locator('[data-measure="interpretation"]')).toContainText(copy.supported);
    await expect(next.locator('[data-interval="cue"]')).toContainText(copy.cue);
    for (const interval of ["visit", "cue"]) {
      const row = next.locator('[data-interval="' + interval + '"]');
      await expect(row.getByRole("listitem").filter({ hasText: copy.hours })).toHaveCount(1);
      await expect(row).toContainText(copy.days);
      await expect(row).toContainText(copy.known);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.keyboard.press("PageDown");
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);

    await page.emulateMedia({ media: "print" });
    for (const visit of [first, next]) {
      await expect(visit.locator(".sheet-footer")).toBeVisible();
      await expect(visit.locator("[data-route]:visible")).toHaveCount(2);
    }
    const pdf = (await page.pdf({ preferCSSPageSize: true, displayHeaderFooter: false })).toString("latin1");
    expect(pdf).toMatch(/^%PDF-/);
    expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
    const boxes = [...pdf.matchAll(/\/MediaBox\s*\[0\s+0\s+([\d.]+)\s+([\d.]+)\]/g)];
    expect(boxes).toHaveLength(2);
    for (const [, width, height] of boxes) {
      expect(Math.abs(Number(width) - 595.28)).toBeLessThan(2);
      expect(Math.abs(Number(height) - 841.89)).toBeLessThan(2);
    }
    expect(pdf).not.toMatch(/\/AcroForm\b|\/JavaScript\b|file:\/\//u);
    expect(await page.evaluate(async () => [
      localStorage.length, sessionStorage.length, (await indexedDB.databases()).length,
    ])).toEqual([0, 0, 0]);
    expect([...new Set(requests)].sort()).toEqual([guide, style].sort());
    expect(errors).toEqual([]);
  });
}
