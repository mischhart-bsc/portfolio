"use client";

import { useEffect, useRef } from "react";
import { batlow, css } from "@/lib/batlow";
import { layout, type Dot, type Layout, type Options, type Scene } from "@/lib/stage";
import type { Quake } from "@/lib/stats";

const DURATION = 1100;
const STAGGER = 500;
const REPLAY = 6500;
const DOT = css(batlow(1));
const INK = "rgb(255 243 252)";
const MONTHS =
  "January February March April May June July August September October November December".split(" ");

const LABELLED = new Set<Scene>(["years", "break", "share", "answer"]);

const ease = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const clamp = (x: number) => Math.min(1, Math.max(0, x));

type Props = {
  quakes: Quake[];
  scene: Scene;
  options: Options;
  /** Changing this number plays the earthquakes in order again. */
  replay: number;
  onYear: (text: string) => void;
};

export default function QuakeStage({ quakes, scene, options, replay, onYear }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const show = useRef<((scene: Scene, options: Options) => void) | null>(null);
  const play = useRef<(() => void) | null>(null);

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const size = { w: 0, h: 0 };
    let current: { scene: Scene; options: Options } | null = null;
    let target: Layout = { dots: [], labels: [], lines: [] };
    let from: Dot[] = [];
    let now: Dot[] = [];
    let startedAt = 0;
    let replayAt = -1;
    let frame = 0;
    let visible = true;
    let font = "sans-serif";

    const firstYear = quakes[0][4];
    const span = quakes[quakes.length - 1][4] + 1 - firstYear;
    // Moment each earthquake strikes during the replay, from 0 to 1.
    const strikes = quakes.map((q) => (q[4] - firstYear + (q[5] - 1) / 12) / span);

    function draw(time: number) {
      frame = 0;
      const elapsed = time - startedAt;
      const moving = elapsed < DURATION + STAGGER;
      const drifting = current?.scene === "noise" && !still.matches;
      const playing = replayAt >= 0;
      const played = playing ? (time - replayAt) / REPLAY : 2;

      now = target.dots.map((to, i) => {
        const a = from[i] ?? to;
        const p = ease(clamp((elapsed - ((i * 7919) % 1000) * 0.001 * STAGGER) / DURATION));
        const d = {
          x: a.x + (to.x - a.x) * p,
          y: a.y + (to.y - a.y) * p,
          r: a.r + (to.r - a.r) * p,
          alpha: a.alpha + (to.alpha - a.alpha) * p,
          fill: a.fill + (to.fill - a.fill) * p,
        };
        if (drifting) {
          d.x += Math.sin(time * 0.0007 + i * 1.7) * 16 * p;
          d.y += Math.cos(time * 0.0009 + i * 2.3) * 16 * p;
        }
        return d;
      });

      const ratio = Math.min(2, devicePixelRatio || 1);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, size.w, size.h);
      ctx.fillStyle = DOT;
      ctx.strokeStyle = DOT;

      now.forEach((d, i) => {
        if (d.alpha <= 0.005) return;
        let grow = 1;
        if (playing) {
          const age = (played - strikes[i]) * REPLAY;
          if (age < 0) return;
          grow = Math.min(1, age / 160);
          const wave = age / (500 + (quakes[i][2] - 6.5) * 700);
          if (wave < 1) {
            ctx.globalAlpha = (1 - wave) * 0.7;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(d.x, d.y, d.r + wave * (10 + (quakes[i][2] - 6.5) * 42), 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        const line = Math.min(1.4, d.r * 0.5);
        if (d.fill > 0.01) {
          ctx.globalAlpha = d.alpha * d.fill;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r * grow, 0, Math.PI * 2);
          ctx.fill();
        }
        if (d.fill < 0.99) {
          ctx.globalAlpha = d.alpha;
          ctx.lineWidth = line;
          ctx.beginPath();
          ctx.arc(d.x, d.y, Math.max(0.4, d.r - line / 2), 0, Math.PI * 2);
          ctx.stroke();
        }
      });

      // Axes and notes arrive once the dots have nearly settled.
      const notes = clamp((elapsed - DURATION * 0.75) / 400);
      if (notes > 0) {
        for (const line of target.lines) {
          ctx.globalAlpha = notes * (line.strong ? 1 : line.dashed ? 0.9 : 0.55);
          ctx.strokeStyle = INK;
          ctx.lineWidth = line.strong ? 2 : line.dashed ? 1.5 : 1;
          ctx.setLineDash(line.dashed ? [6, 4] : []);
          ctx.lineJoin = "round";
          ctx.beginPath();
          line.points.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
          ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.fillStyle = INK;
        for (const label of target.labels) {
          ctx.globalAlpha = notes * (label.strong ? 1 : 0.88);
          ctx.font = `${label.strong ? 600 : 450} ${size.w < 900 ? 12.5 : 14}px ${font}`;
          ctx.textAlign = label.align ?? "left";
          ctx.fillText(label.text, label.x, label.y);
        }
      }
      ctx.globalAlpha = 1;

      if (playing) {
        const year = Math.min(quakes[quakes.length - 1][4], firstYear + Math.floor(played * span));
        if (played < 1) onYear(String(year));
        else if (played > 1.2) replayAt = -1;
        else onYear(`${firstYear} to ${firstYear + span - 1}`);
      }
      if (visible && (moving || drifting || replayAt >= 0)) request();
    }

    function request() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function go(next: Scene, opts: Options, instant = false) {
      hide();
      if (!size.w) {
        current = { scene: next, options: opts };
        return;
      }
      const first = !current || from.length === 0;
      if (next !== "map" && replayAt >= 0) {
        replayAt = -1;
        onYear(`${firstYear} to ${firstYear + span - 1}`);
      }
      current = { scene: next, options: opts };
      target = layout(next, quakes, size, opts);
      from = first || instant || still.matches ? target.dots : now;
      startedAt =
        first || instant || still.matches
          ? performance.now() - DURATION - STAGGER - 400
          : performance.now();
      request();
    }

    function resize() {
      const rect = el.getBoundingClientRect();
      if (rect.width === size.w && rect.height === size.h) return;
      size.w = rect.width;
      size.h = rect.height;
      const ratio = Math.min(2, devicePixelRatio || 1);
      el.width = Math.round(size.w * ratio);
      el.height = Math.round(size.h * ratio);
      if (current) go(current.scene, current.options, true);
    }

    function hide() {
      if (tip.current) tip.current.hidden = true;
    }

    function point(event: PointerEvent) {
      const box = tip.current!;
      const rect = el.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      let best = -1;
      let distance = 18 ** 2;
      if (replayAt < 0) {
        now.forEach((d, i) => {
          const gap = (d.x - x) ** 2 + (d.y - y) ** 2;
          if (d.alpha > 0.05 && gap < distance) [best, distance] = [i, gap];
        });
      }
      if (best < 0) return hide();
      const q = quakes[best];
      const average = target.averages?.[best];
      const n = current!.options.n;
      const [head, body] =
        average !== undefined && n > 1
          ? [`Average ${average.toFixed(2)}`, `of ${n} random earthquakes`]
          : [
              `Magnitude ${q[2].toFixed(1)}`,
              `${MONTHS[q[5] - 1]} ${q[4]}, ${q[3]} km deep.${
                // The label only means something once the story has introduced it.
                LABELLED.has(current!.scene) ? (q[6] ? " Tsunami label." : " No tsunami label.") : ""
              }`,
            ];
      box.children[0].textContent = head;
      box.children[1].textContent = body;
      box.hidden = false;
      const left = Math.min(size.w - box.offsetWidth - 12, Math.max(12, now[best].x + 14));
      const above = now[best].y - box.offsetHeight - 14;
      box.style.transform = `translate(${left}px, ${above < 64 ? now[best].y + 16 : above}px)`;
    }

    const observer = new ResizeObserver(resize);
    observer.observe(el);
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) request();
    });
    watcher.observe(el);
    el.addEventListener("pointermove", point);
    el.addEventListener("pointerdown", point);
    el.addEventListener("pointerleave", hide);
    addEventListener("scroll", hide, { passive: true });
    document.fonts.ready.then(() => {
      font = getComputedStyle(el).fontFamily;
      request();
    });

    show.current = go;
    play.current = () => {
      if (still.matches) return;
      replayAt = performance.now();
      request();
    };
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      watcher.disconnect();
      el.removeEventListener("pointermove", point);
      el.removeEventListener("pointerdown", point);
      el.removeEventListener("pointerleave", hide);
      removeEventListener("scroll", hide);
      show.current = null;
      play.current = null;
    };
  }, [quakes, onYear]);

  useEffect(() => {
    show.current?.(scene, options);
  }, [scene, options]);

  useEffect(() => {
    // Someone who lands in the middle of the page did not ask for the intro.
    if (replay > 0 || scrollY < 40) play.current?.();
  }, [replay]);

  return (
    <>
      <canvas ref={canvas} className="stage-canvas" aria-hidden="true" />
      <div ref={tip} className="tip" hidden>
        <strong />
        <span />
      </div>
    </>
  );
}
