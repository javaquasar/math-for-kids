import {
  terminologyDivisionReading, terminologyOperands, terminologyTerm, type ProtectedTerminology,
} from "../content/terminology";
import type { Locale } from "../content/publication";
import { operationIds, type RoleSlot } from "../math/operations-guide";
import {
  terminologyEquation, terminologySlots, type ArithmeticToken, type TerminologyFamily,
} from "../math/terminology";

export { terminologyScopeLabel } from "../content/terminology";

export const terminologyScopes = ["mixed", ...operationIds] as const;
export type TerminologyScope = typeof terminologyScopes[number];

type Target = { family: TerminologyFamily; slot: RoleSlot };
type TerminologyMode = "name" | "number";

export type TerminologyQuestion = Target & {
  id: string;
  mode: TerminologyMode;
  equation: readonly ArithmeticToken[];
};

export type TerminologyRound = {
  scope: TerminologyScope;
  sequence: number;
  questions: readonly TerminologyQuestion[];
};

const ordinaryRoles = ["first", "second", "result"] as const;
// Every three consecutive pairs cover all four operations. Swapping the two
// questions in each pair on the next pass gives every role both formats.
const mixedPairs: readonly (readonly [Target, Target])[] = [
  [{ family: "addition", slot: "first" }, { family: "multiplication", slot: "result" }],
  [{ family: "exact-division", slot: "first" }, { family: "subtraction", slot: "second" }],
  [{ family: "division-with-remainder", slot: "remainder" }, { family: "multiplication", slot: "second" }],
  [{ family: "addition", slot: "result" }, { family: "exact-division", slot: "second" }],
  [{ family: "division-with-remainder", slot: "result" }, { family: "subtraction", slot: "first" }],
  [{ family: "exact-division", slot: "result" }, { family: "multiplication", slot: "first" }],
  [{ family: "addition", slot: "second" }, { family: "division-with-remainder", slot: "first" }],
  [{ family: "division-with-remainder", slot: "second" }, { family: "subtraction", slot: "result" }],
];
const mixedTargets = mixedPairs.flat();
const alternateMixed = mixedPairs.flatMap(([first, second]) => [second, first]);

function roundTargets(scope: TerminologyScope): readonly Target[] {
  if (scope === "mixed") return mixedTargets;
  if (scope === "division") {
    const divisions: Target[] = ordinaryRoles.flatMap(slot => [
      { family: "exact-division", slot },
      { family: "division-with-remainder", slot },
    ]);
    return [...divisions, { family: "division-with-remainder", slot: "remainder" }];
  }
  return terminologySlots[scope].map(slot => ({ family: scope, slot }));
}

export function createTerminologyRound(scope: TerminologyScope, previousRound?: TerminologyRound): TerminologyRound {
  const sequence = previousRound?.scope === scope ? previousRound.sequence + 1 : 0;
  const targets = roundTargets(scope);
  const length = scope === "division" ? targets.length : 6;
  const questions = Array.from({ length }, (_, index): TerminologyQuestion => {
    const position = sequence * length + index;
    const pass = Math.floor(position / targets.length);
    const order = scope === "mixed" && pass % 2 === 1 ? alternateMixed : targets;
    const target = order[position % order.length];
    const mode = position % 2 === 0 ? "name" : "number";
    const operands = terminologyOperands[target.family];
    const [first, second] = operands[position % operands.length];
    return { ...target, id: `terminology-v2/${scope}-${position}`, mode, equation: terminologyEquation(target.family, first, second) };
  });
  return { scope, sequence, questions };
}

type QuestionToken = Extract<ArithmeticToken, { kind: "number" }> & { highlighted: boolean }
  | Extract<ArithmeticToken, { kind: "symbol" }>;
type QuestionView = {
  equation: readonly QuestionToken[];
  context?: string;
  protectedWords: readonly ProtectedTerminology[];
} & ({ mode: "name" } | { mode: "number"; term: string });

export function terminologyQuestionView(question: TerminologyQuestion, locale: Locale): QuestionView {
  const { family, slot, mode } = question;
  const equation = question.equation.map(token => token.kind === "number"
    ? { ...token, highlighted: mode === "name" && token.slot === slot }
    : token);
  const context = family === "division-with-remainder" ? terminologyDivisionReading[locale] : undefined;
  if (mode === "name") return { mode, equation, context, protectedWords: [] };
  const { term, protectedWords } = terminologyTerm(family, slot, locale);
  return { mode, equation, context, term, protectedWords };
}

function normalizeTerm(value: string, locale: Locale) {
  return value
    .normalize("NFC")
    .toLocaleLowerCase(locale)
    .replace(/[’‘ʼ]/gu, "'")
    .replace(/(?<=[\p{L}\p{N}])\s*\p{Dash_Punctuation}\s*(?=[\p{L}\p{N}])/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();
}

export function checkTerminologyAnswer(question: TerminologyQuestion, locale: Locale, answer: string) {
  if (question.mode === "number") {
    if (!answer.trim()) return "blank";
    return answer === question.slot ? "correct" : "retry";
  }
  const normalized = normalizeTerm(answer, locale);
  const word = normalized.endsWith(".") ? normalized.slice(0, -1).trimEnd() : normalized;
  if (!word || /^[+-]?\p{Nd}+(?:[.,]\p{Nd}+)?$/u.test(word)) return "blank";
  const { term, aliases } = terminologyTerm(question.family, question.slot, locale);
  return [term, ...aliases].some(form => normalizeTerm(form, locale) === word) ? "correct" : "retry";
}

export function terminologyClue(question: TerminologyQuestion, locale: Locale) {
  const { description } = terminologyTerm(question.family, question.slot, locale);
  return { text: description, protectedWords: [] as readonly ProtectedTerminology[] };
}

export function terminologyFeedback(question: TerminologyQuestion, locale: Locale) {
  const { family, slot } = question;
  const { term, description, protectedWords } = terminologyTerm(family, slot, locale);
  const target = question.equation.find((token): token is Extract<ArithmeticToken, { kind: "number" }> =>
    token.kind === "number" && token.slot === slot);
  if (!target) throw new Error("The requested practice number is missing");
  const { value } = target;
  const name = term.toLocaleLowerCase(locale);
  const match = locale === "en" ? `${value} is the ${name}.` : `${value} — ${name}.`;
  return { text: `${match} ${description}`, term, value, slot, protectedWords };
}
