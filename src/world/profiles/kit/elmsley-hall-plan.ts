import type { LocalXZ } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type UV = readonly [u: number, v: number];
const DEG = 16.2;
const GRID = packGrid(DEG, [433.20841, -424.67617]);
const C = Math.cos((DEG * Math.PI) / 180), S = Math.sin((DEG * Math.PI) / 180);
export const corner = (p: UV): LocalXZ => GRID.corner(p[0], p[1]);
export const exact = (u: number, v: number): LocalXZ => [u * C + v * S, v * C - u * S];
export const at3 = (u: number, v: number, y: number): CrystalPoint => { const p = exact(u, v); return [p[0], y, p[1]]; };
export const wall = (left: UV, right: UV): Face => {
  const du = right[0] - left[0], dv = right[1] - left[1], l = Math.hypot(du, dv);
  return GRID.wall(left, right, [(left[0] + right[0]) / 2 + (dv / l) * 0.5, (left[1] + right[1]) / 2 - (du / l) * 0.5]);
};
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

export const LIFT = 0.7;
export const TOP = { slab: 13.8 + LIFT, lift: 16.6 + LIFT, stack: 17.7 + LIFT, annex: 3.1, street: 7.3, garden: 5.8, hatch: 7.75 } as const;
export const RIM = 0.4;
export const SILLS = [2.22, 5.08, 7.95, 10.8].map((y) => y + LIFT), TALL = 1.7;
export const STRING = [1.8 + LIFT, 2.05 + LIFT] as const;

export const NORTH_BAY = { w: -8.55, e: -4.4, v: -25.4, strip: [-7.68, -5.18] } as const;
export const SOUTH_BAY = { w: -9.8, e: -4.9, v: 43, strip: [-8.6, -6.1] } as const;
export const SUNK = 0.25;
const [n0, n1] = NORTH_BAY.strip, [s0, s1] = SOUTH_BAY.strip;
export const SLAB: readonly UV[] = [
  [-14.5, -22.2], [-11, -22.2], [-11, -24.6], [NORTH_BAY.w, -24.6], [NORTH_BAY.w, -25.4], [n0, -25.4], [n0, -25.4 + SUNK], [n1, -25.4 + SUNK], [n1, -25.4], [NORTH_BAY.e, -25.4],
  [NORTH_BAY.e, -24.7], [-2, -24.7], [-2, -21.1], [0, -21.1], [0, 38.75], [-2.1, 38.75], [-2.1, 42.3], [SOUTH_BAY.e, 42.3], [SOUTH_BAY.e, 43], [s1, 43], [s1, 43 - SUNK], [s0, 43 - SUNK],
  [s0, 43], [SOUTH_BAY.w, 43], [SOUTH_BAY.w, 42.3], [-12.6, 42.3], [-12.6, 38.6], [-14.5, 38.6],
];
export const LIFTS: readonly UV[] = [[-16.6, -3.8], [-8.1, -3.8], [-8.1, 8.2], [-12.8, 8.2], [-12.8, 6.5], [-15.6, 6.5], [-15.6, 3.9], [-16.6, 3.9]];
export const STACK = rect(-15, 6.5, -12.8, 8.2);
export const ANNEX = { w: -20.7, e: -14.3, n: 3.9, s: 7.4 } as const;
export const STREET: readonly UV[] = [[-2.6, -26], [24.5, -26], [24.5, -24.3], [28.2, -24.3], [28.2, -15.7], [-1, -15.7], [-1, -21.5], [-2.6, -21.5]];
export const GARDEN: readonly UV[] = [[7.3, -15.7], [28.2, -15.7], [28.2, -18.4], [29.5, -18.4], [29.5, -7.2], [7.3, -7.2]];
export const SHEET = 0.12;
export const HATCH = rect(16.5, -15.8, 20, -14.7);
export const PORCH = { u0: 0.65, u1: 6.5, back: -23.45, soffit: 3, floor: 0.34, head: -26.4, foot: -26.95, w: -0.93, e: 7.85, door: 3.6 } as const;

export const BED = { u0: 5.6, u1: 20.4, v0: -0.3, v1: 3.4, wall: 0.3, top: 0.75, earth: 0.45 } as const;
export const WALL2 = { u0: 5.9, u1: 20.4, v0: 5.35, v1: 5.7, top: 0.6 } as const;
export const KERB: readonly UV[] = [[6, 7.8], [6.3, 12.3], [4.5, 14], [4.35, 26.8]];
export const TUBS: readonly UV[] = [[0.9, -31], [4.9, -31], [8.4, 6.6], [11.4, 6.6]];
export const ROCKS: readonly (readonly [u: number, v: number, l: number, d: number, h: number])[] = [[25.6, -29.9, 1.9, 0.8, 0.55], [21.3, -30.3, 1.9, 0.8, 0.5], [14.2, -30.1, 2, 0.85, 0.55], [7.2, -30.2, 1.7, 0.8, 0.5], [6.9, -32.3, 2.2, 0.9, 0.6]];
export const GATE = { near: { hinge: [-20.15, -28.2], end: [-20.2, -24.4] }, far: { hinge: [-27.4, -28.1], end: [-26.85, -24.35] } } as const;
export const KERBS: readonly (readonly [u: number, v0: number, v1: number])[] = [[-20.1, -28, -23], [-27.2, -28, -24]];
export const ROCKERY = { u0: -16.3, u1: -14.4, v0: 13.2, v1: 25.9 } as const;
export const SIGN = { w: 28.95, e: 31.25, v: -26.75 } as const;

const about = (p: UV, r = 0.42): UV[] => rect(p[0] - r, p[1] - r, p[0] + r, p[1] + r);
export function strip(line: readonly UV[], w: number): UV[] {
  const side = (k: 1 | -1): UV[] => line.map((p, i) => {
    const a = line[i - 1] ?? p, b = line[i + 1] ?? p;
    const n = (q: UV, r: UV): UV | null => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]); return l ? [-(r[1] - q[1]) / l, (r[0] - q[0]) / l] : null; };
    const m = n(a, p), o = n(p, b), x = ((m ?? o)![0] + (o ?? m)![0]) / 2, y = ((m ?? o)![1] + (o ?? m)![1]) / 2, l2 = x * x + y * y;
    return [p[0] + (k * w * x) / 2 / l2, p[1] + (k * w * y) / 2 / l2];
  });
  return [...side(1), ...side(-1).reverse()];
}
export interface Piece { outline: readonly UV[]; top: number;  under?: number; at?: UV }
const low = (outline: readonly UV[], top: number): Piece => ({ outline, top });
export const PIECES: readonly Piece[] = [
  low(STACK, TOP.stack - 0.1), low(LIFTS, TOP.lift - RIM), low(SLAB, TOP.slab - RIM),
  { outline: rect(PORCH.u0, -26.05, PORCH.u1, PORCH.back), top: TOP.street - RIM + 0.01, under: PORCH.soffit, at: [3.5, -25] },
  low(STREET, TOP.street - RIM), low(HATCH, TOP.hatch), low(GARDEN, TOP.garden - RIM), low(rect(ANNEX.w, ANNEX.n, ANNEX.e, ANNEX.s), TOP.annex),
  low(rect(PORCH.u0 + 0.06, PORCH.head + 0.06, PORCH.u1 - 0.06, -26.16), PORCH.floor - 0.05), low(rect(PORCH.u0 + 0.06, PORCH.foot + 0.06, PORCH.u1 - 0.06, -26.16), PORCH.floor / 2 - 0.05),
  low(rect(BED.u0, BED.v1 - BED.wall, BED.u1, BED.v1), BED.top), low(rect(BED.u0, BED.v0, BED.u0 + BED.wall, BED.v1), BED.top), low(rect(BED.u0, BED.v0, BED.u1 - 0.3, BED.v1), BED.earth),
  low(rect(WALL2.u0, WALL2.v0, WALL2.u1, WALL2.v1), WALL2.top), low(strip(KERB, 0.3), 0.38),
  low(rect(ROCKERY.u0 + 0.2, ROCKERY.v0 + 0.3, ROCKERY.u1, ROCKERY.v1 - 0.3), 0.2),
  ...TUBS.map((p) => low(about(p), 0.5)), ...ROCKS.map(([u, v, , , h]) => low(rect(u - 0.5, v - 0.3, u + 0.5, v + 0.3), h - 0.15)),
  low(rect(SIGN.w + 0.6, SIGN.v - 0.35, SIGN.e - 0.6, SIGN.v + 0.35), 0.1),
  ...KERBS.map(([u, v0, v1]) => low(rect(u - 0.11, v0 + 0.05, u + 0.11, v1 - 0.05), 0.08)),
];
