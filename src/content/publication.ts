import { loadSharing } from "./load-sharing.ts";

// This is the only content projection that can enter the W04 client.
export function publication(root = "content") {
  const pkg = loadSharing(root);
  const scope = pkg.preview;
  const study = pkg.teaching.find(view => view.phase === "study" && view.caseId === scope.studyId);
  const card = pkg.cardView({
    id: scope.cardId, revision: scope.revision, caseId: scope.caseId, locale: scope.locale, phase: scope.phase,
  });
  const intro = study?.blocks[0];
  const reason = study?.blocks[2];
  const question = card.blocks[0];
  const choices = card.blocks[2];
  if (!study || intro?.kind !== "text" || reason?.kind !== "text" ||
      question?.kind !== "text" || choices?.kind !== "choices") {
    throw new Error("Missing text or choices for the approved Sharing preview");
  }
  const paths = {
    learn: "/learn",
    topic: `/topics/${scope.topicId}`,
    lesson: `/learn/${scope.lessonId}/${scope.stepId}`,
    review: "/review",
    card: `/review/${scope.cardId}`,
  };
  const picture = ({ relativePath, description, width, height }: typeof study.illustrations[number]) =>
    ({ relativePath, description, width, height });
  const workbook = {
    paths, guide: pkg.guide,
    study: {
      intro: intro.text, reason: reason.text, picture: picture(study.illustrations[0]),
      rule: pkg.rule.statement, condition: pkg.rule.condition,
    },
    prompt: {
      question: question.text, choices: choices.choices.map(choice => choice.label),
      picture: picture(card.illustrations[0]),
    },
  };
  return {
    routes: Object.values(paths),
    media: [workbook.study.picture.relativePath, workbook.prompt.picture.relativePath],
    workbook,
  };
}

export type Workbook = ReturnType<typeof publication>["workbook"];
