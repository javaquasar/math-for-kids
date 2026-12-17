import { expect, test, type Locator, type Page } from "@playwright/test";
import { base, cardPath, heading } from "./c04-fixture";

const recallPath = "review/C06/";
const languageKey = "math-for-kids.language";
const locales = ["uk", "ru", "en"] as const;
type Locale = typeof locales[number];
const copy = {
  uk: {
    name: "Українська", chooser: "Вибери мову", change: "Змінити мову, Українська",
    next: "Продовжити", apply: "Застосувати", word: "Твоє слово", draft: "оста",
    hint: "Підказка", check: "Перевірити", assisted: "Правильно з підказкою!",
    question: "Як називається кількість, що залишилася після всіх повних кіл?",
  },
  ru: {
    name: "Русский", chooser: "Выбери язык", change: "Сменить язык, Русский",
    next: "Продолжить", apply: "Применить", word: "Твоё слово", draft: "остат",
    hint: "Подсказка", check: "Проверить", assisted: "Верно с подсказкой!",
    question: "Как называется количество, которое осталось после всех полных кругов?",
  },
  en: {
    name: "English", chooser: "Choose a language", change: "Change language, English",
    next: "Continue", apply: "Apply", word: "Your word", draft: "rema",
    hint: "Get a hint", check: "Check", assisted: "You got it with help!",
    question: "What do we call the amount left after all full rounds?",
  },
};

function button(scope: Page | Locator, name: string) {
  return scope.getByRole("button", { name, exact: true });
}

function chooser(page: Page) {
  return page.getByRole("dialog").filter({ has: page.getByRole("radio", { name: "English", exact: true }) });
}

function languageOption(dialog: Locator, locale: Locale) {
  return dialog.getByRole("radio", { name: copy[locale].name, exact: true });
}

function wordField(page: Page, locale: Locale) {
  return page.getByRole("textbox", { name: copy[locale].word, exact: true });
}

function mainHeading(page: Page) {
  return page.getByRole("main").getByRole("heading", { level: 1 });
}

async function expectLocale(page: Page, locale: Locale) {
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await expect(button(page, copy[locale].change)).toBeVisible();
  await expect.poll(() => page.evaluate((key) => localStorage.getItem(key), languageKey)).toBe(locale);
}

async function confirmFirstChoice(page: Page, locale: Locale) {
  const dialog = chooser(page);
  await expect(dialog).toBeVisible();
  await languageOption(dialog, locale).press("Space");
  await button(dialog, copy[locale].next).press("Enter");
  await expect(dialog).toBeHidden();
  await expectLocale(page, locale);
}

async function openChange(page: Page, locale: Locale) {
  await button(page, copy[locale].change).press("Enter");
  const dialog = chooser(page);
  await expect(dialog).toHaveAccessibleName(copy[locale].chooser);
  await expect(languageOption(dialog, locale)).toBeFocused();
  return dialog;
}

async function changeLanguage(page: Page, from: Locale, to: Locale) {
  const dialog = await openChange(page, from);
  await languageOption(dialog, to).press("Space");
  await expect(languageOption(dialog, to)).toBeChecked();
  await expect(page.locator("html")).toHaveAttribute("lang", from);
  expect(await page.evaluate((key) => localStorage.getItem(key), languageKey)).toBe(from);
  await button(dialog, copy[from].apply).press("Enter");
  await expect(dialog).toBeHidden();
  await expectLocale(page, to);
}

test.describe("regional browser preference", () => {
  test.use({ locale: "uk-UA" });

  test("suggests Ukrainian, keeps the C06 deep link, and remembers confirmation on reload", async ({ page }) => {
    await page.goto(recallPath);
    const dialog = chooser(page);
    const ukrainian = languageOption(dialog, "uk");
    await expect(dialog).toHaveAccessibleName(copy.uk.chooser);
    await expect(ukrainian).toBeChecked();
    await expect(ukrainian).toBeFocused();
    expect(await page.evaluate((key) => localStorage.getItem(key), languageKey)).toBeNull();
    await expect(wordField(page, "uk")).toBeHidden();
    await confirmFirstChoice(page, "uk");
    await expect(page).toHaveURL((url) => url.pathname === base + recallPath);
    await expect(wordField(page, "uk")).toHaveValue("");
    await page.reload();
    await expectLocale(page, "uk");
    await expect(chooser(page)).toBeHidden();
    await expect(wordField(page, "uk")).toBeVisible();
  });
});

test.describe("unsupported browser preference", () => {
  test.use({ locale: "fr-FR", hasTouch: true });

  test("waits for a choice and keeps the first-use picker usable at 320px and 200% text", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 480 });
    await page.goto("./");
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    const dialog = chooser(page);
    await expect(dialog).toHaveAccessibleName(copy.en.chooser);
    await expect(dialog.getByRole("radio", { checked: true })).toHaveCount(0);
    await expect(button(dialog, "Continue")).toBeDisabled();
    for (const locale of locales) {
      const option = languageOption(dialog, locale);
      await expect(option).toBeVisible();
      const target = await option.evaluate((element) => {
        const label = element instanceof HTMLInputElement ? element.labels?.[0] : null;
        const { width, height } = (label ?? element).getBoundingClientRect();
        return { width, height };
      });
      expect(target.width).toBeGreaterThanOrEqual(44);
      expect(target.height).toBeGreaterThanOrEqual(44);
    }

    await languageOption(dialog, "en").tap();
    await expect(languageOption(dialog, "en")).toBeChecked();
    const next = button(dialog, "Continue");
    await next.focus();
    await expect(next).toBeInViewport();
    const overflow = await dialog.evaluate((element) => [element, document.documentElement]
      .some((region) => region.scrollWidth > region.clientWidth));
    expect(overflow).toBe(false);
    await next.press("Enter");
    await expect(page).toHaveURL((url) => url.pathname === base);
    await expect(page.getByRole("main").getByRole("heading", { name: "Today", exact: true })).toBeVisible();
    await expectLocale(page, "en");
  });
});

for (const from of locales) {
  for (const to of locales.filter((locale) => locale !== from)) {
    test(`C06 keeps its draft and clue separate while switching ${from} to ${to} and back`, async ({ page }) => {
      await page.goto(recallPath);
      await confirmFirstChoice(page, from);
      const firstField = wordField(page, from);
      await firstField.fill(copy[from].draft);
      await expect(mainHeading(page)).toHaveText(copy[from].question);
      await button(page, copy[from].hint).press("Enter");
      await expect(firstField).toHaveAccessibleDescription(/\S/);
      const firstClue = await firstField.evaluate((element) =>
        (element.getAttribute("aria-describedby") ?? "").split(/\s+/)
          .map((id) => document.getElementById(id)?.textContent?.trim() ?? "").join(" ").trim());
      expect(firstClue).not.toBe("");

      await changeLanguage(page, from, to);
      await expect(page).toHaveURL((url) => url.pathname === base + recallPath && !url.search && !url.hash);
      const secondField = wordField(page, to);
      await expect(secondField).toHaveValue("");
      await expect(secondField).not.toHaveAccessibleDescription(/\S/);
      await expect(button(page, copy[to].hint)).toBeVisible();
      await expect(button(page, copy[to].check)).toBeEnabled();
      await expect(mainHeading(page)).toHaveText(copy[to].question);
      expect(await page.getByRole("main").ariaSnapshot()).not.toContain(firstClue);
      await secondField.fill(copy[to].draft);

      await changeLanguage(page, to, from);
      await expect(mainHeading(page)).toHaveText(copy[from].question);
      await expect(firstField).toHaveValue(copy[from].draft);
      await expect(firstField).toHaveAccessibleDescription(firstClue);
      await expect(button(page, copy[from].check)).toBeEnabled();

      await changeLanguage(page, from, to);
      await expect(mainHeading(page)).toHaveText(copy[to].question);
      await expect(secondField).toHaveValue(copy[to].draft);
      await expect(secondField).not.toHaveAccessibleDescription(/\S/);
    });
  }
}

for (const locale of locales) {
  test(`loads all three teaching lessons in ${locale} without substituting English`, async ({ page }) => {
    await page.goto("learn/");
    await confirmFirstChoice(page, locale);
    for (const [path, title] of [
      ["learn/sharing/another-round/", "Sharing"],
      ["learn/arrays/rows-and-tiles/", "Arrays"],
      ["learn/digits/adding-digits/", "Digits"],
    ]) {
      expect((await page.goto(path))?.status()).toBe(200);
      await expectLocale(page, locale);
      if (locale === "en") await expect(mainHeading(page)).toHaveText(title);
      else await expect(mainHeading(page)).toHaveText(/\p{Script=Cyrillic}/u);
      await expect(page).toHaveURL((url) => url.pathname === base + path);
    }
  });
}

for (const term of [
  { locale: "uk", form: "  ОСТАЧА   ВІД ДІЛЕННЯ  ", miss: "Спробуй іще", retry: "Спробувати ще", corrected: "Помилку виправлено!" },
  { locale: "ru", form: "  ОСТАТОК   ОТ ДЕЛЕНИЯ  ", miss: "Попробуй ещё", retry: "Попробовать ещё", corrected: "Ошибка исправлена!" },
] as const) {
  test(`C06 in ${term.locale} accepts a reviewed local form and rejects the English answer`, async ({ page }) => {
    await page.goto(recallPath);
    await confirmFirstChoice(page, term.locale);
    const word = wordField(page, term.locale);
    await word.fill("remainder");
    await button(page, copy[term.locale].check).press("Enter");
    await expect(heading(page, term.miss)).toBeVisible();
    await button(page, term.retry).press("Enter");
    await expect(word).toBeFocused();
    await word.fill(term.form);
    await button(page, copy[term.locale].check).press("Enter");
    await expect(heading(page, term.corrected)).toBeVisible();
  });
}

test("cancels a change from Settings without switching language or losing the draft", async ({ page }) => {
  await page.goto(recallPath);
  await confirmFirstChoice(page, "en");
  const input = wordField(page, "en");
  await input.fill("rema");
  await button(page, "Settings").press("Enter");
  await button(page.getByRole("dialog", { name: "Settings", exact: true }), "Language").press("Enter");
  const dialog = chooser(page);
  await expect(languageOption(dialog, "en")).toBeFocused();
  await languageOption(dialog, "ru").press("Space");
  await expect(languageOption(dialog, "ru")).toBeChecked();
  await button(dialog, "Cancel").press("Enter");
  await expect(dialog).toBeHidden();
  if (await page.getByRole("dialog", { name: "Settings", exact: true }).count()) {
    await expect(button(page, "Language")).toBeFocused();
    await page.keyboard.press("Escape");
  }
  await expect(button(page, "Settings")).toBeFocused();
  await expectLocale(page, "en");
  await expect(input).toHaveValue("rema");
});

for (const missing of ["edition-uk.json", "uk-C06-A-prompt.json"]) {
  test(`retains English when ${missing} is unavailable, then retries the complete Ukrainian view`, async ({ page }) => {
    await page.goto(recallPath);
    await confirmFirstChoice(page, "en");
    const previous = wordField(page, "en");
    await previous.fill("rema");
    const previousQuestion = await mainHeading(page).innerText();
    await page.route(`**/steps/${missing}`, (route) => route.fulfill({ status: 404 }), { times: 1 });

    const dialog = await openChange(page, "en");
    await languageOption(dialog, "uk").press("Space");
    await button(dialog, "Apply").press("Enter");
    await expect(dialog.getByRole("alert")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    expect(await page.evaluate((key) => localStorage.getItem(key), languageKey)).toBe("en");
    await button(dialog, "Cancel").press("Enter");
    await expect(dialog).toBeHidden();
    await expect(button(page, copy.en.change)).toBeFocused();
    await expect(mainHeading(page)).toHaveText(previousQuestion);
    await expect(previous).toHaveValue("rema");

    await changeLanguage(page, "en", "uk");
    await expect(wordField(page, "uk")).toHaveValue("");
    await expect(page).toHaveURL((url) => url.pathname === base + recallPath);
  });
}

test("cancels a slow language load and commits only the latest accepted choice", async ({ page }) => {
  await page.goto(recallPath);
  await confirmFirstChoice(page, "en");
  await wordField(page, "en").fill("rema");
  let release!: () => void;
  const held = new Promise<void>((resolve) => { release = resolve; });
  let finished!: () => void;
  const handled = new Promise<void>((resolve) => { finished = resolve; });
  const slowEdition = "**/steps/edition-uk.json";
  await page.route(slowEdition, async (route) => {
    try {
      const response = await route.fetch();
      await held;
      await route.fulfill({ response });
    } catch (error) {
      if (!route.request().failure()) throw error;
    } finally {
      finished();
    }
  }, { times: 1 });

  try {
    const dialog = await openChange(page, "en");
    await languageOption(dialog, "uk").press("Space");
    const request = page.waitForRequest(slowEdition);
    await button(dialog, "Apply").press("Enter");
    await request;
    await expect(languageOption(dialog, "uk")).toBeDisabled();
    await expect(button(dialog, "Cancel")).toBeEnabled();
    await button(dialog, "Cancel").press("Enter");
    await expect(dialog).toBeHidden();
    await expect(wordField(page, "en")).toHaveValue("rema");
    await changeLanguage(page, "en", "ru");
    await expect(wordField(page, "ru")).toHaveValue("");
  } finally {
    release();
  }
  await handled;
  await expectLocale(page, "ru");
  await expect(wordField(page, "ru")).toBeVisible();
  await expect(wordField(page, "uk")).toHaveCount(0);
});

test("retains shared C04 help after a language change and reveals no answer in the new prompt", async ({ page }) => {
  await page.goto(cardPath);
  await confirmFirstChoice(page, "en");
  await button(page, "Get a hint").press("Enter");
  await button(page, "Show why").press("Enter");
  await expect(heading(page, "One more round")).toBeVisible();

  await changeLanguage(page, "en", "uk");
  const main = page.getByRole("main");
  await expect(heading(page, "Чи можна вже закінчити розподіл цих 17 апельсинів?")).toBeVisible();
  await expect(main.getByRole("img", { name: /На чотирьох тарілках по три апельсини/ })).toBeVisible();
  await expect(main.getByRole("radio", { checked: true })).toHaveCount(0);
  await expect(button(page, copy.uk.check)).toBeEnabled();
  expect(await main.ariaSnapshot()).not.toContain("One orange remains");
  await main.getByRole("radio", { name: "Ні, можна покласти ще по одному на кожну тарілку.", exact: true }).press("Space");
  await button(page, copy.uk.check).press("Enter");
  await expect(heading(page, copy.uk.assisted)).toBeVisible();
});

for (const reveal of [false, true]) {
  test(`C06 glossary ${reveal ? "reveals on request and keeps the draft assisted" : "cancels without marking help"}`, async ({ page }) => {
    await page.goto(recallPath);
    await confirmFirstChoice(page, "en");
    const input = wordField(page, "en");
    await input.fill("rema");
    const lookup = button(page, "Look up the word");
    await lookup.press("Enter");
    const warning = page.getByRole("dialog");
    await expect(warning).toBeVisible();
    expect(await warning.ariaSnapshot()).not.toMatch(/\bremainder\b/i);

    if (reveal) {
      await button(warning, "Show the word").press("Enter");
      await expect(page).toHaveURL((url) => url.pathname === base + "reference/term/remainder/");
      await expect(heading(page, "Remainder")).toBeVisible();
      await page.getByRole("link", { name: "Back to card", exact: true }).press("Enter");
      await expect(input).toBeFocused();
    } else {
      await button(warning, "Keep trying").press("Enter");
      await expect(warning).toBeHidden();
      await expect(input).toBeFocused();
    }
    await expect(input).toHaveValue("rema");
    await input.fill("remainder");
    await button(page, "Check").press("Enter");
    await expect(heading(page, reveal ? copy.en.assisted : "You got it!")).toBeVisible();
  });
}

for (const from of locales) for (const to of locales) {
  if (from === to) continue;
  test(`an unfinished ${from} word never diverts ${to} glossary navigation`, async ({ page }) => {
    await page.goto(recallPath);
    await confirmFirstChoice(page, from);
    await wordField(page, from).fill(copy[from].draft);
    await page.locator("#learn").click();
    await expect(page.locator("#reference")).toBeVisible();
    await changeLanguage(page, from, to);
    await page.locator("#reference").click();
    await expect(page.locator(".reference-entry")).toHaveCount(15);
    await page.locator("#open-remainder").click();
    await expect(page.locator(".journey-split")).toBeVisible();
    await page.locator("#review").click();
    await page.locator("#open-C06").click();
    await expect(wordField(page, to)).toHaveValue("");
    await changeLanguage(page, to, from);
    await expect(wordField(page, from)).toHaveValue(copy[from].draft);
    await page.locator('[data-save-state="ready"]').waitFor({ state: "attached" });
    await page.reload();
    await expect(wordField(page, from)).toHaveValue(copy[from].draft);
  });
}

test("canceling a real glossary warning returns to the referring page without revealing the word", async ({ page }) => {
  await page.goto(recallPath);
  await confirmFirstChoice(page, "en");
  await wordField(page, "en").fill("rema");
  await page.locator("#learn").click();
  await page.locator("#reference").click();
  await button(page, "Keep trying").click();
  await expect(page.locator("#reference")).toBeFocused();
  await page.goto("reference/term/remainder/");
  await button(page, "Keep trying").click();
  await expect(wordField(page, "en")).toBeFocused();
  await expect(wordField(page, "en")).toHaveValue("rema");
  await wordField(page, "en").fill("remainder");
  await button(page, "Check").click();
  await expect(heading(page, "You got it!")).toBeVisible();
});
