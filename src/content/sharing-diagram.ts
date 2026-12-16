import { completeSharing, type Arrangement } from "../math/sharing.ts";

export const sharingDiagramSize = { width: 640, height: 288 };

const positions: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
  [],
  [[0, 0]],
  [[-15, 0], [15, 0]],
  [[-15, -12], [15, -12], [0, 15]],
  [[-15, -15], [15, -15], [-15, 15], [15, 15]],
];

// Use language-neutral marks. The episode supplies a localized description of the same quantities.
export function sharingDiagram(values: Arrangement) {
  completeSharing(values);
  const { plates, each, outside } = values;
  if (plates > 5 || each > 4 || outside > 9) throw new Error("Review drawing is outside the layout range");
  const { width, height } = sharingDiagramSize;
  const orange = (x: number, y: number) => '<use href="#orange" x="' + x + '" y="' + y + '"/>';
  const plateMarks = Array.from({ length: plates }, (_, i) => {
    const x = width / 2 + (i - (plates - 1) / 2) * 112;
    return [
      '<g data-plate="" transform="translate(' + x + ' 87)">',
      '<circle cy="3" r="48" fill="#b9ddcf"/>',
      '<circle r="48" fill="#ecfff5" stroke="#126950" stroke-width="2.5"/>',
      '<circle r="40" fill="#d6f4e6" stroke="#8ac4b2" stroke-width="2"/>',
      ...positions[each].map(([x, y]) => orange(x, y)),
      '</g>',
    ].join("\n");
  });
  const loose = Array.from({ length: outside }, (_, i) =>
    orange(width / 2 + (i - (outside - 1) / 2) * 45, 217));
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + ' ' + height + '">',
    '<defs><g id="orange">',
    '<circle r="11.5" fill="#ffae37" stroke="#843d15" stroke-width="1.8"/>',
    '<path d="M-8 0a8 8 0 0 0 15 2A9 9 0 0 1-8 0" fill="#ea7119"/>',
    '<path d="M-7-3q1-3 3.5-3.5" fill="none" stroke="#fff0b0" stroke-linecap="round" stroke-width="2"/>',
    '<path d="M0-10q1-7 9-5-2 7-9 5Z" fill="#55b884" stroke="#145843" stroke-width="1.3"/>',
    '</g></defs>',
    '<rect width="640" height="288" rx="26" fill="#fffefb"/>',
    ...plateMarks,
    '<g data-loose=""><rect x="74" y="175" width="492" height="83" rx="18" fill="#fff5df" stroke="#917050" stroke-width="2" stroke-dasharray="8 5"/>',
    ...loose,
    '</g></svg>',
    '',
  ].join("\n");
}
