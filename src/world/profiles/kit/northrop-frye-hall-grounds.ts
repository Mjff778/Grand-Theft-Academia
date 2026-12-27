import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { at, at3, BED_E, BED_NE, BED_NW, BED_W, GARDEN_WALL, LOW, MAIN, PLANTER, ring, ROUND_BED, seat, STATUE, type UV } from './northrop-frye-hall-plan.ts';

const CONCRETE = '#a29e93', KERB = '#aaa59a', SLAB = '#9b9a97', SOIL = '#54483a', IRON = '#26282a', SIGN = '#d9dbd8';
const LEAF = ['#4a5a2e', '#3f4f28', '#566634'], GRASS = ['#6f7a4a', '#7f8656'];
const BRONZE = '#5f5140', JACKET = '#65635f', GOLD = '#917e5a', HAIR = '#75664a', VEST = '#6f624f', SHOE = '#6b5136', PAGE = '#857a68', BENCH = '#3a3032', CURL = '#5a4a40', PATINA = '#6d7f78';

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const chance = (i: number, k = 1): number => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
const box = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], y: y0, height: y1 - y0, colour });
const hull = (corners: CrystalPoint[], colour: string): RoofPart => ({ type: 'crystal', corners, colour });

function bush(u: number, v: number, y: number, r: number, h: number, k: number, colour = LEAF[k % 3]!): RoofPart {
  const rim = (grow: number, up: number): CrystalPoint[] => range(7).map((i) => { const q = ((i + chance(k, i + 4) * 0.7) / 7) * Math.PI * 2, g = r * grow * (0.8 + 0.35 * chance(k, i)); return at3(u + Math.cos(q) * g, y + h * up * (0.92 + 0.16 * chance(k, i + 9)), v + Math.sin(q) * g); });
  return hull([...rim(0.75, 0), ...rim(1, 0.45), ...rim(0.55, 0.95)], colour);
}
const hedge = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart => hull([
  ...[[u0, v0], [u1, v0], [u1, v1], [u0, v1]].flatMap(([u, v]) => [at3(u!, y0, v!), at3(u!, y1 - 0.15, v!)]),
  ...[[u0 + 0.12, v0 + 0.12], [u1 - 0.12, v0 + 0.12], [u1 - 0.12, v1 - 0.12], [u0 + 0.12, v1 - 0.12]].map(([u, v]) => at3(u!, y1, v!))], colour);
function sign(c: UV, along: UV, w: number, y0: number, y1: number, lines = 4): RoofPart[] {
  const out: UV = [along[1], -along[0]], p = (a: number, b: number): UV => [c[0] + along[0] * a + out[0] * b, c[1] + along[1] * a + out[1] * b];
  const slab = (a0: number, a1: number, b0: number, b1: number, y: number, h: number, colour: string): RoofPart => hull([[a0, b0], [a1, b0], [a1, b1], [a0, b1]].flatMap(([a, b]) => { const q = p(a!, b!); return [at3(q[0], y, q[1]), at3(q[0], y + h, q[1])]; }), colour);
  const h = w / 2;
  return [
    slab(-h, h, -0.03, 0.03, y0, y1 - y0, SIGN), slab(-h - 0.08, -h - 0.01, -0.04, 0.04, 0, y1 + 0.05, IRON), slab(h + 0.01, h + 0.08, -0.04, 0.04, 0, y1 + 0.05, IRON),
    ...nearOnly([1, -1].flatMap((k) => [slab(-h, h, k * 0.02, k * 0.045, y1 - 0.2, 0.03, IRON), ...range(lines).map((i) => slab(-h + 0.08, h * (0.2 + 0.6 * chance(i, 7)), k * 0.02, k * 0.045, y1 - 0.42 - i * 0.14, 0.05, '#5a6470'))])),
  ];
}

function statue(): RoofPart[] {
  const p = (a: number, b: number, y: number): CrystalPoint => { const q = seat(a, b); return at3(q[0], y, q[1]); };
  const cube = (a0: number, a1: number, b0: number, b1: number, y0: number, y1: number, colour: string, da = 0, db = 0): RoofPart =>
    hull([a0, a1].flatMap((a) => [b0, b1].flatMap((b) => [p(a, b, y0), p(a + da, b + db, y1)])), colour);
  const limb = (f: readonly [number, number, number], t: readonly [number, number, number], r0: number, r1: number, colour: string): RoofPart => {
    const d = [t[0] - f[0], t[1] - f[1], t[2] - f[2]] as const, l = Math.hypot(...d), n: [number, number, number] = [d[0] / l, d[1] / l, d[2] / l];
    const s = Math.abs(n[2]) < 0.8 ? [-n[1], n[0], 0] : [1, 0, 0], sl = Math.hypot(...s), e1 = s.map((x) => x / sl) as [number, number, number];
    const e2 = [n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]] as const;
    return hull([[f, r0], [t, r1]].flatMap(([c, r]) => range(6).map((i) => { const q = (i / 6) * Math.PI * 2, g = (k: 0 | 1 | 2): number => (c as readonly number[])[k]! + (r as number) * (Math.cos(q) * e1[k] + Math.sin(q) * e2[k]); return p(g(0), g(1), g(2)); })), colour);
  };
  const m = 0.42, y = 0.1;
  const [h0, h1] = STATUE.half;
  return [
    { type: 'block', outline: [[-h0, -h1], [h0, -h1], [h0, h1], [-h0, h1]].map(([a, b]) => at(...seat(a!, b!))), y: 0, height: y, colour: SLAB },
    cube(-1.1, 1.1, -0.3, 0.22, y + 0.39, y + 0.45, BENCH), cube(-1.08, 1.08, -0.42, -0.36, y + 0.55, y + 0.95, BENCH, 0, -0.1),
    ...[-0.9, 0.9].flatMap((a) => [cube(a - 0.04, a + 0.04, 0.08, 0.18, y, y + 0.4, BENCH), cube(a - 0.04, a + 0.04, -0.36, -0.27, y, y + 0.95, BENCH, 0, -0.12)]),
    ...nearOnly([cube(-0.9, 0.9, -0.1, -0.04, y + 0.12, y + 0.2, BENCH), ...range(4).map((i) => cube(-1.1, 1.1, -0.36 - i * 0.022, -0.32 - i * 0.022, y + 0.53 + i * 0.11, y + 0.61 + i * 0.11, '#4a3e40'))]),
    cube(m - 0.2, m + 0.2, -0.28, 0.08, y + 0.45, y + 0.66, BRONZE), cube(m - 0.24, m + 0.24, -0.3, 0.0, y + 0.6, y + 1.08, JACKET, 0, -0.05), cube(m - 0.17, m + 0.17, -0.3, -0.08, y + 1.06, y + 1.17, JACKET),
    limb([m, -0.18, y + 1.12], [m, -0.15, y + 1.24], 0.07, 0.07, GOLD), limb([m, -0.12, y + 1.21], [m, -0.13, y + 1.47], 0.08, 0.1, GOLD),
    limb([m, -0.2, y + 1.3], [m, -0.17, y + 1.52], 0.1, 0.085, HAIR), limb([m - 0.13, -0.18, y + 1.4], [m + 0.13, -0.18, y + 1.41], 0.055, 0.055, HAIR),
    limb([m - 0.27, -0.16, y + 1.05], [m - 0.31, -0.04, y + 0.76], 0.08, 0.07, JACKET), limb([m - 0.31, -0.04, y + 0.76], [m - 0.14, 0.2, y + 0.76], 0.07, 0.05, JACKET),
    limb([m + 0.27, -0.16, y + 1.05], [m + 0.32, -0.02, y + 0.78], 0.08, 0.07, JACKET), limb([m + 0.32, -0.02, y + 0.78], [m + 0.18, 0.2, y + 0.8], 0.07, 0.05, JACKET),
    limb([m - 0.1, -0.05, y + 0.57], [m - 0.08, 0.38, y + 0.58], 0.11, 0.085, BRONZE), limb([m - 0.08, 0.38, y + 0.58], [m - 0.06, 0.42, y + 0.08], 0.085, 0.07, BRONZE),
    limb([m + 0.1, -0.05, y + 0.64], [m - 0.02, 0.42, y + 0.74], 0.11, 0.085, BRONZE), limb([m - 0.02, 0.42, y + 0.74], [m + 0.22, 0.52, y + 0.36], 0.085, 0.065, BRONZE),
    ...nearOnly([
      cube(m - 0.11, m, 0.36, 0.64, y, y + 0.1, SHOE), limb([m + 0.2, 0.5, y + 0.33], [m + 0.36, 0.62, y + 0.4], 0.055, 0.045, SHOE),
      cube(m - 0.24, m, 0.1, 0.36, y + 0.82, y + 0.86, PAGE, 0, 0.02), cube(m, m + 0.24, 0.1, 0.36, y + 0.83, y + 0.87, PAGE, 0, 0.02),
      cube(m - 0.62, m - 0.34, -0.15, 0.12, y + 0.45, y + 0.52, PAGE), ...range(4).map((i) => cube(m + 0.3 + chance(i) * 0.04, m + 0.56 + chance(i, 2) * 0.04, -0.2, 0.03, y + 0.45 + i * 0.065, y + 0.505 + i * 0.065, i % 2 ? GOLD : PAGE)),
      cube(m - 0.075, m + 0.075, -0.05, -0.028, y + 1.355, y + 1.375, '#4a3b28'), cube(m - 0.085, m + 0.085, -0.1, 0.014, y + 0.66, y + 1.08, VEST, 0, -0.05), cube(m - 0.025, m + 0.025, -0.06, 0.02, y + 0.92, y + 1.1, IRON, 0, -0.045),
    ]),
  ];
}

function curl(): RoofPart[] {
  const path = [[-1.05, 1.42, 0.03, 0.2], [-0.72, 1.62, 0.06, 0.24], [-0.38, 1.68, 0.08, 0.26], [-0.08, 1.56, 0.1, 0.27], [0.1, 1.28, 0.11, 0.27], [0.18, 0.95, 0.12, 0.27], [0.3, 0.68, 0.14, 0.27], [0.52, 0.56, 0.17, 0.26], [0.76, 0.66, 0.16, 0.24], [0.88, 0.88, 0.08, 0.2]] as const;
  const [cu, cv] = ROUND_BED.at, n = path.length;
  const side = (i: number): readonly [number, number] => { const a = path[Math.max(0, i - 1)]!, b = path[Math.min(n - 1, i + 1)]!, d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; };
  const cut = (i: number): CrystalPoint[] => { const [v, y, t, w] = path[i]!, k = side(i); return [-1, 1].flatMap((a) => [-1, 1].map((b) => at3(cu + a * w, y + 0.12 + k[1] * t * b, cv + v + k[0] * t * b))); };
  return [
    ...range(n - 1).map((i) => hull([...cut(i), ...cut(i + 1)], i === 0 ? PATINA : CURL)),
    hull([[-0.25, 0.1], [0.9, 0.1], [0.9, 0.5], [0.05, 0.62]].flatMap(([v, y]) => [-0.24, 0.24].map((u) => at3(cu + u, y! + 0.2, cv + v!))), CURL),
  ];
}

export function grounds(): RoofPart[] {
  const { n, e } = MAIN, parts: RoofPart[] = [], fine: RoofPart[] = [];
  const bed = (u0: number, v0: number, u1: number, v1: number, h = 0.16): void => { parts.push(box(u0 - 0.04, v0 - 0.04, u1 + 0.04, v1, 0, h, KERB)); fine.push(box(u0 + 0.12, v0 + 0.12, u1 - 0.12, v1 - 0.02, h - 0.05, h + 0.02, SOIL)); };
  bed(BED_NW.u0, BED_NW.v0, BED_NW.u1, n - 0.02);
  parts.push(box(BED_NW.u0 - 0.08, BED_NW.v0 - 0.08, LOW.w - 0.12, BED_W.v0 - 0.1, 0, 0.5, CONCRETE), hedge(BED_NW.u0 + 0.2, BED_NW.v0 + 0.2, LOW.w - 0.3, BED_W.v0 - 0.4, 0.45, 1.05, LEAF[1]!));
  parts.push(hedge(LOW.w - 0.2, BED_NW.v0 + 0.25, 2.6, BED_NW.v0 + 1.15, 0.1, 0.92, LEAF[0]!));
  fine.push(...range(44).map((i) => bush(LOW.w + i * 0.53, BED_NW.v0 + 0.7 + (chance(i) - 0.5) * 0.5, 0.55, 0.4 + chance(i, 3) * 0.1, 0.42 + chance(i, 5) * 0.12, i)));
  parts.push(bush(3.35, -10.75, 0.1, 0.75, 1.7, 5, '#5b2f33'));
  bed(BED_NE.u0, BED_NE.v0, BED_NE.u1, n - 0.02);
  parts.push(...range(9).map((i) => bush(12.5 + i * 0.93, -11.2 + (chance(i) - 0.5) * 0.6, 0.1, 0.72 + chance(i, 2) * 0.18, 0.95 + (i / 9) * 0.6 + chance(i, 4) * 0.3, i)));
  fine.push(...range(26).map((i) => bush(12.1 + i * 0.32, BED_NE.v0 + 0.55 + chance(i, 11) * 1.5, 0.12, 0.36 + chance(i, 12) * 0.16, 0.75 + chance(i, 13) * 0.75, i + 40, ['#5b6c37', '#4f6030', '#66743d'][i % 3]!)));
  const flowers = ['#b9649a', '#dcd6de', '#8a3b5f'];
  for (const [u0, u1, v] of [[11.75, 15.5, BED_NE.v0 + 0.35], [-2.5, 4, BED_NW.v0 + 0.17]] as const) fine.push(...range(26).map((i) => bush(u0 + ((u1 - u0) * (i + 0.5)) / 26, v + (chance(i, 8) - 0.5) * 0.3, 0.14, 0.13, 0.2, i, i % 4 ? flowers[i % 3]! : LEAF[2]!)));
  bed(BED_W.u0, BED_W.v0, LOW.w - 0.07, BED_W.v1);
  const yellow = ['#c4a92c', '#d6d2d8', '#7d62a0', '#5d7034'];
  fine.push(...range(84).map((i) => bush(BED_W.u0 + 0.3 + (i % 3) * 0.5 + chance(i, 3) * 0.3, BED_W.v0 + 0.35 + Math.floor(i / 3) * 0.36, 0.14, 0.17 + chance(i, 5) * 0.08, 0.24 + chance(i, 6) * 0.16, i, i % 5 === 0 ? LEAF[1]! : yellow[i % 4]!)));
  parts.push(...range(5).map((i) => bush(LOW.w - 0.75, BED_W.v0 + 1.2 + i * 2.1, 0.1, 0.5, 0.6, i + 20)));
  const w = BED_E.wall;
  parts.push(box(e + 0.05, BED_E.v0, BED_E.u1, BED_E.v1, 0, w - 0.08, SOIL), box(BED_E.u1 - 0.3, BED_E.v0, BED_E.u1 + 0.02, BED_E.v1 + 0.02, 0, w, KERB), box(e + 0.05, BED_E.v1 - 0.3, BED_E.u1, BED_E.v1 + 0.02, 0, w, KERB), box(e + 0.05, BED_E.v0 - 0.02, BED_E.u1, BED_E.v0 + 0.28, 0, w, KERB));
  fine.push(...range(24).map((i) => bush(e + 0.6 + (i % 4) * 0.72, BED_E.v0 + 0.7 + Math.floor(i / 4) * 1.02 + chance(i) * 0.3, w - 0.1, 0.42, 0.3 + chance(i, 2) * 0.25, i)));
  parts.push(box(e - 0.15, GARDEN_WALL.v0 - 0.04, GARDEN_WALL.u1 + 0.04, GARDEN_WALL.v1 + 0.04, 0, GARDEN_WALL.top, CONCRETE), box(e - 0.12, GARDEN_WALL.v0 - 0.07, GARDEN_WALL.u1 + 0.07, GARDEN_WALL.v1 + 0.07, GARDEN_WALL.top, GARDEN_WALL.top + 0.08, KERB));
  const q = PLANTER;
  parts.push(box(q.u0 - 0.05, q.v0 - 0.05, q.u1 + 0.05, q.v1 + 0.05, 0, q.top - 0.1, CONCRETE), box(q.u0 - 0.1, q.v0 - 0.1, q.u1 + 0.1, q.v1 + 0.1, q.top - 0.1, q.top + 0.03, KERB));
  fine.push(box(q.u0 + 0.35, q.v0 + 0.35, q.u1 - 0.35, q.v1 - 0.35, q.top, q.top + 0.05, SOIL));
  parts.push(...[[0.8, 0.8], [1.9, 0.75], [0.8, 1.8], [1.9, 1.85]].map(([a, b], i) => bush(q.u0 + a!, q.v0 + b!, q.top, 0.75, 0.85 + chance(i, 5) * 0.35, i + 3)));
  const [cu, cv] = ROUND_BED.at, disc = (r: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: ring(r).map((p) => at(...p)), y: y0, height: y1 - y0, colour });
  parts.push(disc(ROUND_BED.r + 0.05, 0, ROUND_BED.top + 0.02, KERB), disc(ROUND_BED.r - 0.3, ROUND_BED.top, ROUND_BED.top + 0.06, SOIL), ...curl());
  fine.push(...range(16).map((i) => { const a = i * 2.4, r = 0.55 + chance(i, 2) * 0.45; return bush(cu + Math.cos(a) * r, cv + Math.sin(a) * r, ROUND_BED.top + 0.04, 0.17, 0.26 + chance(i) * 0.12, i, GRASS[i % 2]!); }));
  parts.push(...sign([12.75, -12.55], [-1, 0], 0.75, 0.55, 1.95), ...sign([21.35, 1.15], [0, -1], 0.85, 0.75, 2.05, 2), ...sign([-23.6, 1.6], [0.28, 0.96], 0.75, 0.7, 1.75), ...sign([-23.7, -5.9], [0, 1], 1.1, 0.75, 1.75, 2));
  return [...parts, ...statue(), ...nearOnly(fine)];
}
