import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import type { Profile } from "../../src/storage/learner";
import { startLocale } from "./puzzle-controls";
import { studySnapshot } from "./workbook-study";
import { checkLayout, ready, switchLanguage, type Locale } from "./workshop-controls";

const hasLibrary = existsSync("content/library.json");
const practice = "practice/";
const mixedKey = "library-v1/mixed";
const returnLink = (page: Page) => page.locator("#library-mixed-return");
const browse = (page: Page) => page.locator("#library-link");
const el = (page: Page, id: string) => page.locator("#library-" + id);
const mx = (page: Page, id: string) => el(page, "mixed-" + id);

async function start(page: Page, locale: Locale = "en") {
  await startLocale(page, locale);
  expect((await page.goto(practice))?.status()).toBe(200);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await expect(page.locator("#practice-goals")).toBeVisible();
  await ready(page);
}

async function makeSet(page: Page, topics: string[]) {
  await mx(page, "entry").press("Enter");
  for (const topic of topics) {
    await mx(page, "chooser").locator('input[name="library-mixed-topic"][value="' + topic + '"]').press("Space");
  }
  await mx(page, "start").press("Enter");
  await expect(mx(page, "steps").getByRole("button")).toHaveCount(topics.length * 2);
}

async function catalogueCase(page: Page, id: string) {
  await el(page, "search").fill(id);
  await el(page, "item-" + id).press("Enter");
  await expect(el(page, "question")).toContainText(id);
}

async function activeIllustration(page: Page) {
  const details = page.locator("details.library-model-original");
  const original = details.locator("summary");
  if (await details.getAttribute("open") === null) await original.press("Enter");
  const figure = details.locator(".library-figure[role=img]");
  await expect(figure).toBeVisible();
  const label = await figure.getAttribute("aria-label");
  expect(label).toBeTruthy();
  return { figure, label };
}

async function saved(page: Page) {
  const [profiles, attempts, pending] = await studySnapshot(page);
  const [profile] = profiles as Profile[];
  return { profile, attempts, pending };
}

async function settleFocus(page: Page) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

async function enterPractice(page: Page) {
  await el(page, "back").press("Enter");
  await expect(page).toHaveURL(/\/practice\/$/);
  await expect(page.locator("#practice-goals")).toBeVisible();
}

function caseRecord(durable: Awaited<ReturnType<typeof saved>>, id: string) {
  return durable.profile?.slices["library-v1/case/" + id];
}

const mixedTitles = { en: "Library · mixed topics", uk: "Бібліотека · різні теми", ru: "Библиотека · разные темы" };

async function assertChoiceNeutral(page: Page, slot: 4 | 6, texts: string[] = [], locale: Locale = "en", index: number = slot) {
  const choice = returnLink(page);
  await expect(choice).toHaveCount(1);
  await expect(choice).toBeVisible();
  await expect(choice).toHaveAttribute("href", /\/practice\/library\//u);
  const position = new RegExp(String.raw`\b${index}\b[^\d]+\b${slot}\b`);
  await expect(choice).toContainText(mixedTitles[locale]);
  await expect(choice).toContainText(position);
  await expect(choice).toHaveAccessibleName(position);
  const visible = await choice.textContent();
  const accessible = await choice.ariaSnapshot();
  for (const hidden of ["M102", "M046", "731928", ...texts]) {
    expect(visible).not.toContain(hidden);
    expect(accessible).not.toContain(hidden);
  }
  await expect(choice.locator("input,textarea,figure,img,[role=status]")).toHaveCount(0);
  await expect(browse(page)).toBeVisible();
  expect(await choice.evaluate(node => Boolean(
    document.querySelector("#practice-goals")!.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING
  ))).toBe(true);
}

test.use({ reducedMotion: "reduce", timezoneId: "UTC" });

test("W41 a fresh Practice view offers no resume and does not change durable work", async ({ page }) => {
  const requested: string[] = [];
  page.on("request", request => {
    if (/\/steps\/library-/.test(request.url())) requested.push(request.url());
  });
  await start(page);
  const before = await studySnapshot(page);
  await expect(returnLink(page)).toHaveCount(0);
  if (hasLibrary) await expect(browse(page)).toBeVisible();
  else await expect(browse(page)).toHaveCount(0);
  for (const id of ["puzzles-link", "terminology-link", "divisibility-link", "garden-search-jump"]) {
    await expect(page.locator("#" + id)).toBeVisible();
  }
  await page.reload();
  await expect(page.locator("#practice-goals")).toBeVisible();
  await expect(returnLink(page)).toHaveCount(0);
  expect(await studySnapshot(page)).toEqual(before);
  expect(requested).toEqual([]);
});

test.describe("W41 optional library return", () => {
  test.skip(!hasLibrary, "The optional problem library is absent.");

  test("opens question 4 of 4 without previewing drafts or displacing a later choice or due card", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-05-01T10:00:00Z"));
    await start(page);
    await page.goto("review/C05/");
    await page.getByRole("textbox").fill("3");
    await page.getByRole("button", { name: "Check", exact: true }).press("Enter");
    await expect(page.locator(".round-actions [role=status]")).toBeVisible();
    await ready(page);
    await page.clock.setFixedTime(new Date("2026-05-05T10:00:00Z"));
    await page.goto("review/");
    const due = page.locator('.today-panel .review-queue [data-card="C05"]');
    await expect(due).toBeVisible();
    const priority = await due.innerText();

    await page.locator("#practice").press("Enter");
    await browse(page).press("Enter");
    await catalogueCase(page, "M121");
    await el(page, "later-save").press("Enter");
    await page.locator(".library-list-return").press("Enter");
    const later = el(page, "later-open");
    await expect(later).toHaveAccessibleName(/M046/);
    await enterPractice(page);
    await expect(returnLink(page)).toHaveCount(0);

    await browse(page).press("Enter");
    await makeSet(page, ["patterns", "geometry"]);
    await mx(page, "step-M102").press("Enter");
    await expect(el(page, "question")).toContainText("M102");
    await el(page, "answer").fill("731928");
    await page.locator(".library-help").getByRole("button", { name: libraryWords("en").hint, exact: true }).press("Enter");
    const hint = el(page, "hint");
    await expect(hint).toBeVisible();
    const clue = await hint.innerText();
    const prompt = await page.locator(".library-problem-text").innerText();
    const { label } = await activeIllustration(page);
    const before = await saved(page);

    await enterPractice(page);
    await assertChoiceNeutral(page, 4, [clue, prompt, label ?? ""]);
    await expect(el(page, "later-open")).toHaveCount(0);
    const practiceSnapshot = await studySnapshot(page);
    await page.reload();
    await assertChoiceNeutral(page, 4, [clue, prompt, label ?? ""]);
    expect(await studySnapshot(page)).toEqual(practiceSnapshot);

    await returnLink(page).press("Enter");
    await expect(el(page, "question")).toBeFocused();
    await expect(el(page, "question")).toContainText("M102");
    await expect(el(page, "answer")).toHaveValue("731928");
    await expect(hint).toHaveText(clue);
    const restored = await activeIllustration(page);
    expect(restored.label).toBe(label);

    await enterPractice(page);
    await settleFocus(page);
    await expect(returnLink(page)).toBeFocused();
    await returnLink(page).press("Enter");
    await expect(el(page, "question")).toContainText("M102");
    await page.goBack();
    await expect(page).toHaveURL(/\/practice\/$/);
    await settleFocus(page);
    await expect(returnLink(page)).toBeFocused();
    await page.locator("#review").press("Enter");
    await expect(due).toBeVisible();
    expect(await due.innerText()).toBe(priority);
    const after = await saved(page);
    expect(after.attempts).toEqual(before.attempts);
    expect(after.pending).toEqual(before.pending);
    expect(after.profile.review).toEqual(before.profile.review);
    expect(after.profile.slices[mixedKey]).toEqual(before.profile.slices[mixedKey]);
    expect(after.profile.slices["library-v1/later"]).toEqual("M046");
    expect(caseRecord(after,"M102")).toEqual(caseRecord(before,"M102"));
  });

  test("restores overview at question 3 of 6 across editions and respects an explicit catalogue exit", async ({ page }) => {
    await start(page);
    await browse(page).press("Enter");
    await makeSet(page, ["patterns", "geometry", "numbers"]);
    await mx(page, "step-M007").press("Enter");
    await el(page, "answer").fill("09");
    await mx(page, "overview-back").press("Enter");
    await expect(mx(page, "step-M007")).toHaveAttribute("aria-current", "step");
    const overview = await saved(page);
    await enterPractice(page);
    await assertChoiceNeutral(page, 6, [], "en", 3);
    await switchLanguage(page, "en", "uk");
    await assertChoiceNeutral(page, 6, [], "uk", 3);
    await switchLanguage(page, "uk", "ru");
    await assertChoiceNeutral(page, 6, [], "ru", 3);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
    await assertChoiceNeutral(page, 6, [], "ru", 3);
    await checkLayout(page, ["library-mixed-return"]);

    await returnLink(page).press("Enter");
    await expect(mx(page, "overview")).toBeVisible();
    await expect(el(page, "question")).toHaveCount(0);
    await expect(mx(page, "step-M007")).toHaveAttribute("aria-current", "step");
    await mx(page, "step-M007").press("Enter");
    await expect(el(page, "question")).toContainText("M007");
    await expect(el(page, "question")).toBeFocused();
    await expect(el(page, "answer")).toHaveValue("09");
    await expect(mx(page, "position")).toHaveText(/\b3\b[^\d]+\b6\b/u);
    const hasCurrent = await saved(page);
    expect(caseRecord(hasCurrent,"M007")).toEqual(caseRecord(overview,"M007"));

    await enterPractice(page);
    await assertChoiceNeutral(page, 6, [], "ru", 3);
    await browse(page).press("Enter");
    await expect(el(page, "search")).toBeVisible();
    await expect(el(page, "question")).toHaveCount(0);
    await expect(mx(page, "overview")).toHaveCount(0);
    await enterPractice(page);
    await settleFocus(page);
    await expect(browse(page)).toBeFocused();
    await expect(returnLink(page)).toHaveCount(0);

    await browse(page).press("Enter");
    await mx(page, "entry").press("Enter");
    await expect(mx(page, "step-M007")).toHaveAttribute("aria-current", "step");
    await mx(page, "step-M007").press("Enter");
    await expect(el(page, "answer")).toHaveValue("09");
    await mx(page, "catalogue").press("Enter");
    await expect(el(page, "search")).toBeVisible();
    await expect(mx(page, "entry")).toBeFocused();
    await enterPractice(page);
    await settleFocus(page);
    await expect(browse(page)).toBeFocused();
    await expect(returnLink(page)).toHaveCount(0);
    await page.reload();
    await expect(returnLink(page)).toHaveCount(0);
    await browse(page).press("Enter");
    await expect(el(page, "search")).toBeVisible();
    await mx(page, "entry").press("Enter");
    await expect(mx(page, "steps").getByRole("button")).toHaveCount(6);
    await expect(mx(page, "step-M007")).toHaveAttribute("aria-current", "step");
    await mx(page, "step-M007").press("Enter");
    await expect(el(page, "answer")).toHaveValue("09");
  });
  test("primary browse stays in the catalogue if mixed validation is delayed and the first load fails", async ({ page }) => {
    await start(page);
    await browse(page).press("Enter");
    await makeSet(page, ["patterns", "geometry"]);
    await mx(page, "step-M102").press("Enter");
    await enterPractice(page);
    await assertChoiceNeutral(page, 4);
    const baseline = await saved(page);
    let fail = true;
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    await page.route("**/steps/library-en.json", async route => {
      if (!fail) return route.continue();
      await gate;
      return route.fulfill({ status: 503 });
    });
    try {
      await page.reload({ waitUntil: "domcontentloaded" });
      await expect(page.locator("#practice-goals")).toHaveAttribute("data-library-return-pending", "true");
      await expect(returnLink(page)).toHaveCount(0);
      await browse(page).press("Enter");
      await expect(page).toHaveURL(/\/practice\/library\/$/);
    } finally { release(); }

    const retry = page.locator(".picture-error button").first();
    await expect(retry).toBeVisible();
    await expect(el(page, "search")).toHaveCount(0);
    expect((await saved(page)).profile.slices[mixedKey]).toEqual(baseline.profile.slices[mixedKey]);
    fail = false;
    await retry.press("Enter");
    await expect(el(page, "search")).toBeVisible();
    await expect(el(page, "question")).toHaveCount(0);
    await expect(mx(page, "overview")).toHaveCount(0);
    const confirmed = await saved(page);
    expect(confirmed.profile.slices[mixedKey]).toEqual(
      expect.objectContaining({ view: "catalogue", index: 3, ids: ["M001", "M007", "M084", "M102"] }));
    expect(confirmed.attempts).toEqual(baseline.attempts);
    expect(confirmed.pending).toEqual(baseline.pending);
    expect(confirmed.profile.review).toEqual(baseline.profile.review);
    await enterPractice(page);
    await settleFocus(page);
    await expect(browse(page)).toBeFocused();
    await expect(returnLink(page)).toHaveCount(0);
  });
});