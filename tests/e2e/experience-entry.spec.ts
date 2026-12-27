import { expect, test } from "@playwright/test";

const lesson = "learn/sharing/another-round/";
const editions = [
  ["en", "English", "Continue", "Show the step", "remainder", "middle digit", "Finish for today"],
  ["uk", "Українська", "Продовжити", "Показати крок", "остача", "Середню цифру", "На сьогодні досить"],
  ["ru", "Русский", "Продолжить", "Показать шаг", "остаток", "Средняя цифра", "На сегодня хватит"],
];

test.use({ viewport: { width: 360, height: 744 }, reducedMotion: "reduce" });

for (const [locale, language, next, step, word, middle, stop] of editions) {
  test(`first lesson returns to the cover or empty Review without a round (${locale})`, async ({ page }) => {
    await page.goto("./");
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("radio", { name: language }).press("Space");
    await dialog.getByRole("button", { name: next, exact: true }).press("Enter");
    await expect(page.locator("#explore")).toHaveAttribute("data-variant", "quiet");
    for (const origin of ["./", "review/"]) {
      if (origin === "review/") await page.locator("#today-review").click();
      await expect(page).toHaveURL(origin);
      if (origin === "review/") await expect(page.getByRole("button", { name: stop })).toBeVisible();
      const start = page.locator("#first-lesson");
      const parent = page.url();
      await expect(page.locator('.today-panel [data-variant="primary"]')).toHaveCount(1);
      await start.press("Enter");
      await expect(page).toHaveURL(lesson);
      await expect(page.locator("#back")).toHaveJSProperty("href", parent);
      await page.locator("#back").press("Enter");
      await expect(page).toHaveURL(parent);
      await expect(start).toBeFocused();
      await expect(page.locator("#end-round")).toHaveCount(0);
    }
    await page.getByRole("button", { name: stop }).click();
    await expect(page.locator("#first-lesson")).toHaveCount(0);
  });

  test(`Learn opens a guided example without putting its marks on recall (${locale})`, async ({ page }) => {
    await page.addInitScript(active => localStorage.setItem("math-for-kids.language", active), locale);
    await page.goto("learn/");
    await expect(page.locator("#reference")).toBeInViewport({ ratio: 1 });
    await page.locator("#reference").click();
    await page.locator("#open-remainder").click();
    const study = page.locator(".reference-study");
    await expect(study.locator(".study-mark text")).toHaveText("2");
    await expect(study.getByRole("img")).toHaveAccessibleName(/2/);
    await study.getByText(step, { exact: true }).press("Enter");
    await expect(study.locator(".study-formula")).toHaveText("3 × 4 + 2 = 14");
    await page.goto("reference/term/factor/");
    await expect(study.locator(".study-mark text")).toHaveText(["3", "4"]);
    await expect(study.getByRole("img")).toHaveAccessibleName(/4.*3/);
    await study.locator("summary").click();
    await expect(study.locator(".study-formula")).toHaveText("4 × 3 = 3 × 4 = 12");
    await page.goto("reference/term/digit-sum/");
    await expect(study.locator("[data-marked]")).toHaveText(["0", "1"]);
    await expect(study.locator("mark")).toHaveText(["0", "1"]);
    await expect(study.getByRole("img").last()).toHaveAccessibleName(new RegExp(middle));
    await study.locator("summary").click();
    await expect(study.locator("details p")).toContainText(/6.*7|7.*6/);
    for (const id of ["C06", "C11", "C15"]) {
      await page.goto("review/" + id + "/");
      await expect(page.locator("#text")).toHaveValue("");
      await expect(page.locator(".study-mark, [data-marked], mark, .reference-study")).toHaveCount(0);
      if (id === "C06") {
        await expect(page.locator("main")).not.toContainText(new RegExp(word, "i"));
        await expect(page.locator("main").getByRole("img")).not.toHaveAccessibleName(new RegExp(word, "i"));
      }
    }
  });

  if (locale !== "en") test(`the divisible definition asks before showing the unfinished C06 word (${locale})`, async ({ page }) => {
    await page.addInitScript(active => localStorage.setItem("math-for-kids.language", active), locale);
    await page.goto("review/C06/");
    await page.locator("#text").fill(word.slice(0, 3));
    await page.locator("#learn").click();
    await page.goto("reference/term/divisible/");
    await expect(page.locator("main h1")).toHaveText(locale === "uk" ? "Тут ти побачиш відповідь." : "Здесь ты увидишь ответ.");
    await expect(page.locator(".reference-study")).toHaveCount(0);
    await page.locator("main .division-actions button").last().click();
    await expect(page.locator(".reference-study")).toContainText(word);
  });
}

test("lesson jumps keep the changed model and reach all six cards", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("math-for-kids.language", "en"));
  await page.goto(lesson);
  await expect(page.locator("#back")).toHaveAttribute("href", /\/topics\/divisibility\/$/);
  await page.getByRole("button", { name: "Add one orange" }).press("Enter");
  const board = page.getByTestId("division-board");
  await expect(board).toHaveAttribute("data-total", "15");
  for (const id of ["example", "terms", "practice", "model"]) {
    await page.locator(".lesson-sections").getByRole("button", { name: id, exact: false }).press("Enter");
    const target = page.locator("#sharing-" + id);
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport();
    if (id === "example") await expect(page.locator("#sharing-example + .journey-split img")).toBeInViewport();
    await expect(board).toHaveAttribute("data-total", "15");
  }
  await expect(page.locator(".practice-links .practice-number")).toHaveText(["01", "02", "03", "04", "05", "06"]);
  await expect(page.locator("#lab-card")).toHaveAccessibleDescription("Find how many are left");
  await expect(page.locator("#try-one")).toHaveAccessibleName("Explain when to stop");
});

// The exact-division rule and two localized models supply a word from another lesson.
for (const [locale, shortcut, word, feedback] of [
  ["en", "arrays", "remainder", "You got it with help!"],
  ["uk", "digits", "остача", "Правильно з підказкою!"],
  ["ru", "digits", "остаток", "Верно с подсказкой!"],
]) {
  for (const draft of [false, true]) {
    test(`${shortcut} supplies C06 in ${locale} with draft=${draft}`, async ({ page }) => {
      await page.addInitScript(active => localStorage.setItem("math-for-kids.language", active), locale);
      await page.goto(draft ? "review/C06/" : "learn/");
      const field = page.locator("#text");
      if (draft) {
        await field.fill(word.slice(0, 3));
        await page.locator("#learn").click();
      }
      await page.locator("#" + shortcut + "-shortcut").click();
      await expect(page.locator(".lesson-notes")).toBeVisible();
      if (draft) {
        const show = locale === "en" ? "Show the word" : locale === "uk" ? "Показати слово" : "Показать слово";
        const guarded = page.getByRole("button", { name: show, exact: true });
        await expect(guarded).toBeVisible();
        expect((await page.getByRole("main").ariaSnapshot()).toLocaleLowerCase(locale)).not.toContain(word);
        await guarded.click();
        await expect.poll(async () => (await page.getByRole("main").ariaSnapshot()).toLocaleLowerCase(locale)).toContain(word);
      }
      await page.locator("#review").click();
      await page.locator("#open-C06").click();
      await expect(field).toHaveValue(draft ? word.slice(0, 3) : "");
      if (!draft) await expect(page.locator(".study-note").first()).toBeVisible();
      await field.fill(word);
      await page.locator("#check").click();
      await expect(page.getByRole("heading", { name: feedback, exact: true })).toBeVisible();
    });
  }
}
