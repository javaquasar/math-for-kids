import { expect, type Page } from "@playwright/test";

export const base = "/math-for-kids/";
export const cardPath = "review/C04/";
export const questionA = "Can we stop sharing these 17 oranges?";
export const wrongA = "Yes, every plate has the same amount.";
export const correctA = "No, we can give one more to every plate.";
export const clueA = "How many oranges do we need for one more round?";

export function heading(page: Page, name: string) {
  return page.getByRole("main").getByRole("heading", { name, level: 1, exact: true });
}

export async function expectFigures(page: Page, filenames: string[]) {
  const illustrations = page.getByRole("main").getByRole("img");
  await expect(illustrations).toHaveCount(filenames.length);
  await expect.poll(() => illustrations.evaluateAll((elements) => elements.map((image) =>
    image instanceof HTMLImageElement && image.complete && image.naturalWidth
      ? new URL(image.currentSrc).pathname
      : "",
  ))).toEqual(filenames.map((filename) => base + "media/" + filename));
}
