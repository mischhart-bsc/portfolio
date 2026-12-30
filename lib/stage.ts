import { normalPdf, random, type Quake } from "./stats.ts";

export const SCENES = [
  "map",
  "noise",
  "count",
  "averages",
  "years",
  "break",
  "share",
  "answer",
] as const;
export type Scene = (typeof SCENES)[number];

/** Target of one dot. `fill` runs from 0 (ring) to 1 (disc). */
export type Dot = { x: number; y: number; r: number; alpha: number; fill: number };

export type Label = {
  x: number;
  y: number;
  text: string;
  align?: CanvasTextAlign;
  strong?: boolean;
};
export type Line = { points: [number, number][]; dashed?: boolean; strong?: boolean };
export type Layout = { dots: Dot[]; labels: Label[]; lines: Line[]; averages?: number[] };

type Box = { x: number; y: number; w: number; h: number };
export type Size = { w: number; h: number };

export const isWide = (s: Size) => s.w >= 900;

/** Where charts are drawn: beside the text on wide screens, above it on narrow ones. */
export function chartBox({ w, h }: Size): Box {
  if (isWide({ w, h })) {
    const x = Math.max(w * 0.46, w / 2 - 20);
    return { x, y: 130, w: w - x - Math.max(48, w * 0.05), h: h - 230 };
  }
  return { x: 20, y: 92, w: w - 40, h: h * 0.5 - 154 };
}

/** Equal Earth projection (Šavrič, Patterson & Jenny 2018), centred on `lon0`. */
export function equalEarth(lon: number, lat: number, lon0: number): [number, number] {
  const [a1, a2, a3, a4] = [1.340264, -0.081106, 0.000893, 0.003796];
  const l = ((((lon - lon0 + 180) % 360) + 360) % 360) - 180;
  const k = Math.sqrt(3) / 2;
  const p = Math.asin(k * Math.sin((lat * Math.PI) / 180));
  const p2 = p * p;
  const p6 = p2 * p2 * p2;
  const x =
    ((l * Math.PI) / 180) * (Math.cos(p) / (k * (a1 + 3 * a2 * p2 + p6 * (7 * a3 + 9 * a4 * p2))));
  return [x, p * (a1 + a2 * p2 + p6 * (a3 + a4 * p2))];
}
const EARTH_W = 5.41;

function mapDots(quakes: Quake[], size: Size, full: boolean) {
  const wide = isWide(size);
  const box = chartBox(size);
  // Narrow screens crop to the Pacific instead of shrinking the whole world.
  const width = full
    ? wide
      ? Math.min(size.w * 0.99, (size.h - 60) * 2.05)
      : Math.max(size.w * 1.55, size.h * 0.8)
    : wide
      ? size.w * 0.64
      : size.w * 1.35;
  const scale = width / EARTH_W;
  const cx = full ? size.w * (wide ? 0.53 : 0.5) : size.w * (wide ? 0.67 : 0.5);
  const cy = full ? (wide ? size.h * 0.49 : size.h * 0.33) : box.y + box.h * 0.48;
  const lon0 = wide ? 160 : 175;
  const unit = Math.max(0.62, Math.min(1.25, width / 1200));
  return quakes.map((q) => {
    const [x, y] = equalEarth(q[0], q[1], lon0);
    return {
      x: cx + x * scale,
      y: cy - y * scale,
      r: (1.7 + (q[2] - 6.5) * 2.7) * unit,
      alpha: 0.86,
      fill: 1,
    };
  });
}

type Column = { centre: number; width: number; dots: number[] };

/** Piles dots into columns with the largest pitch that still fits the height. */
function pile(columns: Column[], box: Box) {
  const perRow = (c: Column, pitch: number) => Math.max(1, Math.floor(c.width / pitch));
  let pitch = 15;
  while (
    pitch > 1.5 &&
    columns.some(
      (c) => c.width < pitch || Math.ceil(c.dots.length / perRow(c, pitch)) * pitch > box.h,
    )
  ) {
    pitch -= 0.05;
  }
  const place = new Map<number, { x: number; y: number }>();
  for (const c of columns) {
    const n = perRow(c, pitch);
    c.dots.forEach((dot, k) => {
      place.set(dot, {
        x: c.centre + ((k % n) - (n - 1) / 2) * pitch,
        y: box.y + box.h - (Math.floor(k / n) + 0.5) * pitch,
      });
    });
  }
  return { place, pitch, perRow: (c: Column) => perRow(c, pitch) };
}

const ringSafe = (pitch: number) => Math.max(0.9, pitch * 0.42);

export type Options = { n: number; draw: number };

export function layout(scene: Scene, quakes: Quake[], size: Size, options: Options): Layout {
  const box = chartBox(size);
  const base = box.y + box.h;
  const wide = isWide(size);

  if (scene === "map") return { dots: mapDots(quakes, size, true), labels: [], lines: [] };

  if (scene === "noise") {
    const rnd = random(11);
    const area = wide
      ? { x: size.w * 0.45, y: 90, w: size.w * 0.52, h: size.h - 140 }
      : { x: 8, y: 76, w: size.w - 16, h: size.h * 0.46 - 60 };
    return {
      dots: quakes.map((q) => ({
        x: area.x + rnd() * area.w,
        y: area.y + rnd() * area.h,
        r: (1.7 + (q[2] - 6.5) * 2) * (wide ? 1 : 0.8),
        alpha: 0.35 + rnd() * 0.5,
        fill: 1,
      })),
      labels: [],
      lines: [],
    };
  }

  if (scene === "count") {
    const x = (m: number) => box.x + ((m - 6.4) / 2.8) * box.w;
    const columns: Column[] = Array.from({ length: 27 }, (_, i) => {
      const tenth = 65 + i;
      return {
        centre: x(tenth / 10),
        width: (box.w / 28) * 0.94,
        dots: quakes.flatMap((q, k) => (Math.round(q[2] * 10) === tenth ? [k] : [])),
      };
    });
    const { place, pitch } = pile(columns, box);
    return {
      dots: quakes.map((_, i) => ({ ...place.get(i)!, r: ringSafe(pitch), alpha: 0.95, fill: 1 })),
      labels: [
        ...[6.5, 7, 7.5, 8, 8.5, 9].map((m) => ({
          x: x(m),
          y: base + 22,
          text: m.toFixed(1),
          align: "center" as const,
        })),
        { x: box.x + box.w, y: base + 44, text: "Magnitude", align: "right" },
        { x: x(6.5) - 6, y: box.y - 14, text: "131 earthquakes of magnitude 6.5", strong: true },
        { x: x(9.1) + 6, y: base - 22, text: "2 of 9.1", align: "right", strong: true },
      ],
      lines: [{ points: [[box.x, base + 3], [box.x + box.w, base + 3]] }],
    };
  }

  if (scene === "averages") {
    const { n, draw } = options;
    const tenths = quakes.map((q) => Math.round(q[2] * 10));
    const mu = tenths.reduce((a, b) => a + b, 0) / tenths.length;
    const sigma = Math.sqrt(tenths.reduce((a, b) => a + (b - mu) ** 2, 0) / tenths.length);
    const error = sigma / Math.sqrt(n);
    const rnd = random(100 + n * 17 + draw * 1009);
    const sums = quakes.map((_, i) => {
      if (n === 1) return tenths[i];
      let sum = 0;
      for (let k = 0; k < n; k++) sum += tenths[Math.floor(rnd() * tenths.length)];
      return sum;
    });
    // Sums are whole numbers, so bins must hold a whole number of them.
    const step = 1 / (n * error);
    const k = Math.max(1, Math.round(0.22 / step));
    const [from, to] = [-3.2, 5];
    const x = (z: number) => box.x + ((z - from) / (to - from)) * box.w;
    const bins = new Map<number, number[]>();
    sums.forEach((s, i) => {
      const bin = Math.floor((s - 65 * n) / k);
      if (!bins.has(bin)) bins.set(bin, []);
      bins.get(bin)!.push(i);
    });
    const binZ = k * step;
    const width = x(binZ) - x(0);
    const columns = [...bins].map(([bin, dots]) => ({
      centre: x(((65 * n + bin * k + (k - 1) / 2) / n - mu) / error),
      width: width * 0.96,
      dots,
    }));
    const { place, pitch, perRow } = pile(columns, { ...box, y: box.y + 26, h: box.h - 26 });
    const across = perRow(columns[0]);
    const curve: [number, number][] = [];
    for (let z = from; z <= to + 0.001; z += 0.05) {
      curve.push([x(z), base - ((quakes.length * normalPdf(z) * binZ) / across) * pitch]);
    }
    return {
      dots: quakes.map((_, i) => ({ ...place.get(i)!, r: ringSafe(pitch), alpha: 0.95, fill: 1 })),
      averages: sums.map((s) => s / n / 10),
      labels: [
        ...[-2, 0, 2, 4].map((z) => ({
          x: x(z),
          y: base + 22,
          text: z === 0 ? "mean" : `${z > 0 ? "+" : "−"}${Math.abs(z)}`,
          align: "center" as const,
        })),
        {
          x: box.x + box.w,
          y: base + 44,
          text: "Distance from the mean, in standard errors",
          align: "right",
        },
        {
          x: box.x + box.w,
          y: box.y + (wide ? 34 : 4),
          text: "Line: what the theorem predicts",
          align: "right",
          strong: true,
        },
      ],
      lines: [
        { points: [[box.x, base + 3], [box.x + box.w, base + 3]] },
        { points: curve, strong: true },
      ],
    };
  }

  if (scene === "years" || scene === "break") {
    const slot = box.w / 22;
    const x = (year: number) => box.x + (year - 2001 + 0.5) * slot;
    const columns: Column[] = Array.from({ length: 22 }, (_, i) => {
      const own = quakes.flatMap((q, k) => (q[4] === 2001 + i ? [k] : []));
      return {
        centre: x(2001 + i),
        width: slot * 0.86,
        dots: [...own.filter((k) => quakes[k][6]), ...own.filter((k) => !quakes[k][6])],
      };
    });
    const room = { ...box, y: box.y + 60, h: box.h - 60 };
    const { place, pitch } = pile(columns, room);
    const broken = scene === "break";
    const labels: Label[] = [
      ...(wide ? [2001, 2005, 2009, 2013, 2017, 2021] : [2001, 2007, 2013, 2019]).map((y) => ({
        x: x(y),
        y: base + 22,
        text: String(y),
        align: "center" as const,
      })),
      { x: box.x, y: base + 46, text: "● tsunami label    ○ no label" },
    ];
    const lines: Line[] = [{ points: [[box.x, base + 3], [box.x + box.w, base + 3]] }];
    if (broken) {
      const cut = x(2013) - slot / 2;
      lines.push({ points: [[cut, box.y - 6], [cut, base + 3]], dashed: true });
      labels.push(
        { x: cut - 10, y: box.y + 4, text: "364 earthquakes, 0 labels", align: "right", strong: true },
        { x: cut + 10, y: box.y + 4, text: "418, 304 labels", strong: true },
      );
      quakes.forEach((q, i) => {
        if (q[2] !== 9.1) return;
        const p = place.get(i)!;
        const y = box.y + (q[4] === 2004 ? 34 : 56);
        const top = p.y - Math.max(6, pitch * 0.9);
        lines.push({ points: [[p.x, top], [p.x, y + 7]] });
        labels.push({
          x: p.x + (q[4] === 2004 ? -4 : 4),
          y,
          text: q[4] === 2004 ? "Sumatra 2004" : "Tōhoku 2011",
          align: q[4] === 2004 ? "left" : "right",
          strong: true,
        });
      });
    }
    return {
      dots: quakes.map((q, i) => {
        const giant = q[2] === 9.1;
        return {
          ...place.get(i)!,
          r: broken && giant ? Math.max(5, pitch * 0.75) : ringSafe(pitch),
          alpha: broken && q[4] < 2013 && !giant ? 0.45 : 1,
          fill: q[6],
        };
      }),
      labels,
      lines,
    };
  }

  if (scene === "share") {
    // Mosaic plot: width shows how many earthquakes, height splits them by label.
    const classOf = (m: number) => (m < 6.75 ? 0 : m < 7 ? 1 : m < 7.5 ? 2 : 3);
    const names = ["6.5–6.7", "6.8–6.9", "7.0–7.4", "7.5+"];
    const groups: number[][] = [[], [], [], []];
    quakes.forEach((q, i) => q[4] >= 2013 && groups[classOf(q[2])].push(i));
    const gap = wide ? 22 : 12;
    const height = box.h - 40;
    let rows = 6;
    let pitch = 0;
    for (let r = 6; r <= 40; r++) {
      const cols = groups.reduce((a, g) => a + Math.ceil(g.length / r), 0);
      const p = Math.min(height / r, (box.w - 3 * gap) / cols);
      if (p > pitch) [rows, pitch] = [r, p];
    }
    pitch = Math.min(pitch, 24);
    const tall = rows * pitch;
    const labels: Label[] = [
      { x: box.x + box.w, y: base + 44, text: "Magnitude, 2013–2022 only", align: "right" },
      { x: box.x, y: base + 44, text: wide ? "● tsunami label    ○ no label" : "● tsunami" },
    ];
    const place = new Map<number, { x: number; y: number }>();
    let left = box.x;
    groups.forEach((g, k) => {
      const cols = Math.ceil(g.length / rows);
      // Stretch each group to the same height, so the split can be compared.
      const lift = tall / Math.ceil(g.length / cols);
      const sorted = [...g.filter((i) => quakes[i][6]), ...g.filter((i) => !quakes[i][6])];
      sorted.forEach((dot, j) =>
        place.set(dot, {
          x: left + ((j % cols) + 0.5) * pitch,
          y: base - (Math.floor(j / cols) + 0.5) * lift,
        }),
      );
      const share = g.filter((i) => quakes[i][6]).length / g.length;
      const mid = left + (cols * pitch) / 2;
      labels.push(
        { x: mid, y: base + 22, text: names[k], align: "center" },
        {
          x: mid,
          y: base - tall - 12,
          text: `${Math.round(share * 100)}%`,
          align: "center",
          strong: true,
        },
      );
      left += cols * pitch + gap;
    });
    return {
      dots: quakes.map((q, i) => {
        const p = place.get(i);
        // Earthquakes with an unusable label drop out of the picture.
        if (!p) return { x: box.x + ((i * 37) % 100) * 0.01 * box.w, y: size.h + 30, r: 2, alpha: 0, fill: 0 };
        return { ...p, r: ringSafe(pitch), alpha: 1, fill: q[6] };
      }),
      labels,
      lines: [{ points: [[box.x, base + 3], [left - gap, base + 3]] }],
    };
  }

  // The map again, this time with labels that can be trusted.
  return {
    dots: mapDots(quakes, size, false).map((d, i) =>
      quakes[i][4] < 2013
        ? { ...d, r: d.r * 0.55, alpha: 0.28, fill: 1 }
        : { ...d, r: Math.max(d.r, 2.4), alpha: 1, fill: quakes[i][6] },
    ),
    labels: [
      {
        x: wide ? box.x + box.w : box.x,
        y: base + (wide ? 44 : 18),
        text: "● tsunami label    ○ no label    · before 2013",
        align: wide ? "right" : "left",
      },
    ],
    lines: [],
  };
}
