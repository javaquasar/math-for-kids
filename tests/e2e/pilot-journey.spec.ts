import { expect, test } from "@playwright/test";
import { base, heading } from "./c04-fixture";

const editions = {
  uk: {
    language: "Українська", continue: "Продовжити", learn: "Навчання", sharing: "Ділення",
    prompt: "Чи можна вже закінчити розподіл цих 17 апельсинів?",
    picture: "На чотирьох тарілках по три апельсини. Ще п’ять лежать поруч.",
    clue: "Скільки апельсинів потрібно для ще одного кола?",
    answer: "Ні, можна покласти ще по одному на кожну тарілку.", assisted: "Правильно з підказкою!",
    fresh: "На кожній тарілці по 3 апельсини. Чи можна зупинитися?",
    freshAnswer: "Ні, апельсинів поруч вистачить рівно на одне коло.", correct: "Правильно!",
    progress: "Мій прогрес", checked: "Перевірено", finish: "Завершити раунд", done: "До зустрічі!",
  },
  ru: {
    language: "Русский", continue: "Продолжить", learn: "Учёба", sharing: "Деление",
    prompt: "Можно ли уже закончить делить эти 17 апельсинов?",
    picture: "На четырёх тарелках по три апельсина. Ещё пять лежат рядом.",
    clue: "Сколько апельсинов нужно для ещё одного круга?",
    answer: "Нет, можно положить ещё по одному на каждую тарелку.", assisted: "Верно с подсказкой!",
    fresh: "На каждой тарелке по 3 апельсина. Можно остановиться?",
    freshAnswer: "Нет, апельсинов рядом хватит ровно на один круг.", correct: "Верно!",
    progress: "Мой прогресс", checked: "Проверено", finish: "Завершить раунд", done: "До встречи!",
  },
  en: {
    language: "English", continue: "Continue", learn: "Learn", sharing: "Sharing",
    prompt: "Can we stop sharing these 17 oranges?",
    picture: "Four plates with three oranges on each and five oranges outside.",
    clue: "How many oranges do we need for one more round?",
    answer: "No, we can give one more to every plate.", assisted: "You got it with help!",
    fresh: "Can we stop now with 3 oranges on each plate?",
    freshAnswer: "No, the loose oranges make exactly one more round.", correct: "You got it!",
    progress: "My progress", checked: "Checked", finish: "End this round", done: "See you next time!",
  },
};

test.use({ locale: "fr-FR", timezoneId: "UTC", reducedMotion: "reduce", viewport: { width: 360, height: 800 } });

for (const [locale, copy] of Object.entries(editions)) {
  test(`pilot: ${locale} first lesson, assisted check, next-day review and stop`, async ({ page }) => {
    const main = page.getByRole("main");
    const skill = page.locator("#skill-C04");
    const hint = page.locator("#hint");
    const check = page.locator("#check");
    const attemptRows = main.locator("[data-attempt]");
    const datedAttempts = () => attemptRows.locator("time[datetime]")
      .evaluateAll(dates => dates.map(date => date.getAttribute("datetime")));

    await page.clock.setFixedTime(new Date("2026-05-01T12:00:00Z"));
    await page.goto("./");
    const chooser = page.getByRole("dialog");
    await expect(chooser).toHaveAccessibleName("Choose a language");
    const option = chooser.getByRole("radio", { name: copy.language, exact: true });
    await option.press("Space");
    await expect(option).toBeChecked();
    await chooser.getByRole("button", { name: copy.continue, exact: true }).press("Enter");
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.getByRole("dialog")).toHaveCount(0);

    await page.locator("#explore").press("Enter");
    await expect(heading(page, copy.learn)).toBeVisible();
    await page.locator("#sharing-shortcut").press("Enter");
    await expect(heading(page, copy.sharing)).toBeVisible();
    await page.locator("#try-one").press("Enter");
    await expect(heading(page, copy.prompt)).toBeVisible();
    const image = main.getByRole("img", { name: copy.picture, exact: true });
    await expect(image).toBeVisible();
    await expect.poll(() => image.evaluate(node => (node as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await expect(main.getByText(copy.clue, { exact: true })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    await hint.press("Enter");
    await expect(hint).toHaveAttribute("aria-expanded", "true");
    await expect(main.getByText(copy.clue, { exact: true })).toBeVisible();
    await main.getByRole("radio", { name: copy.answer, exact: true }).press("Space");
    await check.press("Enter");
    await expect(heading(page, copy.assisted)).toBeVisible();
    await page.locator("#my-progress").press("Enter");
    await expect(heading(page, copy.progress)).toBeVisible();
    if (!(await skill.isVisible())) await page.locator("#lesson-sharing").press("Enter");
    await skill.press("Enter");
    await expect(attemptRows.first()).toContainText(copy.checked);
    await expect.poll(datedAttempts).toEqual(["2026-05-01"]);
    await expect(main.locator('time[datetime="2026-05-02"]')).toBeVisible();
    await expect(main.locator("[data-award]")).toHaveCount(0);

    await page.clock.setFixedTime(new Date("2026-05-02T12:00:00Z"));
    expect((await page.reload())?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await page.locator("#back").press("Enter");
    await expect(skill).toBeFocused();
    await skill.press("Enter");
    await page.locator("#review-skill").press("Enter");
    await expect(heading(page, copy.fresh)).toBeVisible();
    await expect(hint).toHaveAttribute("aria-expanded", "false");
    await expect(main.getByRole("radio", { checked: true })).toHaveCount(0);
    await main.getByRole("radio", { name: copy.freshAnswer, exact: true }).press("Space");
    await check.press("Enter");
    await expect(heading(page, copy.correct)).toBeVisible();
    await page.locator("#return-skill").press("Enter");
    await expect(page).toHaveURL(url => url.pathname === base + "progress/skills/s04/");
    await expect.poll(datedAttempts).toEqual(["2026-05-02", "2026-05-01"]);
    await expect(main.locator('time[datetime="2026-05-05"]')).toBeVisible();
    await page.locator("#back").press("Enter");
    await expect(skill).toBeFocused();

    await page.goto("./");
    const end = page.locator("#end-round");
    await expect(end).toHaveAccessibleName(copy.finish);
    await end.press("Enter");
    await expect(main.getByText(copy.done, { exact: true })).toBeVisible();
    await expect(end).toHaveCount(0);
    await expect(page.locator("#start-review")).toHaveCount(0);
  });
}
