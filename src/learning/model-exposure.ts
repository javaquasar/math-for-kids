import type { Scene } from "../content/inventory-schema.ts";

// Use the givens in either orientation, without publishing an expected answer.
export function rectangleKey(supply: number, rows: number, columns: number) {
  return ["rectangle", supply, Math.min(rows, columns), Math.max(rows, columns)].join("/");
}

export function numeralKey(value: number) {
  return "digits/" + value;
}

export function modelKeys(scenes: Scene[]) {
  const keys: string[] = [];
  for (const scene of scenes) {
    switch (scene.kind) {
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
