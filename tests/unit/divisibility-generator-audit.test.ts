import { isDeepStrictEqual } from "node:util";
import { expect, it } from "vitest";
import { exercise, generateExercise, modes, topics, type Exercise } from "../../src/content/divisibility";
import { groupExercise } from "../../src/content/divisibility-groups";
import { buildExercise, splitExercise, buildGoals } from "../../src/content/divisibility-lab";
import { mixedExercise } from "../../src/content/divisibility-mixed";
import { solutionExercise } from "../../src/content/divisibility-solutions";
import { storyExercise } from "../../src/content/divisibility-stories";
import { assess, solutions } from "../../src/learning/divisibility";
import { followUpFor, gradeFollowUp } from "../../src/learning/divisibility-followup";
import { gradeGroups } from "../../src/learning/divisibility-groups";
import { groupRounds } from "../../src/learning/divisibility-groups-book";
import { assessBuild, buildAnswer, splitAnswer } from "../../src/learning/divisibility-lab";
import { activeLab, editLab, labExercise, moveLab, newLab, swapLab, type LabBook } from "../../src/learning/divisibility-lab-book";
import { gradeMixed, mixedRows } from "../../src/learning/divisibility-mixed";
import { activeRounds, changeRound, freshRound, question, startBook, swapRounds, type Book } from "../../src/learning/divisibility-rounds";
import { gradeSolutions } from "../../src/learning/divisibility-solutions";
import { solutionRounds } from "../../src/learning/divisibility-solutions-book";
import { gradeStory } from "../../src/learning/divisibility-stories";
import { storyRounds } from "../../src/learning/divisibility-stories-book";
import type { workbookRounds } from "../../src/learning/divisibility-workbook";
import type { Divisor } from "../../src/math/divisibility";
import { groupFacts } from "../../src/math/divisibility-groups";
import { solutionRows } from "../../src/math/divisibility-solutions";
import { storyFacts } from "../../src/math/divisibility-stories";

const maximumSeed = 2147483647;
const seeds = [1, 2, 3, 5, 8, 13, 14, 21, 33, 91, 128, 132, 538, 4096, maximumSeed - 2, maximumSeed - 1, maximumSeed];
const positions = [0, 1, 2, 3, 4, 5] as const;
const levels = [1, 2, 3] as const;
const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const divisible = (n: number, ds: readonly number[]) => ds.every(d => n % d === 0);
const completes = (prompt: string, ds: readonly number[]) => digits.filter(d =>
  !(d === 0 && prompt.startsWith("?")) && divisible(Number(prompt.replaceAll("?", String(d))), ds));
const traceActivity = process.env.D18_AUDIT_CASES?.trim().toUpperCase();
const traceSeed = process.env.D18_AUDIT_SEED;

type Case = { activity: string; version: number; seed: number; position: number; settings: unknown };

function traceComparison(config: Case, aspect: string, actual: unknown, expected: unknown) {
  if (traceActivity === config.activity && traceSeed === String(config.seed)) {
    console.info(JSON.stringify({ case: config, aspect, expected, actual }));
  }
}

// Each failure contains sufficient inputs to run just that case separately.
// Count cases rather than assertions, and cap diagnostics for a broad regression.
class Matrix {
  private total = 0;
  private failed = 0;
  private details: unknown[] = [];
  private coverage: Record<string, number> = {};
  private byVersion: Record<string, number> = {};

  hit(name: string) {
    this.coverage[name] = (this.coverage[name] ?? 0) + 1;
  }

  run(config: Case, verify: (compare: (aspect: string, actual: unknown, expected: unknown) => void) => void) {
    this.total++;
    const version = config.activity + "/v" + config.version;
    this.byVersion[version] = (this.byVersion[version] ?? 0) + 1;
    try {
      verify((aspect, actual, expected) => {
        traceComparison(config, aspect, actual, expected);
        if (!isDeepStrictEqual(actual, expected)) {
          throw new Error("audit mismatch", { cause: { aspect, actual, expected } });
        }
      });
    } catch (error) {
      this.failed++;
      if (this.details.length < 20) {
        this.details.push({ ...config, failure: error instanceof Error ? error.cause ?? error.message : error });
      }
    }
  }

  done(activity: string, expectedCount: number, required: string[] = []) {
    const summary = {
      activity, total: this.total, failed: this.failed, byVersion: this.byVersion,
      coverage: this.coverage, sampleFailures: this.details,
    };
    if (process.env.D18_AUDIT_MATRIX === "1") console.info(JSON.stringify(summary));
    if (this.failed) throw new Error(JSON.stringify(summary, null, 2));
    expect(this.total).toBe(expectedCount);
    for (const boundary of required) expect(this.coverage[boundary], boundary).toBeGreaterThan(0);
  }
}

function firstFit(start: number, ds: readonly number[], direction: 1 | -1 = 1, lower = 0) {
  const bound = ds.reduce((product, divisor) => product * divisor, 1);
  for (let change = 0; change < bound; change++) {
    const value = start + direction * change;
    if (value < lower) break;
    if (divisible(value, ds)) return value;
  }
  throw new Error(JSON.stringify({ start, ds, direction, lower, problem: "no feasible exact quantity" }));
}

function d1Answer(q: Exercise) {
  switch (q.mode) {
    case "decide": return [Number(divisible(Number(q.prompt), q.ds))];
    case "pick": return q.options.filter(n => divisible(n, q.ds));
    case "add": return [firstFit(Number(q.prompt), q.ds) - Number(q.prompt)];
    default: return completes(q.prompt, q.ds);
  }
}

it("D18 audits every D1 selection, activity, level and position in the fixed and all seeded generators", () => {
  const matrix = new Matrix();
  function audit(version: number, seed: number, level: number, ds: readonly number[], mode: string, position: number, load: () => Exercise) {
    matrix.run({ activity: "D1", version, seed, position, settings: { ds, mode, level } }, compare => {
      const q = load();
      const expected = d1Answer(q);
      compare("replay", load(), q);
      if (version > 1) compare("generator ID", q.id.split("/")[0], "v" + version);
      compare("answer", solutions(q), expected);
      compare("exact response grade", assess(q, q.mode === "one" ? [expected[0]] : expected), "right");
      if (q.mode === "add" && expected[0] === 0) matrix.hit("exact fit");
      if (q.prompt.startsWith("?")) {
        matrix.hit("leading gap");
        compare("leading zero excluded", expected.includes(0), false);
        compare("leading zero grade", assess(q, [0]), "wrong");
      }
      if ((q.prompt.match(/\?/g) ?? []).length > 1) matrix.hit("linked gaps");
      if (expected.length === 10) matrix.hit("all ten digits");
      if (ds.length === 1 && ds[0] === 100) {
        const values = q.mode === "decide" ? [Number(q.prompt)] : q.mode === "pick" ? q.options : [];
        if (values.some(n => n % 10 === 0 && n % 100 !== 0)) matrix.hit("single-zero miss for 100");
      }
    });
  }
  expect(topics).toHaveLength(24);
  expect(modes).toHaveLength(5);
  for (const ds of topics) for (const mode of modes) for (const position of positions) {
    audit(1, 0, 1, ds, mode, position, () => exercise(ds, mode, position));
    for (const version of [2, 3, 4] as const) for (const seed of seeds) for (const level of levels) {
      audit(version, seed, level, ds, mode, position, () => generateExercise(ds, mode, position, level, seed, version));
    }
  }
  matrix.done("D1", 720 * (1 + 3 * seeds.length * levels.length),
    ["exact fit", "leading gap", "linked gaps", "all ten digits", "single-zero miss for 100"]);
}, 60_000);

it("D18 independently computes every sampled D3 intermediate set and intersection for both generators", () => {
  const matrix = new Matrix();
  for (const ds of topics.filter(topic => topic.length >= 2)) for (const level of levels) for (const seed of seeds) {
    for (const version of [1, 2] as const) for (const position of positions) {
      matrix.run({ activity: "D3", version, seed, position, settings: { ds, level } }, compare => {
        const q = splitExercise(ds, position, level, seed, version);
        const answer = splitAnswer(q);
        const sets = ds.map(d => ({ divisor: d, digits: completes(q.prompt, [d]) }));
        const joint = completes(q.prompt, ds);
        compare("replay", splitExercise(ds, position, level, seed, version), q);
        compare("generator ID", q.id.split("/")[1], "v" + version);
        compare("intermediate sets", answer.sets, sets);
        compare("joint set", answer.joint, joint);
        compare("nonempty joint set", joint.length > 0, true);
        if (ds.length === 3) matrix.hit("three conditions");
        if (q.prompt.startsWith("?")) matrix.hit("leading gap");
      });
    }
  }
  matrix.done("D3", 8 * levels.length * seeds.length * 2 * positions.length, ["three conditions", "leading gap"]);
});

function allOrders(tiles: readonly number[]) {
  const assignments = new Map<number, number[]>();
  const visit = (value: number, order: number[], remaining: number[]) => {
    if (!remaining.length) {
      assignments.set(value, order);
      return;
    }
    const used = new Set<number>();
    for (const i of remaining) {
      const digit = tiles[i];
      if ((!order.length && digit === 0) || used.has(digit)) continue;
      used.add(digit);
      visit(value * 10 + digit, [...order, i], remaining.filter(j => j !== i));
    }
  };
  visit(0, [], tiles.map((_, i) => i));
  return assignments;
}

it("D18 independently enumerates D4 tile orders without conflating repeated copies or leading zeros", () => {
  const matrix = new Matrix();
  for (const ds of topics) for (const level of levels) for (const goal of buildGoals) for (const seed of seeds) {
    // The two versions differ only for 7. Enumerate the shared sets of tiles once.
    const versions = ds.length === 1 && ds[0] === 7 ? [1, 2] as const : [1] as const;
    for (const version of versions) for (const position of positions) {
      matrix.run({ activity: "D4", version, seed, position, settings: { ds, level, goal } }, compare => {
        const q = buildExercise(ds, goal, position, level, seed, version);
        const assignments = allOrders(q.tiles);
        const valid: number[] = [];
        const endings = digits.map(digit => ({ digit, legal: 0, passing: 0 }));
        for (const n of assignments.keys()) {
          const ending = endings[n % 10];
          ending.legal++;
          if (divisible(n, ds)) {
            ending.passing++;
            valid.push(n);
          }
        }
        valid.sort((a, b) => a - b);
        const minimum = valid[0] ?? null;
        const maximum = valid.at(-1) ?? null;
        const witness = goal === "largest" ? maximum : minimum;
        const actual = buildAnswer(q);
        compare("replay", buildExercise(ds, goal, position, level, seed, version), q);
        compare("generator ID", q.id.split("/")[1], "v" + version);
        compare("counts and extrema", {
          legal: actual.legal, passing: actual.passing, minimum: actual.minimum, maximum: actual.maximum, witness: actual.witness,
        }, { legal: assignments.size, passing: valid.length, minimum, maximum, witness });
        const remaining = [...assignments.keys()];
        const filters = ds.map(divisor => {
          const validNumbers = remaining.filter(number => number % divisor === 0);
          remaining.splice(0, remaining.length, ...validNumbers);
          return { divisor, passing: validNumbers.length };
        });
        compare("cumulative filter counts", actual.filters, filters);
        compare("ending partition counts", actual.endings, endings.filter(({ digit }) => q.tiles.includes(digit)));
        if (witness === null) {
          matrix.hit("impossible");
          compare("explicit no solution", assessBuild(q, [], true), "right");
        } else {
          compare("valid placement", assessBuild(q, assignments.get(witness)!), "right");
          if (minimum !== maximum) {
            matrix.hit("distinct extrema");
            if (goal !== "any") {
              const opposite = goal === "largest" ? minimum! : maximum!;
              compare("valid but nonoptimal placement", assessBuild(q, assignments.get(opposite)!), "not-extreme");
            }
          }
        }
        const zero = q.tiles.indexOf(0);
        if (zero >= 0) {
          matrix.hit("zero tile");
          compare("zero cannot start an arrangement", assessBuild(q, [zero]), "leading-zero");
        }
        if (new Set(q.tiles).size < q.tiles.length) {
          matrix.hit("repeated tiles");
          compare("one physical copy cannot be placed twice", assessBuild(q, [0, 0]), "duplicate");
        }
      });
    }
  }
  matrix.done("D4", (24 + 1) * levels.length * buildGoals.length * seeds.length * positions.length,
    ["impossible", "distinct extrema", "zero tile", "repeated tiles"]);
}, 60_000);

it("D18 checks D6 verdicts and D10 tailored choices against direct division", () => {
  const matrix = new Matrix();
  let followUps = 0;
  for (const seed of seeds) for (const position of positions) {
    const q = mixedExercise(seed, position);
    const exact = q.options.filter(d => q.number % d === 0);
    const rejects = q.options.filter(d => q.number % d !== 0);
    const source = { number: q.number, options: q.options, targetRule: q.target, rules: q.rules };
    matrix.run({ activity: "D6", version: 1, seed, position, settings: source }, compare => {
      compare("replay", mixedExercise(seed, position), q);
      compare("comparison rows", mixedRows(q).map(row => [row.divisor, row.pass]), q.options.map(d => [d, q.number % d === 0]));
      compare("inclusive answer", gradeMixed(q, exact.toReversed(), q.target), "right");
      compare("no offer after success", followUpFor(q, exact, q.target), null);
      compare("no offer with incomplete rule", followUpFor(q, exact, null), null);
    });

    function auditFollowUp(kind: "missing" | "extra" | "rule", picked: Divisor[], chosenRule: Divisor, focus: Divisor | null) {
      followUps++;
      const settings = { ...source, kind, picked, chosenRule, focus, witness: null as number | null,
        expectedResponse: null as Divisor[] | Partial<Record<Divisor, boolean>> | null };
      matrix.run({ activity: "D10", version: 1, seed, position, settings }, compare => {
        const task = followUpFor(q, picked, chosenRule);
        const compared = kind === "rule" ? [q.target, chosenRule] as const : q.options;
        if (task) {
          settings.witness = task.number;
          settings.expectedResponse = kind === "rule"
            ? Object.fromEntries(compared.map(d => [d, task.number % d === 0]))
            : compared.filter(d => task.number % d === 0);
        }
        compare("follow-up kind", task?.kind, kind);
        if (!task) return;
        matrix.hit(kind);
        compare("replay", followUpFor(q, picked, chosenRule), task);
        compare("witness changes the number", task.number !== q.number, true);
        compare("displayed tests", task.options, compared);
        if (focus !== null) {
          compare("target condition", task.number % focus === 0, kind === "missing");
          compare("exact selection", gradeFollowUp(task, compared.filter(d => task.number % d === 0), {}), "right");
        } else {
          const predicates = compared.map(d => task.number % d === 0);
          compare("passes exactly one test", predicates.filter(Boolean).length, 1);
          compare("one explicitly false answer is incomplete", gradeFollowUp(task, [], {
            [compared[predicates.indexOf(false)]]: false,
          }), "empty");
          compare("both explicit decisions", gradeFollowUp(task, [], { [q.target]: predicates[0], [chosenRule]: predicates[1] }), "right");
        }
      });
    }

    for (const rejected of rejects) auditFollowUp("extra", [...exact, rejected], q.target, rejected);
    if (exact.length > 1) for (const omitted of exact) {
      auditFollowUp("missing", exact.filter(d => d !== omitted), q.target, omitted);
    }
    for (const chosen of q.rules.filter(rule => rule !== q.target)) auditFollowUp("rule", exact, chosen, null);
  }
  matrix.done("D6/D10", seeds.length * positions.length + followUps, ["missing", "extra", "rule"]);
});

it("D18 finds D7 and D9 nearest changes and every D8 solution using bounded independent searches", () => {
  const matrix = new Matrix();
  for (const seed of seeds) for (const position of positions) {
    matrix.run({ activity: "D7", version: 1, seed, position, settings: null }, compare => {
      const q = groupExercise(seed, position);
      const lower = firstFit(q.total, [q.size], -1);
      const upper = firstFit(q.total, [q.size]);
      const actual = groupFacts(q.total, q.size);
      compare("replay", groupExercise(seed, position), q);
      compare("nearest exact endpoints", [actual.lower, actual.upper], [lower, upper]);
      compare("answers", [actual.loose, actual.remove, actual.add], [q.total - lower, q.total - lower, upper - q.total]);
      compare("exact response grade", gradeGroups(q, {
        loose: String(q.total - lower), remove: String(q.total - lower), add: String(upper - q.total),
      }).status, "right");
      if (lower === upper) matrix.hit("D7 exact zero change");
    });
    matrix.run({ activity: "D8", version: 1, seed, position, settings: null }, compare => {
      const q = solutionExercise(seed, position);
      const expected = [];
      for (let number = q.low; number <= q.high; number++) if (number % 10 === q.digit) {
        const tests = q.divisors.map(d => number % d === 0);
        expected.push({ number, tests, pass: tests.every(Boolean) });
      }
      compare("replay", solutionExercise(seed, position), q);
      compare("complete ordered proof", solutionRows(q.low, q.high, q.digit, q.divisors), expected);
      const valid = expected.filter(row => row.pass).map(row => row.number);
      compare("exact inclusive set", gradeSolutions(q, valid.toReversed(), !valid.length).status, "right");
      if (valid.length > 1) compare("omission", gradeSolutions(q, valid.slice(1), false).status, "missing");
      if (!valid.length) compare("empty input is not a no-solution claim", gradeSolutions(q, [], false).status, "empty");
      matrix.hit(valid.length === 0 ? "D8 empty" : valid.length === 1 ? "D8 single" : "D8 multiple");
      if (valid.includes(q.low) || valid.includes(q.high)) matrix.hit("D8 qualifying endpoint");
    });
    matrix.run({ activity: "D9", version: 1, seed, position, settings: null }, compare => {
      const q = storyExercise(seed, position);
      const direction = q.direction === "add" ? 1 : -1;
      const total = firstFit(q.start, q.sizes, direction, 1);
      const change = Math.abs(q.start - total);
      const actual = storyFacts(q.start, q.sizes, q.direction);
      const step = Math.max(...q.sizes);
      const candidates = Array.from({ length: change + 1 }, (_, distance) => q.start + direction * distance)
        .filter(n => n % step === 0);
      compare("replay", storyExercise(seed, position), q);
      compare("nearest change, both arrangements and candidate trace",
        [actual.total, actual.change, actual.groups, actual.candidates],
        [total, change, q.sizes.map(d => total / d), candidates]);
      compare("exact response grade", gradeStory(q, {
        selected: [...q.sizes].reverse(), direction: q.direction, change: String(change), total: String(total),
      }).status, "right");
      matrix.hit(change === 0 ? "D9 exact zero change" : "D9 " + q.direction);
    });
  }
  matrix.done("D7/D8/D9", 3 * seeds.length * positions.length,
    ["D7 exact zero change", "D8 empty", "D8 single", "D8 multiple", "D8 qualifying endpoint", "D9 exact zero change", "D9 add", "D9 remove"]);
});

const reload = <T>(book: T): T => JSON.parse(JSON.stringify(book));

it("D18 replays both D1/D3 round versions with exact saved positions and drafts after serialization and wrap", () => {
  const matrix = new Matrix();
  for (const seed of [1, maximumSeed - 1, maximumSeed]) {
    matrix.run({ activity: "D1", version: 2, seed, position: 3, settings: { ds: [4, 6], mode: "all", level: 2 } }, compare => {
      const previous: Book = { topic: 19, mode: "all", level: 2, seed, groups: {} };
      const original = changeRound(previous, { index: 3, drafts: { 3: { choices: [1, 2], input: "", phase: "open", hint: true } } });
      const newer = freshRound(original);
      compare("preserved v2 case", question(original), generateExercise([4, 6], "all", 3, 2, seed, 2));
      compare("new practice generator", activeRounds(newer).current.generator, 4);
      const revived = reload(newer);
      compare("current round replay", positions.map(index => question(changeRound(revived, { index }))),
        positions.map(index => question(changeRound(newer, { index }))));
      const old = swapRounds(revived);
      compare("previous round and its draft", old.groups["4-6/all/2"].current, original.groups["4-6/all/2"].current);
      compare("previous answers", positions.map(index => solutions(question(changeRound(old, { index })))),
        positions.map(index => solutions(generateExercise([4, 6], "all", index, 2, seed, 2))));
    });
    matrix.run({ activity: "D3", version: 1, seed, position: 4, settings: { ds: [4, 6], level: 3 } }, compare => {
      const original: LabBook = { mode: "combine", topic: 19, level: 3, goal: "any", rounds: {
        "combine/4-6/3/any": { current: { seed, index: 4, drafts: {} }, latest: seed },
      } };
      const saved = editLab(original, { step: 1, selection: [4], phase: "open" });
      const newer = newLab(saved);
      const revived = reload(newer);
      compare("new combine generator", revived.rounds["combine/4-6/3/any"].current.generator, 2);
      compare("current round replay", positions.map(index => labExercise(moveLab(revived, index))),
        positions.map(index => labExercise(moveLab(newer, index))));
      const old = swapLab(revived);
      compare("previous draft", activeLab(old), { ...activeLab(saved), hasPrevious: true });
      compare("previous ordered questions", positions.map(index => labExercise(moveLab(old, index))),
        positions.map(index => splitExercise([4, 6], index, 3, seed, 1)));
    });
  }
  const legacy = startBook({ "divisibility-position-v1": { topic: 0, mode: "decide", index: 0 },
    "divisibility-v1/2/decide/0": { choices: [0], input: "", phase: "right", hint: false } }, 1);
  expect(question(swapRounds(reload(freshRound(legacy))))).toEqual(exercise([2], "decide", 0));
  matrix.done("D1/D3 replay", 6);
});

function replayWorkbook<D extends { checked: boolean }, Q>(
  rounds: ReturnType<typeof workbookRounds<D>>, seed: number, draft: Partial<D>, questionAt: (seed: number, position: number) => Q,
) {
  const original = rounds.edit({ latest: seed, current: { seed, index: 2, drafts: {} } }, draft);
  const newer = rounds.fresh(original);
  const replayed = reload(newer);
  const open = rounds.swap(replayed);
  const prompts = (s: number) => positions.map(i => questionAt(s, i));
  expect(prompts(replayed.current.seed)).toEqual(prompts(newer.current.seed));
  expect(prompts(open.current.seed)).toEqual(prompts(seed));
  expect(rounds.read(open)).toEqual(rounds.read(original));
  expect(rounds.swap(open)).toEqual(replayed);
}

it("D18 keeps D7/D8/D9 drafts with their exact six saved questions through ordinary and wrapping replay", () => {
  for (const seed of [13, 132, 538, maximumSeed]) {
    replayWorkbook(groupRounds, seed, { add: "0" }, groupExercise);
    replayWorkbook(solutionRounds, seed, { input: "13", values: [] }, solutionExercise);
    replayWorkbook(storyRounds, seed, { change: "00", selected: [4], direction: "remove" }, storyExercise);
  }
});
