import { sharingTask } from "../math/case-tasks";
import { completeSharing } from "../math/sharing";
import type { Method, Answer, Solution, Prompt } from "../content/inventory-schema";

export type Draft = { text: string; choice: string; first: string; second: string };
export const emptyDraft: Draft = { text: "", choice: "", first: "", second: "" };

type Validation = { field: keyof Draft; message: string };
type Outcome = "independent" | "assisted" | "correction" | "miss";

type Submission = {
  eventId: string;
  cardId: string;
  revision: number;
  locale: "en" | "uk" | "ru";
  caseId: string;
  equivalenceId: string;
  method: Method;
  helped: boolean;
  exposed: boolean;
};

export type Attempt = Submission & {
  checkId: string;
  skillId: string;
  scope: Solution["scope"];
  outcome: Outcome;
};

type GradeInput = Submission & {
  draft: Draft;
  prompt: Prompt;
  solution: Solution;
  attempts: Attempt[];
};

function isWhole(value: number) {
  return Number.isSafeInteger(value) && value >= 0;
}

function isOption(prompt: Prompt, id: string) {
  return id !== "" && prompt.choices.some((choice) => choice.id === id);
}

function isFitOption(prompt: Prompt, id: string) {
  return (id === "yes" || id === "no") && isOption(prompt, id);
}

// A learner may count the objects first. Ask for the name without grading a number.
const numeral = /^[+−-]?(?:\p{Nd}+(?:[.,]\p{Nd}*)?|[.,]\p{Nd}+)$/u;

export function validateDraft(method: Method, draft: Draft, prompt: Prompt): Validation | null {
  const text = draft.text.trim();
  switch (method) {
    case "choice":
      return isOption(prompt, draft.choice) ? null : { field: "choice", message: "Choose an answer first." };
    case "term":
      return !text || numeral.test(text.replace(/\s+/g, ""))
        ? { field: "text", message: "Type a word or phrase." } : null;
    case "pair":
      if (!/^[1-6]$/.test(draft.first)) return { field: "first", message: "Choose the first side length." };
      if (!/^[1-6]$/.test(draft.second)) return { field: "second", message: "Choose the second side length." };
      return null;
    case "number":
    case "combined":
      if (!text) return { field: "text", message: "Enter a whole number first." };
      if (!/^\d+$/.test(text) || !isWhole(Number(text))) {
        return { field: "text", message: "Enter a whole number using digits." };
      }
      if (method === "combined" && !isFitOption(prompt, draft.choice)) {
        return { field: "choice", message: "Choose whether the tiles fit." };
      }
      return null;
  }
}

type Evaluation = { correct: boolean; feedback?: string };

function normalizeTerm(value: string, locale: Submission["locale"]) {
  return value.trim().replace(/\s+/g, " ").toLocaleLowerCase(locale);
}

// Only a single sentence-ending full stop is optional. Leave the reviewed forms intact.
function typedTerm(text: string, locale: Submission["locale"]) {
  const response = normalizeTerm(text, locale);
  return response.endsWith(".") ? response.slice(0, -1).trimEnd() : response;
}

// One letter is missing, extra or wrong, or two neighbours are swapped.
function oneLetterAway(typed: string, form: string) {
  const a = [...typed];
  const b = [...form];
  if (typed === form || Math.abs(a.length - b.length) > 1) return false;
  let start = 0;
  while (start < Math.min(a.length, b.length) && a[start] === b[start]) start++;
  const rest = (word: string[], from: number) => word.slice(from).join("");
  if (a.length > b.length) return rest(a, start + 1) === rest(b, start);
  if (a.length < b.length) return rest(a, start) === rest(b, start + 1);
  return rest(a, start + 1) === rest(b, start + 1) ||
    (a[start] === b[start + 1] && a[start + 1] === b[start] && rest(a, start + 2) === rest(b, start + 2));
}

// A near spelling returns to the field without an attempt. The learner still has to write the reviewed form.
export function checkSpelling(method: Method, draft: Draft, answer: Answer, locale: Submission["locale"]): Validation | null {
  if (method !== "term" || !Array.isArray(answer)) return null;
  const word = typedTerm(draft.text, locale);
  const forms = answer.map(form => normalizeTerm(String(form), locale));
  return !forms.includes(word) && forms.some(form => oneLetterAway(word, form))
    ? { field: "text", message: "checkSpelling" } : null;
}

function evaluate({ cardId, caseId, method, draft, locale, prompt }: GradeInput, answer: Answer): Evaluation | null {
  switch (method) {
    case "choice":
      return typeof answer === "string" && isOption(prompt, answer) ? { correct: draft.choice === answer } : null;
    case "number": {
      if (typeof answer !== "number" || !isWhole(answer)) return null;
      const response = Number(draft.text);
      if (response === answer) return { correct: true };
      const scene = prompt.scenes[0];
      if (cardId === "C05" && scene?.kind === "sharing" && scene.each === 0) {
        const { each, outside } = completeSharing({ ...scene, total: scene.outside });
        const task = sharingTask(caseId);
        if (task === "add" && response === outside) return { correct: false, feedback: "addNotLeft" };
        if (task === "left" && response === each) return { correct: false, feedback: "comparePlate" };
      }
      return { correct: false };
    }
    case "term": {
      if (!Array.isArray(answer) || !answer.length || !answer.every((form) => typeof form === "string")) return null;
      const forms = answer.map((form) => normalizeTerm(form, locale));
      if (forms.includes("")) return null;
      return { correct: forms.includes(typedTerm(draft.text, locale)) };
    }
    case "pair": {
      if (!Array.isArray(answer) || answer.length !== 2 ||
          !answer.every((value) => typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 6)) {
        return null;
      }
      const first = Number(draft.first);
      const second = Number(draft.second);
      const [left, right] = answer;
      return { correct: (first === left && second === right) || (first === right && second === left) };
    }
    case "combined": {
      if (!answer || typeof answer !== "object" || !("product" in answer) ||
          !isWhole(answer.product) || !isFitOption(prompt, answer.optionId)) return null;
      const product = Number(draft.text) === answer.product;
      const fit = draft.choice === answer.optionId;
      if (product && !fit) return { correct: false, feedback: "Your product is right. Compare it with the tiles available." };
      if (!product && fit) return { correct: false, feedback: "Your fit decision is right. Count the places in the frame again." };
      return { correct: product && fit };
    }
  }
}

export function grade(input: GradeInput): { attempt: Attempt; feedback?: string } | null {
  const { eventId, cardId, revision, locale, caseId, equivalenceId, method, draft, prompt, solution, attempts } = input;
  if (!eventId.trim() || attempts.some((attempt) => attempt.eventId === eventId) || validateDraft(method, draft, prompt)) {
    return null;
  }
  const evaluation = evaluate(input, solution.answer);
  if (!evaluation) return null;

  const { scope, checkId, skillId } = solution;
  const earlier = attempts.filter((attempt) =>
    attempt.skillId === skillId && attempt.equivalenceId === equivalenceId && attempt.scope === scope &&
    (scope === "mathematics" || attempt.locale === locale),
  );
  const helped = input.helped || earlier.some((attempt) => attempt.helped);
  const exposed = input.exposed || earlier.some((attempt) => attempt.exposed);
  let outcome: Outcome;
  if (!evaluation.correct) outcome = "miss";
  else if (helped || exposed) outcome = "assisted";
  else if (earlier.length) outcome = "correction";
  else outcome = "independent";

  const attempt = {
    eventId, cardId, revision, locale, caseId, equivalenceId, method, checkId, skillId, scope, helped, exposed, outcome,
  };
  return evaluation.feedback ? { attempt, feedback: evaluation.feedback } : { attempt };
}
