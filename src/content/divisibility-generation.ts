import { throughNextMultiple, type Divisor } from "../math/divisibility";
import type { Exercise, Level, Mode } from "./divisibility";

type Draw = (size: number) => number;
type Bounds = { min: number; max: number };
type Question = Pick<Exercise, "prompt" | "options">;

function seededDraw(seed: number, topic: string, mode: Mode, level: Level): Draw {
  let state = seed;
  for (const character of `${topic}/${mode}/${level}`) {
    state = Math.imul(state ^ character.charCodeAt(0), 16777619) >>> 0;
  }
  return size => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor(state / 0x100000000 * size);
  };
}

function shuffled<T>(items: readonly T[], draw: Draw) {
  const result = [...items];
  for (let end = result.length - 1; end > 0; end--) {
    const index = draw(end + 1);
    [result[end], result[index]] = [result[index], result[end]];
  }
  return result;
}

function* candidates({ min, max }: Bounds, period: number, residue: number, draw: Draw) {
  const first = min + ((residue - min % period + period) % period);
  const count = Math.floor((max - first) / period) + 1;
  const start = draw(count);
  for (let offset = 0; offset < count; offset++) yield first + ((start + offset) % count) * period;
}

function numberPicker(bounds: Bounds, period: number, draw: Draw) {
  const used = new Set<number>();
  return (residue: number, gap = 0) => {
    // The worked Add view also shows the preceding multiple when a gap is needed.
    const min = bounds.min + (gap ? period - gap : 0);
    for (const value of candidates({ min, max: bounds.max - gap }, period, residue, draw)) {
      if (used.has(value)) continue;
      used.add(value);
      return value;
    }
    throw new Error("No unused number in divisibility range");
  };
}

function linkedSlots(digits: readonly string[], leading: boolean) {
  const slots: number[][] = [];
  for (let left = leading ? 0 : 1; left < (leading ? 1 : digits.length); left++) {
    for (let right = left + 1; right < digits.length; right++) {
      if (digits[left] === digits[right]) slots.push([left, right]);
    }
  }
  return slots;
}

function missingDigits(bounds: Bounds, period: number, level: Level, all: boolean, size: number, draw: Draw,
  focusUnits: boolean, limitFree: boolean): Question[] {
  const width = String(bounds.min).length;
  // Raising every gap by one adds this amount. When the period divides it, every legal digit works.
  const free = (slots: readonly number[]) => slots.reduce((sum, slot) => sum + 10 ** (width - 1 - slot), 0) % period === 0;
  // Save one fixed ending for reflection. The other five questions require the units digit.
  const positions = focusUnits ? [1 + draw(2), 3, 3, 3, 3, 3] : level === 1 ? [1, 2, 2, 3, 3, 3] : Array.from({ length: width - 1 }, (_, index) => index + 1);
  const placeOrder = shuffled(positions, draw);
  // The first question retains its leading digit so alternating seed ranges stay visible.
  const leadingCase = level > 1 ? 1 + draw(size - 1) : -1;
  const pairCases = level === 2 ? new Set(shuffled(Array.from({ length: size }, (_, i) => i), draw).slice(0, 3)) : new Set<number>();
  const used = new Set<string>();
  const informative = positions.filter(slot => !free([slot]));
  // Reserve the round's only free gap for the leading digit, where it may be unavoidable.
  let freeAvailable = level === 1;
  return Array.from({ length: size }, (_, index) => {
    const leading = index === leadingCase;
    const mayBeFree = !limitFree || leading || freeAvailable;
    const linked = all && (level === 3 || pairCases.has(index));
    for (const witness of candidates(bounds, period, 0, draw)) {
      const digits = [...String(witness)];
      const pairs = linked ? shuffled(linkedSlots(digits, leading), draw) : [[leading ? 0 : placeOrder[index % placeOrder.length]]];
      for (const planned of pairs) {
        let slots = planned;
        if (!mayBeFree && free(planned)) {
          if (linked) continue;
          slots = [informative[index % informative.length]];
        }
        const prompt = digits.map((digit, position) => slots.includes(position) ? "?" : digit).join("");
        if (used.has(prompt)) continue;
        used.add(prompt);
        if (free(slots)) freeAvailable = false;
        return { prompt, options: Array.from({ length: 10 }, (_, digit) => digit) };
      }
    }
    throw new Error("No unused completion in divisibility range");
  });
}

export function generateRound(ds: readonly Divisor[], mode: Mode, level: Level, seed: number, size: number,
  stream: "original" | "practice" | "combine" = "original", limitFree = false): Question[] {
  const topic = ds.join("-");
  const draw = seededDraw(seed, stream === "combine" ? "combine/" + topic : topic, mode, level);
  const scale = 10 ** (level + 2);
  // Opposite leading bands guarantee distinct aligned openings, even at seed wrap.
  const lower = stream === "combine" ? seed % 2 === 1 : seed % 2 === 0;
  const bounds = lower ? { min: scale, max: 5 * scale - 1 }
    : { min: 5 * scale, max: (level === 1 ? 9 : 10) * scale - 1 };
  // The first positive common multiple is the period even when divisors share factors.
  const period = throughNextMultiple(1, ds);
  if (mode === "one" || mode === "all") {
    const focusUnits = stream === "practice" && level === 1 && [2, 5, 10].includes(period);
    return missingDigits(bounds, period, level, mode === "all", size, draw, focusUnits, limitFree);
  }

  const pickNumber = numberPicker(bounds, period, draw);
  const nonzero = Array.from({ length: period - 1 }, (_, index) => index + 1);
  if (mode === "add") {
    const zeroCount = period === 2 ? 3 : period === 3 ? 2 : 1 + draw(2);
    const gapPool = level === 1 ? nonzero.slice(0, 6) : level === 3 ? nonzero.slice(Math.floor(period / 2) - 1) : nonzero;
    const gapOrder = shuffled(gapPool, draw);
    const gaps = shuffled(Array.from({ length: size }, (_, index) =>
      index < zeroCount ? 0 : gapOrder[(index - zeroCount) % gapOrder.length]), draw);
    return gaps.map(gap => ({ prompt: String(pickNumber((period - gap) % period, gap)), options: [] }));
  }

  const near = nonzero.filter(residue => Math.min(residue, period - residue) <= 2);
  const partial = ds.length > 1 ? nonzero.filter(residue => ds.some(d => residue % d === 0)) : [];
  let needsSingleZero = stream === "practice" && period === 100;
  const wrong = () => {
    if (needsSingleZero) {
      needsSingleZero = false;
      return (1 + draw(9)) * 10;
    }
    const pool = level === 1 ? near : partial.length && (level === 3 || draw(2) === 0) ? partial : nonzero;
    return pool[draw(pool.length)];
  };
  if (mode === "decide") {
    const yesCount = 2 + draw(3);
    const verdicts = shuffled(Array.from({ length: size }, (_, i) => i < yesCount), draw);
    return verdicts.map(yes => ({ prompt: String(pickNumber(yes ? 0 : wrong())), options: [1, 0] }));
  }

  const matchCounts = shuffled(Array.from({ length: size }, (_, i) => i < 3 ? i + 1 : 1 + draw(3)), draw);
  const layout = shuffled([0, 1, 2, 3], draw);
  // Each position holds a match and a distractor somewhere in the first four cases.
  const rotations = shuffled([0, 1, 2, 3], draw);
  return matchCounts.map((count, index) => {
    const rotation = rotations[index] ?? draw(4);
    const options = layout.map(place => pickNumber((place + rotation) % 4 < count ? 0 : wrong()));
    return { prompt: "", options };
  });
}
