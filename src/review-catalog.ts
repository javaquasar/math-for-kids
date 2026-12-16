import type { Workbook } from "./content/publication";
import { reviewSkills, type ReviewCase } from "./learning/review";
import { disclosed } from "./learning/model-exposure";
import type { Profile } from "./storage/learner";

type Card = Workbook["inventory"]["cards"][number];
const words = ["C01", "C06", "C08", "C11", "C15"];
export function hintTerms(card: Card, index: number) {
  if (card.id !== "C13") return [];
  if (card.locale === "en") return index === 1 ? ["C15"] : [];
  return index === 1 ? ["C15", "C06"] : ["C06"];
}

export function reviewCase(card: Card, index: number, book: Workbook): ReviewCase {
  const { id, locale, revision, lesson } = card;
  const identity = id === "C04" ? book.prompts[index].identity : undefined;
  const { equivalenceId, caseId } = identity ?? card.cases[index];
  return { cardId: id, locale, revision, topic: lesson, equivalenceId, caseId,
    checkId: identity?.checkId ?? id + "-check",
    skillId: reviewSkills[id as keyof typeof reviewSkills],
    scope: words.includes(id) ? "language" : "mathematics",
    recallTerm: card.method === "term" ? id : undefined,
    suppliesTerms: id === "C01" ? ["C06"] : ["C08", "C09"].includes(id) ? ["C11"] :
      locale !== "en" && ["C13", "C14"].includes(id) ? ["C15"] : [],
    available: true, order: Number(id.slice(1)) * 100 + index };
}

export function catalog(book: Workbook, profile: Profile) {
  const { slices } = profile;
  const division = slices.division as { seen: Set<string> } | undefined;
  const words = slices.words as Record<string, Set<string>> | undefined;
  return book.inventory.cards.flatMap(card =>
    (card.id === "C04" ? book.prompts : card.cases).map((_, index) => {
      const item = reviewCase(card, index, book);
      const example = card.cases[index];
      const seen = item.scope === "language" ? words?.[card.locale] : slices.seen as Set<string> | undefined;
      const shown = example?.distribution ? division?.seen.has(example.distribution) :
        seen && disclosed(example?.modelKeys, seen);
      return shown ? { ...item, explored: true } : item;
    }));
}
