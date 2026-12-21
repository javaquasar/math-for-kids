import { expect, test, type Page } from "@playwright/test";

const route = "practice/divisibility/";
const editions = [
  ["en", "Full groups", /\b(?:remainders?|factors?|digit sums?|sums? of (?:the )?digits)\b/i],
  ["uk", "Повні групи", /остач[а-яіїє]*|множник[а-яіїє]*|сум[а-яіїє]* цифр/i],
  ["ru", "Полные группы", /остат(?:ок|к[а-я]*)|множител[а-я]*|сумм[а-я]* цифр/i],
] as const;
const task = (page: Page) => page.locator(".gp-task");
const work = (page: Page) => page.locator(".gp-work");
const model = (page: Page) => task(page).getByRole("img").and(page.locator(".gp-model"));
const loose = (page: Page) => page.locator("#groups-loose");
const remove = (page: Page) => page.locator("#groups-remove");
const add = (page: Page) => page.locator("#groups-add");
const ready = (page: Page) => expect(page.locator('[data-save-state="ready"]')).toBeVisible();
const act = (page: Page, action: string) => page.locator(`#groups-${action}`).press("Enter");

async function open(page: Page, edition: (typeof editions)[number] = editions[0]) {
  await page.addInitScript(locale => {
    if (!localStorage.getItem("math-for-kids.language")) localStorage.setItem("math-for-kids.language", locale);
  }, edition[0]);
  await page.goto(route);
  await expect(page.locator("html")).toHaveAttribute("lang", edition[0]);
  const tab = page.locator("#dv-groups");
  await expect(tab).toHaveAccessibleName(edition[1]);
  await tab.press("Enter");
  await expect(task(page)).toBeVisible();
}

async function noEvidence(page: Page) {
  await ready(page);
  const evidence = await page.evaluate(() => new Promise<unknown>((resolve, reject) => {
    const request = indexedDB.open("math-for-kids");
    request.onerror = () => reject(request.error);
    request.onupgradeneeded = () => request.transaction?.abort();
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction(["state", "attempts"]);
      const profile = tx.objectStore("state").get("profile");
      const attempts = tx.objectStore("attempts").count();
      tx.oncomplete = () => {
        const { order, skills, events, cues, cueEvents, round } = profile.result.review;
        db.close();
        resolve({ attempts: attempts.result, order, skills, events, cues, cueEvents, round });
      };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  }));
  expect(evidence).toEqual({ attempts: 0, order: 0, skills: {}, events: {}, cues: {}, cueEvents: {}, round: null });
}

async function enter(page: Page, answers: [number, number, number]) {
  for (const [i, field] of [loose(page), remove(page), add(page)].entries()) await field.fill(String(answers[i]));
}

test.use({ viewport: { width: 320, height: 640 }, hasTouch: true, reducedMotion: "reduce" });

for (const edition of editions) {
  test(`D7 ${edition[0]} distinguishes removal, addition and an already exact total`, async ({ page }) => {
    await open(page, edition);
    await page.addStyleTag({ content: "html { font-size: 200% !important }" });
    await expect(task(page)).toHaveAttribute("data-total", "50");
    await expect(task(page)).toHaveAttribute("data-size", "6");
    await expect(work(page)).toHaveCount(0);
    await expect(model(page)).toHaveCount(0);
    expect(await task(page).ariaSnapshot()).not.toMatch(edition[2]);
    const feedback = page.locator(".gp-retry");
    for (const invalid of ["", "02", "+2", " 2", "٢", "1000"]) {
      await loose(page).fill(invalid);
      await act(page, "check");
      await expect(feedback).toBeFocused();
      await expect(loose(page)).toHaveAttribute("aria-invalid", "true");
      await expect(loose(page)).toHaveValue(invalid);
      await expect(work(page)).toHaveCount(0);
    }

    await enter(page, [2, 4, 2]);
    await page.locator("#groups-check").tap();
    await expect(feedback).toBeFocused();
    await expect(work(page)).toHaveCount(0);
    for (const nonminimal of [[2, 8, 4], [2, 2, 10]] as const) {
      await enter(page, [...nonminimal]); // 42 and 60 also group evenly.
      await act(page, "check");
      await expect(feedback).toBeVisible();
      await expect(work(page)).toHaveCount(0);
    }
    await enter(page, [2, 2, 4]);
    await act(page, "check");
    await expect(page.locator(".gp-success")).toBeVisible();
    await expect(model(page)).toHaveAccessibleName(/\b8\b.*\b6\b.*\b2\b.*\b4\b/);
    expect(await task(page).ariaSnapshot()).not.toMatch(edition[2]);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

    await act(page, "next");
    await expect(task(page)).toHaveAttribute("data-total", "48");
    await expect(task(page)).toHaveAttribute("data-size", "6");
    await expect(loose(page)).toHaveValue("");
    await enter(page, [0, 0, 6]);
    await act(page, "check");
    await expect(feedback).toBeVisible();
    await enter(page, [0, 0, 0]);
    await act(page, "check");
    await expect(page.locator(".gp-success")).toBeVisible();
    await expect(model(page)).toHaveAccessibleName(/\b8\b.*\b6\b.*\b0\b/);
    await act(page, "reset");
    for (const field of [loose(page), remove(page), add(page)]) await expect(field).toHaveValue("");
    await expect(work(page)).toHaveCount(0);
    await act(page, "reveal");
    await expect(work(page)).toBeVisible();
    await expect(page.locator(".gp-success")).toBeHidden();
    expect(await task(page).ariaSnapshot()).not.toMatch(edition[2]);
    await noEvidence(page);
  });
}

test("D7 restores a partial answer, previous round and D6 draft across language and reload", async ({ page }) => {
  await open(page);
  await page.locator("#dv-mixed").press("Enter");
  const choice = page.locator('.mx-option[data-divisor="2"]');
  await choice.press("Space");
  await expect(choice).toHaveAttribute("aria-pressed", "true");
  await page.locator("#dv-groups").press("Enter");
  const seen = new Set<string>();
  for (let index = 0; index < 6; index++) {
    await expect(task(page)).toHaveAttribute("data-index", String(index));
    seen.add((await task(page).getAttribute("data-total")) + "/" + (await task(page).getAttribute("data-size")));
    if (index < 5) await act(page, "next");
  }
  expect(seen.size).toBe(6);
  const total = (await task(page).getAttribute("data-total"))!;
  const size = (await task(page).getAttribute("data-size"))!;
  const draft = String(Number(total) % Number(size));
  await loose(page).fill(draft);
  await remove(page).fill("0");
  await act(page, "new");
  await expect(task(page)).toHaveAttribute("data-index", "0");
  await expect(loose(page)).toHaveValue("");
  await expect(remove(page)).toHaveValue("");
  await act(page, "swap");
  await expect(task(page)).toHaveAttribute("data-index", "5");
  await expect(task(page)).toHaveAttribute("data-total", total);
  await expect(task(page)).toHaveAttribute("data-size", size);
  await expect(loose(page)).toHaveValue(draft);

  await page.getByRole("button", { name: "Change language, English", exact: true }).press("Enter");
  const picker = page.getByRole("dialog");
  await picker.getByRole("radio", { name: "Українська", exact: true }).press("Space");
  await picker.getByRole("button", { name: "Apply", exact: true }).press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", "uk");
  await expect(loose(page)).toHaveValue(draft);
  await ready(page);
  await page.reload();
  await expect(task(page)).toHaveAttribute("data-index", "5");
  await expect(loose(page)).toHaveValue(draft);
  await expect(remove(page)).toHaveValue("0");
  await expect(add(page)).toHaveValue("");
  await expect(work(page)).toHaveCount(0);
  await page.locator("#dv-mixed").press("Enter");
  await expect(choice).toHaveAttribute("aria-pressed", "true");
  await noEvidence(page);
});
