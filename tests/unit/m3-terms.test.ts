import { describe, expect, it } from "vitest";
import { editions, type Edition } from "../../src/content/editions";
import type { Prompt, Solution } from "../../src/content/inventory-schema";
import { emptyDraft, grade, validateDraft } from "../../src/learning/practice";

const { steps, resources } = editions();

describe.each(["en", "uk", "ru"] as const)("term recall in %s", locale => {
  const { workbook }: Edition = JSON.parse(steps[resources[locale].path]);
  const foreign = { C06: "remainder", C11: "factor", C15: "digit sum" };
  const other = { C06: "остача", C11: "множник", C15: "сума цифр" };

  for (const id of ["C06", "C11", "C15"] as const) {
    const card = workbook.inventory.cards.find(value => value.id === id)!;
    for (const item of card.cases) {
      it(id + " " + item.caseId + " protects input format and scores only local forms", () => {
        const prompt: Prompt = JSON.parse(steps[item.prompt.path]);
        const solution: Solution = JSON.parse(steps[item.solution.path]);
        const forms = solution.answer;
        if (!Array.isArray(forms) || !forms.length || !forms.every(form => typeof form === "string")) {
          throw new Error("Missing local forms");
        }
        const check = (text: string, helped = false) => grade({
          cardId: id, locale, method: "term", revision: card.revision, eventId: "local", ...item,
          draft: { ...emptyDraft, text }, prompt, solution, attempts: [], exposed: false, helped,
        });
        for (const text of ["", "  ", "0", "2", "2.", " 12 300 ", "3.5", "0,25", "−1", "+2", "１２", "٣", "8".repeat(400)]) {
          expect(validateDraft("term", { ...emptyDraft, text }, prompt)).toEqual({
            field: "text", message: "Type a word or phrase.",
          });
          expect(check(text)).toBeNull();
        }
        for (const form of forms as string[]) {
          const typed = "  " + form.toLocaleUpperCase(locale).replaceAll(" ", " \t ") + ".  ";
          expect(check(form)?.attempt.outcome).toBe("independent");
          expect(check(typed)?.attempt).toMatchObject({ locale, scope: "language", outcome: "independent" });
          expect(check(typed, true)?.attempt.outcome).toBe("assisted");
          for (const ending of ["..", "…", "!", ",", "?", ". .", " 2"]) {
            expect(check(form + ending)?.attempt.outcome).toBe("miss");
          }
        }
        for (const text of [locale === "en" ? other[id] : foreign[id], "unrelated", "1e2", "0x10"]) {
          expect(check(text)?.attempt.outcome).toBe("miss");
        }
      });
    }
  }
});
