"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { batlowCss } from "@/lib/batlow";
import { chapterT } from "@/lib/chapters";
import { buildMaze, search, type Maze, type Result } from "@/lib/search";

const COLS = 25;
const ROWS = 15;
const START = 7 * COLS + 11;
const GOAL = 13 * COLS + 23;
const TILES_PER_SECOND = 90;

const NAVY = batlowCss(0);
const FLOOR = batlowCss(chapterT("programming"));
const SEEN = batlowCss(0.97);

function paint(
  canvas: HTMLCanvasElement,
  maze: Maze,
  goal: number,
  result: Result,
  shown: number,
) {
  const ctx = canvas.getContext("2d")!;
  const width = canvas.clientWidth;
  const ratio = Math.min(2, devicePixelRatio || 1);
  const cell = width / COLS;
  const height = cell * ROWS;
  if (canvas.width !== Math.round(width * ratio)) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.fillStyle = FLOOR;
  ctx.fillRect(0, 0, width, height);
  const box = (i: number, inset: number) => {
    const x = (i % COLS) * cell;
    const y = Math.floor(i / COLS) * cell;
    ctx.fillRect(x + inset, y + inset, cell - 2 * inset, cell - 2 * inset);
  };
  ctx.fillStyle = SEEN;
  result.searched.slice(0, shown).forEach((i) => box(i, 0.75));
  ctx.fillStyle = NAVY;
  maze.walls.forEach((wall, i) => wall && box(i, -0.25));

  const centre = (i: number): [number, number] => [
    ((i % COLS) + 0.5) * cell,
    (Math.floor(i / COLS) + 0.5) * cell,
  ];
  if (shown >= result.searched.length && result.path.length > 1) {
    ctx.strokeStyle = NAVY;
    ctx.lineWidth = Math.max(2, cell * 0.2);
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.beginPath();
    result.path.forEach((i, k) => (k ? ctx.lineTo(...centre(i)) : ctx.moveTo(...centre(i))));
    ctx.stroke();
  }
  // Start: disc. Goal: ring. Different shapes, so colour is not needed.
  ctx.fillStyle = NAVY;
  ctx.beginPath();
  ctx.arc(...centre(START), cell * 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.strokeStyle = NAVY;
  ctx.lineWidth = Math.max(2, cell * 0.2);
  ctx.beginPath();
  ctx.arc(...centre(goal), cell * 0.36, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

export default function SearchLab() {
  const root = useRef<HTMLDivElement>(null);
  const plainCanvas = useRef<HTMLCanvasElement>(null);
  const guidedCanvas = useRef<HTMLCanvasElement>(null);
  const [seed, setSeed] = useState(6);
  const [maze, setMaze] = useState(() => buildMaze(COLS, ROWS, 6));
  const [goal, setGoal] = useState(GOAL);
  const [tool, setTool] = useState<"goal" | "walls">("goal");
  const [run, setRun] = useState(0);
  const brush = useRef<boolean | null>(null);
  const lastTile = useRef(-1);
  /** Performance time at which the race started, or null to show the end result. */
  const race = useRef<number | null>(null);

  const plain = useMemo(() => search(maze, START, goal, false), [maze, goal]);
  const guided = useMemo(() => search(maze, START, goal, true), [maze, goal]);

  const render = useCallback(
    (shown: number) => {
      if (plainCanvas.current) paint(plainCanvas.current, maze, goal, plain, shown);
      if (guidedCanvas.current) paint(guidedCanvas.current, maze, goal, guided, shown);
    },
    [maze, goal, plain, guided],
  );

  useEffect(() => {
    let frame = 0;
    const total = Math.max(plain.searched.length, guided.searched.length);
    const loop = (time: number) => {
      const shown =
        race.current === null
          ? Infinity
          : Math.max(0, ((time - race.current) / 1000) * TILES_PER_SECOND);
      render(shown);
      if (shown < total) frame = requestAnimationFrame(loop);
      else race.current = null;
    };
    frame = requestAnimationFrame(loop);
    const observer = new ResizeObserver(() => race.current === null && render(Infinity));
    observer.observe(plainCanvas.current!);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [render, run, plain, guided]);

  const start = useCallback(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    race.current = performance.now();
    setRun((r) => r + 1);
  }, []);

  useEffect(() => {
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watcher.disconnect();
        start();
      },
      { threshold: 0.4 },
    );
    watcher.observe(root.current!);
    return () => watcher.disconnect();
  }, [start]);

  function tileAt(event: React.PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.floor(((event.clientX - rect.left) / rect.width) * COLS);
    const y = Math.floor(((event.clientY - rect.top) / rect.height) * ROWS);
    return x < 0 || y < 0 || x >= COLS || y >= ROWS ? -1 : y * COLS + x;
  }

  function apply(tile: number, wall: boolean) {
    const x = tile % COLS;
    const y = Math.floor(tile / COLS);
    const edge = x === 0 || y === 0 || x === COLS - 1 || y === ROWS - 1;
    if (tile < 0 || edge || tile === START || tile === goal || maze.walls[tile] === wall) return;
    race.current = null;
    setMaze((m) => ({ ...m, walls: m.walls.map((w, i) => (i === tile ? wall : w)) }));
  }

  function moveGoal(tile: number, animate: boolean) {
    if (tile < 0 || tile === goal || tile === START || maze.walls[tile]) return;
    setGoal(tile);
    if (animate) start();
    else race.current = null;
  }

  function onDown(event: React.PointerEvent<HTMLCanvasElement>) {
    const tile = tileAt(event);
    if (tile < 0) return;
    if (tool === "goal") {
      moveGoal(tile, true);
      return;
    }
    brush.current = !maze.walls[tile];
    lastTile.current = tile;
    apply(tile, brush.current);
  }

  function onMove(event: React.PointerEvent<HTMLCanvasElement>) {
    if (event.buttons !== 1 || event.pointerType === "touch") return;
    if (tool === "goal") moveGoal(tileAt(event), false);
    else if (brush.current !== null) {
      // A fast pointer skips tiles, so fill in the line since the last event.
      const to = tileAt(event);
      const from = lastTile.current;
      if (to < 0 || from < 0) return;
      const [x0, y0] = [from % COLS, Math.floor(from / COLS)];
      const [dx, dy] = [(to % COLS) - x0, Math.floor(to / COLS) - y0];
      const steps = Math.max(1, Math.abs(dx), Math.abs(dy));
      for (let i = 1; i <= steps; i++) {
        const x = x0 + Math.round((dx * i) / steps);
        const y = y0 + Math.round((dy * i) / steps);
        apply(y * COLS + x, brush.current);
      }
      lastTile.current = to;
    }
  }

  function onKey(event: React.KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: COLS, ArrowUp: -COLS }[event.key];
    if (!step) return;
    event.preventDefault();
    moveGoal(goal + step, false);
  }

  const reachable = plain.path.length > 0;
  const panels = [
    { name: "Dijkstra", canvas: plainCanvas, result: plain },
    { name: "A*", canvas: guidedCanvas, result: guided },
  ];

  return (
    <div ref={root} className="lab">
      <div className="controls">
        <fieldset className="segments">
          <legend>Click or drag in a maze to</legend>
          {(["goal", "walls"] as const).map((t) => (
            <label key={t}>
              <input type="radio" name="tool" checked={tool === t} onChange={() => setTool(t)} />
              <span>{t === "goal" ? "Move the goal" : "Draw walls"}</span>
            </label>
          ))}
        </fieldset>
        <button type="button" className="button small" onClick={start}>
          Search again
        </button>
        <button
          type="button"
          className="button small"
          onClick={() => {
            setSeed(seed + 1);
            setMaze(buildMaze(COLS, ROWS, seed + 1));
            setGoal(GOAL);
            start();
          }}
        >
          New maze
        </button>
      </div>
      <div
        className="mazes"
        role="application"
        tabIndex={0}
        aria-label="Two copies of one maze. Use the arrow keys to move the goal."
        onKeyDown={onKey}
      >
        {panels.map(({ name, canvas, result }) => (
          <figure key={name}>
            <canvas
              ref={canvas}
              style={{ aspectRatio: `${COLS} / ${ROWS}`, cursor: tool === "goal" ? "pointer" : "crosshair" }}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={() => (brush.current = null)}
            />
            <figcaption>
              <b>{name}</b> {result.searched.length} tiles searched
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="result" aria-live="polite">
        {reachable
          ? `Both found a path of ${plain.path.length - 1} steps. A* looked at ${
              plain.searched.length > guided.searched.length
                ? `${plain.searched.length - guided.searched.length} fewer tiles.`
                : "just as many tiles this time."
            }`
          : "No way through. Open a wall and both will try again."}
      </p>
      <p className="hint">
        <span className="swatch" style={{ background: SEEN }} /> searched tile
      </p>
    </div>
  );
}
