import type { Workbook } from "./content/publication";
import { caseAssistance, reviewSkills, type ReviewCase } from "./learning/review";
import { disclosed, sawGroups } from "./learning/model-exposure";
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

// Resolve the same worked model views for the queue, lab invitation and final check.
export function practiceCase(card: Card, index: number, book: Workbook, profile: Profile): ReviewCase {
  const item = reviewCase(card, index, book);
  const example = card.cases[index];
  const { slices } = profile;
  const division = slices.division as { seen: Set<string> } | undefined;
  const wordViews = slices.words as Record<string, Set<string>> | undefined;
  const seen = item.scope === "language" ? wordViews?.[card.locale] : slices.seen as Set<string> | undefined;
  const shown = card.id === "C03" ? sawGroups(example.modelKeys, division?.seen) :
    example?.distribution ? division?.seen.has(example.distribution) :
    seen && disclosed(example?.modelKeys, seen);
  return shown ? { ...item, explored: true } : item;
}

export function catalog(book: Workbook, profile: Profile) {
  return book.inventory.cards.flatMap(card =>
    (card.id === "C04" ? book.prompts : card.cases).map((_, index) => practiceCase(card, index, book, profile)));
}

// Only the three lab destinations use this entry policy. A link never reserves a new round slot.
export function labEntry(card: Card, book: Workbook, profile: Profile, current?: number) {
  if (current !== undefined) return { index: current, mode: "resume" } as const;
  const active = profile.review.round?.active?.choice.case;
  if (active?.cardId === card.id) {
    const index = card.cases.findIndex(c => c.equivalenceId === active.equivalenceId);
    if (index >= 0) return { index, mode: "resume" } as const;
  }
  const index = practiceOrder(card).find(i =>
    caseAssistance(profile.review, practiceCase(card, i, book, profile)).fresh);
  return index === undefined ? { index: 0, mode: "supported" } as const : { index, mode: "fresh" } as const;
}
