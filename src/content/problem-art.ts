import type { Arrangement } from "../math/sharing.ts";
import type { Rectangle } from "../math/arrays.ts";
import type { Locale } from "./publication.ts";

export type Artwork = { markup: string; width: number; height: number; locale: Locale | "neutral" };

const width = 640;
const seedMark = '<g id="seed"><ellipse rx="7" ry="5" transform="rotate(-32)" fill="#bb793c" stroke="#57321d" stroke-width="1.5"/><path d="M-3.1 1.8 2.4-1.6" stroke="#fddc95" stroke-width="1.5" stroke-linecap="round"/></g>';
const plantMark = '<g id="plant"><path d="M0 10V-2M0 2C-2-5-8-8-10-4C-9 1-4 4 0 2ZM0 0C0-7 6-10 10-7C10-2 4 1 0 0Z" fill="#6ba852" stroke="#2e5134" stroke-width="2" stroke-linecap="round"/></g>';
const potMark = '<g id="pot"><path d="M-37 5H37L28 50Q26 57 19 57H-19Q-26 57-28 50Z" fill="#d58c5b" stroke="#7b4633" stroke-width="3"/><ellipse cy="2" rx="39" ry="21" fill="#f3b284" stroke="#7b4633" stroke-width="3"/><ellipse cy="2" rx="31" ry="15" fill="#eedcbd" stroke="#ac7c58" stroke-width="2"/></g>';

export const packLabel = { en: "Seeds", uk: "Насіння", ru: "Семена" } as const;

function draw(height: number, body: readonly string[], locale: Artwork["locale"] = "neutral"): Artwork {
  const lang = locale === "neutral" ? "" : ` xml:lang="${locale}"`;
  const markup = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"${lang}>`,
    "<defs>", seedMark, plantMark, potMark, "</defs>",
    `<rect width="${width}" height="${height}" fill="#f7fcf0" rx="25"/>`,
    ...body, "</svg>", "",
  ].join("\n");
  return { markup, width, height, locale };
}

function mark(id: "seed" | "plant" | "pot", x: number, y: number) {
  return `<use href="#${id}" x="${x}" y="${y}"/>`;
}

function grid(count: number, columns: number, left: number, top: number, dx: number, dy: number,
  render: (x: number, y: number) => string) {
  return Array.from({ length: count }, (_, n) =>
    render(left + (n % columns) * dx, top + Math.floor(n / columns) * dy));
}

export function packArtwork(packs: readonly [number, number], locale: Locale) {
  return draw(206, packs.flatMap((count, i) => {
    const x = 186 + i * 268;
    return [
      `<g data-pack="${i + 1}"><rect x="${x - 99}" y="29" width="198" height="149" rx="17" fill="#fffdf3" stroke="#42604b" stroke-width="3"/>`,
      `<path d="M${x - 78} 51h156" stroke="#a8bf79" stroke-width="6" stroke-linecap="round"/>`,
      `<text x="${x}" y="91" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="700" fill="#274435">${packLabel[locale]}</text>`,
      `<text x="${x}" y="148" text-anchor="middle" font-family="sans-serif" font-size="42" font-weight="700" fill="#274435">${count}</text></g>`,
    ];
  }), locale);
}

type SeedArrangement = Pick<Arrangement, "plates" | "each" | "outside">;

export function potArtwork({ plates, each, outside }: SeedArrangement) {
  if (![plates, each, outside].every(Number.isInteger) || plates < 1 || plates > 5 ||
    each < 0 || each > 3 || outside < 0 || outside > 12) throw new Error("Seed diagram outside its approved layout");
  const spacing = 105;
  const pots = Array.from({ length: plates }, (_, i) => {
    const x = width / 2 + (i - (plates - 1) / 2) * spacing;
    return [
      '<g data-pot="">',
      mark("pot", x, 64),
      ...Array.from({ length: each }, (_, j) => mark("seed", x + (j - (each - 1) / 2) * 17, 64)),
      "</g>",
    ].join("\n");
  });
  const loose = outside ? [
    '<g data-loose=""><rect x="134" y="146" width="372" height="47" rx="14" fill="#fff5de" stroke="#887454" stroke-width="2" stroke-dasharray="6 4"/>',
    ...grid(outside, outside, width / 2 - (outside - 1) * 14, 169, 28, 0, (x, y) => mark("seed", x, y)),
    "</g>",
  ] : [];
  return draw(outside ? 216 : 150, [...pots, ...loose]);
}

export function placementArtwork() {
  const arrow = (x: number) =>
    `<path d="M${x} 61h45m-10-9 10 9-10 9" fill="none" stroke="#446648" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  return draw(120, [
    '<rect x="108" y="14" width="190" height="92" rx="18" fill="#fffdf3" stroke="#a6ba95" stroke-width="2"/>',
    '<rect x="342" y="14" width="190" height="92" rx="18" fill="#fffdf3" stroke="#a6ba95" stroke-width="2"/>',
    mark("seed", 143, 61), arrow(166), '<use href="#pot" transform="translate(251 56) scale(.53)"/>',
    mark("plant", 377, 61), arrow(400),
    '<rect x="470" y="44" width="34" height="35" rx="6" fill="#edf6e3" stroke="#446648" stroke-width="2"/>',
  ]);
}

export function trayArtwork(rect: Rectangle, solved: boolean) {
  const { rows, columns, product, supply, spare } = rect;
  if (rows > 4 || columns > 6) throw new Error("Tray diagram outside its approved layout");
  const left = 95 + (6 - columns) * 18;
  return draw(230, [
    '<rect x="59" y="24" width="286" height="181" rx="18" fill="#d5e7cc" stroke="#517452" stroke-width="2.5"/>',
    '<rect x="380" y="24" width="200" height="181" rx="18" fill="#fff5de" stroke="#887454" stroke-width="2" stroke-dasharray="6 4"/>',
    ...grid(product, columns, left, 61, 43, 38, (x, y) => {
      const row = Math.round((y - 61) / 38);
      const column = Math.round((x - left) / 43);
      return [
        `<g data-space=""><rect x="${x - 17}" y="${y - 15}" width="34" height="30" rx="6" fill="#f2f7e8" stroke="#62826b" stroke-width="1.5"/>`,
        solved && row * columns + column < supply ? mark("plant", x, y) : "",
        "</g>",
      ].join("");
    }),
    '<g data-supply="">',
    ...grid(solved ? spare : supply, 5, 414, 52, 33, 40, (x, y) => mark("plant", x, y)),
    "</g>",
  ]);
}
