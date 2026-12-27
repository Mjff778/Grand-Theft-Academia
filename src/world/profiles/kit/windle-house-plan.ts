import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid, type PackGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const CENTRE: LocalXZ = [503.24723327, -350.28666619];
export interface Side { F: Face; s(at: number): number }
export interface Wing { ab(a: number, b: number): LocalXZ; corner(a: number, b: number): LocalXZ; side(l: AB, r: AB): Side }
function wing(deg: number, da: number, db: number): Wing {
  const G: PackGrid = packGrid(deg, CENTRE);
  return {
    ab: (a, b) => G.at(a + da, b + db), corner: (a, b) => G.corner(a + da, b + db),
    side(l, r) {
      const u = r[0] - l[0], v = r[1] - l[1], n = Math.hypot(u, v);
      const F = G.wall([l[0] + da, l[1] + db], [r[0] + da, r[1] + db], [(l[0] + r[0]) / 2 + (v / n) * 2 + da, (l[1] + r[1]) / 2 - (u / n) * 2 + db]);
      return { F, s: (at) => (Math.abs(u) > Math.abs(v) ? (at - l[0]) * Math.sign(u) : (at - l[1]) * Math.sign(v)) };
    },
  };
}
export const WEST = wing(-16.6, -11.7, 6.33), EAST = wing(14.4, -0.042, -0.024), PLAIN = wing(0, -0.047, -0.013);
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
export const world = (x: number, z: number): LocalXZ => [x - CENTRE[0], z - CENTRE[1]];

export const W = { a0: 0.72, a1: 17.33, b0: -7.9, b1: 0, top: 7.38, over: 0.72, eave: 7.6, mid: -3.95, ridge: 10.15 } as const;
export const E = { a0: 2, a1: 11.8, b0: -2.05, b1: 6.6, top: 7.02, over: 0.73, eave: 7.15, mid: 2.28, ridge: 10.1 } as const;
export const STAIR: { line: readonly AB[]; back: readonly AB[]; top: number; eave: number; apex: AB; tip: number } =
  { line: [[1.6, -2.3], [1.6, -3.8], [1.1, -4.6], [-0.95, -5.2], [-1.95, -4.55], [-2, -2]], back: [[-0.7, 0.2], [0.5, 0]], top: 6.5, eave: 6.72, apex: [-0.25, -2.5], tip: 8.95 };
const BOW_C = { a: 14.96, b: -2.16, r: 3.217 } as const, STEP = 0.34;
export const BOW: readonly AB[] = [...Array.from({ length: 8 }, (_, i): AB => { const t = (i - 2.5) * STEP; return [BOW_C.a + BOW_C.r * Math.sin(t), BOW_C.b + BOW_C.r * Math.cos(t)]; }), [18.2, -2.75]];
export const BOW_TOP = 4.72;
export const HALL_BAY: readonly AB[] = [[W.a0, -7.72], [-0.1, -7.14], [-0.1, -5.12], [W.a0, -4.12]];
export const HALL_TOP = 3.56;
export const BREAST = { a0: 0.35, b0: -4.3, b1: -1.62 } as const;
export const ORIEL: readonly AB[] = [[9.08, 0], [9.68, 0.54], [10.78, 0.54], [11.42, 0]];
export const PORCH = { a0: 0.42, a1: 8.67, b: 2.2, p0: 4.86, p1: 8.23, out: 2.7, floor: 1.12, rail: 1.85, beam: 3.94, top: 4.36 } as const;
export const STEPS = { a0: 5.38, a1: 7.67, b: 2.74, tread: 0.3, risers: 7 } as const;
export const DOOR = 6.57;
const WALK = [[481.8, -328.9], [500.2, -334.3], [519.7, -342]] as const;
export const HEDGE: readonly LocalXZ[] = (() => {
  const off = 1.78, [p, q, r] = WALK, n = (u: readonly [number, number], v: readonly [number, number]): LocalXZ => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]); return [(v[1] - u[1]) / l, -(v[0] - u[0]) / l]; };
  const at = (u: readonly [number, number], v: readonly [number, number], x: number): LocalXZ => { const k = n(u, v), t = (x - u[0]) / (v[0] - u[0]); return world(x + k[0] * off, u[1] + (v[1] - u[1]) * t + k[1] * off); };
  return [at(p, q, 485.9), at(p, q, 491), at(p, q, 496), at(p, q, 500.4), at(q, r, 504), at(q, r, 507.2)];
})();
export const SIGN = { left: world(485.45, -334.62), right: world(485.82, -333.77) } as const;
export const KERB: readonly LocalXZ[] = ([[515.2, -356.5], [516.9, -356.2], [518.5, -355.2], [519.4, -353.4], [520, -351.3], [520.5, -349.6], [521.2, -347.4], [521.9, -345.2]] as const).map(([x, z]) => world(x, z));

export interface Piece { outline: readonly LocalXZ[]; top: number }
const on = (w: Wing, outline: readonly AB[], top: number): Piece => ({ outline: outline.map(([a, b]) => w.corner(a, b)), top });
const strip = (p: LocalXZ, q: LocalXZ, h: number, top: number): Piece => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = ((q[1] - p[1]) / l) * h, v = (-(q[0] - p[0]) / l) * h; return { outline: [[p[0] + u, p[1] + v], [q[0] + u, q[1] + v], [q[0] - u, q[1] - v], [p[0] - u, p[1] - v]], top }; };
const along = (line: readonly LocalXZ[], h: number, top: number): Piece[] => line.slice(1).map((q, i) => strip(line[i]!, q, h, top));
const rise = PORCH.floor / STEPS.risers;
export const PIECES: readonly Piece[] = [
  on(WEST, rect(W.a0, W.b0, W.a1, W.b1), W.top),
  on(WEST, rect(BREAST.a0, BREAST.b0, W.a0 + 0.4, BREAST.b1), W.top),
  on(EAST, rect(E.a0, E.b0, E.a1, E.b1), E.top),
  on(PLAIN, [...STAIR.line, [0, -1]], STAIR.top),
  on(WEST, [...BOW, [W.a1 - 0.6, -2.75], [W.a1 - 0.6, -0.5], [12.9, -0.5]], BOW_TOP),
  on(WEST, [[W.a0 + 0.4, HALL_BAY[0]![1]], ...HALL_BAY, [W.a0 + 0.4, HALL_BAY[3]![1]]], HALL_TOP),
  on(WEST, rect(PORCH.a0 + 0.1, 0.13, PORCH.a1 - 0.1, PORCH.b - 0.1), PORCH.floor - 0.1),
  on(WEST, rect(PORCH.p0 + 0.1, PORCH.b - 0.4, PORCH.p1 - 0.1, PORCH.out - 0.05), PORCH.floor - 0.1),
  ...Array.from({ length: STEPS.risers - 1 }, (_, i): Piece => on(WEST, rect(STEPS.a0 - 0.04, PORCH.out - 0.1, STEPS.a1 + 0.04, STEPS.b + STEPS.tread * (i + 1) - 0.06), PORCH.floor - rise * (i + 1) - 0.06)),
  ...along(HEDGE, 0.16, 0.1), ...along(KERB, 0.17, 0.08),
];
