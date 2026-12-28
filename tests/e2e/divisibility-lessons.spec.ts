import { expect, test, type Page } from "@playwright/test";
import { configureRound } from "./workbook-controls";

const editions = {
  en: { yes: "Yes", no: "No", rule: /last digit/i },
  uk: { yes: "Так", no: "Ні", rule: /останн/i },
  ru: { yes: "Да", no: "Нет", rule: /последн/i },
};

async function review(page: Page) {
  return page.evaluate(() => new Promise<unknown>((resolve, reject) => {
    const request = indexedDB.open("math-for-kids");
    request.onupgradeneeded = () => request.transaction?.abort();
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction(["state", "attempts"]);
      const profile = tx.objectStore("state").get("profile");
      const attempts = tx.objectStore("attempts").count();
      tx.oncomplete = () => {
        const { skills = {}, events = {}, order = 0, round = null } = profile.result?.review ?? {};
        db.close();
        resolve({ skills, events, order, round, attempts: attempts.result });
      };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  }));
}

test.use({ viewport: { width: 320, height: 640 }, hasTouch: true, reducedMotion: "reduce" });

for (const [locale, copy] of Object.entries(editions)) {
  test(`D2 ${locale} opens all rule cards and explores teaching without changing a practice draft`, async ({ page }) => {
    await page.addInitScript(active => localStorage.setItem("math-for-kids.language", active), locale);
    await page.goto("practice/divisibility/");
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    const work = page.locator(".dv-task");
    const task = work.locator(".dv-numeral");
    const teach = page.locator("#dv-learn");
    const lesson = page.locator(".dv-lesson");
    const proof = lesson.locator(".dv-proof");
    const topic = page.locator(".dv-selectors select").first();
    const start = (await task.innerText()).replace(/\s/g, "");
    expect(start).toMatch(/^\d{4}$/);
    await work.getByRole("button", { name: copy.no, exact: true }).press("Space");
    await expect(work.locator('[aria-pressed="true"]')).toHaveText(copy.no);
    const originalReview = await review(page);
    await expect(teach).toBeVisible();
    await teach.press("Enter");
    await expect(work).toBeHidden();
    await expect(lesson).toHaveAttribute("data-divisor", "2");
    await expect(lesson.getByRole("heading", { level: 2 })).toBeFocused();
    await expect(lesson).toContainText(copy.rule);
    await expect(proof).toBeVisible();
    const exampleNumber = Number((await lesson.locator(".dv-proof-number").innerText()).replace(/\D/g, ""));
    expect(exampleNumber).toBeGreaterThanOrEqual(9000);
    expect(exampleNumber).toBeLessThan(10000);
    await expect(lesson.locator(".dv-example")).toBeHidden();
    const example = page.locator("#dv-example");
    await example.press("Enter");
    await expect(lesson.locator(".dv-example")).toBeVisible();
    await example.press("Enter");
    await expect(lesson.locator(".dv-example")).toBeHidden();

    await page.locator("#dv-try").tap();
    await expect(lesson.getByRole("heading", { level: 3 })).toBeFocused();
    const value = Number((await lesson.locator(".dv-predict-number").innerText()).replace(/\D/g, ""));
    expect(value).toBeGreaterThan(0);
    await expect(lesson.locator(".dv-outcome")).toBeHidden();
    const answer = page.locator(value % 2 === 0 ? "#dv-yes" : "#dv-no");
    await expect(answer).toHaveAccessibleName(value % 2 === 0 ? copy.yes : copy.no);
    await answer.tap();
    await expect(lesson.locator(".dv-outcome")).toBeVisible();
    await expect(lesson.locator(".dv-outcome")).toHaveAttribute("data-correct", "true");
    await expect(lesson.locator(".dv-outcome")).toContainText(/\S/);
    await page.locator("#dv-return").press("Enter");
    await expect(page.locator("#dv-start")).toBeFocused();
    await expect(task).toHaveAccessibleName([...start].join(" "));
    await expect(work.locator('[aria-pressed="true"]')).toHaveText(copy.no);
    await expect(page.locator(".dv-work")).toHaveCount(0);
    expect(await review(page)).toEqual(originalReview);

    await page.locator("#dv-settings").press("Enter");
    const singles = await topic.locator("optgroup").first().locator("option").evaluateAll(options =>
      options.map(element => ({ index: (element as HTMLOptionElement).value, divisor: element.textContent!.trim() })));
    expect(singles).toHaveLength(16);
    await page.locator("#dv-cancel").press("Enter");
    for (const { index, divisor } of singles) {
      await configureRound(page, () => topic.selectOption({ value: index }));
      if (!(await lesson.isVisible())) await teach.press("Enter");
      await expect(lesson).toHaveAttribute("data-divisor", divisor);
      await expect(proof).toBeVisible();
      await expect(proof).toContainText(/\S/);
    }
    await configureRound(page, () => topic.selectOption({ value: "19" }));
    // The dialog restores focus after it disappears.
    await expect(page.locator("#dv-settings")).toBeFocused();
    if (!(await lesson.isVisible())) await teach.press("Enter");
    await expect(lesson).toHaveAttribute("data-divisor", "4");
    const members = page.locator(".dv-members button[data-divisor]");
    await expect(members).toHaveCount(2);
    for (const divisor of ["6", "4", "6"]) {
      await members.and(page.locator(`[data-divisor="${divisor}"]`)).press("Enter");
      await expect(lesson).toHaveAttribute("data-divisor", divisor);
      await expect(proof).toBeVisible();
    }
    await page.locator("#dv-try").press("Enter");
    const grouped = Number((await lesson.locator(".dv-predict-number").innerText()).replace(/\D/g, ""));
    expect(grouped).toBeGreaterThan(0);
    const incorrect = page.locator(grouped % 6 === 0 ? "#dv-no" : "#dv-yes");
    await incorrect.press("Enter");
    await expect(lesson.locator(".dv-outcome")).toHaveAttribute("data-correct", "false");
    await expect(lesson.locator(".dv-outcome")).toContainText(/\S/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.locator("#dv-return").press("Enter");
    await configureRound(page, () => topic.selectOption({ value: "0" }));
    await ready(page);
    await page.reload();
    await expect(task).toHaveAccessibleName([...start].join(" "));
    await expect(work.locator('[aria-pressed="true"]')).toHaveText(copy.no);
    expect(await review(page)).toEqual(originalReview);
  });
}

const ready = (page: Page) => expect(page.locator('[data-save-state="ready"]')).toBeVisible();
