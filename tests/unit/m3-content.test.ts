import { expect, test } from "vitest";
import { editions, type Edition } from "../../src/content/editions";
import type { Prompt, Solution } from "../../src/content/inventory-schema";
import type { Resource } from "../../src/content/read-step";
import { progressMessages } from "../../src/progress-messages";

const release = editions();
const locales = ["en", "uk", "ru"] as const;
type Locale = typeof locales[number];

function read<T>({ path }: Resource): T {
  return JSON.parse(release.steps[path]) as T;
}

function view(locale: Locale) {
  const { workbook, messages } = read<Edition>(release.resources[locale]);
  const card = (id: string) => workbook.inventory.cards.find(card => card.id === id)!;
  return { card, messages };
}

const words = {
  en: {
    round: "one orange to each plate in every full round", each: "Each plate has three oranges",
    rule: "no empty places and no spare tiles", legend: "Every place must have one tile, and none may be left over.",
    full: "Every place has one tile", noneOutside: "No tiles are left outside.",
    eachClass: "For each class, decide", name: "What do we call each number we multiply?",
    hint: "Look at the plus signs", ordinalWords: /first word|second word/i,
  },
  uk: {
    round: "За кожне повне коло поклади по одному апельсину на кожну тарілку", each: "На кожній тарілці буде по три апельсини",
    rule: "ні порожніх місць, ні зайвих плиток", legend: "На кожному місці має бути по одній плитці, і зайвих плиток не має залишитися.",
    full: "На кожному місці є плитка", noneOutside: "Поза рамкою плиток немає.",
    eachClass: "Для кожного класу виріши", name: "Як називається кожне з чисел, які ми перемножуємо?",
    hint: "Подивись на знаки «плюс»", ordinalWords: /перше слово|друге слово/i,
  },
  ru: {
    round: "За каждый полный круг положи по одному апельсину на каждую тарелку", each: "На каждой тарелке будет по три апельсина",
    rule: "ни пустых мест, ни лишних плиток", legend: "На каждом месте должна быть одна плитка, и лишних плиток остаться не должно.",
    full: "На каждом месте есть плитка", noneOutside: "За рамкой плиток нет.",
    eachClass: "Для каждого класса реши", name: "Как называется каждое из чисел, которые мы перемножаем?",
    hint: "Посмотри на знаки «плюс»", ordinalWords: /первое слово|второе слово/i,
  },
} as const;

test.each(locales)("%s C05 distinguishes one-per-plate rounds from the final plate count", locale => {
  const { card } = view(locale);
  const c05 = card("C05");
  const second = c05.cases.find(item => item.caseId === "B")!;
  expect(read<string>(second.clue)).toContain(words[locale].round);
  const result = read<Solution>(second.solution);
  expect(result.reason).toContain(words[locale].each);
  expect(result.answer).toBe(0);
  expect(result.equation).toBe("12 = 4 × 3 + 0");
  expect(c05.revision).toBe(2);
});

test.each(locales)("%s C10 defines exact fill throughout the bank", locale => {
  const { card, messages } = view(locale);
  const c10 = card("C10");
  expect(messages["Does it fit exactly?"]).toContain(words[locale].legend);
  for (const item of c10.cases) {
    expect(read<string>(item.clue), item.caseId).toContain(words[locale].rule);
  }
  for (const caseId of ["C", "D", "E", "F", "H", "I"]) {
    const item = c10.cases.find(item => item.caseId === caseId)!;
    expect(read<Solution>(item.solution).reason, caseId).toContain(words[locale].full);
  }
  const short = c10.cases.find(item => item.caseId === "G")!;
  expect(read<Solution>(short.solution).reason).toContain(words[locale].noneOutside);
  expect(c10.revision).toBe(2);
});

test.each(locales)("%s C13 asks for a decision for each class with the same four keys", locale => {
  const { card } = view(locale);
  const c13 = card("C13");
  const tickets = c13.cases.filter(item => ["G", "H", "I", "J"].includes(item.caseId));
  expect(tickets.map(item => read<Solution>(item.solution).answer)).toEqual(["both", "neither", "left", "right"]);
  for (const item of tickets) expect(read<Prompt>(item.prompt).question).toContain(words[locale].eachClass);
  expect(c13.revision).toBe(2);
});

test.each(locales)("%s C11 and C15 stay answer-neutral in their revised naming cues", locale => {
  const { card, messages } = view(locale);
  const c11 = card("C11");
  const c15 = card("C15");
  expect(c11.label).toBe(words[locale].name);
  expect(progressMessages[locale].skillC11).toBe(c11.label);
  for (const item of c15.cases) {
    const clue = read<string>(item.clue);
    if (["A", "C", "E"].includes(item.caseId)) expect(clue).toContain(words[locale].hint);
    expect(clue).not.toMatch(words[locale].ordinalWords);
    for (const form of read<Solution>(item.solution).answer as string[]) {
      expect(clue.toLocaleLowerCase(locale)).not.toContain(form);
    }
  }
  expect(messages).not.toHaveProperty("The number is shown. What is its name?");
  expect(messages).toHaveProperty("Type a word or phrase.");
  expect(c11.revision).toBe(3);
  expect(c15.revision).toBe(2);
  expect(card("C06").revision).toBe(1);
});
