import { expect, test, type Page } from "@playwright/test";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready } from "./workshop-controls";
import type { ReviewDecision, ReviewState } from "../../src/learning/review";
import type { Submission } from "../../src/storage/learner";

const cases = [
  { id: "C01", recall: "C06", word: "remainder", form: /\bremainders?\b/iu, choice: "Outside the plates", workedWord: true },
  { id: "C08", recall: "C11", word: "factor", form: /\bfactors?\b/iu, workedWord: false },
  { id: "C09", recall: "C11", word: "factor", form: /\bfactors?\b/iu, choice: "3 is a factor of 21 and 21 is a multiple of 3.", workedWord: true },
] as const;

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const review = (card: string) => "review/" + card + "/";
const answer = (page: Page) => page.locator("#text");

async function records(page: Page) {
  return await getEvidence(page) as {
    attempts: { attempt: Submission["attempt"]; decision: ReviewDecision }[];
    review: ReviewState;
  };
}

test.use({ timezoneId: "UTC", reducedMotion: "reduce" });

for (const source of cases) {
  const withDraft = source.id === "C09" ? [true] : [false, true];
  for (const draft of withDraft) {
    test("W33 " + source.id + " replay stays neutral with a pending recall draft=" + draft, async ({ page }) => {
      await startLocale(page, "en");
      await page.clock.setFixedTime(new Date("2026-05-01T10:00:00Z"));
      await page.goto(review(source.id));
      const main = page.getByRole("main");
      await expect(main).toContainText(source.form);
      if ("choice" in source) {
        await main.getByRole("radio", { name: source.choice, exact: true }).check();
      } else {
        await page.locator("#first").selectOption("3");
        await page.locator("#second").selectOption("5");
      }
      await button(page, "Check").press("Enter");
      await expect(main.getByRole("heading", { name: "You got it!", exact: true })).toBeVisible();
      const solved = await records(page);
      expect(solved.attempts).toHaveLength(1);
      expect(solved.attempts[0].attempt).toMatchObject({ cardId: source.id, outcome: "independent" });

      const replayWithDraft = source.id === "C08" && draft;
      if (!replayWithDraft) {
        await button(page, "Replay").press("Enter");
        await expect(button(page, "Show next step")).toBeVisible();
        if (!draft) {
          await expect(main).not.toContainText(source.form);
          expect(await main.ariaSnapshot()).not.toMatch(source.form);
        }
        await ready(page);
      }

      await page.clock.setFixedTime(new Date("2026-05-02T10:00:00Z"));
      if (draft) {
        await page.goto(review(source.recall));
        await answer(page).fill(source.word.slice(0, 3));
        await ready(page);
      }
      await page.goto(review(source.id));
      if (replayWithDraft) await button(page, "Replay").press("Enter");

      for (const reload of [false, true]) {
        if (reload) await page.reload();
        await expect(button(page, "Show next step")).toBeVisible();
        await expect(main).not.toContainText(source.form);
        expect(await main.ariaSnapshot()).not.toMatch(source.form);
        const heading = source.id === "C09" ? "Which statement matches this multiplication?" : "Look closely";
        await expect(main.getByRole("heading", { level: 1, name: heading })).toBeVisible();
        await expect(main.getByRole("img").first()).toBeVisible();
        await expect(button(page, "Show the word")).toHaveCount(0);
        const replayed = await records(page);
        expect(replayed.attempts).toEqual(solved.attempts);
        expect(replayed.review.cues).toEqual(solved.review.cues);
        expect(replayed.review.cueEvents).toEqual(solved.review.cueEvents);
      }

      if (draft && source.workedWord) {
        await button(page, "Show next step").press("Enter");
        await expect(button(page, "Show the word")).toBeVisible();
        await expect(main).not.toContainText(source.form);
        await button(page, "Keep trying").press("Enter");
        await expect(answer(page)).toBeFocused();
      } else {
        await page.goto(review(source.recall));
      }
      await expect(answer(page)).toHaveValue(draft ? source.word.slice(0, 3) : "");
      await answer(page).fill(source.word);
      await button(page, "Check").press("Enter");
      await expect(main.getByRole("heading", { name: "You got it!", exact: true })).toBeVisible();
      const finished = await records(page);
      expect(finished.attempts).toHaveLength(2);
      expect(finished.attempts).toContainEqual(expect.objectContaining({
        attempt: expect.objectContaining({ cardId: source.recall, helped: false, exposed: false }),
        decision: expect.objectContaining({ outcome: "independent", skill: expect.objectContaining({ due: "2026-05-05" }) }),
      }));
    });
  }
}

const editions = {
  uk: {
    word: "сума цифр", form: /сум[а-яіїє]* (?:його )?цифр/iu, check: "Перевірити", pass: "Правильно!",
    replay: "Повторити", next: "Наступний крок",
  },
  ru: {
    word: "сумма цифр", form: /сумм[а-я]* (?:его )?цифр/iu, check: "Проверить", pass: "Верно!",
    replay: "Повторить", next: "Следующий шаг",
  },
};

for (const locale of ["uk", "ru"] as const) {
  for (const id of ["C13", "C14"] as const) {
    test("W33 " + locale + " " + id + " retains a neutral question on direct entry to its saved replay", async ({ page }) => {
      const copy = editions[locale];
      await startLocale(page, locale);
      await page.clock.setFixedTime(new Date("2026-05-01T10:00:00Z"));
      await page.goto(review(id));
      const main = page.getByRole("main");
      await expect(main.locator(".card-choices")).toContainText(copy.form);
      const initialTitle = await main.getByRole("heading", { level: 1 }).innerText();
      expect(initialTitle).not.toMatch(copy.form);
      await main.locator('.card-choices input[value="left"]').check();
      await button(page, copy.check).press("Enter");
      await expect(main.getByRole("heading", { level: 1, name: copy.pass, exact: true })).toBeVisible();
      const solved = await records(page);
      expect(solved.review.cues[locale + "/C15"]).toBeDefined();
      await button(page, copy.replay).press("Enter");
      await expect(button(page, copy.next)).toBeVisible();
      await ready(page);

      await page.clock.setFixedTime(new Date("2026-05-02T10:00:00Z"));
      await page.goto(review("C15"));
      const partial = copy.word.slice(0, 3);
      await answer(page).fill(partial);
      await ready(page);
      await page.goto(review(id));
      await expect(button(page, copy.next)).toBeVisible();
      await expect(main.getByRole("heading", { level: 1, name: initialTitle, exact: true })).toBeVisible();
      await expect(main).not.toContainText(copy.form);
      expect(await main.ariaSnapshot()).not.toMatch(copy.form);
      const replayed = await records(page);
      expect(replayed.review.cueEvents).toEqual(solved.review.cueEvents);
      expect(replayed.attempts).toEqual(solved.attempts);

      await page.goto(review("C15"));
      await expect(answer(page)).toHaveValue(partial);
      await answer(page).fill(copy.word);
      await button(page, copy.check).press("Enter");
      await expect(main.getByRole("heading", { level: 1, name: copy.pass, exact: true })).toBeVisible();
      expect((await records(page)).attempts).toContainEqual(expect.objectContaining({
        attempt: expect.objectContaining({ cardId: "C15", locale, helped: false, exposed: false }),
        decision: expect.objectContaining({ outcome: "independent" }),
      }));
    });
  }
}
