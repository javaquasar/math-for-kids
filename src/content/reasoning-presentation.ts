import { reasonCase, type ReasonMode } from "./reasoning";
import { methodOptions } from "./reasoning-methods";
import { completionReasons } from "./reasoning-completions";
import type { Locale } from "./publication";

export const reasoningVersion = 2;

// Each order maps a visible slot to the stable semantic index used by the grader.
const methodOrders = [
  [0, 2, 1], [2, 0, 1], [1, 0, 2], [2, 1, 0], [1, 2, 0], [0, 1, 2],
] as const;
const reasonOrders = [
  [2, 1, 0], [1, 2, 0], [0, 1, 2], [0, 2, 1], [2, 1, 0], [1, 0, 2],
] as const;

type Presentation = ReturnType<typeof reasonCase> & {
  choiceOrder: readonly number[];
  reasonOrder: readonly number[];
};

export function reasonPresentation(mode: ReasonMode, index: number, locale: Locale, version?: typeof reasoningVersion): Presentation {
  const historical = reasonCase(mode, index, locale);
  if (version === reasoningVersion && mode === "method") {
    return { ...historical, ...methodOptions(index, locale), choiceOrder: methodOrders[index], reasonOrder: reasonOrders[index] };
  }
  const reasons = version === reasoningVersion && mode === "complete" ? completionReasons(index, locale) : historical.reasons;
  return { ...historical, reasons, choiceOrder: historical.lines.map((_, option) => option), reasonOrder: reasons.map((_, option) => option) };
}
