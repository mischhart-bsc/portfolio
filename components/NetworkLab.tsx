"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { batlow, batlowCss } from "@/lib/batlow";
import { Network, sampleData, SHAPES, type Sample, type Shape } from "@/lib/network";

const GRID = 72;
const STEPS_PER_SECOND = 80;
const MAX_STEPS = 1000;
const RATE = 0.01;
const NAVY = batlowCss(0);
const LEFT = batlow(0.27);
const RIGHT = batlow(0.97);
const BANDS = 8;

const names: Record<Shape, string> = { moons: "Two moons", ring: "Ring", spiral: "Spiral" };

type Model = { net: Network; data: Sample[]; losses: number[]; steps: number };

const fresh = (shape: Shape, seed: number): Model => ({
  net: new Network([12, 12], seed),
  data: sampleData(shape, 2),
  losses: [],
  steps: 0,
});

function fit(canvas: HTMLCanvasElement) {
  const ratio = Math.min(2, devicePixelRatio || 1);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}

function drawField(canvas: HTMLCanvasElement, tile: HTMLCanvasElement, { net, data }: Model) {
  const { ctx, w, h } = fit(canvas);
  const image = new ImageData(GRID, GRID);
  for (let j = 0; j < GRID; j++) {
    for (let i = 0; i < GRID; i++) {
      const p = net.predict(((i + 0.5) / GRID) * 2 - 1, 1 - ((j + 0.5) / GRID) * 2);
      const band = (Math.min(BANDS - 1, Math.floor(p * BANDS)) + 0.5) / BANDS;
      const k = (j * GRID + i) * 4;
      for (let c = 0; c < 3; c++) image.data[k + c] = LEFT[c] + (RIGHT[c] - LEFT[c]) * band;
      image.data[k + 3] = 255;
    }
  }
  tile.width = tile.height = GRID;
  tile.getContext("2d")!.putImageData(image, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(tile, 0, 0, w, h);
  for (const { x, y, label } of data) {
    const px = ((x + 1) / 2) * w;
    const py = ((1 - y) / 2) * h;
    ctx.beginPath();
    if (label) ctx.rect(px - 4.5, py - 4.5, 9, 9);
    else ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fillStyle = label ? "#fff" : NAVY;
    ctx.strokeStyle = label ? NAVY : "#fff";
    ctx.lineWidth = 1.5;
    ctx.fill();
    ctx.stroke();
  }
}

function drawLoss(canvas: HTMLCanvasElement, losses: number[]) {
  const { ctx, w, h } = fit(canvas);
  const font = getComputedStyle(canvas).fontFamily;
  const [left, right, top, bottom] = [34, 14, 10, 24];
  const x = (i: number) => left + (i / MAX_STEPS) * (w - left - right);
  const y = (v: number) => top + (1 - Math.min(v, 0.8) / 0.8) * (h - top - bottom);
  ctx.font = `450 13px ${font}`;
  ctx.fillStyle = ctx.strokeStyle = NAVY;
  ctx.lineWidth = 1;
  for (const v of [0, 0.4, 0.8]) {
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.moveTo(left, y(v));
    ctx.lineTo(w - right, y(v));
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.textAlign = "right";
    ctx.fillText(v.toFixed(1), left - 8, y(v) + 4);
  }
  ctx.textAlign = "left";
  ctx.fillText("0", left, h - 6);
  ctx.textAlign = "right";
  ctx.fillText(`${MAX_STEPS.toLocaleString("en")} steps`, w - right, h - 6);
  if (losses.length < 2) return;
  ctx.lineWidth = 2;
  ctx.lineJoin = "round";
  ctx.beginPath();
  losses.forEach((v, i) => ctx.lineTo(x(i), y(v)));
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x(losses.length - 1), y(losses[losses.length - 1]), 4, 0, Math.PI * 2);
  ctx.fill();
}

export default function NetworkLab() {
  const field = useRef<HTMLCanvasElement>(null);
  const chart = useRef<HTMLCanvasElement>(null);
  const model = useRef<Model | null>(null);
  const tile = useRef<HTMLCanvasElement | null>(null);
  const [shape, setShape] = useState<Shape>("moons");
  const [brush, setBrush] = useState<0 | 1>(0);
  const [running, setRunning] = useState(false);
  const [inView, setInView] = useState(false);
  const [stats, setStats] = useState({ steps: 0, loss: 0, accuracy: 0 });
  const seed = useRef(4);

  const render = useCallback(() => {
    if (!field.current || !chart.current) return;
    model.current ??= fresh("moons", seed.current);
    tile.current ??= document.createElement("canvas");
    const m = model.current;
    drawField(field.current, tile.current, m);
    drawLoss(chart.current, m.losses);
    const right = m.data.filter((d) => Number(m.net.predict(d.x, d.y) > 0.5) === d.label).length;
    setStats({ steps: m.steps, loss: m.losses.at(-1) ?? 0, accuracy: right / m.data.length });
  }, []);

  useEffect(() => {
    const observer = new ResizeObserver(render);
    observer.observe(field.current!);
    let seen = false;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        // Training starts by itself the first time, afterwards the visitor decides.
        if (entry.isIntersecting && !seen) {
          seen = true;
          setRunning(!matchMedia("(prefers-reduced-motion: reduce)").matches);
        }
      },
      { threshold: 0.35 },
    );
    watcher.observe(field.current!);
    document.fonts.ready.then(render);
    return () => {
      observer.disconnect();
      watcher.disconnect();
    };
  }, [render]);

  useEffect(() => {
    if (!running || !inView) return;
    let frame = 0;
    let last = performance.now();
    let owed = 0;
    const loop = (time: number) => {
      const m = model.current!;
      // Same pace on every display, and no sprint after a dropped frame.
      owed = Math.min(6, owed + (Math.max(0, time - last) / 1000) * STEPS_PER_SECOND);
      last = time;
      const before = m.steps;
      for (; owed >= 1 && m.steps < MAX_STEPS; owed--, m.steps++) {
        m.losses.push(m.net.step(m.data, RATE));
      }
      if (m.steps !== before) render();
      if (m.steps < MAX_STEPS) frame = requestAnimationFrame(loop);
      else setRunning(false);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [running, inView, render]);

  function restart(next: Shape) {
    seed.current += 1;
    const data = next === shape ? model.current?.data : undefined;
    model.current = fresh(next, seed.current);
    if (data) model.current.data = data;
    setShape(next);
    setRunning(true);
    render();
  }

  function add(event: React.PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const m = model.current!;
    m.data.push({
      x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
      y: 1 - ((event.clientY - rect.top) / rect.height) * 2,
      label: brush,
    });
    // Give the network time to react to the new point.
    if (m.steps > MAX_STEPS - 500) {
      m.steps = 0;
      m.losses = [];
    }
    setRunning(true);
    render();
  }

  return (
    <div className="lab network">
      <canvas
        ref={field}
        className="field"
        onPointerDown={add}
        role="img"
        aria-label={`Decision regions of the network after ${stats.steps} steps. ${Math.round(stats.accuracy * 100)} percent of the points are classified correctly.`}
      />
      <div className="network-side">
        <fieldset className="segments">
          <legend>Pattern to learn</legend>
          {SHAPES.map((s) => (
            <label key={s}>
              <input type="radio" name="shape" checked={shape === s} onChange={() => restart(s)} />
              <span>{names[s]}</span>
            </label>
          ))}
        </fieldset>
        <fieldset className="segments">
          <legend>Click in the field to add</legend>
          {([0, 1] as const).map((c) => (
            <label key={c}>
              <input type="radio" name="brush" checked={brush === c} onChange={() => setBrush(c)} />
              <span>{c ? "□ Squares" : "● Circles"}</span>
            </label>
          ))}
        </fieldset>
        <div className="controls">
          <button
            type="button"
            className="button small"
            disabled={stats.steps >= MAX_STEPS}
            onClick={() => setRunning(!running)}
          >
            {running ? "Pause" : "Train"}
          </button>
          <button type="button" className="button small" onClick={() => restart(shape)}>
            Start over
          </button>
        </div>
        <div className="loss">
          <p>
            <b>Loss {stats.steps > 0 && stats.loss < 0.001 ? "below 0.001" : stats.loss.toFixed(3)}</b> after {stats.steps.toLocaleString("en")} steps,{" "}
            {Math.round(stats.accuracy * 100)}% of points classified correctly
          </p>
          <canvas ref={chart} aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
