import { createHash } from "node:crypto";
import { problemCopy } from "./problem-copy.ts";
import {
  problemCatalogueSchema, problemHintsSchema, problemPromptSchema, problemSolutionSchema,
  type ProblemBlock, type ProblemCase, type ProblemFigure, type ProblemId, type ProblemPrompt,
  type ProblemSolution, type ProblemSummary,
} from "./problem-schema.ts";
import { packArtwork, packLabel, placementArtwork, potArtwork, trayArtwork, type Artwork } from "./problem-art.ts";
import type { Locale, Workbook } from "./publication.ts";
import type { Resource } from "./read-step.ts";
import type { Prompt } from "./inventory-schema.ts";
import { finishSeedRound, splitSeedPacks, tray } from "../math/problems.ts";
import type { Arrangement } from "../math/sharing.ts";
import type { Rectangle } from "../math/arrays.ts";

type CaseId = ProblemCase["caseId"];
type FigureRole = ProblemFigure["role"];
type Owner = ProblemFigure["owner"];
type Medium = Record<string, string>;
type Defer = (path: string, value: unknown) => Resource;
type Place = { id: string; caseId: CaseId };
type Picture = Pick<ProblemFigure, "description" | "caption">;

export const problemRoutes = ["/practice", "/practice/divisibility", "/collections/garden-club", "/challenges", "/problems/P01", "/problems/P02", "/problems/P03"];

const curriculum = {
  P01: { cardId: "C05", skillId: "division.find-remainder", method: "number", topic: "sharing", rulePath: "/reference/rule/R2", challenge: false },
  P02: { cardId: "C04", skillId: "division.explain-bound", method: "self-assessment", topic: "sharing", rulePath: "/reference/rule/R2", challenge: true },
  P03: { cardId: "C10", skillId: "factors.verify-pair", method: "combined", topic: "arrays", rulePath: "/reference/rule/R4", challenge: true },
} as const;

const packsByCase = { A: [9, 8], B: [8, 7] } as const;
const sharingByCase = { A: { plates: 4, each: 2, outside: 6 }, B: { plates: 5, each: 2, outside: 7 } } as const;
const traysByCase = { A: { supply: 19, rows: 3, columns: 6 }, B: { supply: 20, rows: 4, columns: 5 } } as const;

const digest = (body: string) => createHash("sha256").update(body).digest("hex");
const text = (id: string, value: string): ProblemBlock => ({ kind: "text", id, text: value });
const arrangementCopy = ({ plates, each, outside }: Omit<Arrangement, "total">) =>
  ({ pots: plates, each, loose: outside });
const frameCopy = ({ rows, columns, supply, product, spare, missing }: Rectangle) =>
  ({ rows, columns, supply, capacity: product, spare, missing, filled: product - missing });
const sharingEquation = ({ total, plates, each, outside }: Arrangement) =>
  `${total} = ${plates} × ${each} + ${outside}`;

// Reuse a single neutral asset across localized uses while keeping each use and its phase explicit.
function figure(locale: Locale, media: Medium) {
  return (
    id: string, path: string, role: FigureRole, artwork: Artwork, copy: Picture,
    place: Place, phase: Owner["phase"], position: number,
  ): ProblemBlock => {
    const relativePath = `media/${path}.svg`;
    const { markup, locale: assetLocale, width, height } = artwork;
    if (media[relativePath] !== undefined && media[relativePath] !== markup) {
      throw new Error("Generated illustration has conflicting bytes for " + relativePath);
    }
    media[relativePath] = markup;
    return {
      kind: "figure",
      id,
      figure: {
        ...copy, relativePath, locale, role, width, height, sha256: digest(markup), position, required: true,
        asset: { id: path, revision: 1, locale: assetLocale, provenance: "original-pilot" },
        owner: {
          kind: place.id.startsWith("garden-") ? "context" : "problem",
          id: place.id, caseId: place.caseId, revision: 1, phase, step: phase === "prompt" ? "read" : "explain",
        },
      },
    };
  };
}

function matchesSeedPacks(body: string, locale: Locale, caseId: CaseId) {
  const labels = [...body.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map(match => match[1]);
  const expected = packsByCase[caseId].flatMap(count => [packLabel[locale], String(count)]);
  return body.includes(`xml:lang="${locale}"`) && JSON.stringify(labels) === JSON.stringify(expected);
}

const roleOrder: Record<ProblemId | "garden-rule", readonly FigureRole[]> = {
  P01: ["supply", "groups"], P02: ["context", "arrangement"], P03: ["context", "tray"], "garden-rule": ["rule"],
};

export function validateProblemFigures(
  locale: Locale, place: Place, phase: Owner["phase"], blocks: ProblemBlock[], media: Medium,
) {
  const viewId = place.id + "/" + place.caseId + "/" + locale + "/" + phase;
  const fail = (id: string) => { throw new Error("Invalid required figure " + viewId + "/" + id); };
  if (new Set(blocks.map(block => block.id)).size !== blocks.length) fail("duplicate-block");
  const actualRoles: FigureRole[] = [];
  for (const [position, block] of blocks.entries()) {
    if (block.kind !== "figure") continue;
    const { owner, asset, role, relativePath, sha256, required } = block.figure;
    const shared = role === "context";
    const context = shared || place.id === "garden-rule";
    const expectedOwner = shared ? "garden-placements" : place.id;
    const family = `${place.id.toLowerCase()}-${place.caseId.toLowerCase()}`;
    const expectedAsset = role === "context" || role === "rule" ? expectedOwner
      : role === "supply" ? `${family}-packs-${locale}`
      : role === "groups" ? `${family}-pots` : `${family}-${role === "solution" && place.id !== "P03" ? "distribution" : role}`;
    const body = media[relativePath];
    if (!required || block.figure.locale !== locale || block.figure.position !== position ||
      owner.kind !== (context ? "context" : "problem") || owner.id !== expectedOwner ||
      owner.caseId !== (shared ? "A" : place.caseId) || owner.phase !== phase ||
      owner.step !== (phase === "prompt" ? "read" : "explain") || owner.revision !== 1 ||
      asset.id !== expectedAsset || relativePath !== `media/${asset.id}.svg` ||
      asset.revision !== 1 || asset.provenance !== "original-pilot" || !body || digest(body) !== sha256 ||
      (role === "supply" ? asset.locale !== locale || !matchesSeedPacks(body, locale, place.caseId)
        : asset.locale !== "neutral" || /<text\b/.test(body))) {
      fail(block.id);
    }
    actualRoles.push(role);
  }
  const expectedRoles = phase === "solution" ? ["solution"] : roleOrder[place.id as keyof typeof roleOrder];
  if (!expectedRoles || JSON.stringify(expectedRoles) !== JSON.stringify(actualRoles)) fail("ordered-roles");
}

export function trayExpected(rect: Rectangle) {
  return { kind: "combined", capacity: rect.product, fit: rect.exact ? "yes" : "no" } as const;
}

export function trayReason(locale: Locale, rect: Rectangle) {
  const values = frameCopy(rect);
  return problemCopy(locale, "trayCapacity", values) + " " +
    problemCopy(locale, rect.missing ? "trayShort" : rect.spare ? "traySpare" : "trayExact", values);
}

export function publishProblems(locale: Locale, workbook: Workbook, steps: Record<string, string>, media: Medium, defer: Defer) {
  const w = (key: Parameters<typeof problemCopy>[1], values?: Record<string, number>) => problemCopy(locale, key, values);
  const picture = figure(locale, media);
  const shared = { id: "garden-placements", caseId: "A" } as const;
  const otherRule = { id: "garden-rule", caseId: "A" } as const;
  const sharedBlock = picture("placements", shared.id, "context", placementArtwork(), {
    caption: w("contextCaption"), description: w("contextDescription"),
  }, shared, "prompt", 0);
  const sample = splitSeedPacks([6, 4], 3);
  const ruleView: ProblemPrompt = {
    question: w("ruleTitle"),
    blocks: [
      text("rule-instruction", w("ruleIntro")),
      picture("rule-picture", otherRule.id, "rule", potArtwork(sample), {
        caption: w("ruleCaption"), description: w("arrangementDescription", arrangementCopy(sample)),
      }, otherRule, "prompt", 1),
      text("rule-explanation", w("ruleReason")),
    ],
  };
  validateProblemFigures(locale, otherRule, "prompt", ruleView.blocks, media);
  const rule = defer(`steps/problem-${locale}-R2.json`, problemPromptSchema.parse(ruleView));

  function buildCase(id: ProblemId, caseId: CaseId) {
    const place = { id, caseId };
    const family = `${id.toLowerCase()}-${caseId.toLowerCase()}`;
    let prompt: ProblemPrompt;
    let solution: ProblemSolution;
    let equivalenceId = `${id}-${caseId}`;
    if (id === "P01") {
      const packs = packsByCase[caseId];
      const result = splitSeedPacks(packs, 5);
      const values = arrangementCopy(result);
      prompt = {
        question: w("P01Question"),
        blocks: [
          text("get-both-packs", w("P01Instruction")),
          picture("seed-packs", `${family}-packs-${locale}`, "supply", packArtwork(packs, locale), {
            caption: w("packsCaption"), description: w("packsDescription", { left: packs[0], right: packs[1] }),
          }, place, "prompt", 1),
          text("share-the-seeds", w("P01Share")),
          picture("empty-pots", `${family}-pots`, "groups", potArtwork({ plates: result.plates, each: 0, outside: 0 }), {
            caption: w("potsCaption"), description: w("potsDescription"),
          }, place, "prompt", 3),
        ],
      };
      solution = {
        expected: { kind: "number", count: result.outside, perPot: result.each },
        equation: `${packs.join(" + ")} = ${sharingEquation(result)}`,
        reason: w("P01Reason", { ...values, total: result.total }),
        blocks: [picture("finished-pots", `${family}-distribution`, "solution", potArtwork(result), {
          caption: w("distributionCaption"), description: w("arrangementDescription", values),
        }, place, "solution", 0)],
      };
    } else if (id === "P02") {
      const proposal = sharingByCase[caseId];
      const result = finishSeedRound(proposal.plates, proposal.each, proposal.outside);
      const values = { ...arrangementCopy(result), before: proposal.outside };
      prompt = {
        question: w("P02Question"),
        blocks: [
          sharedBlock,
          text("mia-suggests-stopping", w("P02Instruction")),
          picture("mia-pots", `${family}-arrangement`, "arrangement", potArtwork(proposal), {
            caption: w("proposedCaption"), description: w("arrangementDescription", arrangementCopy(proposal)),
          }, place, "prompt", 2),
        ],
      };
      solution = {
        expected: { kind: "self-assessment" },
        equation: sharingEquation(result),
        reason: w("P02Reason", values),
        criteria: [w("P02Criterion1", values), w("P02Criterion2", values)],
        blocks: [picture("after-full-round", `${family}-distribution`, "solution", potArtwork(result), {
          caption: w("distributionCaption"), description: w("arrangementDescription", values),
        }, place, "solution", 0)],
      };
    } else {
      const { supply, rows, columns } = traysByCase[caseId];
      const rect = tray(supply, rows, columns);
      const matching = workbook.inventory.cards.find(card => card.id === "C10")?.cases.find(item => item.caseId === caseId);
      const origin: Prompt | undefined = matching && JSON.parse(steps[matching.prompt.path]);
      const scene = origin?.scenes[0];
      if (!matching || scene?.kind !== "frame" || scene.rows !== rows || scene.columns !== columns || scene.supply !== supply) {
        throw new Error("P03 and C10 no longer share the givens for case " + caseId);
      }
      equivalenceId = matching.equivalenceId;
      prompt = {
        question: w("P03Question"),
        blocks: [
          sharedBlock,
          text("fill-the-tray", w("P03Instruction")),
          picture("seedling-tray", `${family}-tray`, "tray", trayArtwork(rect, false), {
            caption: w("trayCaption"), description: w("trayDescription", frameCopy(rect)),
          }, place, "prompt", 2),
        ],
      };
      solution = {
        expected: trayExpected(rect),
        equation: `${rows} × ${columns} = ${rect.product}`,
        reason: trayReason(locale, rect),
        blocks: [picture("filled-tray", `${family}-solution`, "solution", trayArtwork(rect, true), {
          caption: w("traySolvedCaption"), description: w("traySolvedDescription", frameCopy(rect)),
        }, place, "solution", 0)],
      };
    }

    validateProblemFigures(locale, place, "prompt", prompt.blocks, media);
    validateProblemFigures(locale, place, "solution", solution.blocks, media);
    if (solution.expected.kind !== curriculum[id].method ||
      (solution.expected.kind === "self-assessment") !== !!solution.criteria?.length) {
      throw new Error("Problem method and explanation do not match for " + id);
    }
    const base = `steps/problem-${locale}-${id}-${caseId}`;
    const item: ProblemCase = {
      caseId, equivalenceId, checkId: id + "-check",
      prompt: defer(base + "-prompt.json", problemPromptSchema.parse(prompt)),
      solution: defer(base + "-solution.json", problemSolutionSchema.parse(solution)),
      hints: defer(base + "-hints.json", problemHintsSchema.parse([w(`${id}Hint1`), w(`${id}Hint2`)])),
    };
    return { item, prompt };
  }

  const problems = (["P01", "P02", "P03"] as const).map((id): ProblemSummary => {
    const first = buildCase(id, "A");
    const fresh = buildCase(id, "B");
    const prompts = [first.prompt, fresh.prompt];
    return {
      id, revision: 1, path: `/problems/${id}`, ...curriculum[id],
      title: w(`${id}Title`), description: w(`${id}Description`),
      searchText: [...new Set(prompts.flatMap(d => [d.question, ...d.blocks.map(b =>
        b.kind === "text" ? b.text : b.figure.caption)]))].join(" "),
      hasPictures: prompts.every(item => item.blocks.some(block => block.kind === "figure")),
      cases: [first.item, fresh.item],
    };
  });

  return defer(`steps/problems-${locale}.json`, problemCatalogueSchema.parse({
    locale, problems, rule,
    collection: {
      id: "garden-club", revision: 1, title: w("gardenTitle"), intro: w("gardenIntro"),
      entries: problems.map(({ id }) => ({ id: "garden-" + id.toLowerCase(), problemId: id })),
    },
  }));
}
