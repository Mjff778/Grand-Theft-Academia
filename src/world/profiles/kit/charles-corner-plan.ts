import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import { bayColumn } from './facade-pieces.ts';
import { rotatedPlan } from './rotated-plan.ts';
import { box, type Point } from './sultan-block-plan.ts';
import { wallFrame, type WallFrame } from './wall-frame.ts';

type Plan = (a: number, b: number) => LocalXZ;
export const atCorner: Plan = rotatedPlan(16);

export const C55 = {
  north: -16.7, south: 16.5, bay: 11.6, foot: 3.2,
  fold: [-0.9, -16.7] as Point, west: [-11.2, -6.4] as Point,
  plant: { points: [[-13.8, 1.2], [-12.7, 1.2], [-12.7, -1.4], [-6.4, -1.4], [-6.4, 5.2], [6.8, 5.2], [6.8, 11.6], [-4.8, 11.6], [-4.8, 8.2], [-8.1, 8.2], [-8.1, 4.2], [-13.8, 4.2]] as Point[], top: 93.3 },
  main: {
    points: [
      [2.8, -16.7], [8.6, -16.7], [8.6, -12.4], [11.6, -12.4], [11.6, -4.9], [13.6, -4.9], [13.6, -3.5], [11.6, -3.5], [11.6, 3.2], [9.7, 3.2], [9.7, 16.5],
      [-8.1, 16.5], [-8.1, 4.2], [-6.4, -1.4], [-3.5, -1.4], [-3.5, -7.8], [-1.6, -7.8], [-1.6, -11.3], [2.8, -11.3],
    ] as Point[], top: 90.9,
  },
  low: { points: [[2.8, -16.7], [-0.9, -16.7], [-11.2, -6.4], [-11.2, -1.4], [-3.5, -1.4], [-3.5, -7.8], [-1.6, -7.8], [-1.6, -11.3], [2.8, -11.3]] as Point[], top: 72.4 },
  shop: { points: box(9.7, 11.6, 3.2, 16), top: 4.5 },
};

export const C57 = {
  north: -25.2, south: 29.5, west: -9.3, east: 8.7, eastNorth: 11.3, westSouth: -6.6, turn: 17.6, step: -12.8,
  top: 57.3, firstSlab: 5.6, floor: 2.65, floors: 19,
  plant: { points: box(-7.6, 4.1, -20.8, -1.7), top: 64.4 }, stair: { points: box(-4.3, 1.6, 14.6, 17.4), top: 60.2 },
  main: { points: [[-9.3, -25.2], [11.3, -25.2], [11.3, -12.8], [8.7, -12.8], [8.7, 29.5], [-6.6, 29.5], [-6.6, 17.6], [-9.3, 17.6]] as Point[] },
  yard: { points: box(-12.4, 10.8, 31, 41.5), top: 1.1 },
};

export const POOL = {
  deck: { points: [[-12, -0.6], [-8.8, -0.6], [-8.8, -1], [6.4, -1], [6.4, -0.6], [7, -0.6], [7, 8.6], [-12, 8.6]] as Point[], top: 6.3, clear: 4.9 },
  house: { points: box(-8.8, 6.4, -10.4, -1), top: 8.9, clear: 4.3 },
};

export const CAFE = {
  wedge: { points: [[3.3, -12.8], [3.3, -6.8], [-2.7, -6.8]] as Point[], top: 7.6, high: 11.2 },
  room: { points: [[-6.4, -3.8], [-2.7, -6.8], [3.3, -6.8], [3.3, -11.4], [4.9, -11.4], [4.9, 8.6], [-6.4, 8.6]] as Point[], top: 4.7 },
  pylon: { points: box(-2.3, 1.4, -20.5, -19.9), top: 5.2 },
};

export const at65: Plan = (u, v) => atCorner(3.2 - u, v - 8.3);
export const at63: Plan = (u, v) => atCorner(u - 3.79, v - 8.22);
export const HOUSE = {
  width: 5.9, eave: 7.2, top: 10.45, wing: 7,
  front: box(0, 5.9, 0, 2.2), back: box(0, 5.9, 2.2, 9), rear: box(0, 7.6, 9, 15.4),
  bay: { points: [[2.0, 0], [2.65, -0.85], [4.95, -0.85], [5.6, 0]] as Point[], top: 3.75 },
};

export interface PlanWall {
  F: WallFrame;
  s(c: number): number;
  slab(c0: number, c1: number, t0: number, t1: number, y0: number, y1: number, colour: string): RoofPart;
}
export function planWall(at: Plan, side: 'n' | 'e' | 's' | 'w', line: number, lo: number, hi: number): PlanWall {
  const across = side === 'n' || side === 's', flip = side === 'n' || side === 'e';
  const p = (c: number, l = line): LocalXZ => (across ? at(c, l) : at(l, c));
  const mid = (lo + hi) / 2, inside = p(mid, side === 'n' || side === 'w' ? line + 1 : line - 1);
  const F = wallFrame(p(flip ? hi : lo), p(flip ? lo : hi), inside);
  const s = (c: number): number => (flip ? hi - c : c - lo);
  return { F, s, slab: (c0, c1, t0, t1, y0, y1, colour) => F.slab(Math.min(s(c0), s(c1)), Math.max(s(c0), s(c1)), t0, t1, y0, y1 - y0, colour) };
}

function rooms(part: RoofPart): RoofPart {
  if (part.type !== 'crystal' || !part.bands) return part;
  return { ...part, bands: part.bands.flatMap((band) => {
    const { from, to } = band, length = Math.hypot(to[0] - from[0], to[2] - from[2]), n = length > 4 ? Math.round(length / 3) : 1;
    const at = (k: number) => [from[0] + ((to[0] - from[0]) * k) / n, from[1], from[2] + ((to[2] - from[2]) * k) / n] as const;
    return Array.from({ length: n }, (_, k) => ({ ...band, from: at(k), to: at(k + 1) }));
  }) };
}

export interface Strip { far: RoofPart[]; near: RoofPart[] }
export function glassStrip(w: PlanWall, c0: number, c1: number, y0: number, y1: number, opts: {
  sill: number; floor: number; height: number; metal: string; glass: string; out?: number; splay?: number; lights?: number; fine?: number; sides?: boolean; transom?: number;
}): Strip {
  const { out = 0.12, splay = 0.04, lights = 2, fine = 5, transom = 0.7 } = opts;
  const mid = (w.s(c0) + w.s(c1)) / 2, width = Math.abs(c1 - c0), n = Math.floor((y1 - 0.15 - opts.height - opts.sill) / opts.floor + 1e-6) + 1;
  const sills = Array.from({ length: n }, (_, i) => +(opts.sill + i * opts.floor).toFixed(2));
  const a = mid - width / 2 + splay, b = mid + width / 2 - splay, F = w.F;
  return {
    far: [rooms(bayColumn(F, mid, width, out, y0, y1, sills, opts.height, opts.metal, opts.glass, { splay, sides: opts.sides ?? false }))],
    near: [
      ...Array.from({ length: lights - 1 }, (_, i) => a + ((i + 1) * (b - a)) / lights).map((s) => F.slab(s - 0.04, s + 0.04, out - 0.02, out + 0.1, y0, y1 - y0, opts.metal)),
      ...sills.slice(0, fine).flatMap((y) => [F.slab(a, b, out - 0.02, out + 0.1, y + transom, 0.08, opts.metal), F.slab(a, b, out - 0.02, out + 0.13, y - 0.1, 0.1, opts.metal)]),
    ],
  };
}
export const joined = (strips: Strip[]): Strip => ({ far: strips.flatMap((x) => x.far), near: strips.flatMap((x) => x.near) });

export const frameWall = (F: WallFrame): PlanWall => ({ F, s: (c) => c, slab: (c0, c1, t0, t1, y0, y1, colour) => F.slab(c0, c1, t0, t1, y0, y1 - y0, colour) });
