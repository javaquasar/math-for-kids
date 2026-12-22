import { expect, test } from "@playwright/test";
import { chooseActivity } from "./workbook-controls";

const copy = {
  en: ["English", "Apply", "Club badges", "Smallest change", "You can only buy more."],
  uk: ["Українська", "Застосувати", "Значки для гуртка", "Найменша зміна", "Можна лише докупити."],
  ru: ["Русский", "Применить", "Значки для клуба", "Наименьшее изменение", "Можно только докупить."],
};
const locales = ["en", "uk", "ru"] as const;

for (const from of locales) for (const to of locales) {
  if (from === to) continue;
  test(`D19 ${from} to ${to} keeps both constraints, direction and unfinished quantities`, async ({ page }) => {
    await page.addInitScript(active => {
      if (!localStorage.getItem("math-for-kids.language")) localStorage.setItem("math-for-kids.language", active);
    }, from);
    await page.goto("practice/divisibility/");
    await chooseActivity(page, "stories");
    const task = page.locator(".st-task");
    const option = (n: number) => page.locator(`.st-option[data-size="${n}"]`);
    for (const size of [4, 6]) await option(size).press("Space");
    await page.locator("#stories-add").press("Enter");
    await page.locator("#stories-change").fill("10");
    await page.locator("#stories-total").fill("6");
    const inspect = async (locale: typeof from) => {
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator("#stories-heading")).toHaveText(copy[locale][2]);
      await expect(page.locator("#stories-givens")).toContainText(copy[locale][4]);
      await expect(page.locator("#stories-givens")).toContainText(/4.*6/s);
      await expect(task).toHaveAttribute("data-start", "50");
      await expect(page.locator("#stories-add")).toHaveAttribute("aria-pressed", "true");
      for (const size of [4, 6]) await expect(option(size)).toHaveAttribute("aria-pressed", "true");
      await expect(option(5)).toHaveAttribute("aria-pressed", "false");
      await expect(page.locator("#stories-change")).toHaveAccessibleName(copy[locale][3]);
      await expect(page.locator("#stories-change")).toHaveValue("10");
      await expect(page.locator("#stories-total")).toHaveValue("6");
      await expect(page.locator(".st-work")).toHaveCount(0);
      const speech = await task.ariaSnapshot();
      for (const other of locales) if (other !== locale) {
        for (const phrase of copy[other].slice(2)) expect(speech).not.toContain(phrase);
      }
      expect(speech).not.toMatch(/undefined|NaN|\{\d+\}|\b60\b/);
      await expect(page.locator('[data-save-state="ready"]')).toBeVisible();
    };
    await inspect(from);
    await page.locator("#language").press("Enter");
    const picker = page.getByRole("dialog");
    await picker.getByRole("radio", { name: copy[to][0], exact: true }).press("Space");
    await picker.getByRole("button", { name: copy[from][1], exact: true }).press("Enter");
    await expect(picker).toBeHidden();
    await inspect(to);
    await page.reload();
    await inspect(to);
    await page.locator("#stories-total").fill("60");
    await page.locator("#stories-check").press("Enter");
    await expect(page.locator(".st-success")).toBeVisible();
    await page.locator("#stories-reset").press("Enter");
    await expect(page.locator("#stories-change")).toHaveValue("");
  });
}

const disclosure = {
  en: ["Show the solution", "Try again", /[а-яіїєґё]/i],
  uk: ["Показати розв’язання", "Спробувати ще", /[ыэъё]|[a-z]{3}/i],
  ru: ["Показать решение", "Решить ещё раз", /[іїєґ]|[a-z]{3}/i],
} as const;

for (const locale of locales) {
  test(`D19 ${locale} reading pass across eight activities and three transfer cases`, async ({ page }) => {
    await page.addInitScript(active => localStorage.setItem("math-for-kids.language", active), locale);
    const [show, retry, foreign] = disclosure[locale];
    const read = async () => {
      const area = page.locator(".dv");
      const words = await area.evaluate(panel => [(panel as HTMLElement).innerText,
        ...Array.from(panel.querySelectorAll("[aria-label], [alt], [placeholder]"))
          .flatMap(el => ["aria-label", "alt", "placeholder"].map(name => el.getAttribute(name))),
      ].join(" "));
      expect(words).not.toMatch(foreign);
      expect(words).not.toMatch(/undefined|NaN|\{\d+\}|[#@~]/);
    };
    await page.goto("practice/divisibility/");
    const button = (name: string) => page.getByRole("button", { name, exact: true });
    for (const activity of ["practice", "build", "combine", "reason", "mixed", "groups", "solutions", "stories"]) {
      if (activity !== "practice") await chooseActivity(page, activity);
      await expect(button(show)).toBeVisible();
      await read();
      await button(show).press("Enter");
      await read();
      await button(retry).press("Enter");
      await expect(button(show)).toBeVisible();
      await read();
    }
    await page.locator("#back").press("Enter");
    for (const path of ["digits", "arrays", "sharing"]) {
      const entry = page.locator("#dv-path-" + path);
      await entry.press("Enter");
      await page.locator("#path-step-transfer").press("Enter");
      await read();
      await page.locator("#transfer-reveal").press("Enter");
      await expect(page.locator("#transfer-proof")).toBeVisible();
      await read();
      await page.locator("#transfer-reset").press("Enter");
      await read();
      await page.locator("#back").press("Enter");
      await expect(entry).toBeFocused();
    }
  });
}
