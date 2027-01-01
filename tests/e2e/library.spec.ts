import { existsSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage } from "./workshop-controls";
import { restartProblem } from "./library-restart-controls";

const libraryPath = "practice/library/";
const libraryAsset = (url: URL) => /\/steps\/library-(en|uk|ru)\.json$/.test(url.pathname);
const search = (page: Page) => page.locator("#library-search");
const item = (page: Page, id: string) => page.locator("#library-item-" + id);
const question = (page: Page) => page.locator("#library-question");
const solution = (page: Page) => page.locator("#library-solution-heading");
const answer = (page: Page) => page.locator("#library-answer");
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const check = (page: Page) => button(page, "Check answer").press("Enter");
const result = (page: Page, value: string) => expect(page.locator("#library-feedback")).toHaveAttribute("data-result", value);

async function openLibrary(page: Page) {
  await startLocale(page, "en");
  expect((await page.goto(libraryPath))?.status()).toBe(200);
  await ready(page);
  await expect(search(page)).toBeVisible();
}

async function openCase(page: Page, id: string) {
  await search(page).fill(id);
  await item(page, id).press("Enter");
  await expect(question(page)).toHaveText("Problem " + id);
  await expect(question(page)).toBeFocused();
}

async function screenshot(page: Page, file: string) {
  if (process.env.W15_SCREENSHOTS) await page.screenshot({
    path: join(process.env.W15_SCREENSHOTS, file),
    fullPage: true,
  });
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The authorised W15 package is optional and its source file is absent.");

test("W15 loads only the selected locale under the project prefix and recovers a failed edition fetch", async ({ page }) => {
  await startLocale(page, "en");
  const requests: string[] = [];
  page.on("request", request => {
    const url = new URL(request.url());
    if (libraryAsset(url)) requests.push(url.pathname);
  });
  const practice = page.locator("#library-link");
  expect((await page.goto("practice/"))?.status()).toBe(200);
  await expect(practice).toHaveAccessibleName("Problem library");
  expect(requests).toEqual([]);

  await page.route(libraryAsset, route => route.fulfill({ status: 503, body: "Synthetic unavailable library" }), { times: 1 });
  const failed = page.waitForResponse(response => libraryAsset(new URL(response.url())) && response.status() === 503);
  await practice.press("Enter");
  await failed;
  await expect(page).toHaveURL(/\/math-for-kids\/practice\/library\/$/);
  await expect(page.getByRole("alert")).toContainText("This step couldn’t load");
  await expect(search(page)).toHaveCount(0);
  await button(page, "Try loading again").press("Enter");
  await expect(search(page)).toBeVisible();
  expect(requests).toEqual(Array(2).fill("/math-for-kids/steps/library-en.json"));
  await page.locator("#library-back").press("Enter");
  await expect(practice).toBeFocused();
  await practice.press("Enter");
  await expect(search(page)).toBeVisible();

  expect((await page.reload())?.status()).toBe(200);
  await expect(search(page)).toBeVisible();
  expect(requests).toEqual(Array(3).fill("/math-for-kids/steps/library-en.json"));
  await page.locator("#library-back").press("Enter");
  await expect(practice).toBeFocused();
});

test("W15 combines discovery filters, paginates and restores focus without exposing worked content", async ({ page }) => {
  await openLibrary(page);
  await expect(page.locator(".library-count")).toHaveText("Found 123");
  await expect(button(page, "Previous page")).toBeDisabled();
  await button(page, "Next page").press("Enter");
  await expect(item(page, "M009")).toBeFocused();
  await button(page, "Previous page").press("Enter");
  await expect(item(page, "M001")).toBeFocused();
  await search(page).fill("stations paths");
  await expect(item(page, "M093")).toBeVisible();
  await page.getByRole("combobox", { name: "Topic", exact: true }).selectOption("logic");
  await page.getByRole("combobox", { name: "Level", exact: true }).selectOption("2");
  await page.getByRole("combobox", { name: "Illustrations", exact: true }).selectOption("with");
  await expect(page.locator(".library-count")).toHaveText("Found 1");
  await search(page).fill("m00093");
  await expect(item(page, "M093")).toBeVisible();
  await item(page, "M093").press("Enter");
  await expect(question(page)).toBeFocused();
  const figure = page.getByRole("img", { name: /Stations A, B, C and D/ });
  await expect(figure).toBeVisible();
  await expect(page.locator("#library-hint")).toHaveCount(0);
  await expect(solution(page)).toHaveCount(0);
  await expect(page.locator(".library-case")).not.toContainText("Four equal whole numbers");
  const tree = await page.locator(".library-case").ariaSnapshot();
  expect(tree).not.toContain("Four equal whole numbers");
  expect(tree).not.toContain("how often do you count each path");
  await screenshot(page, "library-M093-desktop.png");
  await button(page, "Back to the list").press("Enter");
  await expect(item(page, "M093")).toBeFocused();
  await expect(search(page)).toHaveValue("m00093");
  await search(page).fill("");
  await expect(page.locator(".library-count")).toHaveText("Found 2");
  await item(page, "M093").press("Enter");
  await expect(button(page, "Previous problem")).toBeDisabled();
  await button(page, "Next problem").press("Enter");
  await expect(question(page)).toHaveText("Problem M105");
  await expect(question(page)).toBeFocused();
  await expect(button(page, "Next problem")).toBeDisabled();
  await button(page, "Previous problem").press("Enter");
  await expect(question(page)).toHaveText("Problem M093");
  await button(page, "Back to the list").press("Enter");
  await expect(item(page, "M093")).toBeFocused();
  await search(page).fill("m00093");
  await page.getByRole("combobox", { name: "Illustrations", exact: true }).selectOption("without");
  await expect(page.locator(".library-count")).toContainText("No problems match");
  await button(page, "Clear filters").press("Enter");
  await expect(search(page)).toBeFocused();
  await expect(page.locator(".library-count")).toHaveText("Found 123");
});

test("W15 checks blank, invalid and integer inputs and keeps separate saved drafts and assessment", async ({ page }) => {
  await openLibrary(page);
  const before = await getEvidence(page);
  await openCase(page, "M001");
  await check(page);
  await result(page, "blank");
  await answer(page).fill("1e2");
  await check(page);
  await result(page, "invalid");
  await expect(answer(page)).toHaveAttribute("aria-invalid", "true");
  await answer(page).fill("0");
  await check(page);
  await result(page, "incorrect");
  await restartProblem(page, "direct");
  await expect(answer(page)).toHaveValue("");
  await expect(answer(page)).toBeFocused();
  await answer(page).fill("48");
  await button(page, "Show hint").press("Enter");
  await expect(page.locator("#library-hint")).toBeVisible();
  await expect(solution(page)).toHaveCount(0);
  await button(page, "Back to the list").press("Enter");

  await openCase(page, "M093");
  await check(page);
  await result(page, "blank");
  await page.getByRole("radio", { name: "Yes", exact: true }).press("Space");
  await check(page);
  await result(page, "incorrect");
  await page.getByRole("radio", { name: "No", exact: true }).press("Space");
  await check(page);
  await result(page, "correct");
  await expect(solution(page)).toBeFocused();
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await expect(question(page)).toHaveText("Problem M093");
  await expect(solution(page)).toBeVisible();
  await restartProblem(page, "direct");
  await expect(question(page)).toBeFocused();
  await expect(page.getByRole("radio", { name: "No", exact: true })).not.toBeChecked();
  await button(page, "Back to the list").press("Enter");

  await openCase(page, "M001");
  await expect(answer(page)).toHaveValue("48");
  await expect(page.locator("#library-hint")).toBeVisible();
  await check(page);
  await result(page, "correct");
  await expect(solution(page)).toBeFocused();
  await expect(solution(page).locator("..")).toContainText("24 + 11 + 13 = 48");
  expect(await getEvidence(page)).toEqual(before);
});

test("W15 rejects decimal and signed answers typed character by character before explicit correction", async ({ page }) => {
  await openLibrary(page);
  await openCase(page, "M001");
  for (const unsupported of ["0.48", "-48"]) {
    await answer(page).fill("");
    await answer(page).pressSequentially(unsupported);
    await check(page);
    await result(page, "invalid");
    await expect(answer(page)).toHaveValue(unsupported);
    await expect(solution(page)).toHaveCount(0);
    await check(page);
    await result(page, "invalid");
  }
  const invalid = "кіт";
  await answer(page).fill(invalid);
  await check(page);
  await result(page, "invalid");
  await expect(answer(page)).toHaveValue(invalid);
  await ready(page);
  const draft = await page.evaluate(() => new Promise<string | undefined>((resolve, reject) => {
    const opening = indexedDB.open("math-for-kids");
    opening.onerror = () => reject(opening.error);
    opening.onupgradeneeded = () => opening.transaction?.abort();
    opening.onsuccess = () => {
      const db = opening.result;
      const tx = db.transaction("state", "readonly");
      const profile = tx.objectStore("state").get("profile");
      tx.oncomplete = () => {
        db.close();
        resolve(JSON.stringify(profile.result?.slices["library-v1/case/M001"]));
      };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  }));
  expect(draft).toBeDefined();
  expect(draft).not.toContain(invalid);
  await switchLanguage(page, "en", "uk");
  await expect(answer(page)).toHaveValue("");
  await expect(solution(page)).toHaveCount(0);
  await switchLanguage(page, "uk", "en");
  await expect(answer(page)).toHaveValue("");
  await answer(page).fill("48");
  await check(page);
  await result(page, "correct");
  await expect(solution(page)).toBeFocused();
});

test("W15 keeps case, choice, hint and disclosure through all six language switches and isolates searches", async ({ page }) => {
  await openLibrary(page);
  await openCase(page, "M093");
  await page.getByRole("radio", { name: "Yes", exact: true }).press("Space");
  await button(page, "Show hint").press("Enter");
  await check(page);

  const local = {
    en: { heading: "Problem", question: "Give the five paths", hint: "When adding", alt: "Stations A, B", yes: "Yes",
      incorrect: "That answer doesn’t fit", reveal: "Show solution", solution: "Every path has two ends", back: "Back to the list" },
    uk: { heading: "Задача", question: "Роздай п’яти стежкам", hint: "Скільки разів", alt: "Станції A, B", yes: "Так",
      incorrect: "Ця відповідь не підходить", reveal: "Показати розв’язок", solution: "Кожна стежка має два кінці", back: "Назад до списку" },
    ru: { heading: "Задача", question: "Дай пяти дорожкам", hint: "Сколько раз", alt: "Станции A, B", yes: "Да",
      incorrect: "Этот ответ не подходит", reveal: "Показать решение", solution: "У каждой дорожки два конца", back: "Назад к списку" },
  };
  const path = ["en", "uk", "en", "ru", "uk", "ru", "en"] as const;
  for (const [index, to] of path.entries()) {
    if (index) await switchLanguage(page, path[index - 1], to);
    const copy = local[to];
    await expect(question(page)).toHaveText(copy.heading + " M093");
    await expect(page.locator(".library-problem-text")).toContainText(copy.question);
    await expect(page.getByRole("img", { name: new RegExp(copy.alt) })).toBeVisible();
    await expect(page.locator("#library-hint")).toContainText(copy.hint);
    await expect(page.locator("#library-feedback")).toContainText(copy.incorrect);
    await expect(page.getByRole("radio", { name: copy.yes, exact: true })).toBeChecked();
    await expect(solution(page)).toHaveCount(0);
  }

  await button(page, local.en.reveal).press("Enter");
  await result(page, "revealed");
  await expect(solution(page)).toBeFocused();
  await switchLanguage(page, "en", "uk");
  await expect(solution(page).locator("..")).toContainText(local.uk.solution);
  await result(page, "revealed");
  await switchLanguage(page, "uk", "ru");
  await expect(solution(page).locator("..")).toContainText(local.ru.solution);
  await button(page, local.ru.back).press("Enter");
  await expect(search(page)).toHaveValue("");
  await search(page).fill("дорожкам");
  await expect(item(page, "M093")).toBeVisible();
  await switchLanguage(page, "ru", "en");
  await expect(search(page)).toHaveValue("M093");
  await switchLanguage(page, "en", "ru");
  await expect(search(page)).toHaveValue("дорожкам");
});

test("W15 shows a labelled sight-line illustration for M114 without revealing the worked answer", async ({ page }) => {
  await openLibrary(page);
  await openCase(page, "M114");
  await expect(page.locator(".library-case").getByRole("img")).toBeVisible();
  await expect(page.locator(".library-case").getByRole("img")).toHaveAccessibleName(/camera/i);
  await expect(solution(page)).toHaveCount(0);
  await screenshot(page, "library-M114-desktop.png");
  await page.setViewportSize({ width: 320, height: 640 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await screenshot(page, "library-M114-320.png");
  await button(page, "Show solution").press("Enter");
  await result(page, "revealed");
  await expect(solution(page)).toBeFocused();
});

test("W15 explains the tiling proof in M033 even when the hint was never opened", async ({ page }) => {
  await openLibrary(page);
  await openCase(page, "M033");
  await expect(page.locator("#library-hint")).toHaveCount(0);
  await page.getByRole("radio", { name: "No", exact: true }).press("Space");
  await check(page);
  await result(page, "correct");
  const explanation = solution(page).locator("..").locator("p");
  for (const row of ["ABCAB", "BCABC", "CABCA"]) await expect(explanation).toContainText(row);
  await restartProblem(page, "direct");
  await expect(page.locator("#library-hint")).toHaveCount(0);
  await button(page, "Show solution").press("Enter");
  await result(page, "revealed");
  for (const row of ["ABCAB", "BCABC", "CABCA"]) await expect(explanation).toContainText(row);
  await switchLanguage(page, "en", "uk");
  for (const row of ["ABCAB", "BCABC", "CABCA"]) await expect(explanation).toContainText(row);
  await switchLanguage(page, "uk", "ru");
  for (const row of ["ABCAB", "BCABC", "CABCA"]) await expect(explanation).toContainText(row);
  await result(page, "revealed");
});

test.describe("W15 touch layout", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 640 } });

  test("keeps an illustrated problem and its controls usable at QA02 widths and doubled text", async ({ page }) => {
    await openLibrary(page);
    await search(page).fill("M093");
    await item(page, "M093").tap();
    await expect(question(page)).toBeFocused();
    for (const [width, height, size] of [[320, 640, 200], [360, 744, 100], [768, 944, 100], [944, 720, 100]]) {
      await page.setViewportSize({ width, height });
      const text = await page.addStyleTag({ content: `html { font-size: ${size}% !important; }` });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      if (width === 320) await screenshot(page, "library-M093-320-200-text.png");
      for (const control of [
        button(page, "Back to the list"), button(page, "Check answer"), button(page, "Show hint"),
        button(page, "Show solution"), page.locator(".library-option").filter({ hasText: "No" }),
      ]) {
        const bounds = await control.boundingBox();
        expect(bounds?.width).toBeGreaterThanOrEqual(44);
        expect(bounds?.height).toBeGreaterThanOrEqual(44);
      }
      const figure = page.getByRole("img", { name: /Stations A, B, C and D/ });
      await expect(figure).toBeVisible();
      expect(await figure.evaluate(element => element.scrollWidth)).toBeLessThanOrEqual(
        await figure.evaluate(element => element.clientWidth),
      );
      await text.evaluate(style => style.parentNode?.removeChild(style));
    }
    await page.setViewportSize({ width: 320, height: 640 });
    await page.getByText("No", { exact: true }).tap();
    await button(page, "Check answer").tap();
    await result(page, "correct");
    await expect(solution(page)).toBeFocused();
  });
});
