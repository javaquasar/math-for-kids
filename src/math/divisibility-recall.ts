export type Groups = { boxes: number; each: number; loose: number };

export function pencilTotal({ boxes, each, loose }: Groups) {
  return boxes * each + loose;
}

export function groupEquation(group: Groups) {
  return `${group.boxes} × ${group.each} + ${group.loose} = ${pencilTotal(group)}`;
}
