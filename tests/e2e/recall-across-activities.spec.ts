import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import type { ReviewDecision, ReviewState } from "../../src/learning/review";
import type { Submission } from "../../src/storage/learner";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";

const library = "practice/library/";
const date = new Date("2026-05-01T10:00:00Z");
const wording = {
  en: { cancel: "Keep trying", show: "Show the word", check: "Check", warning: "This will show the word.",
    remainder: "remainder", remainderForms: /\bremainders?\b/iu, factor: "factor", factorForms: /\bfactors?\b/iu,
    digitSum: "digit sum", digitForms: /\bdigit sums?\b|\bsum of the digits\b/iu },
  uk: { cancel: "Ще подумаю", show: "Показати слово", check: "Перевірити", warning: "Тут ти побачиш відповідь.",
    remainder: "остача", remainderForms: /остач[а-яіїє]*/iu, factor: "множник", factorForms: /множник[а-яіїє]*/iu,
    digitSum: "сума цифр", digitForms: /сум[а-яіїє]* цифр/iu },
  ru: { cancel: "Ещё подумаю", show: "Показать слово", check: "Проверить", warning: "Здесь ты увидишь ответ.",
    remainder: "остаток", remainderForms: /остат(?:ок|к[а-я]*)/iu, factor: "множитель", factorForms: /множител[а-я]*/iu,
    digitSum: "сумма цифр", digitForms: /сумм[а-я]* цифр/iu },
} as const;

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const casePanel = (page: Page) => page.locator(".library-case");
const recallField = (page: Page) => page.locator("#text");
const resultCard = (page: Page, id: string) => page.locator("#library-item-" + id);
const hint = (page: Page) => page.locator("#library-hint-toggle");
const cueKey = (locale: Locale, card: string) => locale + "/" + card;

async function evidence(page: Page) {
  return await getEvidence(page) as {
    attempts: { attempt: Submission["attempt"]; decision: ReviewDecision }[];
    review: ReviewState;
    pending: unknown[];
  };
}

async function start(page: Page, locale: Locale) {
  await startLocale(page, locale);
  await page.clock.setFixedTime(date);
}

async function enterReview(page: Page, id: string, value: string) {
  await page.goto("review/" + id + "/");
  await recallField(page).fill(value);
  await ready(page);
}

async function find(page: Page, id: string) {
  await page.locator("#library-search").fill(id);
  await expect(resultCard(page, id)).toBeVisible();
}

async function expectHidden(page: Page, word: RegExp) {
  await expect(casePanel(page)).not.toContainText(word);
  expect(await casePanel(page).ariaSnapshot()).not.toMatch(word);
}

async function checkRecall(page: Page, locale: Locale, id: string, term: string, helped: boolean, due: string, exposed = helped) {
  await recallField(page).fill(term);
  await button(page, wording[locale].check).press("Enter");
  await expect.poll(async () => (await evidence(page)).attempts.length).toBe(1);
  const [saved] = (await evidence(page)).attempts;
  expect(saved.attempt).toMatchObject({ cardId: id, locale, helped, exposed });
  expect(saved.decision.outcome).toBe(helped ? "assisted" : "independent");
  expect(saved.decision.skill).toMatchObject({ attempts: 1, independent: helped ? 0 : 1, due });
}

test.use({ viewport: { width: 360, height: 744 }, timezoneId: "UTC", reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The optional problem library is absent.");

for (const locale of ["en", "uk", "ru"] as const) {
  test("W33 M030 an accepted hint assists a pending C06 in " + locale, async ({ page }) => {
    const copy = wording[locale];
    await start(page, locale);
    await enterReview(page, "C06", "...");
    const before = await evidence(page);
    await page.goto(library);
    await find(page, "M030");
    await resultCard(page, "M030").press("Enter");
    await expect(hint(page)).toBeVisible();
    await expectHidden(page, copy.remainderForms);
    expect(await evidence(page)).toEqual(before);

    await hint(page).press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: copy.warning })).toBeVisible();
    await expectHidden(page, copy.remainderForms);
    await dialog.getByRole("button", { name: copy.show, exact: true }).press("Enter");
    await expect(page.locator("#library-hint")).toContainText(copy.remainderForms);
    expect(await casePanel(page).ariaSnapshot()).toMatch(copy.remainderForms);

    const after = await evidence(page);
    expect(after.attempts).toEqual(before.attempts);
    expect(after.pending).toEqual(before.pending);
    expect(after.review.skills).toEqual(before.review.skills);
    expect(after.review.round).toEqual(before.review.round);
    expect(Object.keys(after.review.cues)).toEqual([cueKey(locale, "C06")]);
    expect(Object.keys(after.review.cueEvents)).toHaveLength(1);
    await page.locator("#library-answer").fill("3");
    await page.locator("#library-answer").fill("2");
    expect((await evidence(page)).review).toEqual(after.review);

    await page.goBack();
    await expect(recallField(page)).toHaveValue("...");
    await checkRecall(page, locale, "C06", copy.remainder, true, "2026-05-02");
  });

  test("W33 M078 previews and failed loads are neutral, but a visible question without a draft delays C06 in " + locale,
    async ({ page }) => {
      const copy = wording[locale];
      await start(page, locale);
      await page.goto("review/");
      const before = await evidence(page);
      await page.route("**/steps/library-" + locale + ".json", route => route.fulfill({ status: 503 }), { times: 1 });
      await page.goto(library);
      const failure = page.getByRole("alert");
      await expect(failure).toBeVisible();
      await expect(resultCard(page, "M078")).toHaveCount(0);
      expect(await evidence(page)).toEqual(before);
      await page.locator(".picture-error button").press("Enter");

      await find(page, "M078");
      const preview = resultCard(page, "M078");
      await expect(preview.locator(".library-preview")).toHaveText(/\S/);
      expect(await preview.ariaSnapshot()).not.toMatch(copy.remainderForms);
      expect(await evidence(page)).toEqual(before);
      await preview.press("Enter");
      await expect(casePanel(page).locator(".library-problem-text")).toContainText(copy.remainderForms);
      await expect(button(page, copy.show)).toHaveCount(0);
      const shown = await evidence(page);
      expect(shown.attempts).toEqual([]);
      expect(shown.review.skills).toEqual(before.review.skills);
      expect(shown.review.round).toEqual(before.review.round);
      expect(Object.keys(shown.review.cues)).toEqual([cueKey(locale, "C06")]);

      await page.goto("review/C06/");
      await recallField(page).fill(copy.remainder);
      await button(page, copy.check).press("Enter");
      await expect(recallField(page)).toHaveCount(0);
      const guided = await evidence(page);
      expect(guided.attempts).toEqual([]);
      expect(guided.review.skills).toEqual(before.review.skills);
      expect(guided.review.round).toEqual(before.review.round);
    });
}

test("W33 M036 Ukrainian question and hint reveal separate words and English stays independent", async ({ page }) => {
  await start(page, "uk");
  await enterReview(page, "C06", "...");
  await enterReview(page, "C11", "...");
  await switchLanguage(page, "uk", "en");
  await recallField(page).fill("fac");
  await switchLanguage(page, "en", "uk");
  await expect(recallField(page)).toHaveValue("...");
  await page.goto(library);
  await find(page, "M036");
  const baseline = await evidence(page);
  await resultCard(page, "M036").press("Enter");
  await expectHidden(page, wording.uk.remainderForms);
  await expectHidden(page, wording.uk.factorForms);
  await button(page, wording.uk.show).press("Enter");
  await expect(casePanel(page).locator(".library-problem-text")).toContainText(wording.uk.remainderForms);
  await expectHidden(page, wording.uk.factorForms);
  expect(Object.keys((await evidence(page)).review.cues)).toEqual(["uk/C06"]);

  await hint(page).press("Enter");
  await page.getByRole("dialog").getByRole("button", { name: wording.uk.show, exact: true }).press("Enter");
  await expect(page.locator("#library-hint")).toContainText(wording.uk.factorForms);
  await switchLanguage(page, "uk", "en");
  await expectHidden(page, wording.en.factorForms);
  await expectHidden(page, wording.en.remainderForms);
  await button(page, wording.en.cancel).press("Enter");
  await expect(hint(page)).toBeFocused();
  await switchLanguage(page, "en", "uk");
  await expect(casePanel(page).locator(".library-problem-text")).toContainText(wording.uk.remainderForms);
  expect(Object.keys((await evidence(page)).review.cues).sort()).toEqual(["uk/C06", "uk/C11"]);
  expect((await evidence(page)).attempts).toEqual(baseline.attempts);

  await switchLanguage(page, "uk", "en");
  await page.goto("review/C11/");
  await expect(recallField(page)).toHaveValue("fac");
  await checkRecall(page, "en", "C11", wording.en.factor, false, "2026-05-04");
});

test("W33 a cancelled M020 clue preserves the answer and C15 can still earn independent credit", async ({ page }) => {
  await start(page, "en");
  await enterReview(page, "C15", "digi");
  await page.goto(library);
  await find(page, "M020");
  await resultCard(page, "M020").press("Enter");
  await page.locator("#library-answer").fill("12");
  const before = await evidence(page);
  await hint(page).press("Enter");
  await expectHidden(page, wording.en.digitForms);
  await page.getByRole("dialog").getByRole("button", { name: wording.en.cancel, exact: true }).press("Enter");
  await expect(hint(page)).toBeFocused();
  await expect(page.locator("#library-answer")).toHaveValue("12");
  await page.reload();
  await expect(page.locator("#library-answer")).toHaveValue("12");
  await expectHidden(page, wording.en.digitForms);
  expect(await evidence(page)).toEqual(before);
  await page.goBack();
  await expect(recallField(page)).toHaveValue("digi");
  await checkRecall(page, "en", "C15", wording.en.digitSum, false, "2026-05-04");
});

test("W33 M004 solution confirmation preserves work and C15 stays assisted on the next study day", async ({ page }) => {
  const copy = wording.en;
  await start(page, "en");
  await enterReview(page, "C15", "digi");
  await page.goto(library);
  await find(page, "M004");
  await resultCard(page, "M004").press("Enter");
  await page.locator("#library-answer").fill("12");
  const reveal = button(page, libraryWords("en").reveal);
  const dialog = page.getByRole("dialog");
  await reveal.press("Enter");
  await expectHidden(page, copy.digitForms);
  await dialog.getByRole("button", { name: copy.cancel, exact: true }).press("Enter");
  await expect(reveal).toBeFocused();
  await expect(page.locator("#library-answer")).toHaveValue("12");
  expect((await evidence(page)).review.cues).toEqual({});

  await reveal.press("Enter");
  await dialog.getByRole("button", { name: copy.show, exact: true }).press("Enter");
  await expect(page.locator(".library-solution")).toContainText(copy.digitForms);
  await expect(page.locator("#library-solution-heading")).toBeFocused();
  await ready(page);
  await page.clock.setFixedTime(new Date("2026-05-02T10:00:00Z"));
  await page.goto("review/C15/");
  await expect(recallField(page)).toHaveValue("digi");
  await checkRecall(page, "en", "C15", copy.digitSum, true, "2026-05-03", false);
});

test("W33 M064 gates its factor-tree accessible description even when the question is neutral", async ({ page }) => {
  await start(page, "en");
  await enterReview(page, "C11", "fac");
  await page.goto(library);
  await find(page, "M064");
  await resultCard(page, "M064").press("Enter");
  const tree = page.getByRole("img", { name: /factor tree starts at 90/i });
  await expect(tree).toHaveCount(0);
  await button(page, wording.en.cancel).press("Enter");
  await expect(resultCard(page, "M064")).toBeFocused();
  expect((await evidence(page)).review.cues).toEqual({});
  await resultCard(page, "M064").press("Enter");
  await button(page, wording.en.show).press("Enter");
  await expect(tree).toBeVisible();
  expect(Object.keys((await evidence(page)).review.cues)).toEqual(["en/C11"]);
});

test("W33 a visible hint survives a stale write without changing the other tab's answer", async ({ page }) => {
  await start(page, "en");
  await enterReview(page, "C06", "rema");
  const peer = await page.context().newPage();
  await peer.goto("review/C11/");
  await recallField(peer).fill("fac");
  await ready(peer);

  await page.goto(library);
  await find(page, "M030");
  await resultCard(page, "M030").press("Enter");
  await hint(page).press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();

  await peer.reload();
  await expect(recallField(peer)).toHaveValue("fac");
  await recallField(peer).fill("fact");
  await ready(peer);
  await page.evaluate(() => {
    const observer = new MutationObserver(() => {
      if (!document.getElementById("library-hint")?.innerText.includes("remainder")) return;
      document.documentElement.dataset.observedWord = "yes";
      observer.disconnect();
    });
    observer.observe(document.querySelector(".library-case")!, { subtree: true, childList: true });
  });
  await page.getByRole("dialog").getByRole("button", { name: wording.en.show, exact: true }).press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-observed-word", "yes");
  await expect.poll(async () => Object.keys((await evidence(page)).review.cues)).toEqual(["en/C06"]);
  expect(Object.keys((await evidence(page)).review.cueEvents)).toHaveLength(1);
  expect((await evidence(page)).attempts).toEqual([]);

  await page.goto("review/C11/");
  await expect(recallField(page)).toHaveValue("fact");
  await page.goto("review/C06/");
  await expect(recallField(page)).toHaveValue("rema");
  await checkRecall(page, "en", "C06", wording.en.remainder, true, "2026-05-02");
});

test("W33 the Ukrainian digits lesson offers one choice and keeps the model controls available", async ({ page }) => {
  await start(page, "uk");
  await enterReview(page, "C06", "...");
  await enterReview(page, "C15", "...");
  const before = await evidence(page);
  await page.goto("learn/digits/adding-digits/");
  const words = button(page, "Показати слова");
  await expect(words).toHaveCount(1);
  const model = page.locator(".division-lab");
  await expect(model.getByTestId("numeral")).toBeVisible();
  await model.getByRole("button", { name: "4", exact: true }).press("Enter");
  await expect(model.getByTestId("numeral")).toHaveAttribute("data-value", "142");
  const main = page.getByRole("main");
  expect(await main.ariaSnapshot()).not.toMatch(wording.uk.remainderForms);
  expect(await main.ariaSnapshot()).not.toMatch(wording.uk.digitForms);
  expect(await evidence(page)).toEqual(before);

  await words.press("Enter");
  await expect(model.locator(".model-rule")).toContainText(wording.uk.digitForms);
  await expect(model.getByTestId("numeral")).toHaveAttribute("data-value", "142");
  const after = await evidence(page);
  expect(Object.keys(after.review.cues).sort()).toEqual(["uk/C06", "uk/C15"]);
  expect(after.attempts).toEqual(before.attempts);
  expect(after.review.skills).toEqual(before.review.skills);
});

for (const id of ["M081", "M090"] as const) {
  test("W33 " + id + " keeps C11 hidden until the full worked solution", async ({ page }) => {
    await start(page, "en");
    await enterReview(page, "C11", "fac");
    await page.goto(library);
    await find(page, id);
    await resultCard(page, id).press("Enter");
    await page.locator("#library-worked-toggle").press("Enter");
    for (const step of [1, 2]) {
      await page.locator("#library-worked-next").press("Enter");
      await expect(page.locator("#library-worked-panel")).toHaveAttribute("data-revealed", String(step));
      await expectHidden(page, wording.en.factorForms);
    }
    expect((await evidence(page)).review.cues).toEqual({});

    await page.locator("#library-worked-reveal").press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expectHidden(page, wording.en.factorForms);
    await dialog.getByRole("button", { name: wording.en.show, exact: true }).press("Enter");
    await expect(page.locator(".library-solution")).toContainText(wording.en.factorForms);
    expect(Object.keys((await evidence(page)).review.cues)).toEqual(["en/C11"]);
  });
}

test("W33 a recognition question checks for an unfinished word before mounting its prompt", async ({ page }) => {
  await start(page, "en");
  await enterReview(page, "C06", "rem");
  const baseline = await evidence(page);
  await page.goto("review/C01/");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { name: wording.en.warning })).toBeVisible();
  expect(await main.ariaSnapshot()).not.toMatch(wording.en.remainderForms);
  await button(page, wording.en.cancel).press("Enter");
  await expect(recallField(page)).toHaveValue("rem");
  await expect(recallField(page)).toBeFocused();
  expect(await evidence(page)).toEqual(baseline);

  await page.goto("review/C01/");
  await button(page, wording.en.show).press("Enter");
  await expect(main.getByRole("heading", { level: 1 })).toContainText(wording.en.remainderForms);
  expect((await evidence(page)).attempts).toEqual(baseline.attempts);
  expect(Object.keys((await evidence(page)).review.cues)).toEqual(["en/C06"]);

  await page.goto("review/C06/");
  await expect(recallField(page)).toHaveValue("rem");
  await checkRecall(page, "en", "C06", wording.en.remainder, true, "2026-05-02");
});

test("W33 a requested localized Review clue remains hidden on load failure and cancellation", async ({ page }) => {
  await start(page, "uk");
  await enterReview(page, "C06", "ост");
  await page.goto("review/C13/");
  const hintButton = page.locator("#hint");
  const checked = page.locator(".card-choices input[type=radio]").first();
  await checked.check();
  const baseline = await evidence(page);
  expect(Object.keys(baseline.review.cues)).toEqual(["uk/C15"]);
  await page.route("**/steps/uk-C13-A-clue.json", route => route.fulfill({ status: 503 }), { times: 1 });
  await hintButton.press("Enter");
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(await evidence(page)).toEqual(baseline);

  await page.locator("#retry-file").press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: wording.uk.warning })).toBeVisible();
  await expect(page.locator("#clue")).toHaveCount(0);
  await dialog.getByRole("button", { name: wording.uk.cancel, exact: true }).press("Enter");
  await expect(hintButton).toBeFocused();
  await expect(checked).toBeChecked();
  expect(await evidence(page)).toEqual(baseline);

  await hintButton.press("Enter");
  await dialog.getByRole("button", { name: wording.uk.show, exact: true }).press("Enter");
  await expect(page.locator("#clue")).toContainText(wording.uk.remainderForms);
  expect(Object.keys((await evidence(page)).review.cues).sort()).toEqual(["uk/C06", "uk/C15"]);
  await page.goto("review/C06/");
  await expect(recallField(page)).toHaveValue("ост");
  await checkRecall(page, "uk", "C06", wording.uk.remainder, true, "2026-05-02");
});

test("W33 metadata inside a C08 solution does not supply a factor cue", async ({ page }) => {
  await start(page, "en");
  await page.goto("review/C08/");
  await page.locator("#first").selectOption("3");
  await page.locator("#second").selectOption("5");
  const question = await evidence(page);
  const keys = Object.keys(question.review.cueEvents);
  expect(keys).toHaveLength(1);
  expect(Object.keys(question.review.cues)).toEqual(["en/C11"]);
  await page.locator("#check").press("Enter");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { name: "You got it!", exact: true })).toBeVisible();
  expect(await main.ariaSnapshot()).not.toMatch(wording.en.factorForms);
  expect(Object.keys((await evidence(page)).review.cueEvents)).toEqual(keys);
  await page.reload();
  await expect(main.getByRole("heading", { name: "You got it!", exact: true })).toBeVisible();
  expect(Object.keys((await evidence(page)).review.cueEvents)).toEqual(keys);
});
