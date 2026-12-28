import { expect, test, type Page } from "@playwright/test";
import { startLocale } from "./puzzle-controls";
import { studySnapshot } from "./workbook-study";
import { checkLayout, getEvidence, ready, switchLanguage } from "./workshop-controls";
import type { Profile } from "../../src/storage/learner";

const path = "practice/terminology/";
const guidePath = "reference/operations/";
const part = (page: Page, id: string) => page.locator("#terminology-" + id);
const press = (page: Page, id: string) => part(page, id).press("Enter");
const number = (page: Page, slot: string) => part(page, "equation").locator(`[data-slot="${slot}"]`);
const choose = (page: Page, slot: string) => number(page, slot).getByRole("radio");
const feedback = (page: Page, result: string) =>
  expect(part(page, "feedback")).toHaveAttribute("data-result", result);

async function start(page: Page, scope: string) {
  await part(page, "scope").selectOption(scope);
  await press(page, "start");
}

async function recall(page: Page, card: "C06" | "C11", draft: string) {
  await page.goto("review/" + card + "/");
  await page.getByRole("textbox", { name: "Your word", exact: true }).fill(draft);
  await ready(page);
}

async function reviewEvidence(page: Page) {
  const [profiles, attempts, pending] = await studySnapshot(page);
  const [profile] = profiles as Profile[];
  return { review: profile.review, attempts, pending };
}

test("the trainer is lazy, publishes a direct route and returns to both entry links", async ({ page }) => {
  await startLocale(page, "en");
  const requests: string[] = [];
  page.on("request", request => {
    if (/\/assets\/practice-terminology-[\w-]+\.js$/.test(new URL(request.url()).pathname)) requests.push(request.url());
  });
  await page.goto("practice/");
  await expect(part(page, "link")).toHaveAccessibleName("Words and numbers");
  expect(requests).toEqual([]);

  await press(page, "link");
  await expect(part(page, "heading")).toBeFocused();
  await expect(page).toHaveURL(/\/math-for-kids\/practice\/terminology\/$/);
  expect(requests).toHaveLength(1);
  await expect(page.locator("#dv-menu")).toBeHidden();
  await expect(page.locator("#workbook-nav")).toBeVisible();
  expect((await page.reload())?.status()).toBe(200);
  await press(page, "back");
  await expect(part(page, "link")).toBeFocused();

  await page.goto(guidePath);
  const guideLink = page.locator("#operations-terminology-link");
  await guideLink.press("Enter");
  await expect(part(page, "heading")).toBeFocused();
  await press(page, "back");
  await expect(guideLink).toBeFocused();

  expect((await page.goto(path))?.status()).toBe(200);
  await press(page, "guide");
  await expect(page.getByRole("heading", { name: "Names of numbers in arithmetic", level: 1 })).toBeVisible();
  await page.locator("#back").press("Enter");
  await expect(part(page, "guide")).toBeFocused();
});

test("typing, choosing and correcting work without grading or giving a name away early", async ({ page }) => {
  await startLocale(page, "en");
  await page.goto(path);
  const before = await getEvidence(page);
  await start(page, "addition");

  await expect(part(page, "question")).toBeFocused();
  await expect(number(page, "first")).toHaveAttribute("data-highlighted", "true");
  await expect(number(page, "second")).not.toHaveAttribute("data-highlighted", "true");
  expect(await page.getByRole("main").ariaSnapshot()).not.toMatch(/addend/i);
  await part(page, "answer").fill("4");
  await press(page, "answer");
  await feedback(page, "blank");
  await part(page, "answer").fill("second addend");
  await press(page, "check");
  await feedback(page, "retry");
  await press(page, "clue");
  await expect(part(page, "clue-text")).toBeVisible();
  await expect(part(page, "clue-text")).not.toContainText(/addend/i);
  await expect(part(page, "next")).toHaveCount(0);
  await part(page, "answer").fill(" FIRST ADDEND. ");
  await press(page, "answer");
  await feedback(page, "correct");

  await press(page, "next");
  await expect(part(page, "question")).toHaveText(/second addend/i);
  await expect(part(page, "equation").locator("[data-highlighted]")).toHaveCount(0);
  await press(page, "check");
  await feedback(page, "blank");
  await choose(page, "first").press("Space");
  await press(page, "check");
  await feedback(page, "retry");
  await choose(page, "first").press("ArrowRight");
  await expect(choose(page, "second")).toBeChecked();
  await press(page, "check");
  await feedback(page, "correct");
  await expect(number(page, "second")).toHaveAttribute("data-highlighted", "true");
  expect(await getEvidence(page)).toEqual(before);
});

test("division includes exact and inexact examples, finishes and replays", async ({ page }) => {
  await startLocale(page, "en");
  await page.goto(path);
  await start(page, "division");
  await expect(part(page, "equation")).toContainText("=");
  expect(await part(page, "equation").ariaSnapshot()).toContain("equals");
  await press(page, "reveal");
  await feedback(page, "revealed");
  await press(page, "next");
  await expect(part(page, "equation")).toContainText("→");
  await expect(part(page, "equation")).toContainText("…");
  await expect(part(page, "equation")).not.toContainText("=");
  expect(await part(page, "equation").ariaSnapshot()).toContain("with this many left over");
  await expect(page.getByText("After the arrow", { exact: false })).toBeVisible();

  for (let question = 2; question <= 7; question++) {
    await expect(part(page, "progress")).toHaveText(`Question ${question} of 7`);
    await press(page, "reveal");
    await press(page, "next");
  }
  await expect(part(page, "complete")).toBeFocused();
  await press(page, "replay");
  await expect(part(page, "progress")).toHaveText("Question 1 of 7");
  await expect(part(page, "question")).toBeFocused();
});

test("C11 protects the reveal and records assistance only when the factor is shown", async ({ page }) => {
  await startLocale(page, "en");
  await recall(page, "C11", "fac");
  const before = await reviewEvidence(page);
  await page.goto(path);
  await start(page, "multiplication");
  await press(page, "clue");
  await expect(part(page, "clue-text")).toBeVisible();
  expect(await page.getByRole("main").ariaSnapshot()).not.toMatch(/\bfactor\b/i);
  await press(page, "reveal");
  const warning = page.getByRole("heading", { name: "This will show the word.", exact: true });
  await expect(warning).toBeFocused();
  expect(await page.getByRole("main").ariaSnapshot()).not.toMatch(/\bfactor\b/i);
  await page.getByRole("button", { name: "Keep trying", exact: true }).press("Enter");
  await expect(page.getByRole("textbox", { name: "Your word", exact: true })).toHaveValue("fac");
  expect(await reviewEvidence(page)).toEqual(before);

  await page.goto(path);
  await expect(warning).toBeVisible();
  await page.getByRole("button", { name: "Show the word", exact: true }).press("Enter");
  await feedback(page, "revealed");
  await expect(part(page, "feedback")).toContainText(/first factor/i);
  const after = await reviewEvidence(page);
  expect(Object.keys(after.review.cues)).toContain("en/C11");
  expect(after.review.skills).toEqual(before.review.skills);
  expect(after.attempts).toEqual(before.attempts);
  expect(after.pending).toEqual(before.pending);

  await page.goto("review/C11/");
  const original = page.getByRole("textbox", { name: "Your word", exact: true });
  await expect(original).toHaveValue("fac");
  await original.fill("factor");
  await page.getByRole("button", { name: "Check", exact: true }).press("Enter");
  await expect(page.getByRole("heading", { name: "You got it with help!", exact: true })).toBeVisible();
});

test("C06 protects a reverse prompt before its term or cue appears", async ({ page }) => {
  await startLocale(page, "en");
  await page.goto(path);
  await start(page, "division");
  for (let question = 0; question < 7; question++) {
    await press(page, "reveal");
    await press(page, "next");
  }
  await press(page, "replay");
  for (let question = 0; question < 6; question++) {
    await press(page, "reveal");
    await press(page, "next");
  }
  await expect(part(page, "question")).toHaveAttribute("data-mode", "number");
  await expect(part(page, "question")).toHaveText(/remainder/i);
  await press(page, "change");
  await ready(page);

  await recall(page, "C06", "rem");
  const before = await reviewEvidence(page);
  await page.goto(path);
  await press(page, "resume");
  await expect(page.getByRole("heading", { name: "This will show the word.", exact: true })).toBeVisible();
  expect(await page.getByRole("main").ariaSnapshot()).not.toMatch(/\bremainder\b/i);
  expect(await reviewEvidence(page)).toEqual(before);

  await page.getByRole("button", { name: "Show the word", exact: true }).press("Enter");
  await expect(part(page, "question")).toHaveText(/remainder/i);
  await expect(part(page, "question")).toHaveAttribute("data-mode", "number");
  const after = await reviewEvidence(page);
  expect(after.review.cues["en/C06"]).not.toEqual(before.review.cues["en/C06"]);
  expect(after.review.skills).toEqual(before.review.skills);
  expect(after.attempts).toEqual(before.attempts);
  expect(after.pending).toEqual(before.pending);
});

test.describe("locale isolation and mobile controls", () => {
  test.use({ hasTouch: true, reducedMotion: "reduce" });
  test("a language switch restores each local round and draft", async ({ page }) => {
    await startLocale(page, "en");
    await page.goto(path);
    await start(page, "addition");
    await part(page, "answer").fill("add");
    await press(page, "clue");
    await switchLanguage(page, "en", "uk");
    await expect(part(page, "heading")).toHaveText("Слова в арифметиці");
    await start(page, "subtraction");
    await part(page, "answer").fill("змен");
    await switchLanguage(page, "uk", "ru");
    await expect(part(page, "heading")).toHaveText("Слова в арифметике");
    await start(page, "multiplication");
    await part(page, "answer").fill("множ");
    await switchLanguage(page, "ru", "en");
    await expect(part(page, "answer")).toHaveValue("add");
    await expect(part(page, "clue-text")).toBeVisible();
    await ready(page);
    expect((await page.reload())?.status()).toBe(200);
    await expect(part(page, "answer")).toHaveValue("add");
    await switchLanguage(page, "en", "uk");
    await expect(part(page, "answer")).toHaveValue("змен");
    await switchLanguage(page, "uk", "ru");
    await expect(part(page, "answer")).toHaveValue("множ");
    await checkLayout(page, [
      "terminology-back", "terminology-answer", "terminology-check", "terminology-clue",
      "terminology-reveal", "terminology-change", "terminology-guide",
    ]);

    await press(page, "reveal");
    await press(page, "next");
    await page.setViewportSize({ width: 320, height: 640 });
    const menu = page.locator("#dv-menu");
    const nav = page.locator("#workbook-nav");
    await expect(menu).toBeVisible();
    await expect(nav).toBeHidden();
    await menu.press("Enter");
    await expect(nav).toBeVisible();
    await nav.getByRole("link").first().press("Escape");
    await expect(menu).toBeFocused();
    await expect(nav).toBeHidden();
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    const target = choose(page, "second");
    const box = await target.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
    await target.tap();
    await expect(target).toBeChecked();
    await part(page, "check").tap();
    await feedback(page, "correct");
  });
});
