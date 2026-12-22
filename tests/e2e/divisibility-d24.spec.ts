import { expect, test, type Page } from "@playwright/test";

const languages = {
  en: { name: "English", apply: "Apply", title: "Divisibility workshop", first: "First missing digit", second: "Second missing digit" },
  uk: { name: "Українська", apply: "Застосувати", title: "Майстерня подільності", first: "Перша пропущена цифра", second: "Друга пропущена цифра" },
  ru: { name: "Русский", apply: "Применить", title: "Мастерская делимости", first: "Первая пропущенная цифра", second: "Вторая пропущенная цифра" },
} as const;
type Locale = keyof typeof languages;
const sizes = [[320, 640, 200], [360, 744, 100], [768, 944, 100], [944, 720, 100]] as const;
const firstSolutions = [143, 242, 341, 440, 649, 748, 847, 946];
const ready = (page: Page) => expect(page.locator('[data-save-state="ready"]')).toBeVisible();

async function openRegular(page: Page, locale: Locale) {
  await page.addInitScript(active => {
    if (!localStorage.getItem("math-for-kids.language")) localStorage.setItem("math-for-kids.language", active);
  }, locale);
  await page.goto("practice/divisibility/");
  await ready(page);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await expect(page.locator("#dv-question")).toBeVisible();
}

async function openWorkshop(page: Page) {
  await page.locator("#dv-activities").press("Enter");
  await page.locator("#dv-workshop").press("Enter");
  await expect(page.locator("#dw-heading")).toBeVisible();
}

async function switchLanguage(page: Page, from: Locale, to: Locale) {
  await page.locator("#language").press("Enter");
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("radio", { name: languages[to].name, exact: true }).press("Space");
  await dialog.getByRole("button", { name: languages[from].apply, exact: true }).press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", to);
}

async function getEvidence(page: Page) {
  await ready(page);
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const open = indexedDB.open("math-for-kids");
      open.onupgradeneeded = () => open.transaction?.abort();
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    try {
      return await new Promise<unknown>((resolve, reject) => {
        const tx = db.transaction(["state", "attempts", "pending"]);
        const profile = tx.objectStore("state").get("profile");
        const attempts = tx.objectStore("attempts").getAll();
        const pending = tx.objectStore("pending").getAll();
        tx.oncomplete = () => resolve({ review: profile.result?.review ?? { skills: {}, evidence: {}, cues: {}, cueEvents: {}, events: {}, order: 0, round: null },
          attempts: attempts.result,
          pending: pending.result });
        tx.onabort = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
  });
}

async function enterNumber(page: Page, number: number) {
  const digits = String(number);
  await page.locator("#dw-digits-first").fill(digits[0]);
  await page.locator("#dw-digits-second").fill(digits[2]);
  await page.locator("#dw-add").press("Enter");
}

test.use({ viewport: { width: 360, height: 744 }, hasTouch: true, reducedMotion: "reduce" });

for (const locale of ["en", "uk", "ru"] as const) {
  test(`D24 ${locale} uses named keyboard and touch targets at supported widths and hides solutions through hints`, async ({ page }, testInfo) => {
    await openRegular(page, locale);
    await openWorkshop(page);
    const first = page.locator("#dw-digits-first");
    const second = page.locator("#dw-digits-second");
    await expect(page.locator("#dw-heading")).toHaveText(languages[locale].title);
    await expect(first).toHaveAccessibleName(languages[locale].first);
    await expect(second).toHaveAccessibleName(languages[locale].second);

    for (const [width, height, size] of sizes) {
      await page.setViewportSize({ width, height });
      const enlarged = await page.addStyleTag({ content: `html { font-size: ${size}% !important; }` });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      for (const id of ["dw-digits-first", "dw-digits-second", "dw-add", "dw-check", "dw-hint", "dw-show"]) {
        const target = page.locator("#" + id);
        await expect(target).toBeVisible();
        const rect = await target.boundingBox();
        expect(rect?.width, id).toBeGreaterThanOrEqual(44);
        expect(rect?.height, id).toBeGreaterThanOrEqual(44);
      }
      await enlarged.evaluate(style => style.parentNode?.removeChild(style));
    }

    await page.screenshot({ path: testInfo.outputPath("initial-944-100.png"), fullPage: true });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await page.locator("#dw-next").press("Enter");
    await expect(page.locator("[data-case=missing-2]")).toBeVisible();
    await page.locator("#dv-jump").press("Enter");
    await expect(page.locator("#dw-question")).toBeFocused();
    await expect(page.locator("#dw-question")).toBeInViewport();
    const tiles = await page.locator(".dw-pattern > span").evaluateAll(nodes => nodes.map(node => {
      const tile = node.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(node);
      const glyph = range.getBoundingClientRect();
      return { width: tile.width, height: tile.height, glyphFits: glyph.left >= tile.left - 1 &&
        glyph.right <= tile.right + 1 };
    }));
    expect(tiles).toHaveLength(4);
    for (const tile of tiles) {
      expect(tile.width).toBeGreaterThanOrEqual(24);
      expect(tile.height).toBeGreaterThanOrEqual(24);
      expect(tile.glyphFits).toBe(true);
    }
    await page.screenshot({ path: testInfo.outputPath("four-digit-320-200.png"), fullPage: true });
    await page.locator("#dw-prev").press("Enter");
    await first.focus();
    await page.keyboard.press("Tab");
    await expect(second).toBeFocused();
    await expect(second).toBeInViewport();
    const focusStyle = await second.evaluate(node => {
      const style = window.getComputedStyle(node);
      return { width: Number.parseFloat(style.outlineWidth), style: style.outlineStyle };
    });
    expect(focusStyle.width).toBeGreaterThan(0);
    expect(focusStyle.style).not.toBe("none");
    await first.tap();
    await expect(first).toBeFocused();
    await page.locator("#dw-hint").tap();
    await expect(page.locator("#dw-worked")).toBeHidden();
    const question = page.locator("[data-case=missing-1]");
    const visible = await question.innerText();
    const accessible = await question.ariaSnapshot();
    for (const answer of firstSolutions) {
      expect(visible).not.toContain(String(answer));
      expect(accessible).not.toContain(String(answer));
    }
    await page.screenshot({ path: testInfo.outputPath("hint-320-200.png"), fullPage: true });
    await page.locator("#dw-show").press("Enter");
    await expect(page.locator("#dw-worked")).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await expect(page.locator("#dw-solution-list [data-solution]")).toHaveText(firstSolutions.map(String));
    await page.screenshot({ path: testInfo.outputPath("worked-320-200.png"), fullPage: true });
    await page.locator("#dw-retry").tap();
    await expect(page.locator("#dw-worked")).toBeHidden();
  });
}

test("D24 keeps zero, a blank and a chosen number across all language switches and reload", async ({ page }) => {
  await openRegular(page, "en");
  const regularQuestion = await page.locator("#dv-question").innerText();
  const choice = page.locator(".dv-choices button:enabled").first();
  await choice.click();
  await expect(choice).toHaveAttribute("aria-pressed", "true");
  const before = await getEvidence(page);
  await openWorkshop(page);
  await enterNumber(page, 143);
  const added = page.locator('#dw-answer-list [data-answer="143"]');
  await expect(added).toBeVisible();
  const first = page.locator("#dw-digits-first");
  const second = page.locator("#dw-digits-second");
  await second.fill("0");
  const directions = ["en", "uk", "en", "ru", "uk", "ru", "en"] as const;
  for (let index = 1; index < directions.length; index++) {
    await switchLanguage(page, directions[index - 1], directions[index]);
    await expect(first).toHaveValue("");
    await expect(second).toHaveValue("0");
    await expect(added).toBeVisible();
    await expect(first).toHaveAccessibleName(languages[directions[index]].first);
  }
  await page.locator("#dw-next").press("Enter");
  await first.fill("2");
  await page.locator("#dw-prev").press("Enter");
  await expect(first).toHaveValue("");
  await expect(second).toHaveValue("0");
  await ready(page);
  await page.reload();
  await expect(first).toHaveValue("");
  await expect(second).toHaveValue("0");
  await expect(added).toBeVisible();
  await page.locator("#dw-back").press("Enter");
  await expect(page.locator("#dv-activities")).toBeFocused();
  await expect(page.locator("#dv-question")).toHaveText(regularQuestion);
  await expect(choice).toHaveAttribute("aria-pressed", "true");
  expect(await getEvidence(page)).toEqual(before);
});

test("D24 grades the complete set and requires an explicit empty response", async ({ page }) => {
  await openRegular(page, "en");
  const before = await getEvidence(page);
  await openWorkshop(page);
  await page.locator("#dw-check").press("Enter");
  await expect(page.locator("#dw-worked")).toBeHidden();
  await enterNumber(page, 140);
  await page.locator("#dw-check").press("Enter");
  await expect(page.locator("#dw-worked")).toBeHidden();
  await page.locator('#dw-answer-list [data-answer="140"]').press("Enter");
  for (const number of firstSolutions.slice(0, -1)) await enterNumber(page, number);
  await page.locator("#dw-check").press("Enter");
  await expect(page.locator("#dw-worked")).toBeHidden();
  await enterNumber(page, firstSolutions.at(-1)!);
  await page.locator("#dw-check").press("Enter");
  await expect(page.locator("#dw-worked")).toBeVisible();
  for (const number of firstSolutions) await expect(page.locator("#dw-worked")).toContainText(String(number));

  for (let step = 0; step < 3; step++) await page.locator("#dw-next").press("Enter");
  await page.locator("#dw-check").press("Enter");
  await expect(page.locator("#dw-worked")).toBeHidden();
  await page.locator("#dw-none").press("Enter");
  await page.locator("#dw-check").press("Enter");
  await expect(page.locator("#dw-worked")).toBeVisible();
  expect(await getEvidence(page)).toEqual(before);
});

test("D24 Practice link returns focus and preserves a real synthetic review receipt and paused draft", async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("math-for-kids.language")) localStorage.setItem("math-for-kids.language", "en");
  });
  await page.clock.install({ time: new Date("2026-05-01T12:00:00Z") });
  await page.goto("review/C05/");
  const answer = page.getByRole("textbox", { name: "Oranges left" });
  await answer.fill("3");
  await page.getByRole("button", { name: "Check", exact: true }).press("Enter");
  await expect(page.getByRole("heading", { name: "You got it!", exact: true })).toBeVisible();
  await ready(page);
  await page.clock.setSystemTime(new Date("2026-05-04T12:00:00Z"));
  await page.goto("review/");
  await page.locator("#start-review").press("Enter");
  await expect(page).toHaveURL(/\/review\/C05\//);
  await answer.fill("0");
  await page.getByRole("button", { name: "Pause", exact: true }).press("Enter");
  await expect(page.getByText("Your place is saved", { exact: false })).toBeVisible();
  const before = await getEvidence(page);
  expect(before).toMatchObject({ review: { round: { status: "paused", active: expect.anything() } },
    attempts: [expect.anything()], pending: [] });

  await page.goto("practice/");
  const entry = page.locator("#dv-workshop-link");
  await entry.press("Enter");
  await expect(page.locator("#dw-heading")).toBeVisible();
  await enterNumber(page, 140);
  await page.locator("#dw-check").press("Enter");
  await expect(page.locator("#dw-feedback")).toContainText("140");
  await page.locator("#dw-show").press("Enter");
  await expect(page.locator("#dw-worked")).toBeVisible();
  await page.locator("#dw-retry").press("Enter");
  await expect(page.locator("#dw-worked")).toBeHidden();
  await page.goBack();
  await expect(entry).toBeFocused();
  expect(await getEvidence(page)).toEqual(before);
  await page.goto("review/C05/");
  await expect(answer).toHaveValue("0");
});
