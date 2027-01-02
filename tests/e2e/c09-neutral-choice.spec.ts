import { expect, test, type Page } from "@playwright/test";
import { startLocale } from "./puzzle-controls";
import { getEvidence, switchLanguage } from "./workshop-controls";
import type { ReviewState } from "../../src/learning/review";
import type { Submission } from "../../src/storage/learner";

const card = (id: "C09" | "C11") => "review/" + id + "/";
const heading = (page: Page) => page.getByRole("main").getByRole("heading", { level: 1 });
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const choices = (page: Page) => page.locator('.card-choices input[type="radio"]');
const choice = (page: Page, id: "p" | "q") => page.locator('.card-choices input[value="' + id + '"]');

const editions = {
  en: { question: "Which statement is true?", warning: "This will show the word.", keep: "Keep trying",
    show: "Show the word", partial: "fac", form: /\bfactors?\b/iu },
  uk: { question: "Яке твердження правильне?", warning: "Тут ти побачиш відповідь.", keep: "Ще подумаю",
    show: "Показати слово", partial: "множ", form: /множник[\p{L}]*/iu },
  ru: { question: "Какое утверждение верно?", warning: "Здесь ты увидишь ответ.", keep: "Ещё подумаю",
    show: "Показать слово", partial: "множ", form: /множител[\p{L}]*/iu },
};

async function records(page: Page) {
  return await getEvidence(page) as { attempts: { attempt: Submission["attempt"] }[]; review: ReviewState };
}

async function seedEarlierSelection(page: Page, helped: boolean) {
  await startLocale(page, "en");
  await page.goto("revision.txt");
  await page.evaluate(helped => new Promise<void>((resolve, reject) => {
    const open = indexedDB.open("math-for-kids", 10);
    open.onerror = () => reject(open.error);
    open.onupgradeneeded = () => {
      const db = open.result;
      // The earlier display put q first. The saved response contains its ID
      // and the same revision, case, and check as the current display.
      const run = {
        index: 0, revision: 2, check: "C09-check", identity: "C09-A", deliveryVersion: 3,
        phase: "prompt", draft: { text: "", choice: "q", first: "", second: "" },
        marks: [], attempts: [], hinted: helped, helped, exposed: false, clueOpen: false, replay: false,
      };
      db.createObjectStore("state", { keyPath: "id" }).put({ id: "profile", revision: 1,
        places: { en: { path: "/review/C09" } },
        review: { skills: {}, evidence: {}, cues: {}, cueEvents: {}, events: {}, order: 0, round: null },
        slices: { practice: { current: { C09: run }, drafts: { "en/C09/0": run } } } });
      db.createObjectStore("attempts", { keyPath: "eventId" });
      db.createObjectStore("pending", { keyPath: "eventId" });
    };
    open.onsuccess = () => { open.result.close(); resolve(); };
  }), helped);
}

test.use({ timezoneId: "UTC", reducedMotion: "reduce" });

for (const helped of [false, true]) {
  test("W67 earlier C09 selection and help survive the changed display, helped=" + helped, async ({ page }) => {
    await seedEarlierSelection(page, helped);
    await page.clock.setFixedTime(new Date("2026-05-01T10:00:00Z"));
    await page.goto(card("C09"));

    async function expectEarlierChoice() {
      await expect(heading(page)).toHaveText(editions.en.question);
      await expect(choices(page)).toHaveCount(2);
      await expect(choices(page).first()).toHaveValue("p");
      await expect(choices(page).last()).toHaveValue("q");
      await expect(choice(page, "q")).toBeChecked();
    }

    await expectEarlierChoice();
    await page.reload();
    await expectEarlierChoice();
    await switchLanguage(page, "en", "uk");
    await expect(heading(page)).toHaveText(editions.uk.question);
    await expect(choices(page)).toHaveCount(2);
    await expect(choice(page, "q")).not.toBeChecked();
    await expect(choice(page, "p")).not.toBeChecked();
    await switchLanguage(page, "uk", "en");
    await expectEarlierChoice();

    await page.locator("#check").press("Enter");
    await expect(heading(page)).toHaveText("Not quite yet");
    await button(page, "Try again").press("Enter");
    await expect(choice(page, "p")).not.toBeChecked();
    await choice(page, "p").check();
    await expect(choices(page).first()).toHaveValue("p");
    await page.locator("#check").press("Enter");
    await expect(heading(page)).toHaveText(helped ? "You got it with help!" : "You corrected it!");

    const evidence = await records(page);
    expect(evidence.attempts).toHaveLength(2);
    expect(evidence.attempts).toEqual(expect.arrayContaining([
      expect.objectContaining({ attempt: expect.objectContaining({ cardId: "C09", caseId: "A", outcome: "miss", helped }) }),
      expect.objectContaining({ attempt: expect.objectContaining({ cardId: "C09", caseId: "A", outcome: helped ? "assisted" : "correction", helped }) }),
    ]));
  });
}

for (const locale of ["en", "uk", "ru"] as const) {
  test("W67 C09 retains the C11 recall guard in " + locale, async ({ page }) => {
    const copy = editions[locale];
    await startLocale(page, locale);
    await page.clock.setFixedTime(new Date("2026-05-01T10:00:00Z"));
    await page.goto(card("C11"));
    await page.locator("#text").fill(copy.partial);
    const before = await records(page);

    async function enterGuarded() {
      await page.goto(card("C09"));
      await expect(heading(page)).toHaveText(copy.warning);
      await expect(heading(page)).toBeFocused();
      await expect(choices(page)).toHaveCount(0);
      expect(await page.getByRole("main").ariaSnapshot()).not.toMatch(copy.form);
    }

    await enterGuarded();
    await button(page, copy.keep).press("Enter");
    await expect(page.locator("#text")).toBeFocused();
    await expect(page.locator("#text")).toHaveValue(copy.partial);
    expect(await records(page)).toEqual(before);

    await enterGuarded();
    await button(page, copy.show).press("Enter");
    await expect(heading(page)).toHaveText(copy.question);
    await expect(choices(page).first()).toHaveValue("p");
    await expect(choices(page).last()).toHaveValue("q");
    expect(await page.getByRole("main").ariaSnapshot()).toMatch(copy.form);
    const shown = await records(page);
    expect(shown.attempts).toEqual(before.attempts);
    expect(shown.review.cues[locale + "/C11"]).toBeDefined();
    expect(Object.keys(shown.review.cueEvents)).toHaveLength(Object.keys(before.review.cueEvents).length + 1);

    await page.goto(card("C11"));
    await expect(page.locator("#text")).toHaveValue(copy.partial);
  });
}
