import { random } from "./stats.ts";

export type Sample = { x: number; y: number; label: 0 | 1 };

type Layer = { inputs: number; outputs: number; weights: Float64Array; grad: Float64Array };

/**
 * A multi-layer perceptron without any library: two inputs, tanh hidden
 * layers, one sigmoid output, cross-entropy loss, backpropagation and Adam.
 */
export class Network {
  layers: Layer[] = [];
  private m: Float64Array[] = [];
  private v: Float64Array[] = [];
  private t = 0;

  constructor(hidden: number[], seed: number) {
    const rnd = random(seed);
    const sizes = [2, ...hidden, 1];
    for (let l = 0; l < sizes.length - 1; l++) {
      const inputs = sizes[l];
      const outputs = sizes[l + 1];
      // One extra weight per output is its bias.
      const weights = new Float64Array(outputs * (inputs + 1));
      const scale = Math.sqrt(6 / (inputs + outputs));
      for (let o = 0; o < outputs; o++) {
        for (let i = 0; i < inputs; i++) {
          weights[o * (inputs + 1) + i] = (rnd() * 2 - 1) * scale;
        }
        weights[o * (inputs + 1) + inputs] = (rnd() * 2 - 1) * 0.5;
      }
      this.layers.push({ inputs, outputs, weights, grad: new Float64Array(weights.length) });
      this.m.push(new Float64Array(weights.length));
      this.v.push(new Float64Array(weights.length));
    }
  }

  private forward(x: number, y: number) {
    const activations: number[][] = [[x, y]];
    this.layers.forEach((layer, l) => {
      const input = activations[l];
      const output: number[] = new Array(layer.outputs);
      for (let o = 0; o < layer.outputs; o++) {
        const row = o * (layer.inputs + 1);
        let sum = layer.weights[row + layer.inputs];
        for (let i = 0; i < layer.inputs; i++) sum += layer.weights[row + i] * input[i];
        output[o] = l === this.layers.length - 1 ? 1 / (1 + Math.exp(-sum)) : Math.tanh(sum);
      }
      activations.push(output);
    });
    return activations;
  }

  /** Probability that a point belongs to class 1. */
  predict(x: number, y: number) {
    return this.forward(x, y).at(-1)![0];
  }

  /** Fills every layer's gradient and returns the mean cross-entropy. */
  backward(data: Sample[]) {
    this.layers.forEach((layer) => layer.grad.fill(0));
    let loss = 0;
    for (const { x, y, label } of data) {
      const a = this.forward(x, y);
      const p = Math.min(1 - 1e-9, Math.max(1e-9, a.at(-1)![0]));
      loss -= label ? Math.log(p) : Math.log(1 - p);
      let delta = [p - label];
      for (let l = this.layers.length - 1; l >= 0; l--) {
        const { inputs, outputs, weights, grad } = this.layers[l];
        const input = a[l];
        const below: number[] = new Array(inputs).fill(0);
        for (let o = 0; o < outputs; o++) {
          const row = o * (inputs + 1);
          for (let i = 0; i < inputs; i++) {
            grad[row + i] += (delta[o] * input[i]) / data.length;
            below[i] += delta[o] * weights[row + i];
          }
          grad[row + inputs] += delta[o] / data.length;
        }
        delta = below.map((d, i) => d * (1 - input[i] ** 2));
      }
    }
    return loss / data.length;
  }

  /** One full-batch Adam step. Returns the loss before the step. */
  step(data: Sample[], rate = 0.02) {
    const loss = this.backward(data);
    this.t++;
    this.layers.forEach(({ weights, grad }, l) => {
      const m = this.m[l];
      const v = this.v[l];
      for (let i = 0; i < weights.length; i++) {
        m[i] = 0.9 * m[i] + 0.1 * grad[i];
        v[i] = 0.999 * v[i] + 0.001 * grad[i] ** 2;
        weights[i] -=
          (rate * (m[i] / (1 - 0.9 ** this.t))) /
          (Math.sqrt(v[i] / (1 - 0.999 ** this.t)) + 1e-8);
      }
    });
    return loss;
  }
}

export const SHAPES = ["moons", "ring", "spiral"] as const;
export type Shape = (typeof SHAPES)[number];

/** Toy data in the square [-1, 1] x [-1, 1]. */
export function sampleData(shape: Shape, seed: number, perClass = 70): Sample[] {
  const rnd = random(seed);
  const noise = () => (rnd() + rnd() + rnd() - 1.5) * 0.12;
  const out: Sample[] = [];
  for (let i = 0; i < perClass; i++) {
    const u = i / (perClass - 1);
    for (const label of [0, 1] as const) {
      let x: number;
      let y: number;
      if (shape === "moons") {
        const a = u * Math.PI;
        x = label ? 0.28 - Math.cos(a) * 0.55 : -0.28 + Math.cos(a) * 0.55;
        y = label ? 0.22 - Math.sin(a) * 0.62 : -0.22 + Math.sin(a) * 0.62;
      } else if (shape === "ring") {
        const a = rnd() * 2 * Math.PI;
        const r = label ? 0.7 : 0.32 * Math.sqrt(rnd());
        x = Math.cos(a) * r;
        y = Math.sin(a) * r;
      } else {
        const a = u * 1.5 * Math.PI + 0.5 + label * Math.PI;
        const r = 0.12 + u * 0.7;
        x = Math.cos(a) * r;
        y = Math.sin(a) * r;
      }
      out.push({ x: x + noise(), y: y + noise(), label });
    }
  }
  return out;
}
