import { expect, type Page } from "@playwright/test";

const recallTerms = {
  en: /\b(?:remainders?|factors?|digit sums?|sums? of (?:the )?digits)\b/i,
  uk: /остач[а-яіїє]*|множник[а-яіїє]*|сум[а-яіїє]* цифр/i,
  ru: /остат(?:ок|к[а-я]*)|множител[а-я]*|сумм[а-я]* цифр/i,
};

export async function inspectStudy(page: Page, locale: keyof typeof recallTerms) {
  const panel = page.locator(".dv");
  const reading = [await panel.innerText(), await panel.ariaSnapshot()].join("\n");
  expect(reading).not.toMatch(recallTerms[locale]);
  expect(reading).not.toMatch(/undefined|NaN|\{\d+\}/);
  const issues = await panel.evaluate(el => {
    const small = [...el.querySelectorAll("button, a, input, select, summary")].filter(control => {
      const { width, height } = control.getBoundingClientRect();
      return width && height && (width < 44 || height < 44);
    }).map(control => control.id || control.className);
    return { small, overflow: document.documentElement.scrollWidth > innerWidth };
  });
  expect(issues).toEqual({ small: [], overflow: false });
}

// Compare the complete stored record, including the workbook, the term queues,
// all skill schedules and the evidence from which awards are derived.
export async function studySnapshot(page: Page) {
  await expect(page.locator('[data-save-state="ready"]')).toBeVisible();
  return page.evaluate(() => new Promise<unknown[]>((resolve, reject) => {
    const request = indexedDB.open("math-for-kids");
    request.onerror = () => reject(request.error);
    request.onupgradeneeded = () => request.transaction?.abort();
    request.onsuccess = () => {
      const db = request.result;
      const names = ["state", "attempts", "pending"];
      const tx = db.transaction(names);
      const data = names.map(name => tx.objectStore(name).getAll());
      tx.oncomplete = () => { db.close(); resolve(data.map(entry => entry.result)); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  }));
}
