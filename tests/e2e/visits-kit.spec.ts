import { expect, test, type Page } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const protocols = ["sharing", "rules", "transfer", "saved", "mixed", "method"] as const;
const locales = ["en", "uk", "ru"] as const;
const rights = {
  en: { stop: /stop|skip/i, privacy: /no names|without names|do not.*names|leave out names/i, elapsed: /hours?|days?/i },
  uk: { stop: /зупинитися|пропустити|припинити|завершити/i, privacy: /без імен|не записуйте імен|імена/i, elapsed: /годин|дн[іе]/i },
  ru: { stop: /остановиться|пропустить|прекратить|закончить/i, privacy: /без им[её]н|не записывайте им[её]н|имена/i, elapsed: /час|дн[еи]/i },
} as const;
const codes = { sharing: "M5", rules: "D16", transfer: "W27 A", saved: "W27 B", mixed: "W41", method: "W40" } as const;
const goals = {
  sharing: [null, null],
  rules: [null, null],
  transfer: [/M051/, /M052/],
  saved: [/M121/, /M046/],
  mixed: [null, null],
  method: [/M045/, /M045|×\s*(?:3|9)/],
} as const;

test.use({ viewport: { width: 320, height: 680 }, offline: true });

async function pdfHasTwoA4Pages(page: Page) {
  const pdf = (await page.pdf({ preferCSSPageSize: true, displayHeaderFooter: false })).toString("latin1");
  expect(pdf).toMatch(/^%PDF-/);
  expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
  const boxes = [...pdf.matchAll(/\/MediaBox\s*\[0\s+0\s+([\d.]+)\s+([\d.]+)\]/g)];
  expect(boxes).toHaveLength(2);
  for (const [, width, height] of boxes) {
    expect(Math.abs(Number(width) - 595.28)).toBeLessThan(2);
    expect(Math.abs(Number(height) - 841.89)).toBeLessThan(2);
  }
  expect(pdf).not.toMatch(/\/AcroForm\b|\/JavaScript\b|https?:\/\/|file:\/\//u);
}

for (const locale of locales) {
  test("W43 " + locale + " one two-visit pair at a time stays private offline and prints on two A4 sheets", async ({ page }) => {
    const kit = resolve("tools/visits");
    const guide = pathToFileURL(resolve(kit, locale + ".html")).href;
    const style = pathToFileURL(resolve(kit, "style.css")).href;
    const requests: string[] = [];
    const errors: string[] = [];
    page.on("request", request => requests.push(request.url()));
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(guide);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.locator("[lang]:not(html)")).toHaveCount(0);
    await expect(page.locator("script,button,form,input,textarea,select,[contenteditable],iframe,object,embed")).toHaveCount(0);
    expect(await page.locator("*").evaluateAll(nodes =>
      nodes.flatMap(node => node.getAttributeNames().filter(name => /^on[a-z]/u.test(name))),
    )).toEqual([]);

    const nav = page.locator("nav.protocol-picker");
    const sections = page.locator("section.protocol[data-protocol]");
    const links = nav.getByRole("link");
    await expect(links).toHaveCount(6);
    await expect(page.getByRole("link")).toHaveCount(6);
    await expect(sections).toHaveCount(6);
    await expect(page.locator("#sharing")).toBeVisible();
    await expect(page.locator("section.protocol:visible")).toHaveCount(1);

    await page.addStyleTag({ content: "@media screen { html { font-size: 200% !important } }" });
    for (const [index, id] of protocols.entries()) {
      await page.emulateMedia({ media: "screen" });
      const link = links.nth(index);
      const section = page.locator("#" + id);
      await expect(link).toHaveAttribute("href", "#" + id);
      await expect(link).toHaveAccessibleName(/\S/);
      if (index === 0) {
        await page.keyboard.press("Tab");
        await expect(link).toBeFocused();
      }
      await link.press("Enter");
      await expect(page).toHaveURL(new RegExp("#" + id + "$"));
      await expect(section).toHaveAttribute("data-protocol", id);
      await expect(section).toBeVisible();
      await expect(page.locator("section.protocol:visible")).toHaveCount(1);
      const sheets = section.locator("article.sheet");
      await expect(sheets).toHaveCount(2);
      for (const [visit, sheet] of (await sheets.all()).entries()) {
        await expect(sheet).toHaveAttribute("data-visit", String(visit + 1));
        await expect(sheet.locator(".route-code")).toHaveText(codes[id]);
        await expect(sheet.locator('[data-measure="build"]')).toContainText("revision.txt");
        await expect(sheet.locator(".sheet-footer")).toContainText(rights[locale].stop);
        await expect(sheet.locator(".sheet-footer")).toContainText(rights[locale].privacy);
        const wanted = goals[id][visit];
        if (wanted) await expect(sheet).toContainText(wanted);
        expect(await sheet.evaluate(node => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
      }
      await expect(sheets.nth(1).locator('[data-interval="visit"]')).toContainText(rights[locale].elapsed);
      await expect(sheets.nth(1).locator('[data-interval="cue"]')).toContainText(rights[locale].elapsed);
      if (id === "method") {
        await expect(sheets.nth(1)).toContainText(/AB\s*×\s*3\s*=\s*BAC/u);
        await expect(sheets.nth(1)).toContainText(/AB\s*×\s*9\s*=\s*BAC/u);
        await expect(section).not.toContainText(/\b(?:51\s*×\s*3|87\s*×\s*9|153|783)\b/u);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      await page.emulateMedia({ media: "print" });
      await expect(nav).toBeHidden();
      await expect(page.locator("section.protocol:visible")).toHaveCount(1);
      await expect(sheets.locator(".sheet-footer:visible")).toHaveCount(2);
      await pdfHasTwoA4Pages(page);
    }

    await page.emulateMedia({ media: "screen" });
    await links.first().press("Enter");
    await expect(page).toHaveURL(/#sharing$/);
    await expect(page.locator("#sharing")).toBeVisible();
    const direct = await page.context().newPage();
    try {
      await direct.goto(guide + "#mixed");
      await expect(direct.locator("#mixed")).toBeVisible();
      await expect(direct.locator("section.protocol:visible")).toHaveCount(1);
    } finally {
      await direct.close();
    }
    await page.goto(guide + "#not-a-protocol");
    await expect(page.locator("#sharing")).toBeVisible();
    await expect(page.locator("section.protocol:visible")).toHaveCount(1);
    expect(await page.evaluate(async () => [
      localStorage.length, sessionStorage.length, (await indexedDB.databases()).length,
    ])).toEqual([0, 0, 0]);
    expect([...new Set(requests)].sort()).toEqual([guide, style].sort());
    expect(errors).toEqual([]);
  });
}
