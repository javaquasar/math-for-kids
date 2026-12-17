import { useId } from "react";
import "./card-figure.css";

import type { FigureScene, FrameResult, Scene } from "../content/inventory-schema";
import { useLanguage } from "../language";

type Regions = {
  selected: string | null;
  onSelect: (id: string) => void;
  disabled: boolean;
  looseFirst?: boolean;
};

const cardWidth = 360;
const tileStep = 32;
const tileSize = 27;

const orangePositions = [
  [],
  [[0, 0]],
  [[-12, 0], [12, 0]],
  [[-12, -9], [12, -9], [0, 12]],
  [[-11, -11], [11, -11], [-11, 12], [11, 12]],
  [[-14, -12], [14, -12], [0, 1], [-14, 14], [14, 14]],
];

function SharingFigure({ scene, regions, study }: {
  study?: boolean;
  scene: Extract<Scene, { kind: "sharing" }>;
  regions?: Regions;
}) {
  const { t } = useLanguage();
  const orange = "#" + useId();
  const { plates, each, outside } = scene;
  const plateDescription = each === 0
    ? t("labEmptyPlateCount", { count: plates })
    : t("labPlateScene", { plates: t("labPlateCount", { count: plates }), oranges: t("labOrangeCount", { count: each }) });
  const description = t("labSharingScene", { plates: plateDescription, loose: t("labLooseOrangeCount", { count: outside }) })
    + (study ? " " + t("studyLoose", { count: outside }) : "");
  const perRow = 3;
  const loosePerRow = 8;
  // Swap the two disjoint hit regions while preserving their labels and the spoken order.
  const platesTop = regions?.looseFirst && !study ? 172 : 12;
  const looseTop = regions?.looseFirst && !study ? 12 : 172;

  function region(id: "plates" | "loose") {
    if (!regions) return {};
    return {
      "data-region": id,
      "data-selected": regions.selected === id,
      "data-selectable": !regions.disabled,
      onClick: regions.disabled ? undefined : () => regions.onSelect(id),
    };
  }

  return (
    <figure className="card-diagram" data-scene="sharing">
      <svg viewBox={`0 0 ${cardWidth} 332`} role="img" aria-label={description}>
        <defs>
          <g id={orange.slice(1)}>
            <circle r="8.2" fill="#ffb747" stroke="#874013" strokeWidth="1.25" />
            <path d="M-6.15 1.5q6 5.2 12.6-.25-2.25 6.25-7.15 5.7-3.85-.4-5.45-5.45Z" fill="#f28a2b" />
            <path d="M-4.9-2.45q.45-2.35 2.85-3.1" fill="none" stroke="#fff4b8" strokeLinecap="round" strokeWidth="1.5" />
            <path d="M-.15-7.2q.7-4.85 6.6-4.45-1.6 4.65-6.6 4.45Z" fill="#69b58d" stroke="#24583f" strokeWidth="1" />
          </g>
        </defs>
        <g {...region("plates")}>
          <rect className="card-diagram-zone" x="12" y={platesTop} width="336" height="148" rx="18" />
          {Array.from({ length: plates }, (_, index) => {
            const row = Math.floor(index / perRow);
            const rowLength = Math.min(perRow, plates - row * perRow);
            const x = cardWidth / 2 + (index % perRow - (rowLength - 1) / 2) * 102;
            const y = platesTop + (plates <= perRow ? 73 : 39 + row * 69);
            return (
              <g key={index} transform={`translate(${x} ${y})`}>
                <circle cy="3" r="31" fill="#bedbd0" />
                <circle className="card-diagram-plate" r="31" />
                <circle className="card-diagram-plate-well" r="25" />
                {orangePositions[each].map(([left, top], i) => <use key={i} href={orange} x={left} y={top} />)}
              </g>
            );
          })}
        </g>
        <g {...region("loose")}>
          <rect className="card-diagram-zone" x="12" y={looseTop} width="336" height="148" rx="18" />
          {Array.from({ length: outside }, (_, index) => {
            const row = Math.floor(index / loosePerRow);
            const rowLength = Math.min(loosePerRow, outside - row * loosePerRow);
            const x = cardWidth / 2 + (index % loosePerRow - (rowLength - 1) / 2) * 30;
            const y = looseTop + (outside <= loosePerRow ? 74 : 57 + row * 33);
            return <use key={index} href={orange} x={x} y={y} />;
          })}
        </g>
        {study && <g className="study-mark">
          <rect x={180 - outside * 15 - 5} y="222" width={outside * 30 + 10} height="46" rx="18" />
          <path d="M180 268v12" />
          <text x="180" y="306">{outside}</text>
        </g>}
      </svg>
    </figure>
  );
}

function Tile({ x, y, empty = false }: { x: number; y: number; empty?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {!empty && <rect className="card-diagram-tile-shadow" width={tileSize} height={tileSize} y="2" rx="5" />}
      <rect className={empty ? "card-diagram-cell" : "card-diagram-tile"} width={tileSize} height={tileSize} rx="5" />
      {!empty && <path className="card-diagram-tile-shine" d="M5 10V7q0-2 2-2h6" />}
    </g>
  );
}

function TileRows({ rows, columns, top, supply, filled, empty = false }: {
  rows: number;
  columns: number;
  top: number;
  supply?: number;
  filled?: number;
  empty?: boolean;
}) {
  return Array.from({ length: rows }, (_, row) => {
    const length = supply === undefined ? columns : Math.min(columns, supply - row * columns);
    const left = (cardWidth - length * tileStep + tileStep - tileSize) / 2;
    return Array.from({ length }, (_, col) =>
      <Tile key={`${row}-${col}`} x={left + col * tileStep} y={top + row * tileStep}
        empty={empty || (filled !== undefined && row * columns + col >= filled)} />,
    );
  });
}

function ArrayFigure({ scene, study }: { study?: boolean; scene: Extract<Scene, { kind: "array" }> }) {
  const { t } = useLanguage();
  const { rows, columns, spare, side } = scene;
  const top = study ? 60 : 27;
  const left = (cardWidth - columns * tileStep + tileStep - tileSize) / 2;
  const right = cardWidth - left;
  const arrayBottom = top + rows * tileStep;
  const height = arrayBottom + (spare ? 62 : 14);
  const description = [t("labArrayScene"), study && t("studySides", { rows, columns }), side && t("labArraySide"), spare > 0 && t(spare === 1 ? "labArraySingle" : "labArrayLoose")].filter(Boolean).join(" ");

  return (
    <figure className="card-diagram" data-scene="array">
      <svg viewBox={`0 0 ${cardWidth} ${height}`} role="img" aria-label={description}>
        <rect className="card-diagram-zone" x="12" y="8" width="336" height={arrayBottom} rx="16" />
        <TileRows rows={rows} columns={columns} top={top} />
        {study && <g className="study-mark">
          <path d={`M${left} 51v-7H${right}v7 M${left - 8} ${top}h-7V${arrayBottom - 5}h7`} />
          <text x={cardWidth / 2} y="36">{columns}</text>
          <text x={left - 36} y={(top + arrayBottom) / 2 + 6}>{rows}</text>
        </g>}
        {side && <path className="card-diagram-side" d={`M${left} 21v-6h${right - left}v6`} />}
        {spare > 0 && <>
          <rect className="card-diagram-loose-tray" x="12" y={arrayBottom + 16} width="336" height="38" rx="12" />
          <TileRows rows={1} columns={spare} top={arrayBottom + 21} />
        </>}
      </svg>
      <div className="card-diagram-counting">
        <div role="group" aria-label={t("labArrayRows")}>
          {Array.from({ length: rows }, (_, row) => (
            <div key={row} role="group" aria-label={t("labRowOnly")}>
              {Array.from({ length: columns }, (_, col) => <p key={col}>{t("labTileOnly")}</p>)}
            </div>
          ))}
        </div>
        {spare > 0 && <div role="group" aria-label={t(spare === 1 ? "labLooseTile" : "labLooseTiles")}>
          {Array.from({ length: spare }, (_, index) => <p key={index}>{t("labTileOnly")}</p>)}
        </div>}
      </div>
    </figure>
  );
}

function FrameFigure({ scene }: { scene: Extract<Scene, { kind: "frame" }> }) {
  const { t } = useLanguage();
  const { rows, columns, supply } = scene;
  const supplyColumns = 10;
  const supplyRows = Math.ceil(supply / supplyColumns);
  const tiles = t("labTilesToPlace", { tiles: t("labTileCount", { count: supply }) });
  const description = t("labFrameDescription", {
    rows: t("labRowCount", { count: rows }), columns: t("labColumnCount", { count: columns }), supply: tiles,
  });
  return (
    <figure className="card-diagram card-diagram-frame" data-scene="frame" role="img" aria-label={description}>
      <div className="card-diagram-panel" aria-hidden="true">
        <p>{t("labEmptyFrame")}</p>
        <svg viewBox={`0 0 ${cardWidth} ${rows * tileStep + 16}`}>
          <TileRows rows={rows} columns={columns} top={8} empty />
        </svg>
      </div>
      <div className="card-diagram-panel" aria-hidden="true">
        <p>{tiles}</p>
        <svg viewBox={`0 0 ${cardWidth} ${Math.max(1, supplyRows) * tileStep + 16}`}>
          <TileRows rows={supplyRows} columns={supplyColumns} top={8} supply={supply} />
        </svg>
      </div>
    </figure>
  );
}

function FrameResultFigure({ scene }: { scene: FrameResult }) {
  const { t } = useLanguage();
  const { rows, columns, filled, missing, spare } = scene;
  const top = 27;
  const bottom = top + rows * tileStep;
  const description = t("labFrameResultDescription", {
    rows: t("labRowCount", { count: rows }), columns: t("labColumnCount", { count: columns }),
    placed: filled, empty: missing, spare,
  });
  return <figure className="card-diagram" data-scene="frame-result" role="img" aria-label={description}>
    <svg viewBox={`0 0 ${cardWidth} ${bottom + (spare ? 62 : 14)}`} aria-hidden="true">
      <rect className="card-diagram-zone" x="12" y="8" width="336" height={bottom} rx="16" />
      <TileRows rows={rows} columns={columns} top={top} filled={filled} />
      {spare > 0 && <>
        <rect className="card-diagram-loose-tray" x="12" y={bottom + 16} width="336" height="38" rx="12" />
        <TileRows rows={1} columns={spare} top={bottom + 21} />
      </>}
    </svg>
  </figure>;
}

function MathTile({ value, marked }: { value: string | number; marked?: boolean }) {
  return (
    <span className="card-diagram-math-tile" data-marked={marked || undefined}>
      <svg viewBox="0 0 60 60" aria-hidden="true">
        <rect x="3" y="4" width="54" height="53" rx="12" className="card-diagram-tile-shadow" />
        <rect x="3" y="2" width="54" height="53" rx="12" className="card-diagram-tile" />
      </svg>
      <span>{value}</span>
    </span>
  );
}

function DigitsFigure({ scene, changed }: { changed?: number; scene: Extract<Scene, { kind: "digits" }> }) {
  const { t } = useLanguage();
  const digits = [...scene.numeral];
  const result = scene.sum ?? t("labMathBlank");
  const equation = t("labAddition", { addends: digits.join(` ${t("labMathPlus")} `), result });
  return (
    <figure className="card-diagram card-diagram-numbers" data-scene="digits"
      role="img" aria-label={t("labDigitFigure", { numeral: scene.numeral, equation })
        + (changed !== undefined ? " " + t("studyAddend", { digit: digits[changed] }) : "")}>
      <div className="card-diagram-digit-line" aria-hidden="true">
        {digits.map((digit, index) => <MathTile key={index} value={digit} marked={changed === index} />)}
      </div>
      <div className="card-diagram-equation" aria-hidden="true">
        {digits.map((digit, index) => <span key={index}>{index > 0 && "+ "}{changed === index ? <mark>{digit}</mark> : digit}</span>)}
        <span>= <strong>{scene.sum ?? "?"}</strong></span>
      </div>
    </figure>
  );
}

function FactFigure({ scene }: { scene: Extract<Scene, { kind: "fact" }> }) {
  const { t } = useLanguage();
  const { left, right, product } = scene;
  return (
    <figure className="card-diagram card-diagram-numbers" data-scene="fact"
      role="img" aria-label={t("labFactFigure", { left, right, product })}>
      <div className="card-diagram-equation card-diagram-fact" aria-hidden="true">
        <span>{left} × {right}</span>
        <span>= <MathTile value={product} /></span>
      </div>
    </figure>
  );
}

export function CardFigure({ scene, regions, study }: {
  scene: FigureScene; regions?: Regions; study?: { changed?: number };
}) {
  switch (scene.kind) {
    case "sharing": return <SharingFigure scene={scene} regions={regions} study={!!study} />;
    case "array": return <ArrayFigure scene={scene} study={!!study} />;
    case "frame": return <FrameFigure scene={scene} />;
    case "frame-result": return <FrameResultFigure scene={scene} />;
    case "digits": return <DigitsFigure scene={scene} changed={study?.changed} />;
    case "fact": return <FactFigure scene={scene} />;
  }
}
