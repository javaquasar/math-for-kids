import { loadModels } from "./models.ts";
import { loadDivision } from "./division.ts";
import { createHash } from "node:crypto";
import { publishInventory } from "./inventory.ts";
import { loadSharing } from "./load-sharing.ts";
import { completeSharing } from "../math/sharing.ts";
import type { ChoiceCase } from "../learning/c04.ts";

export function publication(root = "content") {
  const pkg = loadSharing(root);
  const scope = pkg.preview;
  const study = pkg.teaching.find(view => view.phase === "study" && view.caseId === scope.studyId);
  const intro = study?.blocks[0];
  const reason = study?.blocks[2];
  if (!study || intro?.kind !== "text" || reason?.kind !== "text") {
    throw new Error("Missing teaching example");
  }
  const paths = {
    learn: "/learn",
    topic: `/topics/${scope.topicId}`,
    lesson: `/learn/${scope.lessonId}/${scope.stepId}`,
    review: "/review",
    card: `/review/${scope.cardId}`,
    rule: `/reference/rule/${pkg.rule.id}`,
  };
  const picture = ({ relativePath, description, width, height }: typeof study.illustrations[number]) =>
    ({ relativePath, description, width, height });
  const { stoppingReason, ...guide } = pkg.guide;
  const steps: Record<string, string> = {};
  const media = new Set([study.illustrations[0].relativePath]);
  function defer(path: string, value: unknown) {
    const bytes = JSON.stringify(value);
    steps[path] = bytes;
    return { path, sha256: createHash("sha256").update(bytes).digest("hex") };
  }

  const prompts = scope.caseIds.map(caseId => {
    const key = { id: scope.cardId, revision: scope.revision, caseId, locale: scope.locale };
    const prompt = pkg.cardView({ ...key, phase: "prompt" });
    const question = prompt.blocks[0];
    const choices = prompt.blocks[2];
    const clue = pkg.cardView({ ...key, phase: "clue" }).blocks[0];
    const explanation = pkg.cardView({ ...key, phase: "explanation" });
    const why = explanation.blocks[1];
    if (question.kind !== "text" || choices.kind !== "choices" || clue.kind !== "text" || why.kind !== "text") {
      throw new Error("Incomplete card " + caseId);
    }
    const { expectedOptionId, equivalenceId, proposal } = pkg.assessment(caseId);
    const identity: ChoiceCase = {
      caseId, equivalenceId, optionIds: choices.choices.map(choice => choice.id),
      cardId: prompt.id, revision: prompt.revision, checkId: prompt.checkId, skillId: prompt.skillId, locale: scope.locale,
    };
    for (const use of explanation.illustrations) media.add(use.relativePath);
    const solution: Solution = {
      expectedOptionId, reason: why.text, stoppingReason,
      before: { picture: picture(explanation.illustrations[0]), values: proposal },
      after: { picture: picture(explanation.illustrations[1]), values: completeSharing(proposal) },
    };
    return {
      identity, question: question.text, choices: choices.choices,
      picture: picture(prompt.illustrations[0]),
      clue: defer(`steps/${caseId}-clue.json`, clue.text),
      solution: defer(`steps/${caseId}-explanation.json`, solution),
    };
  });

  const inventory = publishInventory(root, defer);
  const workbook = {
    paths, guide, prompts, inventory, division: loadDivision(root), models: loadModels(root),
    study: {
      intro: intro.text, reason: reason.text, picture: picture(study.illustrations[0]),
      rule: pkg.rule.statement, condition: pkg.rule.condition,
    },
  };
  const routes = new Set([...Object.values(paths), ...inventory.lessons.map(l => l.path), ...inventory.cards.map(c => c.path)]);
  return { routes: [...routes], media: [...media], steps, workbook };
}

export type Locale = "en" | "uk" | "ru";
type Localized<T> = T extends object ? { [K in keyof T]: K extends "locale" ? Locale : Localized<T[K]> } : T;
export type Workbook = Localized<ReturnType<typeof publication>["workbook"]>;
export type Illustration = { relativePath: string; description: string; width: number; height: number };
export type Frame = { picture: Illustration; values: ReturnType<typeof completeSharing> };
export type Solution = { expectedOptionId: string; reason: string; stoppingReason: string; before: Frame; after: Frame };
