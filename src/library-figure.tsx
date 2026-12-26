import type { CSSProperties, ReactNode } from "react";
import type { LibraryFigure } from "./content/library";

function columnStyle(columns: number) {
  return { "--library-columns": columns } as CSSProperties;
}

function Grid({ cells }: { cells: string[][] }) {
  return <div className="library-figure-grid" aria-hidden="true" style={columnStyle(cells[0].length)}>
    {cells.flatMap((row, rowIndex) => row.map((cell, columnIndex) =>
      <span key={rowIndex + "-" + columnIndex} data-cell={cell}>{cell}</span>))}
  </div>;
}

function Drawing({ height, children }: { height: number; children: ReactNode }) {
  return <svg className="library-drawing" viewBox={`0 0 280 ${height}`} aria-hidden="true">{children}</svg>;
}

function labeledSquare(rows: string[]) {
  const edges = /^(\p{L})─+(\p{L})$/u;
  const top = rows[0].match(edges);
  const bottom = rows.at(-1)?.match(edges);
  const interior = rows.slice(1, -1);
  if (!top || !bottom || !interior.length || !interior.every(row => /^│[ ╱╲\p{L}]+│$/u.test(row))) return null;

  const marks = interior.join("").match(/[╱╲\p{L}]/gu) ?? [];
  const center = marks.length === 1 && /\p{L}/u.test(marks[0]) ? marks[0] : null;
  const slash = marks[0];
  const diagonal = (slash === "╱" || slash === "╲") && marks.every(mark => mark === slash);
  if (!center && !diagonal) return null;

  const corners = [
    { label: top[1], x: 70, y: 30, dx: -18, dy: -7 },
    { label: top[2], x: 210, y: 30, dx: 18, dy: -7 },
    { label: bottom[1], x: 70, y: 170, dx: -18, dy: 8 },
    { label: bottom[2], x: 210, y: 170, dx: 18, dy: 8 },
  ];
  return <Drawing height={200}>
    <rect className="library-shape" x={70} y={30} width={140} height={140} />
    {diagonal && <line className="library-accent-line" x1={70} x2={210}
      y1={slash === "╱" ? 170 : 30} y2={slash === "╱" ? 30 : 170} />}
    {corners.map(({ label, x, y, dx, dy }) => <g key={label}>
      <circle className="library-point" cx={x} cy={y} r={5} />
      <text x={x + dx} y={y + dy}>{label}</text>
    </g>)}
    {center && <g>
      <circle className="library-point" cx={140} cy={100} r={5} />
      <text x={156} y={113}>{center}</text>
    </g>}
  </Drawing>;
}

function parallelDirections(rows: string[]) {
  if (rows.length !== 6) return null;
  const line = /^(\p{L}) ─+$/u;
  const first = rows[0].match(line);
  const second = rows[1].match(line);
  const slants = rows[3].match(/^ *(\p{L}) +╲ +╱ +(\p{L}) *$/u);
  if (!first || !second || !slants || !/^ +╲ +╱ *$/.test(rows[2])
      || !/^ +╳ *$/.test(rows[4]) || !/^ +╱ +╲ *$/.test(rows[5])) return null;

  return <Drawing height={182}>
    <path className="library-line" d="M56 30H242 M56 66H242" />
    <text x={35} y={30}>{first[1]}</text>
    <text x={35} y={66}>{second[1]}</text>
    <path className="library-accent-line" d="M85 104L194 164 M195 104L86 164" />
    <text x={65} y={104}>{slants[1]}</text>
    <text x={215} y={104}>{slants[2]}</text>
  </Drawing>;
}

function numberRing(rows: string[]) {
  if (rows.length !== 5) return null;
  const [top, upper, middle, lower, bottom] = rows.map(row => row.trim().split(/\s+/));
  if (top.length !== 1 || bottom.length !== 1 || [upper, middle, lower].some(row => row.length !== 2)) return null;

  const stops = [top[0], upper[1], middle[1], lower[1], bottom[0], lower[0], middle[0], upper[0]];
  if (!stops.every(stop => /^\d+$/.test(stop))) return null;
  return <Drawing height={200}>
    <circle className="library-line" cx={140} cy={100} r={73} />
    {stops.map((stop, index) => {
      const angle = 2 * Math.PI * index / stops.length - Math.PI / 2;
      const x = 140 + 73 * Math.cos(angle);
      const y = 100 + 73 * Math.sin(angle);
      return <g key={index}>
        <circle className="library-stop" cx={x} cy={y} r={15} />
        <text x={x} y={y}>{stop}</text>
      </g>;
    })}
  </Drawing>;
}

function sightLine(rows: string[]) {
  if (rows.length !== 5 || !/^ +╱$/.test(rows[1]) || !/^ +╱$/.test(rows[3])) return null;
  const flag = /^(─+)● +(\d+)$/;
  const far = rows[0].match(flag);
  const near = rows[2].match(flag);
  const ruler = rows[4].match(/^(\d+)(─+)\?(─+)$/);
  if (!far || !near || !ruler) return null;

  const flagStart = 32;
  const flagWidth = 216;
  const pointX = (column: number) => flagStart + (flagWidth * column) / (rows[4].length - 1);
  const flagPoints = [
    { x: pointX(far[1].length), y: 35, label: far[2] },
    { x: pointX(near[1].length), y: 85, label: near[2] },
    { x: pointX(rows[4].indexOf("?")), y: 135, label: "?" },
  ];
  const [farPoint, , camera] = flagPoints;
  return <Drawing height={174}>
    {flagPoints.map(({ y }) =>
      <line className="library-line" key={y} x1={flagStart} y1={y} x2={flagStart + flagWidth} y2={y} />)}
    <line className="library-sight-line" x1={farPoint.x} y1={farPoint.y} x2={camera.x} y2={camera.y} />
    {flagPoints.map(({ x, y, label }, index) => <g key={y}>
      <circle className="library-point" cx={x} cy={y} r={5} />
      <text x={x} y={y + (index === 2 ? 22 : -16)}>{label}</text>
    </g>)}
    <circle className="library-point" cx={flagStart} cy={135} r={4} />
    <text x={flagStart} y={157}>{ruler[1]}</text>
  </Drawing>;
}

function midpointRectangle(rows: string[]) {
  const top = rows[0].match(/^┌─+(\p{L})─+┐$/u);
  const bottom = rows.at(-1)?.match(/^└─+(\p{L})─+┘$/u);
  const middle = rows[(rows.length - 1) / 2]?.match(/^(\p{L}) +(\p{L})$/u);
  if (!top || !bottom || !middle || !rows.some(row => /^│ *╱ +╲ *│$/.test(row))
      || !rows.some(row => /^│ *╲ +╱ *│$/.test(row))) return null;

  const width = 192;
  const height = width * (rows.length - 1) / (rows[0].length - 1);
  const topY = 30;
  const bottomY = topY + height;
  const midY = topY + height / 2;
  const points = [
    { x: 140, y: topY, dx: 0, dy: -16, label: top[1] },
    { x: 236, y: midY, dx: 18, dy: 0, label: middle[2] },
    { x: 140, y: bottomY, dx: 0, dy: 16, label: bottom[1] },
    { x: 44, y: midY, dx: -18, dy: 0, label: middle[1] },
  ];
  return <Drawing height={bottomY + 30}>
    <rect className="library-shape" x={44} y={topY} width={width} height={height} />
    <polygon className="library-diamond" points={points.map(({ x, y }) => `${x},${y}`).join(" ")} />
    {points.map(({ x, y, dx, dy, label }) => <g key={label}>
      <circle className="library-point" cx={x} cy={y} r={5} />
      <text x={x + dx} y={y + dy}>{label}</text>
    </g>)}
  </Drawing>;
}

function tileMove(rows: string[]) {
  const pattern = /^([■□](?: [■□])*) {2,}(?:→ )?([■□](?: [■□])*)$/;
  if (rows.filter(row => row.includes("→")).length !== 1) return null;
  const before: string[][] = [];
  const after: string[][] = [];
  for (const row of rows) {
    const groups = row.match(pattern);
    if (!groups) return null;
    before.push(groups[1].split(" "));
    after.push(groups[2].split(" "));
  }
  if ([before, after].some(board => board.some(row => row.length !== board[0].length))) return null;

  return <div className="library-tile-move" aria-hidden="true">
    <Grid cells={before} />
    <span>→</span>
    <Grid cells={after} />
  </div>;
}

export function LibraryFigureView({ figure }: { figure: LibraryFigure }) {
  const { rows } = figure;
  // Recognize connected forms from their row notation. Other rows stay as math text.
  const drawing = figure.kind === "diagram"
    ? labeledSquare(rows) ?? parallelDirections(rows) ?? numberRing(rows) ?? sightLine(rows)
      ?? midpointRectangle(rows) ?? tileMove(rows)
    : null;
  return <figure className="library-figure" role="img" aria-label={figure.alt}>
    {figure.kind === "grid" ? <Grid cells={rows.map(row => row.split(" "))} />
      : drawing ?? <pre className="library-diagram" aria-hidden="true"
        style={columnStyle(Math.max(...rows.map(row => [...row].length)))}>{rows.join("\n")}</pre>}
  </figure>;
}
