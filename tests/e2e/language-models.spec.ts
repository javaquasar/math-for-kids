import { expect, test, type Locator, type Page } from "@playwright/test";

type Language = "en" | "uk" | "ru";
const languageKey = "math-for-kids.language";
const labels = {
  en: { self: "English", change: "Change language, English", continue: "Continue", apply: "Apply" },
  uk: { self: "Українська", change: "Змінити мову, Українська", continue: "Продовжити", apply: "Застосувати" },
  ru: { self: "Русский", change: "Сменить язык, Русский", continue: "Продолжить", apply: "Применить" },
};

function button(scope: Locator | Page, name: string) {
  return scope.getByRole("button", { name, exact: true });
}

function select(scope: Locator | Page, name: string) {
  return scope.getByRole("combobox", { name, exact: true });
}

async function chooseLanguage(page: Page, target: Language, current?: Language) {
  if (current) await button(page, labels[current].change).press("Enter");
  const picker = page.getByRole("dialog");
  const choice = picker.getByRole("radio", { name: labels[target].self, exact: true });
  await choice.press("Space");
  const confirm = current ? labels[current].apply : labels[target].continue;
  await button(picker, confirm).press("Enter");
  await expect(picker).toBeHidden();
  await expect(page.locator("html")).toHaveAttribute("lang", target);
}

function savedLanguage(page: Page) {
  return page.evaluate((key) => localStorage.getItem(key), languageKey);
}

test.use({ reducedMotion: "reduce" });

test("keeps committed lab controls when switching between English and Ukrainian", async ({ page }) => {
  await page.goto("learn/arrays/rows-and-tiles/");
  await chooseLanguage(page, "en");
  const english = page.getByRole("region", { name: "Arrays lab", exact: true });
  await select(english, "Rows").selectOption("4");
  await button(english, "Arrange").press("Enter");
  await expect(english.getByTestId("rectangle")).toHaveAttribute("data-spare", "2");

  await chooseLanguage(page, "uk", "en");
  const ukrainian = page.getByRole("region", { name: "Майстерня прямокутників", exact: true });
  await expect(select(ukrainian, "Ряди")).toHaveValue("4");
  await expect(select(ukrainian, "Плитки")).toHaveValue("18");
  await expect(ukrainian.getByTestId("rectangle")).toHaveAttribute("data-columns", "4");
  await expect(ukrainian.getByRole("status")).toContainText("Зайвих плиток: 2");
  await select(ukrainian, "Плитки").selectOption("20");
  await button(ukrainian, "Розкласти").press("Enter");

  await chooseLanguage(page, "en", "uk");
  await expect(select(english, "Rows")).toHaveValue("4");
  await expect(select(english, "Tiles")).toHaveValue("20");
  await expect(english.getByTestId("rectangle")).toHaveAttribute("data-columns", "5");
  await expect(english.getByRole("status")).toContainText("Exact fit");

  await page.goto("learn/digits/adding-digits/");
  const digits = page.getByRole("region", { name: "Digits lab", exact: true });
  await button(digits, "Ones").press("Enter");
  await button(digits, "5").press("Enter");
  await chooseLanguage(page, "uk", "en");
  const localizedDigits = page.getByRole("region", { name: "Майстерня цифр", exact: true });
  await expect(button(localizedDigits, "Одиниці")).toHaveAttribute("aria-pressed", "true");
  await expect(localizedDigits.getByTestId("numeral")).toHaveAttribute("data-value", "135");
  await expect(localizedDigits.getByTestId("numeral")).toHaveAttribute("data-sum", "9");
});

test("C10 keeps drafts per language and shares the working marks", async ({ page }) => {
  await page.goto("review/C10/");
  await chooseLanguage(page, "en");
  const englishProduct = page.getByRole("textbox", { name: "Product", exact: true });
  const no = page.getByRole("radio", { name: "No", exact: true });
  const row = button(page, "Row 1");
  await englishProduct.fill("18");
  await no.check();
  await row.press("Space");
  await expect(row).toHaveAttribute("aria-pressed", "true");

  await chooseLanguage(page, "uk", "en");
  const product = page.getByRole("textbox", { name: "Добуток", exact: true });
  const yes = page.getByRole("radio", { name: "Так", exact: true });
  await expect(product).toHaveValue("");
  await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
  await expect(button(page, "Ряд 1")).toHaveAttribute("aria-pressed", "true");
  await product.fill("19");
  await yes.check();
  await button(page, "Ряд 2").press("Space");

  await chooseLanguage(page, "en", "uk");
  await expect(englishProduct).toHaveValue("18");
  await expect(no).toBeChecked();
  await expect(row).toHaveAttribute("aria-pressed", "true");
  await expect(button(page, "Row 2")).toHaveAttribute("aria-pressed", "true");

  await chooseLanguage(page, "uk", "en");
  await expect(product).toHaveValue("19");
  await expect(yes).toBeChecked();
  await expect(button(page, "Ряд 2")).toHaveAttribute("aria-pressed", "true");
});

test("Russian C11 recall remains independent after arranging the same rectangle in English", async ({ page }) => {
  await page.goto("learn/arrays/rows-and-tiles/");
  await chooseLanguage(page, "en");
  const arrays = page.getByRole("region", { name: "Arrays lab", exact: true });
  await select(arrays, "Tiles").selectOption("10");
  await select(arrays, "Rows").selectOption("2");
  await button(arrays, "Arrange").press("Enter");
  const rectangle = arrays.getByTestId("rectangle");
  await expect(rectangle).toHaveAttribute("data-supply", "10");
  await expect(rectangle).toHaveAttribute("data-rows", "2");
  await expect(rectangle).toHaveAttribute("data-columns", "5");
  await expect(arrays.getByRole("status")).toContainText("Exact fit");

  await page.getByRole("navigation").getByRole("link", { name: "Review", exact: true }).press("Enter");
  // Navigation moves focus to the new heading before the persistent header is ready for keyboard input.
  await expect(page.getByRole("heading", { name: "Review", level: 1, exact: true })).toBeFocused();
  await chooseLanguage(page, "ru", "en");
  await page.getByRole("link", { name: "11 Как называется каждое из чисел, которые мы перемножаем?", exact: true }).press("Enter");
  await expect(page.getByRole("heading", {
    name: "Как называется каждое из чисел, которые мы перемножаем?", level: 1, exact: true,
  })).toBeVisible();
  await page.getByRole("textbox", { name: "Твоё слово", exact: true }).fill("множитель");
  await button(page, "Проверить").press("Enter");
  await expect(page.getByRole("heading", { name: "Верно!", level: 1, exact: true })).toBeVisible();
});

test("C05 keeps the sharing work and restores each language’s answer", async ({ page }) => {
  await page.goto("review/C05/");
  await chooseLanguage(page, "en");
  const englishAnswer = page.getByRole("textbox", { name: "Oranges left", exact: true });
  const board = page.getByTestId("division-board");
  const tools = page.locator("#sharing-work-tools");
  await englishAnswer.fill("3");
  await tools.press("Enter");
  await button(page, "Select a loose orange").press("Enter");
  await button(page, "Give to plate 1").press("Enter");
  await expect(board).toHaveAttribute("data-loose", "10");

  await chooseLanguage(page, "uk", "en");
  const answer = page.getByRole("textbox", { name: "Скільки залишилося апельсинів", exact: true });
  await expect(answer).toHaveValue("");
  await expect(board).toHaveAttribute("data-loose", "10");
  await answer.fill("4");
  if (!await button(page, "Вибрати апельсин поза тарілками").isVisible()) await tools.press("Enter");
  await button(page, "Вибрати апельсин поза тарілками").press("Enter");
  await button(page, "Покласти на тарілку 2").press("Enter");

  await chooseLanguage(page, "en", "uk");
  await expect(englishAnswer).toHaveValue("3");
  await expect(board).toHaveAttribute("data-loose", "9");
  await expect(board.locator("[data-count]").nth(0)).toHaveAttribute("data-count", "1");
  await expect(board.locator("[data-count]").nth(1)).toHaveAttribute("data-count", "1");
});

test("finds a locally accepted term form and restores each language’s reference filters", async ({ page }) => {
  await page.goto("reference/");
  await chooseLanguage(page, "uk");
  const ukrainianSearch = page.getByRole("searchbox", { name: "Пошук термінів і правил", exact: true });
  const englishSearch = page.getByRole("searchbox", { name: "Search terms and rules", exact: true });
  const synonym = " ОСТАЧА ВІД ДІЛЕННЯ ";
  const remainder = page.getByRole("link", { name: /Остача$/ });
  await ukrainianSearch.fill(synonym);
  await select(page, "Тема").selectOption("sharing");
  await select(page, "Вид").selectOption("term");
  await expect(remainder).toHaveAttribute("href", "/math-for-kids/reference/term/remainder/");

  await chooseLanguage(page, "en", "uk");
  await expect(englishSearch).toHaveValue("");
  await expect(select(page, "Topic")).toHaveValue("");
  await expect(select(page, "Type")).toHaveValue("");
  await englishSearch.fill("factor pairs");
  await select(page, "Topic").selectOption("arrays");
  await select(page, "Type").selectOption("rule");
  await expect(page.getByRole("link", { name: /Factor pairs$/ })).toBeVisible();

  await chooseLanguage(page, "uk", "en");
  await expect(ukrainianSearch).toHaveValue(synonym);
  await expect(select(page, "Тема")).toHaveValue("sharing");
  await expect(select(page, "Вид")).toHaveValue("term");
  await expect(remainder).toBeVisible();

  await chooseLanguage(page, "en", "uk");
  await expect(englishSearch).toHaveValue("factor pairs");
  await expect(select(page, "Topic")).toHaveValue("arrays");
  await expect(select(page, "Type")).toHaveValue("rule");
});

test("keeps the active language usable after a failed save and retries the preference", async ({ page }) => {
  await page.addInitScript((key) => {
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (this === localStorage && name === key && value === "en" &&
          !sessionStorage.getItem("test-failed-language-write")) {
        sessionStorage.setItem("test-failed-language-write", "true");
        throw new DOMException("Test blocked the first English preference write", "QuotaExceededError");
      }
      setItem.call(this, name, value);
    };
  }, languageKey);
  await page.goto("learn/");
  await chooseLanguage(page, "uk");
  expect(await savedLanguage(page)).toBe("uk");

  await chooseLanguage(page, "en", "uk");
  await expect(page.getByRole("main").getByRole("heading", { name: "Learn", exact: true })).toBeVisible();
  const warning = page.getByRole("alert").filter({ hasText: "We could not save your language on this device." });
  await expect(warning).toBeVisible();
  expect(await savedLanguage(page)).toBe("uk");
  await button(warning, "Try saving again").press("Enter");
  await expect(warning).toBeHidden();
  expect(await savedLanguage(page)).toBe("en");

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(button(page, labels.en.change)).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
