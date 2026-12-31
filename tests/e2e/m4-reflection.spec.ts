import { expect, test, type Page } from "@playwright/test";

const editions = {
  en: { bare: "No.", partial: "There are six loose seeds, enough for one more in each of four pots.",
    full: "Give one seed to each of four pots. The two left cannot fill another round.",
    first: "Did I show there are enough seeds for one more in each pot?", last: "Did I explain why the seeds left over cannot fill another round?", method: "Self-check",
    firstExample: /6.*4/, lastExample: /2.*4/ },
  uk: { bare: "Ні.", partial: "Поза горщиками шість насінин. Це достатньо, щоб покласти ще по одній у чотири горщики.",
    full: "Поклади по насінині в кожен із чотирьох горщиків. Двох насінин, що залишились, не вистачить на нове коло.",
    first: "Чи видно з моєї роботи, що можна покласти ще по насінині в кожен горщик?",
    last: "Чи є пояснення, чому потім насіння не вистачить на нове коло?", method: "Самоперевірка",
    firstExample: /6.*по одній у кожен горщик/, lastExample: /2.*замало на нове коло/ },
  ru: { bare: "Нет.", partial: "Есть шесть семян. Их достаточно, чтобы положить ещё по одному в четыре горшка.",
    full: "Положи по семени в каждый из четырёх горшков. Двух оставшихся семян не хватит на новый круг.",
    first: "Видно ли из моей работы, что в каждый горшок можно положить ещё по семени?",
    last: "Есть ли объяснение, почему потом семян не хватит на новый круг?", method: "Самопроверка",
    firstExample: /6.*по одному в каждый горшок/, lastExample: /2.*мало для нового круга/ },
};

async function saved(page: Page) {
  return page.evaluate(() => new Promise<unknown[]>((resolve, reject) => {
    const open = indexedDB.open("math-for-kids");
    open.onupgradeneeded = () => open.transaction?.abort();
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const read = db.transaction("attempts").objectStore("attempts").getAll();
      read.onsuccess = () => { db.close(); resolve(read.result); };
      read.onerror = () => { db.close(); reject(read.error); };
    };
  }));
}

async function waitForReflection(page: Page, stage: string) {
  const ready = page.locator("#reflect-another-round:enabled");
  const error = page.locator('main [role="alert"]:visible').first();
  // Compare and reload can both need the verified solution and its drawing.
  await expect(ready.or(error).first(), `P02 reflection ${stage} or load error`).toBeVisible({ timeout: 15_000 });
  if (await error.isVisible()) throw new Error(`P02 reflection ${stage} failed to load: ${await error.innerText()}`);
}

test.use({ viewport: { width: 360, height: 744 }, hasTouch: true, timezoneId: "UTC", reducedMotion: "reduce" });

for (const [locale, copy] of Object.entries(editions)) {
  for (const [kind, firstDone, lastDone, rating] of [
    ["bare", false, false, "miss"], ["partial", true, false, "assisted"],
    ["full", true, true, "independent"], ["paper", true, true, "independent"],
  ] as const) {
    test(`P02 ${locale} reflects on ${kind} work before saving one self-check`, async ({ page }) => {
      await page.addInitScript(active => localStorage.setItem("math-for-kids.language", active), locale);
      await page.clock.setFixedTime(new Date("2026-05-01T10:00:00Z"));
      await page.goto("problems/P02/");
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      if (kind === "paper") await page.locator("#problem-paper").press("Space");
      else await page.locator("#problem-text").fill(copy[kind]);

      await expect(page.locator("#problem-reflection")).toHaveCount(0);
      await expect(page.locator('[data-figure="solution"]')).toHaveCount(0);
      await expect(page.locator("#problem-compare")).toBeEnabled();
      await page.locator("#problem-compare").press("Enter");
      await waitForReflection(page, "after Compare");
      const reflection = page.locator("#problem-reflection");
      const first = reflection.getByRole("checkbox", { name: copy.first, exact: true });
      const last = reflection.getByRole("checkbox", { name: copy.last, exact: true });
      await expect(first).not.toBeChecked();
      await expect(last).not.toBeChecked();
      await expect(first).toHaveAccessibleDescription(copy.firstExample);
      await expect(last).toHaveAccessibleDescription(copy.lastExample);
      await expect(page.locator('input[name="rating"]:checked')).toHaveCount(0);
      if (kind !== "paper") await expect(page.locator(".garden-work")).toContainText(copy[kind]);
      await expect(page.locator('[data-figure="solution"] img')).toBeVisible();
      expect(await saved(page)).toEqual([]);

      if (firstDone) await first.press("Space");
      if (lastDone) await last.tap();
      await page.setViewportSize({ width: 320, height: 640 });
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      await first.focus();
      await expect(first).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      await expect(page.locator('[data-save-state="ready"]')).toBeVisible();
      await page.reload();
      await waitForReflection(page, "after reload");
      await expect(first).toBeChecked({ checked: firstDone });
      await expect(last).toBeChecked({ checked: lastDone });
      await expect(page.locator('input[name="rating"]:checked')).toHaveCount(0);
      expect(await saved(page)).toEqual([]);

      await page.locator(`#rating-${rating}`).check();
      await page.locator("#problem-save").press("Enter");
      await expect(page.locator("#problem-save")).toHaveCount(0);
      expect(await saved(page)).toEqual([expect.objectContaining({
        attempt: expect.objectContaining({ cardId: "P02", locale, method: "self-assessment", declaredChoice: rating }),
        decision: expect.objectContaining({ outcome: rating }),
      })]);
      await page.goto("progress/skills/s04/");
      await expect(page.locator("[data-attempt]")).toHaveCount(1);
      await expect(page.locator("[data-attempt]")).toContainText(copy.method);
    });
  }
}
