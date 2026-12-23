import { expect, test } from "@playwright/test";

const editions = {
  en: {
    yes: "Yes, every tile belongs to a full row.",
    no: "No, at least one tile is left outside the full rows.",
    single: "One loose tile sits below the rectangle.",
    next: "Try another", retry: "Try again", spare: "outside the full rows is 1.",
  },
  uk: {
    yes: "Так, усі плитки в повних рядах.",
    no: "Ні, поза повними рядами залишається хоча б одна плитка.",
    single: "Під прямокутником лежить одна окрема плитка.",
    next: "Інший приклад", retry: "Спробувати ще", spare: "Плиток поза повними рядами — 1.",
  },
  ru: {
    yes: "Да, все плитки в полных рядах.",
    no: "Нет, вне полных рядов остаётся хотя бы одна плитка.",
    single: "Под прямоугольником лежит одна отдельная плитка.",
    next: "Другой пример", retry: "Попробовать ещё", spare: "Плиток вне полных рядов — 1.",
  },
};

const pictures = [
  ["A", 2, 5, 0], ["B", 3, 4, 2], ["D", 4, 4, 3],
  ["C", 3, 5, 0], ["E", 2, 6, 0], ["F", 4, 3, 1],
  ["K", 3, 6, 0], ["L", 4, 5, 3], ["M", 2, 6, 5], ["N", 3, 3, 0], ["O", 5, 4, 1], ["P", 5, 5, 3],
] as const;

for (const [locale, copy] of Object.entries(editions)) {
  test(`${locale} C07 decisions follow the tiles across a retry and reload`, async ({ page }) => {
    await page.addInitScript(active => localStorage.setItem("math-for-kids.language", active), locale);
    await page.goto("review/C07/");
    const main = page.getByRole("main");
    const choices = main.getByRole("radio");
    const diagram = main.locator("figure[data-scene=array]");
    const next = main.getByRole("button", { name: copy.next, exact: true });
    const positions = [];
    for (const [id, rows, columns, spare] of pictures) {
      const first = ["D", "E", "L", "N", "O"].includes(id) ? "no" : "yes";
      const decision = spare ? "no" : "yes";
      positions.push(first === decision ? 1 : 2);
      const verifyChoices = async () => {
        await expect(choices).toHaveCount(2);
        await expect(choices.first()).toHaveValue(first);
        for (const key of ["yes", "no"] as const) {
          await expect(main.getByRole("radio", { name: copy[key], exact: true })).toHaveValue(key);
        }
      };
      await verifyChoices();
      await expect(diagram.locator(".card-diagram-tile")).toHaveCount(rows * columns + spare);
      const groups = diagram.locator(".card-diagram-counting > [role=group]");
      await expect(groups).toHaveCount(spare ? 2 : 1);
      const lines = groups.first().getByRole("group");
      await expect(lines).toHaveCount(rows);
      for (const line of await lines.all()) await expect(line.locator("p")).toHaveCount(columns);
      if (spare) await expect(groups.last().locator("p")).toHaveCount(spare);
      if (id === "F") await expect(diagram.getByRole("img")).toHaveAccessibleName(new RegExp(copy.single));
      if (id === "D") {
        await choices.last().check();
        await main.locator("#check").click();
        await main.getByRole("button", { name: copy.retry, exact: true }).click();
        await verifyChoices();
      }
      const selected = main.getByRole("radio", { name: copy[decision], exact: true });
      await selected.check();
      if (id === "E") {
        await expect(page.locator('[data-save-state="ready"]')).toBeAttached();
        await page.reload();
        await verifyChoices();
        await expect(selected).toBeChecked();
      }
      await main.locator("#check").click();
      const equation = `${rows} × ${columns}${spare ? " + " + spare : ""} = ${rows * columns + spare}`;
      await expect(main.locator(".practice-equation")).toHaveText(equation);
      if (id === "F") await expect(main.getByText(copy.spare, { exact: false })).toBeVisible();
      if (id !== "P") await next.click();
    }
    await expect(next).toHaveCount(0);
    expect(positions).toEqual([1, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 2]);
  });
}
