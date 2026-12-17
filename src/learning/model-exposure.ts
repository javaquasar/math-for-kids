import { completeSharing } from "../math/sharing.ts";
import type { Scene } from "../content/inventory-schema.ts";

// Use the givens in either orientation, without publishing an expected answer.
export function rectangleKey(supply: number, rows: number, columns: number) {
  return ["rectangle", supply, Math.min(rows, columns), Math.max(rows, columns)].join("/");
}

export function numeralKey(value: number) {
  return "digits/" + value;
}

function groupKey({ plates, each, outside }: { plates: number; each: number; outside: number }) {
  return ["groups", plates, each, outside].join("/");
}

// C03 hides the starting total. Match its givens to a completed lab distribution.
export function sawGroups(keys: string[] | undefined, seen?: ReadonlySet<string>) {
  if (!keys?.length || !seen) return false;
  for (const key of seen) {
    if (!/^(?:[0-9]|1[0-9]|2[0-4])\/[1-6]$/.test(key)) continue;
    const [total, plates] = key.split("/").map(Number);
    const groups = completeSharing({ total, plates, each: 0, outside: total });
    if (keys.includes(groupKey(groups))) return true;
  }
  return false;
}

export function modelKeys(scenes: Scene[]) {
  const keys: string[] = [];
  for (const scene of scenes) {
    switch (scene.kind) {
      case "sharing": keys.push(groupKey(scene)); break;
      case "frame": keys.push(rectangleKey(scene.supply, scene.rows, scene.columns)); break;
      case "array": keys.push(rectangleKey(scene.rows * scene.columns + scene.spare, scene.rows, scene.columns)); break;
      case "fact": keys.push(rectangleKey(scene.product, scene.left, scene.right)); break;
      case "digits": keys.push(numeralKey(Number(scene.numeral))); break;
    }
  }
  return keys;
}

export function disclosed(keys: string[] | undefined, seen: ReadonlySet<string>) {
  return !!keys && keys.length > 0 && keys.every(key => seen.has(key));
}
