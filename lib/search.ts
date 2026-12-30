import { random } from "./stats.ts";

/** Binary min-heap on a flat array. Children of i sit at 2i + 1 and 2i + 2. */
export class PriorityQueue<T> {
  private heap: [item: T, priority: number][] = [];

  get size() {
    return this.heap.length;
  }

  insert(item: T, priority: number) {
    const h = this.heap;
    let i = h.push([item, priority]) - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (h[parent][1] <= h[i][1]) break;
      [h[parent], h[i]] = [h[i], h[parent]];
      i = parent;
    }
  }

  extractMin(): T | undefined {
    const h = this.heap;
    if (h.length === 0) return undefined;
    const top = h[0][0];
    const last = h.pop()!;
    if (h.length > 0) {
      h[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let min = i;
        if (l < h.length && h[l][1] < h[min][1]) min = l;
        if (r < h.length && h[r][1] < h[min][1]) min = r;
        if (min === i) break;
        [h[min], h[i]] = [h[i], h[min]];
        i = min;
      }
    }
    return top;
  }
}

export type Maze = { cols: number; rows: number; walls: boolean[] };
export type Result = { searched: number[]; path: number[] };

/** Dijkstra, or A* when `guided`. The only difference is the heuristic term. */
export function search(maze: Maze, start: number, goal: number, guided: boolean): Result {
  const { cols, rows, walls } = maze;
  const guess = (i: number) =>
    guided
      ? Math.abs((i % cols) - (goal % cols)) +
        Math.abs(Math.floor(i / cols) - Math.floor(goal / cols))
      : 0;
  const distance = new Map([[start, 0]]);
  const previous = new Map<number, number>();
  const done = new Set<number>();
  const queue = new PriorityQueue<number>();
  queue.insert(start, guess(start));

  while (queue.size > 0) {
    const current = queue.extractMin()!;
    if (done.has(current)) continue;
    done.add(current);
    if (current === goal) break;
    const x = current % cols;
    const y = Math.floor(current / cols);
    for (const [nx, ny] of [
      [x + 1, y],
      [x, y + 1],
      [x - 1, y],
      [x, y - 1],
    ]) {
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
      const next = ny * cols + nx;
      if (walls[next] || done.has(next)) continue;
      const d = distance.get(current)! + 1;
      if (d < (distance.get(next) ?? Infinity)) {
        distance.set(next, d);
        previous.set(next, current);
        queue.insert(next, d + guess(next));
      }
    }
  }

  const path: number[] = [];
  if (done.has(goal)) {
    for (let i: number | undefined = goal; i !== undefined; i = previous.get(i)) path.push(i);
    path.reverse();
  }
  return { searched: [...done], path };
}

/** Depth-first maze with some walls knocked out, so there are several routes. */
export function buildMaze(cols: number, rows: number, seed: number): Maze {
  const rnd = random(seed);
  const walls: boolean[] = new Array(cols * rows).fill(true);
  const id = (x: number, y: number) => y * cols + x;
  const stack: [number, number][] = [[1, 1]];
  walls[id(1, 1)] = false;
  while (stack.length > 0) {
    const [x, y] = stack[stack.length - 1];
    const options = [
      [2, 0],
      [-2, 0],
      [0, 2],
      [0, -2],
    ].filter(([dx, dy]) => {
      const nx = x + dx;
      const ny = y + dy;
      return nx > 0 && ny > 0 && nx < cols - 1 && ny < rows - 1 && walls[id(nx, ny)];
    });
    if (options.length === 0) {
      stack.pop();
      continue;
    }
    const [dx, dy] = options[Math.floor(rnd() * options.length)];
    walls[id(x + dx / 2, y + dy / 2)] = false;
    walls[id(x + dx, y + dy)] = false;
    stack.push([x + dx, y + dy]);
  }
  for (let y = 1; y < rows - 1; y++) {
    for (let x = 1; x < cols - 1; x++) {
      // Only walls between two cells, never the pillars at the corners.
      if (walls[id(x, y)] && x % 2 !== y % 2 && rnd() < 0.45) walls[id(x, y)] = false;
    }
  }
  return { cols, rows, walls };
}
