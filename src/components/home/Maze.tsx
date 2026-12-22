// A maze drawn once on the server. Depth-first carve with a fixed seed, then the
// solved route from the top-left door to the bottom-right one. Once on screen the
// route finds its way through, and wrong turns light up and die as it passes.

import { Once } from "./Once";
import s from "./home.module.css";

const COLS = 26;
const ROWS = 11;
const SIZE = 28;

type Cell = { right: boolean; down: boolean };

function build() {
  let n = 649;
  const rand = () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
  const cells: Cell[] = Array.from({ length: COLS * ROWS }, () => ({ right: true, down: true }));
  const parent = new Map<number, number>([[0, -1]]);
  const stack = [0];

  while (stack.length) {
    const at = stack[stack.length - 1];
    const x = at % COLS;
    const y = Math.floor(at / COLS);
    const next = [
      x > 0 ? at - 1 : -1,
      x < COLS - 1 ? at + 1 : -1,
      y > 0 ? at - COLS : -1,
      y < ROWS - 1 ? at + COLS : -1,
    ].filter((c) => c >= 0 && !parent.has(c));
    if (!next.length) {
      stack.pop();
      continue;
    }
    const to = next[Math.floor(rand() * next.length)];
    if (to === at + 1) cells[at].right = false;
    else if (to === at - 1) cells[to].right = false;
    else if (to === at + COLS) cells[at].down = false;
    else cells[to].down = false;
    parent.set(to, at);
    stack.push(to);
  }

  let walls = "";
  cells.forEach((cell, i) => {
    const x = (i % COLS) * SIZE;
    const y = Math.floor(i / COLS) * SIZE;
    if (cell.right && i % COLS < COLS - 1) walls += `M${x + SIZE} ${y}v${SIZE}`;
    if (cell.down && i < COLS * (ROWS - 1)) walls += `M${x} ${y + SIZE}h${SIZE}`;
  });

  const point = (at: number) =>
    `${(at % COLS) * SIZE + SIZE / 2} ${Math.floor(at / COLS) * SIZE + SIZE / 2}`;

  const route: number[] = [];
  for (let at = COLS * ROWS - 1; at !== -1; at = parent.get(at) ?? -1) route.unshift(at);

  const children = new Map<number, number[]>();
  parent.forEach((from, to) => children.set(from, [...(children.get(from) ?? []), to]));
  const onRoute = new Set(route);

  // Every turning off the route, followed for a few cells.
  const wrong: { d: string; at: number }[] = [];
  route.forEach((cell, i) => {
    for (const first of children.get(cell) ?? []) {
      if (onRoute.has(first)) continue;
      const cells = [cell, first];
      let next = children.get(first)?.[0];
      while (next !== undefined && cells.length < 7) {
        cells.push(next);
        next = children.get(next)?.[0];
      }
      if (cells.length > 2) wrong.push({ d: `M${cells.map(point).join("L")}`, at: i / route.length });
    }
  });

  return { walls, wrong, route: `M${-SIZE / 2} ${SIZE / 2}L${route.map(point).join("L")}h${SIZE}` };
}

const MAZE = build();
const W = COLS * SIZE;
const H = ROWS * SIZE;
const SECONDS = 5;

export function Maze() {
  return (
    <Once className={s.mazeBox} amount={0.8}>
      <svg className={s.maze} viewBox={`-16 -2 ${W + 32} ${H + 4}`} aria-hidden="true">
        <defs>
          <linearGradient id="maze-route" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={W} y2={H}>
            <stop offset="0" stopColor="#ff4f6e" />
            <stop offset="0.45" stopColor="#ff8c42" />
            <stop offset="0.8" stopColor="#ffd54a" />
          </linearGradient>
        </defs>
        <path
          className={s.mazeWalls}
          d={`${MAZE.walls}M0 0H${W}V${H - SIZE}M${W} ${H}H0V${SIZE}`}
        />
        {MAZE.wrong.map((turn) => (
          <path
            key={turn.d}
            className={s.mazeWrong}
            d={turn.d}
            pathLength={1}
            style={{ animationDelay: `${(turn.at * SECONDS).toFixed(2)}s` }}
          />
        ))}
        <path className={s.mazeRoute} d={MAZE.route} pathLength={1} stroke="url(#maze-route)" />
        <path className={s.mazeHead} d={MAZE.route} pathLength={1} />
      </svg>
    </Once>
  );
}
