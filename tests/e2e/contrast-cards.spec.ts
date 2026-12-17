import { expect, test, type Page } from "./english-fixture";
import { heading } from "./c04-fixture";

type Receipt = { attempt: { cardId: string; caseId: string; outcome: string }; decision: { outcome: string } };

function receipts(page: Page) {
  return page.evaluate(() => new Promise<Receipt[]>((resolve, reject) => {
    const open = indexedDB.open("math-for-kids");
    open.onupgradeneeded = () => open.transaction?.abort();
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const read = db.transaction("attempts").objectStore("attempts").getAll();
      read.onsuccess = () => { db.close(); resolve(read.result); };
      read.onerror = () => { db.close(); reject(read.error); };
    };
  }));
}

async function openFirstAddedCase(page: Page, cardId: "C10" | "C13") {
  await page.goto("revision.txt");
  // Restore an unanswered G. All decisions and subsequent navigation use the UI.
  await page.evaluate(id => new Promise<void>((resolve, reject) => {
    const open = indexedDB.open("math-for-kids", 10);
    open.onupgradeneeded = () => {
      const db = open.result;
      const run = { index: 6, deliveryVersion: 2, revision: 1, check: `${id}-check`, identity: `${id}-G`,
        phase: "prompt", draft: { text: "", choice: "", first: "", second: "" }, attempts: [],
        marks: [], helped: false, exposed: false, clueOpen: false, replay: false };
      db.createObjectStore("state", { keyPath: "id" }).put({ id: "profile", revision: 1, places: {},
        review: { skills: {}, evidence: {}, cues: {}, cueEvents: {}, events: {}, order: 0, round: null },
        slices: { practice: { current: { [id]: run }, drafts: { [`en/${id}/6`]: run } } } });
      db.createObjectStore("attempts", { keyPath: "eventId" });
      db.createObjectStore("pending", { keyPath: "eventId" });
    };
    open.onerror = () => reject(open.error);
    open.onsuccess = () => { open.result.close(); resolve(); };
  }), cardId);
  await page.goto(`review/${cardId}/`);
}

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const choice = (page: Page, id: string) => page.locator(`main input[type="radio"][value="${id}"]`);
const submit = (page: Page) => button(page, "Check").press("Enter");

for (const miss of [{ value: "2", outcome: "assisted", title: "You got it with help!" },
  { value: "1", outcome: "correction", title: "You corrected it!" }]) {
  test(`C05 reload preserves the ${miss.outcome} distinction after entering ${miss.value}`, async ({ page }) => {
    await page.goto("review/C05/");
    const input = page.getByRole("textbox", { name: "Oranges left", exact: true });
    const feedback = page.getByText("Did you count what is on one plate or what is outside?", { exact: true });
    await input.fill(miss.value);
    await submit(page);
    await expect(heading(page, "Not quite yet")).toBeVisible();
    expect(await receipts(page)).toEqual([expect.objectContaining({ decision: expect.objectContaining({ outcome: "miss" }) })]);
    await page.reload();
    await expect(heading(page, "Not quite yet")).toBeVisible();
    await expect(feedback).toHaveCount(miss.outcome === "assisted" ? 1 : 0);
    await expect(page.getByTestId("division-equation")).toHaveCount(0);
    await button(page, "Try again").press("Enter");
    await expect(input).toHaveValue("");
    await input.fill("3");
    await submit(page);
    await expect(heading(page, miss.title)).toBeVisible();
    const saved = await receipts(page);
    expect(saved.map(row => row.decision.outcome).sort()).toEqual(["miss", miss.outcome].sort());
    expect(saved.every(row => row.attempt.cardId === "C05" && row.attempt.caseId === "A")).toBe(true);
  });
}

test("C10 checks a shortage, exact fit and spare as distinct whole responses", async ({ page }) => {
  await openFirstAddedCase(page, "C10");
  const prompt = page.locator('[data-scene="frame"]');
  const result = page.locator('[data-scene="frame-result"]');
  const product = page.getByRole("textbox", { name: "Product", exact: true });
  const frames = [
    { supply: 14, gap: 1, outside: 0, fits: "no", caseId: "G" },
    { supply: 15, gap: 0, outside: 0, fits: "yes", caseId: "H" },
    { supply: 16, gap: 0, outside: 1, fits: "no", caseId: "I" },
  ];
  for (const [index, frame] of frames.entries()) {
    await expect(prompt).toHaveAccessibleName(new RegExp(`3 rows.*5 columns.*${frame.supply} tiles`, "i"));
    await expect(result).toHaveCount(0);
    await expect(product).toHaveValue("");
    await product.fill("15");
    if (index === 0) {
      await submit(page);
      await expect(page.locator('main input[type="radio"]:focus')).toHaveCount(1);
      expect(await receipts(page)).toEqual([]);
    }
    await choice(page, frame.fits).check();
    await submit(page);
    await expect(heading(page, "You got it!")).toBeVisible();
    await expect(result).toHaveRole("img");
    await expect(result).toHaveAccessibleName(
      new RegExp(`3 rows.*5 columns.*Tiles placed: ${frame.supply - frame.outside}\\..*Empty places: ${frame.gap}\\..*Tiles outside: ${frame.outside}\\.`, "i"));
    await expect(result.locator(".card-diagram-tile")).toHaveCount(frame.supply);
    await expect(result.locator(".card-diagram-cell")).toHaveCount(frame.gap);
    await expect(result.locator(".card-diagram-loose-tray")).toHaveCount(frame.outside);
    const saved = await receipts(page);
    expect(saved).toHaveLength(index + 1);
    expect(saved.filter(row => row.attempt.caseId === frame.caseId)).toEqual([expect.objectContaining({
      attempt: expect.objectContaining({ cardId: "C10", outcome: "independent" }),
    })]);
    if (index !== frames.length - 1) await button(page, "Try another").press("Enter");
  }
});

test("C13 accepts the reasoned both, neither, left and right decisions on fresh examples", async ({ page }) => {
  await openFirstAddedCase(page, "C13");
  const pictures = page.locator('[data-scene="digits"]');
  const cases = [
    { numerals: [342, 372], sums: [9, 12], option: "both", caseId: "G" },
    { numerals: [352, 362], sums: [10, 11], option: "neither", caseId: "H" },
    { numerals: [432, 442], sums: [9, 10], option: "left", caseId: "I" },
    { numerals: [542, 552], sums: [11, 12], option: "right", caseId: "J" },
  ];
  for (const [index, example] of cases.entries()) {
    await expect(pictures).toHaveCount(2);
    const radios = page.getByRole("main").getByRole("radio");
    await expect(radios).toHaveCount(4);
    await expect(page.getByRole("main").getByRole("radio", { checked: true })).toHaveCount(0);
    for (const [position, numeral] of example.numerals.entries()) {
      await expect(pictures.nth(position)).toHaveAccessibleName(new RegExp(`^${numeral}\\..*equals a blank\\.$`));
    }
    await expect(choice(page, example.option)).toHaveAccessibleName(/(?:group|divisib|multiple|digit)/i);
    await choice(page, example.option).check();
    await submit(page);
    await expect(heading(page, "You got it!")).toBeVisible();
    for (const [position, numeral] of example.numerals.entries()) {
      await expect(pictures.nth(position)).toHaveAccessibleName(new RegExp(`^${numeral}\\..*equals ${example.sums[position]}\\.$`));
    }
    const saved = await receipts(page);
    expect(saved).toHaveLength(index + 1);
    expect(saved.filter(row => row.attempt.caseId === example.caseId)).toEqual([expect.objectContaining({
      attempt: expect.objectContaining({ cardId: "C13", outcome: "independent" }),
    })]);
    if (index !== cases.length - 1) await button(page, "Try another").press("Enter");
  }
});

test("C05 preserves the original miss and shared help when the matching case changes language", async ({ page }) => {
  await page.goto("review/C05/");
  await page.locator("#text").fill("2");
  await submit(page);
  await expect(page.getByText("Did you count what is on one plate or what is outside?")).toBeVisible();
  await button(page, "Change language, English").click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("radio", { name: "Українська" }).press("Space");
  await dialog.getByRole("button", { name: "Apply" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "uk");
  await expect(page.locator("#text")).toHaveValue("");
  await page.locator("#text").fill("3");
  await page.locator("#check").click();
  await expect(heading(page, "Правильно з підказкою!")).toBeVisible();
  expect((await receipts(page)).map(r => r.decision.outcome).sort()).toEqual(["assisted", "miss"]);
});

for (const id of ["C10", "C13"]) {
  test(`${id} reaches a fresh G immediately after its new opening examples`, async ({ page }) => {
    await page.goto("review/" + id + "/");
    for (let i = 0; i < (id === "C10" ? 2 : 1); i++) {
      await page.locator("#hint").click();
      await page.locator("#reveal").click();
      await button(page, "Try another").press("Enter");
    }
    await expect(page.locator("main h1")).toContainText(id === "C10" ? "14 tiles" : "342 tickets");
    if (id === "C10") await page.locator("#text").fill("15");
    await choice(page, id === "C10" ? "no" : "both").check();
    await submit(page);
    await expect(heading(page, "You got it!")).toBeVisible();
    expect((await receipts(page)).map(r => [r.attempt.caseId, r.decision.outcome])).toEqual([["G", "independent"]]);
  });
}
