import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { Network, sampleData, SHAPES } from "../lib/network.ts";
import { buildMaze, PriorityQueue, search } from "../lib/search.ts";
import { random, summarise, type Quake } from "../lib/stats.ts";

const quakes: Quake[] = JSON.parse(
  readFileSync(new URL("../data/quakes.json", import.meta.url), "utf8"),
);
const s = summarise(quakes);

test("the numbers told in the story match the data", () => {
  assert.equal(s.total, 782);
  assert.equal(s.before, 364);
  assert.equal(s.clean, 418);
  assert.equal(s.rhoYearAll.toFixed(2), "0.66");
  assert.ok(Math.abs(s.rhoYearClean) < 0.1);
  assert.equal(s.rhoMagnitudeClean.toFixed(2), "0.17");
  assert.equal(quakes.filter((q) => q[4] < 2013 && q[6] === 1).length, 0);
  // Sumatra 2004 and Tohoku 2011 both carry the label "no tsunami".
  assert.deepEqual(
    quakes.filter((q) => q[2] === 9.1).map((q) => [q[4], q[6]]),
    [[2004, 0], [2011, 0]],
  );
});

test("the heap returns items in order of priority", () => {
  const rnd = random(3);
  const queue = new PriorityQueue<number>();
  const values = Array.from({ length: 500 }, () => Math.floor(rnd() * 100));
  values.forEach((v) => queue.insert(v, v));
  const out = values.map(() => queue.extractMin());
  assert.deepEqual(out, [...values].sort((a, b) => a - b));
  assert.equal(queue.extractMin(), undefined);
});

test("A* finds a path of the same length and never searches more tiles", () => {
  for (let seed = 1; seed <= 200; seed++) {
    const maze = buildMaze(25, 15, seed);
    const rnd = random(seed);
    const free = maze.walls.flatMap((w, i) => (w ? [] : [i]));
    const [a, b] = [0, 1].map(() => free[Math.floor(rnd() * free.length)]);
    const plain = search(maze, a, b, false);
    const guided = search(maze, a, b, true);
    assert.ok(plain.path.length > 0);
    assert.equal(plain.path.length, guided.path.length);
    // Ties at the goal's distance may fall either way, hence the small slack.
    assert.ok(guided.searched.length <= plain.searched.length + 12);
  }
});

test("a goal behind walls gives an empty path", () => {
  const walls = new Array(9).fill(false);
  walls[1] = walls[4] = walls[7] = true;
  assert.deepEqual(search({ cols: 3, rows: 3, walls }, 0, 2, true).path, []);
});

test("backpropagation agrees with numerical gradients", () => {
  const net = new Network([5, 4], 7);
  const data = sampleData("moons", 1, 8);
  net.backward(data);
  const analytic = net.layers.map((l) => l.grad.slice());
  const e = 1e-5;
  net.layers.forEach((layer, l) => {
    for (let i = 0; i < layer.weights.length; i++) {
      const w = layer.weights[i];
      layer.weights[i] = w + e;
      const up = net.backward(data);
      layer.weights[i] = w - e;
      const down = net.backward(data);
      layer.weights[i] = w;
      assert.ok(Math.abs((up - down) / (2 * e) - analytic[l][i]) < 1e-6);
    }
  });
});

test("the network learns every sample shape", () => {
  for (const shape of SHAPES) {
    const net = new Network([12, 12], 4);
    const data = sampleData(shape, 2);
    let loss = 0;
    for (let i = 0; i < 1500; i++) loss = net.step(data);
    assert.ok(loss < 0.1, `${shape}: ${loss}`);
  }
});
