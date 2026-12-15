import { completeSharing, type Arrangement } from "../math/sharing.ts";
import { resolveAnswer, validateAnswers } from "./answers.ts";
import { validateGraph } from "./graph.ts";
import { sharingSchema, type Asset, type Section } from "./sharing-schema.ts";

function requireLink(ok: unknown, where: string, message: string): asserts ok {
  if (!ok) throw new Error(`${where}: ${message}`);
}

function index<T extends { id: string }>(items: T[], kind: string) {
  const result = new Map<string, T>();
  for (const item of items) {
    requireLink(!result.has(item.id), kind, "duplicate ID " + item.id);
    result.set(item.id, item);
  }
  return result;
}

function sequence(actual: string[], expected: string[], where: string) {
  requireLink(actual.length === expected.length && actual.every((value, i) => value === expected[i]),
    where, `expected [${expected.join(", ")}], found [${actual.join(", ")}]`);
}

// The teaching study and guided contrast are never eligible for a scored check.
const walkthrough = [
  { id: "S", total: 14, plates: 3, each: 4, outside: 2 },
  { id: "C", total: 13, plates: 4, each: 3, outside: 1 },
  { id: "A", total: 17, plates: 4, each: 3, outside: 5, option: "round" },
  { id: "B", total: 12, plates: 3, each: 3, outside: 3, option: "enough" },
];

function checkScene(actual: Arrangement, expected: Arrangement, where: string) {
  try {
    completeSharing(actual);
  } catch (error) {
    throw new Error(where + ": " + (error as Error).message, { cause: error });
  }
  requireLink(actual.total === expected.total && actual.plates === expected.plates &&
    actual.each === expected.each && actual.outside === expected.outside,
  where, "arrangement differs from the original case or its mathematical correction");
}

export type InspectAsset = (asset: Asset, where: string) => void;

export function resolveSharing(input: unknown, inspectAsset: InspectAsset) {
  const data = sharingSchema.parse(input);
  const { topic, concepts, rule, lesson, skill, card, catalog } = data;
  validateGraph(concepts);
  validateAnswers(catalog);
  const [step] = lesson.steps;
  const [check] = catalog.checks;
  const [variant] = catalog.variants;
  const where = `${card.id}@${card.revision}/${card.stepId}/${rule.locale}`;
  sequence(topic.lessonIds, ["sharing"], topic.id);
  sequence(topic.conceptIds, concepts.map(c => c.id), topic.id);
  sequence(lesson.conceptIds, topic.conceptIds, lesson.id);
  sequence(concepts.flatMap(c => c.ruleIds), ["R2"], "concept rules");
  requireLink(concepts.some(c => c.id === rule.conceptId && c.ruleIds.includes(rule.id)) &&
    rule.conceptId === card.conceptId && skill.conceptId === card.conceptId &&
    rule.id === step.ruleId, where, "unresolved skill, rule or concept");
  sequence(card.ruleIds, [rule.id], where);
  sequence([lesson.id, card.lessonId, card.id, step.cardId, step.stepId, step.study, step.guided],
    ["sharing", lesson.id, "C04", card.id, card.stepId, "S", "C"], where);
  sequence(card.caseIds, ["A", "B"], where);
  requireLink(catalog.checks.length === 1 && catalog.variants.length === 1 &&
    check.id === card.checkId && check.skillId === skill.id && check.activityId === card.id &&
    check.activityRevision === card.revision && check.responseKind === "choice" &&
    variant.locale === rule.locale, where, "expected one matching check and exact reviewed edition");
  sequence(catalog.cases.map(c => c.id), card.caseIds, where);
  const [study, activity] = data.editions;
  for (const [view, owner, kind] of [[study, lesson, "lesson"], [activity, card, "card"]] as const) {
    requireLink(view.ownerKind === kind && view.ownerId === owner.id && view.ownerRevision === owner.revision &&
      view.locale === rule.locale && view.stepId === step.stepId, where, "wrong edition owner, revision, step or locale");
  }
  sequence(study.sections.map(s => s.caseId + "/" + s.phase), ["S/study", "C/guided"], lesson.id);
  const phases = ["prompt", "clue", "explanation"];
  sequence(activity.sections.map(s => s.caseId + "/" + s.phase),
    card.caseIds.flatMap(id => phases.map(phase => id + "/" + phase)), where);

  const checks = new Map<string, { expectedOptionId: string; equivalenceId: string; proposal: Arrangement }>();
  const scenes = new Map<string, Arrangement>();
  for (const scene of walkthrough) {
    scenes.set(scene.id, scene);
    if (!scene.option) continue;
    const label = where + "/" + scene.id;
    const item = catalog.cases.find(c => c.id === scene.id);
    requireLink(item?.parameters, label, "missing proposal");
    checkScene(item.parameters, scene, label);
    requireLink(item.equivalenceId === "sharing-round-" + scene.id, label, "incorrect equivalence group");
    scenes.set(scene.id + "-final", completeSharing(item.parameters));
    const answer = resolveAnswer(catalog, {
      activityId: card.id, activityRevision: card.revision, checkId: card.checkId,
      caseId: scene.id, locale: rule.locale,
    });
    requireLink(answer.kind === "choice" && answer.optionId === scene.option,
      label, "expected a combined decision and reason for another round");
    checks.set(scene.id, {
      expectedOptionId: answer.optionId, equivalenceId: item.equivalenceId, proposal: item.parameters,
    });
  }

  const assets = index(data.assets, "assets");
  const uses = index(data.figures, "figure uses");
  const sections = [...study.sections, ...activity.sections];
  index(sections.flatMap(s => s.blocks), "blocks");
  const used = new Set<string>();
  const paths = new Set<string>();
  const inspected = new Set<string>();
  function resolveSection(section: Section, owner: string) {
    const { caseId, phase, blocks } = section;
    const label = `${owner}/${caseId}/${phase}`;
    const expected = phase === "clue" ? [] : phase === "explanation" ? [caseId, caseId + "-final"] : [caseId];
    const pictures = blocks.filter(b => b.kind === "figure");
    const illustrations = expected.map((id, i) => {
      const asset = assets.get(id);
      const place = `${label}/figure ${i + 1} (${id}, ${asset?.relativePath ?? "missing asset"})`;
      const block = pictures[i];
      requireLink(block && asset, place, "missing required figure or asset");
      const use = uses.get(block.useId);
      requireLink(use && !used.has(use.id) && use.blockId === block.id &&
        use.assetId === id && use.assetRevision === asset.revision, place,
      "missing, stale, reused or out-of-order figure use " + block.useId);
      used.add(use.id);
      if (!inspected.has(id)) {
        requireLink(!paths.has(asset.relativePath), place, "duplicate media path");
        paths.add(asset.relativePath);
        checkScene(asset.arrangement, scenes.get(id)!, place);
        inspectAsset(asset, place);
        inspected.add(id);
      }
      return { ...use, relativePath: asset.relativePath, width: asset.width, height: asset.height };
    });
    const layout = {
      study: ["text", "figure", "text"], guided: ["text", "figure", "text"],
      prompt: ["text", "figure", "choices"], clue: ["text"], explanation: ["figure", "text", "figure"],
    };
    sequence(blocks.map(b => b.kind), layout[phase], label);
    for (const block of blocks) {
      if (block.kind !== "choices") continue;
      const options = variant.options.find(o => o.caseId === caseId);
      requireLink(options, label, "missing case options");
      sequence(block.choices.map(o => o.id), options.ids, label);
      requireLink(new Set(block.choices.map(o => o.label)).size === 2, label, "ambiguous choice labels");
    }
    return { ...section, illustrations };
  }

  const teaching = study.sections.map(s => resolveSection(s, `${lesson.id}@${lesson.revision}/${step.stepId}/${rule.locale}`));
  const views = activity.sections.map(s => resolveSection(s, where));
  requireLink(inspected.size === assets.size && used.size === uses.size, where, "unattached asset or figure use");

  // A caller receives only the requested phase. No answer definition or later drawing is serialized.
  return {
    releaseId: data.releaseId, locale: rule.locale, topic, lesson, rule, teaching, guide: data.guide,
    // Only the build adapter can assemble a deferred evaluation payload.
    assessment(caseId: string) {
      const match = checks.get(caseId);
      requireLink(match, where, "unknown scored case");
      return match;
    },
    cardView(key: { id: string; revision: number; caseId: string; locale: string; phase: "prompt" | "clue" | "explanation" }) {
      const view = views.find(v => v.caseId === key.caseId && v.phase === key.phase);
      requireLink(view && key.id === card.id && key.revision === card.revision && key.locale === rule.locale,
        JSON.stringify(key), "unavailable card view");
      return { ...card, skillId: skill.id, locale: rule.locale, ...view };
    },
  };
}
