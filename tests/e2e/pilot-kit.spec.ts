import { expect, test } from "@playwright/test";
import { basename, resolve } from "node:path";
import { pathToFileURL } from "node:url";

test.use({ viewport: { width: 320, height: 640 }, reducedMotion: "reduce", offline: true });

const wording = {
  en: { visit: /visit\s*1|first visit/i, cue: /practice|cue/i, interval: /hours.*days.*unknown/i,
    due: /nothing is due|nothing due|no (review|work) (is )?due/i, open: /unobserved/i,
    locale: /same language/i, fresh: /unseen/i, eligible: /eligible.*due/i, beforeCue: /before.*(cue|clue|help|shown|heard)/i,
    word: /\bremainders?\b/i, paper: /paper/i, confirmation: /only after.*confirm/i, realClock: /do not change.*clock/i,
    separated: /number, word and reason separately/i, supported: /recall as supported/i },
  uk: { visit: /візит|відвід|зустріч/i, cue: /практик|підказ/i, interval: /годин.*дні.*невідом/i,
    due: /нічого|немає|не настав|ще не час|пропустіть повторення/i, open: /не спостеріг|без спостереж/i,
    locale: /тією самою мовою|та сама мова|тією ж мовою|тій самій мові|тієї самої мови/i,
    fresh: /нов|незнайом|не показув|не бачил/i, eligible: /доступ|придат|готов|час.*повтор/i,
    beforeCue: /до.*підказ|перш ніж.*підказ|без.*підказ/i, word: /остач[ауі]/i, paper: /папер/i, confirmation: /лише після.*підтверд/i,
    realClock: /не змінюйте час/i, separated: /кількість, назву й обґрунтування.*окремо/i, supported: /пригадування.*із допомогою/i },
  ru: { visit: /визит|посещен|встреч/i, cue: /практик|подсказ/i, interval: /час.*дни.*неизвест/i,
    due: /ничего|нет|не наступил|ещё не|пропустите повторение/i, open: /без наблюдения|не наблюдал|не наблюдали/i,
    locale: /на том же языке|тот же язык|на одном языке|того же языка/i, fresh: /нов|незнаком|не показыва|не видел/i,
    eligible: /подходящ|доступ|срок|пора.*повтор/i,
    beforeCue: /до.*подсказ|прежде чем.*подсказ|без.*подсказ/i, word: /остаток|остатка/i, paper: /бумаг/i, confirmation: /только после.*подтвержд/i,
    realClock: /не меняйте время/i, separated: /количество, название и обоснование.*отдельно/i, supported: /ответ.*с помощью/i },
};

for (const language of ["uk", "ru", "en"]) {
  test(`private guide in ${language} works offline, one prompt at a time, and prints both visits`, async ({ page }) => {
    const requests: string[] = [];
    const errors: string[] = [];
    page.on("request", request => requests.push(request.url()));
    page.on("pageerror", error => errors.push(error.message));
    const guide = pathToFileURL(resolve("tools/pilot", language + ".html"));
    await page.goto(guide.href);
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await expect(page.locator("input, textarea, form, [contenteditable], iframe")).toHaveCount(0);
    await page.addStyleTag({ content: "html { font-size: 200% !important }" });

    const active = page.locator("[data-prompt]:visible");
    const prompts = page.locator(".prompt-question");
    const fits = async () => {
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    };
    for (const visit of [1, 2]) {
      await page.locator(`#open-visit-${visit}`).press("Enter");
      const cards = page.locator(`#visit-${visit} [data-prompt]`);
      await expect(cards).toHaveCount(5);
      for (let i = 0; i < 5; i++) {
        if (i > 0) await page.locator("#next").press("Enter");
        await expect(active).toHaveCount(1);
        await expect(cards.nth(i).locator(".prompt-question")).toBeVisible();
        await expect(page.locator("#previous")).toHaveJSProperty("disabled", i === 0);
        await expect(page.locator("#next")).toHaveJSProperty("disabled", i === 4);
        await expect(active.locator(":focus")).toHaveCount(1);
        await fits();
      }
      await page.locator("#previous").press("Space");
      await expect(cards.nth(3)).toBeVisible();
      await page.locator("#stop").press("Enter");
      await expect(active).toHaveCount(0);
      await expect(page.locator("#stopped")).toBeFocused();
      await fits();
      await page.locator("#resume").press("Enter");
      await expect(cards.nth(3)).toBeVisible();
    }

    await page.goto(guide.href + "#visit-2");
    await page.reload();
    await expect(page.locator("#visit-2 [data-prompt]").first()).toBeVisible();
    await page.locator("#stop").press("Enter");
    await page.emulateMedia({ media: "print" });
    await expect(page.locator(".prompt-question:visible")).toHaveCount(10);
    await expect(page.locator("#stopped")).toBeHidden();
    await expect(page.locator(".note-line:visible")).toHaveCount(20);
    await expect(page.getByRole("button")).toHaveCount(0);
    expect(new Set(await prompts.allTextContents()).size).toBe(10);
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
    expect(requests.filter(url => !url.startsWith("file:"))).toEqual([]);
    expect([...new Set(requests.map(url => basename(new URL(url).pathname)))].sort())
      .toEqual([`${language}.html`, "pilot.css", "pilot.js"].sort());
    expect(errors).toEqual([]);
  });
}

for (const language of ["uk", "ru", "en"] as const) {
  test(`M5 ${language} separates real intervals, eligible recall and transfer in both offline visits`, async ({ page }) => {
    const copy = wording[language];
    const guide = pathToFileURL(resolve("tools/pilot", language + ".html"));
    await page.goto(guide.href + "#visit-1");
    await expect(page.locator("#visit-1-context")).toBeVisible();
    await expect(page.locator("#visit-2-context")).toBeHidden();
    await expect(page.locator("[data-c06-gate]:visible")).toHaveCount(0);

    const prompt = (id: string) => page.locator(`article[aria-labelledby="prompt-${id}"]`);
    for (const [option, step] of [["sharing", 2], ["arrays", 4], ["digits", 4], ["p02", 5]] as const) {
      await expect(prompt(`1-${step}`).locator(`[data-m4-option="${option}"]`)).toContainText(/\S/);
    }
    await expect(page.locator('[data-m4-option="p02"]')).toContainText(copy.paper);

    await page.locator("#open-visit-2").press("Enter");
    await expect(page.locator("#visit-2 [data-prompt]").first().locator(".prompt-question")).toBeFocused();
    await expect(page.locator("#visit-2-context")).toBeVisible();
    await expect(page.locator("#visit-2 .visit-intro")).toContainText(copy.realClock);
    const intervals = page.locator("#return-intervals");
    await expect(intervals.locator('[data-interval="visit"]')).toContainText(copy.visit);
    await expect(intervals.locator('[data-interval="cue"]')).toContainText(copy.cue);
    await expect(intervals.locator('[data-interval="visit"]')).toContainText(copy.interval);
    await expect(intervals.locator('[data-interval="cue"]')).toContainText(copy.interval);
    expect(await intervals.locator('[data-interval="visit"]').innerText())
      .not.toBe(await intervals.locator('[data-interval="cue"]').innerText());

    const noDue = prompt("2-1").locator("[data-no-due]");
    await expect(noDue).toBeVisible();
    await expect(noDue).toContainText(copy.due);
    await expect(noDue).toContainText(copy.open);
    await expect(page.locator("[data-c06-gate]:visible")).toHaveCount(0);
    await page.locator("#next").press("Enter");
    const recall = prompt("2-2").locator("[data-c06-gate]");
    await expect(recall).toBeVisible();
    await expect(recall).toContainText("C06");
    await expect(recall).toContainText(copy.locale);
    await expect(recall).toContainText(copy.fresh);
    await expect(recall).toContainText(copy.eligible);
    await expect(recall).toContainText(copy.beforeCue);
    await expect(recall).toContainText(copy.supported);
    await expect(recall).toContainText(copy.separated);
    expect(await prompt("2-2").locator(".prompt-question").innerText()).not.toMatch(copy.word);
    await page.locator("#next").press("Enter");
    const confirmed = prompt("2-3").locator("[data-confirmed-result]");
    await expect(confirmed).toBeVisible();
    await expect(confirmed).toContainText(copy.confirmation);

    await page.emulateMedia({ media: "print" });
    await expect(page.locator("#visit-1-context")).toBeVisible();
    await expect(intervals).toBeVisible();
    await expect(noDue).toBeVisible();
    await expect(recall).toBeVisible();
    await expect(page.locator("[data-m4-option]:visible")).toHaveCount(4);
  });
}
