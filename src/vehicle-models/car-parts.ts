/** What the cars with a lofted body share: round wheel arches and their wells, finding heights on a surface, our own emblem. Vehicle frame as in shapes.ts. */
import { CircleGeometry, type BufferGeometry } from 'three';
import type { LoftSurface } from './loft.ts';
import { box, lathe, mirrored, painted } from './shapes.ts';

export type Side = -1 | 1;
export const SIDES: readonly Side[] = [-1, 1];

/** The same shape on both sides of the car. */
export const both = (make: (side: Side) => BufferGeometry): BufferGeometry[] => SIDES.map(make);
/** A right-hand part and its mirror image. */
export const pair = (g: BufferGeometry): BufferGeometry[] => [g, mirrored(g)];

/** Round wheel arches: half circles of radius r about (x, y) for each axle, straight down to the sill at their ends. */
export interface Arches { axles: readonly number[]; y: number; r: number }

/** The height of the body's lower edge at x: up and over each wheel, 0 elsewhere. */
export function archEdge(a: Arches): (x: number) => number {
  return (x) => {
    for (const axle of a.axles) {
      const d = Math.abs(x - axle);
      if (d <= a.r + 1e-6) return a.y + Math.sqrt(Math.max(0, a.r ** 2 - d ** 2));
    }
    return 0;
  };
}

/** Grid lines round the arches for LoftOptions.extraX, denser where their edge is steep; `beside` is how far past an arch's end the sill begins. */
export function archLines(a: Arches, beside: number): number[] {
  return a.axles.flatMap((axle) => [-1, -0.95, -0.8, -0.55, -0.2, 0.2, 0.55, 0.8, 0.95, 1].map((s) => axle + s * a.r).concat([axle - a.r - beside, axle + a.r + beside]));
}

/** A box turned inside out, open below and toward +z, over the axle at x: a wheel well between z `inner` and `outer`, from `foot` up. */
export function wheelWell(a: Arches, x: number, inner: number, outer: number, foot: number, hex: string): BufferGeometry[] {
  const half = a.r + 0.02, top = a.y + a.r + 0.03;
  const mid = (inner + outer) / 2, h = top - foot;
  return [
    box([x, foot + h / 2, inner - 0.01], [2 * half, h, 0.02], hex),
    box([x, top + 0.01, mid], [2 * half, 0.02, outer - inner], hex),
    box([x - half - 0.01, foot + h / 2, mid], [0.02, h, outer - inner], hex),
    box([x + half + 0.01, foot + h / 2, mid], [0.02, h, outer - inner], hex),
  ];
}

/** t where the surface's right side is `y` m up at x, between 0 and upTo. */
export function heightOn(s: LoftSurface, x: number, y: number, upTo: number): number {
  let lo = 0, hi = upTo;
  for (let k = 0; k < 24; k++) {
    const t = (lo + hi) / 2;
    if (s.point(x, t, 1).y < y) lo = t;
    else hi = t;
  }
  return (lo + hi) / 2;
}

/** The value at `at` on a line through points, the first number of each rising. */
export function lineAt(points: readonly (readonly [number, number])[], at: number): number {
  let i = 1;
  while (i < points.length - 1 && at > points[i]![0]) i++;
  const [a0, a1] = points[i - 1]!, [b0, b1] = points[i]!;
  return a1 + ((b1 - a1) * (at - a0)) / (b0 - a0);
}

/** Where a rising function passes 0 between two values. */
export function rootOf(f: (v: number) => number, from: number, to: number): number {
  let lo = from, hi = to;
  for (let k = 0; k < 20; k++) {
    const mid = (lo + hi) / 2;
    if (f(mid) < 0) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** The emblem of our own, a chrome ring round a dark disc with three bars, facing the nose at (x, y). */
export function emblem(x: number, y: number): { chrome: BufferGeometry[]; trim: BufferGeometry[] } {
  // The middle bar is the tallest.
  const ring = lathe([[0.05, -0.004], [0.058, 0.01], [0.05, 0.018], [0.044, 0.01]], 20).rotateY(Math.PI / 2).translate(x + 0.015, y, 0);
  return {
    chrome: [ring, ...([[-0.02, 0.014], [0, 0.026], [0.02, 0.014]] as const).map(([z, h]) => box([x + 0.026, y, z], [0.005, 2 * h, 0.009]))],
    trim: [painted(new CircleGeometry(0.052, 16).rotateY(Math.PI / 2), '#101418').translate(x + 0.024, y, 0)],
  };
}
