import type { Workbook } from "./content/publication";
import { reviewSkills, type ReviewCase } from "./learning/review";
import { disclosed } from "./learning/model-exposure";
import type { Profile } from "./storage/learner";

type Card = Workbook["inventory"]["cards"][number];
const words = ["C01", "C06", "C08", "C11", "C15"];
// Draft keys use the canonical inventory index. Only the presentation order changes.
export function practiceOrder(card: Card) {
  const order = card.cases.map((_, index) => index);
  if (["C01", "C07", "C09", "C10"].includes(card.id) && order.length >= 4) {
    [order[2], order[3]] = [order[3], order[2]];
  }
  return order;
}

export function nextPracticeIndex(card: Card, index: number, version?: number) {
  // Finish the old C → D → E path for a W14 draft already on C or D.
  if (!version && (index === 2 || index === 3)) return index + 1;
  const order = practiceOrder(card);
  return order[order.indexOf(index) + 1];
}

// The ticket prompts, hints and reasons describe adding digits without naming a recall term.
function isTransfer(card: Card, index: number) {
  return card.id === "C13" && ["G", "H", "I", "J"].includes(card.cases[index]?.caseId);
}

export function hintTerms(card: Card, index: number) {
  if (card.id !== "C13" || isTransfer(card, index)) return [];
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
      locale !== "en" && ["C13", "C14"].includes(id) && !isTransfer(card, index) ? ["C15"] : [],
    available: true, order: Number(id.slice(1)) * 100 + (identity ? index : practiceOrder(card).indexOf(index)) };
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
