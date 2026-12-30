export type Quake = [
  lon: number,
  lat: number,
  magnitude: number,
  depth: number,
  year: number,
  month: number,
  tsunami: number,
];

export const mean = (x: number[]) => x.reduce((a, b) => a + b, 0) / x.length;

export function sd(x: number[]) {
  const m = mean(x);
  return Math.sqrt(mean(x.map((v) => (v - m) ** 2)));
}

export const normalPdf = (z: number) => Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);

function ranks(x: number[]) {
  const order = x.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]);
  const out: number[] = new Array(x.length);
  for (let i = 0; i < order.length; ) {
    let j = i;
    while (j < order.length && order[j][0] === order[i][0]) j++;
    for (let k = i; k < j; k++) out[order[k][1]] = (i + j - 1) / 2;
    i = j;
  }
  return out;
}

/** Spearman's rank correlation, ties get their average rank. */
export function spearman(x: number[], y: number[]) {
  const a = ranks(x);
  const b = ranks(y);
  const ma = mean(a);
  const mb = mean(b);
  let ab = 0;
  let aa = 0;
  let bb = 0;
  for (let i = 0; i < a.length; i++) {
    ab += (a[i] - ma) * (b[i] - mb);
    aa += (a[i] - ma) ** 2;
    bb += (b[i] - mb) ** 2;
  }
  return ab / Math.sqrt(aa * bb);
}

/** Small seeded generator (mulberry32), so every visitor sees the same draws. */
export function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** First year in which the tsunami label is used at all. */
export const FIRST_CLEAN_YEAR = 2013;

export const MAGNITUDE_CLASSES = [
  { from: 6.5, to: 6.75, label: "6.5–6.7" },
  { from: 6.75, to: 7, label: "6.8–6.9" },
  { from: 7, to: 7.5, label: "7.0–7.4" },
  { from: 7.5, to: 10, label: "7.5+" },
];

export function summarise(quakes: Quake[]) {
  const clean = quakes.filter((q) => q[4] >= FIRST_CLEAN_YEAR);
  const share = (x: Quake[]) => x.filter((q) => q[6]).length / x.length;
  const rho = (x: Quake[], column: number) =>
    spearman(
      x.map((q) => q[column]),
      x.map((q) => q[6]),
    );
  const years = [...new Set(quakes.map((q) => q[4]))];
  return {
    total: quakes.length,
    before: quakes.length - clean.length,
    clean: clean.length,
    rhoYearAll: rho(quakes, 4),
    rhoYearClean: rho(clean, 4),
    rhoMagnitudeAll: rho(quakes, 2),
    rhoMagnitudeClean: rho(clean, 2),
    classes: MAGNITUDE_CLASSES.map((c) => {
      const inside = clean.filter((q) => q[2] >= c.from && q[2] < c.to);
      return { label: c.label, count: inside.length, share: share(inside) };
    }),
    shareFrom7: share(clean.filter((q) => q[2] >= 7)),
    years: years.map((year) => {
      const inside = quakes.filter((q) => q[4] === year);
      const labelled = inside.filter((q) => q[6]).length;
      return { year, labelled, unlabelled: inside.length - labelled };
    }),
  };
}
