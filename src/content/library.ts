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
export type LibraryProblem = {
  id: string;
  topic: LibraryTopic;
  level: LibraryLevel;
  answer: number | boolean;
  question: string;
  hint: string;
  hints?: [string, string, string];
  mistakeFeedback?: { value: number; text: string };
  solution: string;
  figure?: LibraryFigure;
};
export type LibraryEdition = { locale: Locale; problems: LibraryProblem[] };
