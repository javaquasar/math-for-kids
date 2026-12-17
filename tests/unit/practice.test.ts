import { expect, test } from "vitest";
import type { Answer, Method, Prompt, Solution } from "../../src/content/inventory-schema";
import { emptyDraft, grade, validateDraft, type Draft } from "../../src/learning/practice";

type Input = Parameters<typeof grade>[0];

const sharingPrompt: Prompt = {
  question: "How many oranges will be outside the plates?",
  choices: [],
  scenes: [{ kind: "sharing", plates: 4, each: 0, outside: 12 }],
};

const framePrompt: Prompt = {
  question: "How many places are in the frame? Will every tile fit?",
  choices: [{ id: "yes", label: "Yes" }, { id: "no", label: "No" }],
  scenes: [{ kind: "frame", rows: 3, columns: 6, supply: 19 }],
};

function submission(method: Method, prompt: Prompt, answer: Answer, draft: Partial<Draft>, overrides: Partial<Input> = {}): Input {
  const solution: Solution = {
    answer, reason: "One more look at the picture.", scenes: [], checkId: "example.check", skillId: "example.skill",
    scope: method === "term" ? "language" : "mathematics",
  };
  return {
    eventId: "check-1", cardId: "C05", revision: 1, locale: "en", caseId: "A", equivalenceId: "example-a",
    method, draft: { ...emptyDraft, ...draft }, prompt, solution,
    helped: false, exposed: false, attempts: [], ...overrides,
  };
}

test("C05 accepts zero as a whole number, keeping whitespace and padding out of the evidence", () => {
  const input = submission("number", sharingPrompt, 0, { text: "  000  " });
  expect(validateDraft(input.method, input.draft, input.prompt)).toBeNull();
  expect(grade(input)?.attempt).toMatchObject({
    cardId: "C05", caseId: "A", equivalenceId: "example-a", checkId: "example.check",
    skillId: "example.skill", method: "number", locale: "en", scope: "mathematics", outcome: "independent",
  });
});

test.each(["", "  ", "-1", "+0", "0.5", "1e2", "0x2", "1 2", "9007199254740992"])(
  "an incomplete or invalid number %s gets validation without an attempt",
  (text) => {
    const input = submission("number", sharingPrompt, 0, { text });
    expect(validateDraft(input.method, input.draft, input.prompt)?.field).toBe("text");
    expect(grade(input)).toBeNull();
  },
);

test("term matching folds whitespace and case while preserving spelling and punctuation", () => {
  const input = submission("term", sharingPrompt, ["amount outside", "loose amount"], { text: "  AMOUNT\t  outside " },
    { cardId: "C06" });
  const result = grade(input);
  expect(result?.attempt).toMatchObject({ cardId: "C06", method: "term", scope: "language", locale: "en", outcome: "independent" });
  expect(result?.attempt).not.toHaveProperty("draft");
  expect(JSON.stringify(result)).not.toMatch(/outside|loose amount/i);
  for (const text of ["amount outside.", "amoúnt outside", "a different form"]) {
    expect(grade({ ...input, draft: { ...emptyDraft, text } })?.attempt.outcome).toBe("miss");
  }
});

test("only the shown arithmetic in C15 warrants a numeral-instead-of-term cue", () => {
  const c15 = submission("term", {
    question: "What do we call the result?", choices: [], scenes: [{ kind: "digits", numeral: "203", sum: 5 }],
  }, ["digit sum", "sum of the digits"], { text: " 5 " }, { cardId: "C15" });
  expect(validateDraft(c15.method, c15.draft, c15.prompt)).toEqual({
    field: "text", message: "The number is shown. What is its name?",
  });
  expect(grade(c15)).toBeNull();
  const c06 = submission("term", sharingPrompt, ["remainder"], { text: "5" }, { cardId: "C06" });
  const c11 = submission("term", {
    question: "What do we call one number in this multiplication?", choices: [],
    scenes: [{ kind: "array", rows: 3, columns: 4, spare: 0, side: true }],
  }, ["factor"], { text: "4" }, { cardId: "C11" });
  for (const input of [c06, c11]) {
    expect(validateDraft(input.method, input.draft, input.prompt)).toBeNull();
    expect(grade(input)).toMatchObject({ attempt: { outcome: "miss" } });
    expect(grade(input)).not.toHaveProperty("feedback");
  }
});

test("checks exact choice IDs and rejects invalid or unavailable options", () => {
  const input = submission("choice", {
    ...sharingPrompt, choices: [{ id: "plates", label: "On the plates" }, { id: "loose", label: "Outside the plates" }],
  }, "loose", { choice: "loose" }, { cardId: "C01" });
  expect(grade(input)?.attempt.outcome).toBe("independent");
  expect(grade({ ...input, draft: { ...input.draft, choice: "Outside the plates" } })).toBeNull();
  expect(grade({ ...input, solution: { ...input.solution, answer: "foreign" } })).toBeNull();
});

test("C08 accepts a pair in either order and requires both valid picks", () => {
  const input = submission("pair", sharingPrompt, [3, 5], { first: "3", second: "5" }, { cardId: "C08" });
  expect(grade(input)?.attempt.outcome).toBe("independent");
  expect(grade({ ...input, draft: { ...emptyDraft, first: "5", second: "3" } })?.attempt.outcome).toBe("independent");
  for (const [first, second, field] of [["", "3", "first"], ["3", "", "second"], ["7", "3", "first"], ["3", "0", "second"]]) {
    const draft = { ...emptyDraft, first, second };
    expect(validateDraft("pair", draft, input.prompt)?.field).toBe(field);
    expect(grade({ ...input, draft })).toBeNull();
  }
});

test("C10 guards each incomplete control and issues one result per complete decision", () => {
  const input = submission("combined", framePrompt, { product: 18, optionId: "no" },
    { text: "18", choice: "no" }, { cardId: "C10" });
  const productMissing = { ...input.draft, text: "" };
  const fitMissing = { ...input.draft, choice: "" };
  expect(validateDraft(input.method, productMissing, input.prompt)?.field).toBe("text");
  expect(validateDraft(input.method, fitMissing, input.prompt)?.field).toBe("choice");
  expect(grade({ ...input, draft: productMissing })).toBeNull();
  expect(grade({ ...input, draft: fitMissing })).toBeNull();
  expect(input.draft).toEqual({ ...emptyDraft, text: "18", choice: "no" });
  expect(grade(input)).toMatchObject({ attempt: { cardId: "C10", method: "combined", outcome: "independent" } });
  expect(grade({ ...input, draft: { ...input.draft, choice: "yes" } })).toMatchObject({
    attempt: { outcome: "miss" }, feedback: "Your product is right. Compare it with the tiles available.",
  });
  expect(grade({ ...input, draft: { ...input.draft, text: "19" } })).toMatchObject({
    attempt: { outcome: "miss" }, feedback: "Your fit decision is right. Count the places in the frame again.",
  });
  expect(grade({ ...input, draft: { ...input.draft, text: "19", choice: "yes" } })).not.toHaveProperty("feedback");
  expect(grade({ ...input, solution: { ...input.solution, answer: 18 } })).toBeNull();
});

test.each([[17, "no"], [18, "yes"], [19, "no"]] as const)(
  "C10 takes the reviewed fit for %i tiles with the same 18-place frame",
  (supply, optionId) => {
    const input = submission("combined", {
      ...framePrompt, scenes: [{ kind: "frame", rows: 3, columns: 6, supply }],
    }, { product: 18, optionId }, { text: "18", choice: optionId }, { cardId: "C10" });
    expect(grade(input)?.attempt.outcome).toBe("independent");
  },
);

test("deduplicates event IDs, keeps the miss and distinguishes correction, assistance and fresh evidence", () => {
  const wrong = submission("number", sharingPrompt, 0, { text: "3" });
  const miss = grade(wrong)?.attempt;
  expect(miss?.outcome).toBe("miss");
  if (!miss) throw new Error("Expected a recorded miss");
  const attempts = [miss];
  const right = { ...wrong, draft: { ...wrong.draft, text: "0" }, attempts };
  expect(grade(right)).toBeNull();
  expect(grade({ ...right, eventId: "" })).toBeNull();
  expect(grade({ ...right, eventId: "next" })?.attempt).toMatchObject({
    outcome: "correction", helped: false, exposed: false,
  });
  expect(grade({ ...right, eventId: "clue", helped: true })?.attempt.outcome).toBe("assisted");
  expect(grade({ ...right, eventId: "reveal", exposed: true })?.attempt.outcome).toBe("assisted");
  expect(grade({ ...right, eventId: "fresh", caseId: "B", equivalenceId: "example-b" })?.attempt.outcome).toBe("independent");
  expect(attempts).toEqual([miss]);
});

test("earlier help carries only to equivalent attempts for the same skill and scope", () => {
  const wrong = submission("number", sharingPrompt, 0, { text: "3" }, { helped: true });
  const assistedMiss = grade(wrong)?.attempt;
  if (!assistedMiss) throw new Error("Expected a recorded miss");
  const right: Input = {
    ...wrong, revision: 2, caseId: "B", eventId: "new", helped: false,
    draft: { ...wrong.draft, text: "0" }, attempts: [assistedMiss],
  };
  expect(grade(right)?.attempt).toMatchObject({ outcome: "assisted", helped: true });
  expect(grade({ ...right, solution: { ...right.solution, skillId: "unrelated" } })?.attempt.outcome).toBe("independent");
  expect(grade({ ...right, solution: { ...right.solution, scope: "language" } })?.attempt.outcome).toBe("independent");
});

test.each([
  [11, "2", "miss", "comparePlate"],
  [11, "4", "miss", undefined],
  [11, "3", "independent", undefined],
  [10, "2", "independent", undefined],
  [12, "0", "independent", undefined],
] as const)("C05 compares the role of the entered quantity for %i ÷ 4 and response %s", (outside, text, outcome, cue) => {
  const prompt: Prompt = { ...sharingPrompt, scenes: [{ kind: "sharing", plates: 4, each: 0, outside }] };
  const result = grade(submission("number", prompt, outside % 4, { text }));
  expect(result?.attempt.outcome).toBe(outcome);
  expect(result?.feedback).toBe(cue);
  expect(grade(submission("number", prompt, outside, { text }, { cardId: "C03" }))?.feedback).toBeUndefined();
});
