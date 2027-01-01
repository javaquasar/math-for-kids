import type { Locale } from "./publication";

export const libraryTopics = [
  "patterns", "numbers", "divisibility", "counting", "logic", "geometry", "games", "motion",
] as const;
export type LibraryTopic = typeof libraryTopics[number];
export const libraryLevels = [1, 2, 3] as const;
export type LibraryLevel = typeof libraryLevels[number];

export const libraryHintLevels = [1, 2, 3] as const;
export type LibraryHintLevel = typeof libraryHintLevels[number];

export type LibraryFigure = { kind: "grid" | "diagram"; rows: string[]; alt: string };
export const libraryVariantNumbers = [1, 2] as const;
export type LibraryVariantNumber = typeof libraryVariantNumbers[number];
export type LibraryVariant = {
  key: string;
  question: string;
  answer: number;
  solution: [string, string, string];
  figure?: LibraryFigure;
};
export type LibraryVariants = [LibraryVariant, LibraryVariant];
type LibraryFirstStepMethod = { key: string; title: string; start: string; why: string; benefit: string };
export type LibraryFirstStepPlan = { methods: [LibraryFirstStepMethod, LibraryFirstStepMethod]; ownWhy: string };
type LibraryWorkedStep = { key: string; prompt: string; explanation: string };
export type LibraryWorkedReasoningPlan = {
  steps: [LibraryWorkedStep, LibraryWorkedStep];
  final: { key: string; prompt: string; bridge?: string };
};

export function isLibraryArgumentWalkthrough(id: string) {
  return id === "M022" || id === "M075" || id === "M118";
}

export type LibraryProblem = {
  id: string;
  topic: LibraryTopic;
  level: LibraryLevel;
  answer: number | boolean;
  question: string;
  hint: string;
  hints?: [string, string, string];
  mistakeFeedback?: { value: number; text: string };
  workedReasoning?: LibraryWorkedReasoningPlan;
  variants?: LibraryVariants;
  firstSteps?: LibraryFirstStepPlan;
  solution: string;
  figure?: LibraryFigure;
};
export type LibraryEdition = { locale: Locale; problems: LibraryProblem[] };
