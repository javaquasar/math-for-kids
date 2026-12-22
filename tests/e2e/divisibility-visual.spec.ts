import { expect, test } from "@playwright/test";
import { inspectStudy, studySnapshot } from "./workbook-study";

const cases = [2, 5, 10, 3, 9, 4, 25, 50, 100, 8, 6, 12, 15, 20, 7, 11];

test.use({ viewport: { width: 320, height: 640 }, hasTouch: true, reducedMotion: "reduce" });

for (const locale of ["en", "uk", "ru"] as const) for (const start of [0, 8]) {
  test(`D21 ${locale} compares tests ${start + 1}–${start + 8} without changing a saved task`, async ({ page }) => {
    await page.addInitScript(active => localStorage.setItem("math-for-kids.language", active), locale);
    await page.goto("practice/divisibility/");
    const press = (id: string) => page.locator("#" + id).press("Enter");
    const chosen = page.locator(".dv-choices button").first();
    await chosen.tap();
    await expect(chosen).toHaveAttribute("aria-pressed", "true");
    const before = await studySnapshot(page);
    await press("dv-learn");
    await press("dv-visual-library");
    await expect(page.locator(".dv-proof")).toBeHidden();
    if (locale === "uk") await page.addStyleTag({ content: "html { font-size: 200% !important }" });
    const library = page.locator("#dv-library");
    const result = page.locator("#dv-library-result");
    const rules = page.locator("#dv-library-rule");
    await expect(rules.locator("option")).toHaveCount(16);
    for (const d of cases.slice(start, start + 8)) {
      await rules.selectOption(String(d));
      const picks = library.locator('[id^="dv-library-case-"]');
      const numbers = await picks.evaluateAll(buttons => buttons.map(el => Number(el.id.split("-").pop())));
      expect(numbers.some(n => n % d === 0)).toBe(true);
      expect(numbers.some(n => n % d !== 0)).toBe(true);
      if (d === 12) expect(numbers).toEqual(expect.arrayContaining([24, 18, 20]));
      for (const n of numbers) {
        await press("dv-library-case-" + n);
        await expect(result).toHaveCount(0);
        await expect(page.locator("#dv-library-show")).toBeDisabled();
        await page.locator(n % 2 ? "#dv-library-yes" : "#dv-library-no").tap();
        await press("dv-library-show");
        await expect(result).toBeFocused();
        await expect(result).toHaveAttribute("data-pass", String(n % d === 0));
        await expect(result.locator(".dl-diagram").first()).toHaveAccessibleName(/\S/);
        if (d === 12) for (const part of [3, 4]) {
          await expect(result.locator(`[data-condition="${part}"]`)).toHaveAttribute("data-pass", String(n % part === 0));
        }
      }
      await inspectStudy(page, locale);
      await press("dv-library-repeat");
      await expect(result).toHaveCount(0);
    }
    await press("dv-return");
    await expect(chosen).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#dv-start")).toBeFocused();
    expect(await studySnapshot(page)).toEqual(before);
  });
}
