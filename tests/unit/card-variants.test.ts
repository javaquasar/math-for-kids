import { describe, expect, it } from "vitest";
import { editions, type Edition } from "../../src/content/editions";
import { contrasts } from "../../src/content/contrasts";
import type { Prompt, Solution } from "../../src/content/inventory-schema";
import type { Solution as SharingSolution } from "../../src/content/publication";
import { matchesWorkedScenes, caseAssistance, emptyReview, recordWorkedResult, reviewSkills, studyClock } from "../../src/learning/review";
import { checkSpelling, emptyDraft, grade, type Draft } from "../../src/learning/practice";
import { sharingTask } from "../../src/math/case-tasks";
import { reviewCase } from "../../src/review-catalog";

const release = editions();
const load = <T>(path: string): T => JSON.parse(release.steps[path]);
const locales = ["en", "uk", "ru"] as const;
const added = [..."KLMNOP"];
const edition = (locale: typeof locales[number]) => load<Edition>(release.resources[locale].path);

describe.each(locales)("added card cases in %s", locale => {
  const { workbook } = edition(locale);
  const cards = workbook.inventory.cards;
  const card = (id: string) => cards.find(item => item.id === id)!;
  const pick = (id: string, caseId: string) => {
    const item = card(id).cases.find(entry => entry.caseId === caseId)!;
    return { item, prompt: load<Prompt>(item.prompt.path), solution: load<Solution>(item.solution.path), clue: load<string>(item.clue.path) };
  };

  it("doubles the supply without moving a published position", () => {
    for (const item of cards) {
      const ids = item.id === "C04" ? workbook.prompts.map(p => p.identity.caseId as string) : item.cases.map(c => c.caseId);
      expect(ids.slice(-6), item.id).toEqual(added);
      expect(ids.length, item.id).toBeGreaterThanOrEqual(12);
    }
  });

  it("asks for the smallest number to remove or add without publishing it", () => {
    const answers = added.map(caseId => {
      const { prompt, solution, clue } = pick("C05", caseId);
      const [scene] = prompt.scenes;
      if (scene.kind !== "sharing") throw new Error("Expected loose oranges");
      const { outside: total, plates } = scene;
      const change = Array.from({ length: plates }, (_, n) => n);
      const task = sharingTask(caseId);
      const least = task === "left" ? total % plates
        : change.find(n => (task === "add" ? total + n : total - n) % plates === 0);
      expect(solution.answer, caseId).toBe(least);
      expect([prompt.question, clue, solution.reason].join(" ")).not.toMatch(/remainder|остач|остат/i);
      return solution.answer;
    });
    expect(answers).toEqual([2, 2, 4, 3, 0, 4]);
    expect(new Set(added.map(id => sharingTask(id)))).toEqual(new Set(["left", "remove", "add"]));
  });

  it("explains a remainder typed for a missing amount", () => {
    const { item, prompt, solution } = pick("C05", "P");
    const input = { eventId: "e", cardId: "C05", revision: 2, locale, caseId: "P", equivalenceId: item.equivalenceId,
      method: "number" as const, helped: false, exposed: false, prompt, solution, attempts: [] };
    expect(grade({ ...input, draft: { ...emptyDraft, text: "1" } })).toMatchObject({ attempt: { outcome: "miss" }, feedback: "addNotLeft" });
    expect(grade({ ...input, draft: { ...emptyDraft, text: "2" } })?.feedback).toBeUndefined();
    expect(grade({ ...input, draft: { ...emptyDraft, text: "4" } })?.attempt.outcome).toBe("independent");
  });

  it("does not let one option or position answer every added choice", () => {
    for (const item of cards.filter(entry => entry.method === "choice" && entry.id !== "C04")) {
      const results = added.map(caseId => {
        const { prompt, solution } = pick(item.id, caseId);
        return { answer: solution.answer, position: prompt.choices.findIndex(option => option.id === solution.answer) };
      });
      expect(new Set(results.map(r => r.answer)).size, item.id).toBeGreaterThan(1);
      expect(new Set(results.map(r => r.position)).size, item.id).toBeGreaterThan(1);
    }
    const sharing = workbook.prompts.slice(6).map(prompt => {
      const solution = load<SharingSolution>(prompt.solution.path);
      const { plates, outside } = solution.before.values;
      expect(solution.expectedOptionId).toBe(outside < plates ? "stop" : "round");
      expect(solution.after.values.each - solution.before.values.each).toBe(outside < plates ? 0 : 1);
      return [solution.expectedOptionId, prompt.choices.findIndex(c => c.id === solution.expectedOptionId)].join("/");
    });
    expect(sharing).toEqual(["stop/1", "round/0", "stop/0", "round/1", "round/0", "stop/1"]);
  });

  it("uses each numeral once across the Digits cards and never one explained in a lesson comparison", () => {
    const used = cards.filter(item => item.lesson === "digits").flatMap(item => item.cases.flatMap(entry =>
      load<Prompt>(entry.prompt.path).scenes.map(scene => scene.kind === "digits" ? Number(scene.numeral) : 0)));
    expect(new Set(used).size).toBe(used.length);
    const taught = new Set<number>([105, 115, ...contrasts.digits.flat(), ...contrasts.lastDigit.pair, ...contrasts.lastDigit.candidates]);
    expect(used.filter(value => taught.has(value))).toEqual([]);
  });

  it("asks which oranges are outside the remainder in half of the added C01 cases", () => {
    expect(added.map(caseId => pick("C01", caseId).solution.answer))
      .toEqual(["loose", "plates", "loose", "plates", "loose", "plates"]);
  });

  it("keeps a worked view from supplying a later calculation unless the review records it", () => {
    const clock = studyClock("2026-12-23T10:00:00Z", "UTC");
    const targets: { id: string; caseId: string; key: string }[] = [];
    for (const id of ["C03", "C05"]) for (const item of card(id).cases) {
      const [scene] = load<Prompt>(item.prompt.path).scenes;
      if (scene.kind !== "sharing") throw new Error("Expected sharing");
      targets.push({ id, caseId: item.caseId, key: `${scene.plates * scene.each + scene.outside}/${scene.plates}` });
    }
    for (const item of card("C10").cases) {
      const [scene] = load<Prompt>(item.prompt.path).scenes;
      if (scene.kind !== "frame") throw new Error("Expected frame");
      targets.push({ id: "C10", caseId: item.caseId, key: ["tray", scene.supply, ...[scene.rows, scene.columns].sort()].join("/") });
    }
    let recorded = 0;
    for (const source of cards) {
      const count = source.id === "C04" ? workbook.prompts.length : source.cases.length;
      for (let index = 0; index < count; index++) {
        const item = reviewCase(source, index, workbook);
        const shown: string[] = [];
        const scenes: unknown[] = [];
        if (source.id === "C04") {
          const { after } = load<SharingSolution>(workbook.prompts[index].solution.path);
          shown.push(after.values.total + "/" + after.values.plates);
          scenes.push({ ...after.values, kind: "sharing" });
        } else for (const scene of load<Solution>(source.cases[index].solution.path).scenes) {
          scenes.push(scene);
          if (scene.kind === "sharing") shown.push(`${scene.plates * scene.each + scene.outside}/${scene.plates}`);
          if (scene.kind === "array") {
            const total = scene.rows * scene.columns + scene.spare;
            if (source.id === "C07") shown.push(total + "/" + scene.columns);
            shown.push(["tray", total, ...[scene.rows, scene.columns].sort()].join("/"));
          }
          if (scene.kind === "fact") shown.push(["tray", scene.product, ...[scene.left, scene.right].sort()].join("/"));
        }
        expect(matchesWorkedScenes(item.equivalenceId, scenes), item.equivalenceId).toBe(true);
        const review = recordWorkedResult(emptyReview(), { case: item, clock });
        for (const target of targets.filter(t => t.id !== source.id && shown.includes(t.key))) {
          const index = card(target.id).cases.findIndex(c => c.caseId === target.caseId);
          expect(caseAssistance(review, reviewCase(card(target.id), index, workbook)).exposed,
            item.equivalenceId + " supplies " + target.id + "-" + target.caseId).toBe(true);
          recorded++;
        }
      }
    }
    expect(recorded).toBeGreaterThan(20);
    expect(Object.keys(reviewSkills)).toHaveLength(15);
  });
});

describe("one-letter spelling slips", () => {
  const forms = { en: ["remainder"], uk: ["остача", "остача від ділення"], ru: ["остаток", "остаток от деления"] } as const;
  const check = (text: string, locale: typeof locales[number], answer: readonly string[] = forms[locale]) =>
    checkSpelling("term", { ...emptyDraft, text } satisfies Draft, [...answer] as [string, ...string[]], locale);
  const slip = { field: "text", message: "checkSpelling" };

  it.each([
    ["ru", "астаток"], ["ru", "остатак"], ["ru", "остаок"], ["ru", "осттаток"], ["ru", "отсаток"], ["ru", " Остатек. "], ["ru", "остаток от диления"],
    ["uk", "остачя"], ["uk", "отача"], ["en", "remaindr"], ["en", "remiander"], ["en", "Remainders"],
  ] as const)("asks to check %s %s", (locale, text) => expect(check(text, locale)).toEqual(slip));

  it("accepts exact forms and leaves other words to grading", () => {
    for (const locale of locales) for (const form of forms[locale]) expect(check(form.toUpperCase() + ".", locale)).toBeNull();
    for (const text of ["частное", "делитель", "остатки", "остов", "о", ""]) expect(check(text, "ru")).toBeNull();
    expect(check("остаток", "uk")).toBeNull();
    expect(check("divisor", "en")).toBeNull();
    expect(check("sum of digit", "en", ["digit sum", "sum of digits"])).toEqual(slip);
  });

  it("applies only to typed words", () => {
    expect(checkSpelling("number", { ...emptyDraft, text: "12" }, 13, "en")).toBeNull();
    expect(checkSpelling("choice", { ...emptyDraft, choice: "lose" }, "loose", "en")).toBeNull();
  });
});
