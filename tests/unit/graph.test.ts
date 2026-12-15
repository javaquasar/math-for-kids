import { expect, test } from "vitest";
import { validateGraph } from "../../src/content/graph";

test("allows a shared prerequisite in an acyclic concept graph", () => {
  expect(() => validateGraph([
    { id: "patchwork", prerequisiteIds: ["weave", "tint"] },
    { id: "weave", prerequisiteIds: ["measuring"] },
    { id: "tint", prerequisiteIds: ["measuring"] },
    { id: "measuring", prerequisiteIds: [] },
  ])).not.toThrow();
});

test("reports the closed, ordered path of a three-concept cycle", () => {
  expect(() => validateGraph([
    { id: "patchwork", prerequisiteIds: ["weave"] },
    { id: "weave", prerequisiteIds: ["tint"] },
    { id: "tint", prerequisiteIds: ["cut"] },
    { id: "cut", prerequisiteIds: ["weave"] },
  ])).toThrow(/weave\s*(?:->|→)\s*tint\s*(?:->|→)\s*cut\s*(?:->|→)\s*weave/i);
});

test("reports a self-cycle with the repeated concept ID", () => {
  expect(() => validateGraph([
    { id: "weave", prerequisiteIds: ["weave"] },
  ])).toThrow(/weave\s*(?:->|→)\s*weave/i);
});

test("names the concept and its missing prerequisite", () => {
  expect(() => validateGraph([
    { id: "tint", prerequisiteIds: ["absent-concept"] },
  ])).toThrow(/\btint\b.*absent-concept|absent-concept.*\btint\b/i);
});

test("reports a duplicate concept ID even when both definitions are identical", () => {
  expect(() => validateGraph([
    { id: "weave", prerequisiteIds: [] },
    { id: "weave", prerequisiteIds: [] },
  ])).toThrow(/duplicat\w*.*weave|weave.*duplicat\w*/i);
});
