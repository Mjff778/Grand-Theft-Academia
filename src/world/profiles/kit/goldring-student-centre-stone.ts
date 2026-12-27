import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { FleckFace } from '../../appearance/parts/flecks.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { at, at3, BED, BOX, CANOPY, CHIMNEY, CORE, HALL, PORCH, STONE, TERRACE } from './goldring-student-centre-plan.ts';
import { bar, box, chance, even, face, facingE, facingN, facingS, facingW, glassRail, hull, level, pane, range, slab, strip, upright, wall, type Front, type Opening } from './goldring-student-centre-tools.ts';
import { lettering } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { wallFrame } from './wall-frame.ts';


export const LIMESTONE = '#b4b1a8';
const JOINT = '#8f8a7f', TONES = ['#bcb9b1', '#aaa79f', '#b6b0a3', '#aeaca6', '#c1beb6'], SPLIT = ['#89857b', '#959085', '#7f7b72'];
export const GRANITE = '#cbc7be';
const GRANITE_SEAM = '#a29e95', SOIL = '#4a3b2c', SOFFIT = '#bab4c4', LINING = '#cabfd0', COPING = '#d3d3cd';
const FRAME = '#77736a', GLASS = '#43525a', MULLION = '#30383a', CLEAR = '#5d706e', SHADE = '#36423f', PALE = '#8fa8a0';
const METAL = '#969184', METAL_SEAM = '#746d63', CEDAR = '#8a5836', ALU = '#a6a39b';
const MEMBRANE = '#a3aaa6', PLANT = '#b9b4a6', LOUVRE = '#7e8586', DUCT = '#99a7b0', SEDUM = '#5f6b3c', GRAVEL = '#a9a498';
const LEAVES = ['#40512c', '#4d5c33', '#39482a', '#55602f', '#465a30'];

const { w, e, n, s, y0, top } = STONE;
const SOUTH = facingS(w, s), EAST = facingE(e, s), WEST = facingW(w, n), NORTH = facingN(e, n);
const LOWBAND = [y0, 5.67] as const, MID = [5.67, 7.98] as const, MIDBAND = [7.98, 10.11] as const, UP = [10.11, 12.34] as const, TOPBAND = [12.34, top - 0.02] as const, SILL = 4.95;
const W = 0.34, WIN = 1;
interface Side { F: Front; length: number;  strips: number[]; up: number[]; mid: number[];  voids: Opening[]; deep: number;  solid?: Opening }
const S_SIDE: Side = { F: SOUTH, length: e - w, strips: range(6).map((k) => 0.84 + 2.02 * k), up: [0, 1, 2, 3, 4, 5], mid: [2, 3, 4, 5], voids: [{ s0: 0, s1: 4.17, y0: SILL, y1: MID[1] }], deep: s - CORE.s };
const E_SIDE: Side = { F: EAST, length: s - n, strips: range(15).map((k) => 0.8 + 2.063 * k), up: [0, 1], mid: [0, 1], voids: [{ s0: 13.18, s1: 19.37, y0: SILL, y1: UP[1] }], deep: e - CORE.e, solid: { s0: 19.37, s1: s - n, y0: 0, y1: y0 } };
const W_SIDE: Side = {
  F: WEST, length: s - n, strips: [...range(5).map((k) => 0.75 + 2.063 * k), ...range(5).map((k) => 28.38 - 2.06 * k)], up: [3, 4, 5, 6, 7, 8, 9], mid: [0, 1, 2, 3, 4, 8, 9],
  voids: [{ s0: 0, s1: 4.15, y0: UP[0], y1: UP[1] }, { s0: 25.84, s1: s - n, y0: SILL, y1: MID[1] }], deep: CORE.w - w,
};
const N_SIDE: Side = { F: NORTH, length: e - w, strips: range(6).map((k) => 12.03 - 2.04 * k), up: [], mid: [1], voids: [{ s0: e - 23.09, s1: e - w, y0: UP[0], y1: UP[1] }], deep: CORE.n - n, solid: { s0: 0, s1: 8.7, y0: 0, y1: y0 } };
const inVoid = (side: Side, a: number, b: number, y: number): boolean => side.voids.some((v) => a < v.s1 - 0.05 && b > v.s0 + 0.05 && y > v.y0 && y < v.y1);

function faceOf(side: Side): RoofPart[] {
  const { F, length, strips, voids, deep } = side, parts: RoofPart[] = [], windows: StripWindow[] = [], sills: RoofPart[] = [], rails: RoofPart[] = [];
  const win = (k: number, [a, b]: readonly [number, number]): Opening => ({ s0: strips[k]! + W, s1: strips[k]! + W + WIN, y0: a, y1: b });
  const open = [...voids, ...side.up.map((k) => win(k, UP)), ...side.mid.map((k) => win(k, MID))];
  parts.push(...wall(F, 0, length, y0, top, deep, open, LIMESTONE));
  if (side.solid) parts.push(slab(F, side.solid.s0, side.solid.s1, -deep, 0, 0, y0 + 0.01, LIMESTONE));
  for (const o of open.slice(voids.length)) {
    windows.push(pane(F, o.s0, o.s1, o.y0, o.y1, -0.24, [0.36, 0.64]));
    rails.push(slab(F, o.s0, o.s0 + 0.36, -0.24, -0.12, o.y1 - 0.72, o.y1 - 0.66, FRAME));
    sills.push(slab(F, o.s0 - 0.02, o.s1 + 0.02, -0.24, 0.05, o.y0 - 0.06, o.y0, METAL));
  }
  parts.push(strip(windows, FRAME, { bar: 0.07, deep: 0.1, out: 0.02, glass: GLASS }), ...nearOnly([...rails, ...sills]));
  const rough: RoofPart[] = [];
  strips.forEach((a, k) => {
    for (const [r, [b0, b1]] of [LOWBAND, MIDBAND, TOPBAND].entries()) {
      const low = r === 0 && voids.some((v) => v.y0 === SILL && a < v.s1 && a + W > v.s0) ? SILL - 0.03 : b1, id = k * 7 + r * 31 + Math.round(length);
      if (inVoid(side, a, a + W, (b0 + low) / 2)) continue;
      parts.push(slab(F, a, a + W, -0.1, 0.07, b0, low, SPLIT[id % 3]!));
      const m = 4 + (id % 2);
      for (const i of range(m)) { const c0 = b0 + ((low - b0) * i) / m, c1 = b0 + ((low - b0) * (i + 0.94)) / m; rough.push(slab(F, a + 0.02 + 0.09 * chance(id + i, 3), a + W - 0.02 - 0.09 * chance(id + i, 4), 0.02, 0.09 + 0.07 * chance(id + i), c0, c1, SPLIT[(id + i) % 3]!)); }
    }
  });
  parts.push(...nearOnly(rough));
  const clear = (a: number, b: number, p: number, q: number): boolean => !open.some((o) => a < o.s1 - 0.02 && b > o.s0 + 0.02 && p < o.y1 - 0.02 && q > o.y0 + 0.02);
  const rows = [y0, 4.94, LOWBAND[1], 7.05, MID[1], 8.75, MIDBAND[1], 11.6, UP[1], 13.3, top], cols = [0, ...strips.flatMap((a) => [a, a + W, a + W + WIN]), length].filter((x) => x <= length).sort((a, b) => a - b);
  if (side.solid) rows.unshift(0, 0.75, 2.4);
  const tones = new Map<string, CrystalPoint[][]>(), joints: CrystalPoint[][] = [];
  for (let r = 0; r + 1 < rows.length; r++) for (let c = 0; c + 1 < cols.length; c++) {
    const a = cols[c]!, b = cols[c + 1]!, p = rows[r]!, q = rows[r + 1]!;
    if (b - a < 0.4 || !clear(a, b, p, q) || (p < y0 - 0.1 && !(side.solid && a >= side.solid.s0 - 0.01 && b <= side.solid.s1 + 0.01))) continue;
    joints.push(face(F, a - 0.02, b + 0.02, p, q));
    if (chance(c * 13 + r * 5 + Math.round(length * 3), 2) < 0.62) { const t = TONES[Math.floor(chance(c + r * 17, 5) * TONES.length)]!; tones.set(t, [...(tones.get(t) ?? []), face(F, a, b, p, q)]); }
  }
  for (const [colour, faces] of tones) for (const f of faces) parts.push(tone(f, colour));
  const width = 0.022;
  for (const y of rows.slice(1, -1)) parts.push(...level(joints.filter((j) => Math.abs(j[0]![1] - y) < 0.01).map((j) => lowered(j, 0.04)), [y], width, JOINT, 0.03));
  for (let r = 0; r + 1 < rows.length; r++) {
    const p = rows[r]!, q = rows[r + 1]!, on = cols.filter((x, i) => i > 0 && i < cols.length - 1 && clear(x - 0.03, x + 0.03, p, q) && (p >= y0 - 0.1 || (side.solid !== undefined && x > side.solid.s0 && x < side.solid.s1)));
    if (on.length) parts.push(upright(F, on, p, q, 0.02, JOINT, 0.01));
  }
  return parts;
}
const tone = (f: CrystalPoint[], colour: string): RoofPart => {
  const width = Math.hypot(f[1]![0] - f[0]![0], f[1]![2] - f[0]![2]);
  return { type: 'scoreLines', faces: [f], dir: 'ribs', pitch: 9, width: width * 0.999, out: 0.012, colour };
};
const lowered = (f: CrystalPoint[], d: number): CrystalPoint[] => f.map(([x, y, z], i) => [x, i < 2 ? y - d : y, z]);

function curtain(F: Front, s0: number, s1: number, cols: number, rows: readonly (readonly [a: number, b: number, glass: string])[], o: { t?: number; fin?: number; colour?: string } = {}): RoofPart[] {
  const { t = 0, fin = 0.12, colour = MULLION } = o, y = [rows[0]![0], rows[rows.length - 1]![1]] as const;
  return [
    strip(rows.map(([a, b, glass]) => pane(F, s0, s1, a, b, t, even(cols), glass)), colour, { bar: 0.06, deep: 0.08, out: 0.02 }),
    ...(fin > 0.12 ? nearOnly(range(cols + 1).map((k) => { const s = s0 + ((s1 - s0) * k) / cols; return slab(F, s - 0.03, s + 0.03, t, t + fin, y[0], y[1], colour); })) : []),
  ];
}
const leaves = (F: Front, s0: number, s1: number, y0: number, y1: number, t: number): FleckFace => ({ left: at(...F.p(s0, t)), right: at(...F.p(s1, t)), y0, y1 });
function vines(F: Front, t: number, stretches: readonly (readonly [s0: number, s1: number])[], a: number, b: number): RoofPart[] {
  const parts: RoofPart[] = [], stems: RoofPart[] = [];
  stretches.forEach(([s0, s1], i) => {
    const n = Math.round((s1 - s0) / 0.42), w = (s1 - s0) / n;
    for (const k of range(n)) {
      const id = i * 17 + k, x = s0 + k * w, top = a + (b - a) * (0.4 + 0.58 * chance(id, 6)) * (k === 0 || k === n - 1 ? 0.7 : 1), mid = a + (top - a) * 0.6;
      parts.push({ type: 'flecks', faces: [leaves(F, x - 0.04, x + w + 0.04, a - 0.1, mid, t)], density: 95, size: 0.17, colours: LEAVES, out: 0.05 }, { type: 'flecks', faces: [leaves(F, x + 0.05, x + w - 0.05, mid - 0.1, top, t)], density: 55, size: 0.15, colours: LEAVES, out: 0.05 });
      if (k % 2 === 0) stems.push(slab(F, x + w / 2 - 0.015, x + w / 2 + 0.015, t - 0.05, t - 0.02, a - 0.2, b, '#4b3d30'));
    }
  });
  return [...parts, ...nearOnly(stems)];
}

function openings(): RoofPart[] {
  const parts: RoofPart[] = [], g = CLEAR;
  const corner = (S1: Front, len1: number, S2: Front, len2: number, y: readonly [number, number], n1: number, n2: number): void => {
    parts.push(...curtain(S1, 0, len1, n1, [[y[0], y[1], g]]), ...curtain(S2, 0, len2, n2, [[y[0], y[1], g]]));
  };
  parts.push(box([21, 14.05, 24.25, 18.1], SILL - 0.02, MID[1] + 0.02, SHADE), box([21.05, -10.85, 23.12, -7.64], UP[0] - 0.02, UP[1] + 0.02, SHADE), box([31.5, -0.32, 32.2, 5.96], SILL - 0.02, UP[1] + 0.02, SHADE));
  parts.push(box([w + 0.05, 14.05, 24.15, s - 0.05], MID[1] - 0.03, MID[1] + 0.01, LINING), box([e - 1.3, -0.22, e - 0.05, 5.86], UP[1] - 0.03, UP[1] + 0.01, LINING), box([w + 0.05, n + 0.05, 23.05, -7.74], UP[1] - 0.03, UP[1] + 0.01, LINING));
  corner(facingS(21, 18.12), 3.2, facingW(20.98, 14.05), 4.05, [SILL, MID[1] - 0.04], 4, 4);
  corner(facingN(23.12, -10.87), 2.07, facingW(21.03, -10.85), 3.2, [UP[0], UP[1] - 0.04], 3, 4);
  parts.push(...curtain(facingE(32.22, 5.92), 0, 6.19, 7, [[SILL, 7.55, g], [7.55, 8.75, PALE], [8.75, UP[1] - 0.03, g]]));
  parts.push(slab(SOUTH, -0.04, 4.19, -1.05, 0.05, SILL, SILL + 0.06, METAL), slab(WEST, 25.82, s - n + 0.04, -1, 0.05, SILL, SILL + 0.06, METAL),
    slab(EAST, 13.16, 19.39, -1.35, 0.05, SILL, SILL + 0.06, METAL), slab(NORTH, e - 23.11, e - w + 0.04, -1.02, 0.05, UP[0], UP[0] + 0.06, METAL), slab(WEST, -0.04, 4.17, -1, 0.05, UP[0], UP[0] + 0.06, METAL));
  return parts;
}

function groundFloor(): RoofPart[] {
  const parts: RoofPart[] = [], sill = 0.95, head = y0 - 0.05;
  const S = facingS(CORE.w, CORE.s + 0.08), E = facingE(CORE.e + 0.08, CORE.s), WS = facingW(CORE.w - 0.08, HALL.vestS), N = facingN(24.85, CORE.n - 0.08), WN = facingW(CORE.w - 0.08, CORE.n);
  const row = [[sill, head, SHADE]] as const, le = CORE.s + 0.27;
  parts.push(...curtain(S, 0, CORE.e - CORE.w, 10, row), ...curtain(E, 0, CORE.s - BED.stepS + 0.4, 5, row), ...curtain(E, CORE.s - 11.4, le, 11, row),
    ...curtain(WS, 0, CORE.s - HALL.vestS, 9, row), ...curtain(N, 0, 24.85 - CORE.w, 4, row), ...curtain(WN, 0, PORCH.n - CORE.n, 6, row));
  for (const b of [[CORE.w - 0.1, CORE.s - 0.05, CORE.e + 0.1, CORE.s + 0.12], [CORE.e - 0.05, 12.5, CORE.e + 0.12, CORE.s], [CORE.e - 0.05, -0.27, CORE.e + 0.12, 11.42], [CORE.w - 0.12, HALL.vestS, CORE.w + 0.05, CORE.s], [CORE.w - 0.12, CORE.n - 0.05, CORE.w + 0.05, PORCH.n], [CORE.w - 0.1, CORE.n - 0.12, 24.85, CORE.n + 0.05]] as const) parts.push(box(b, 0.05, sill, MULLION));
  const d0 = CORE.s - 12.5, d1 = CORE.s - 11.42;
  parts.push(strip([pane(E, d0, d1, 2.72, head, 0, [1], SHADE), pane(E, d0 + 0.14, d1 - 0.14, 0.55, 2.5, 0.04, [1], SHADE)], ALU, { bar: 0.13, deep: 0.13, out: 0.03 }), slab(E, d0 + 0.05, d1 - 0.05, 0.01, 0.07, BED.floor, 0.56, ALU));
  parts.push(...nearOnly([slab(E, d0, d0 + 0.08, 0, 0.15, BED.floor, 2.75, ALU), slab(E, d1 - 0.08, d1, 0, 0.15, BED.floor, 2.75, ALU), slab(E, d0, d1, 0, 0.15, 2.62, 2.75, ALU), slab(E, d1 - 0.24, d1 - 0.2, 0.12, 0.2, 1.1, 1.9, FRAME)]));
  for (const [u, v] of [[CORE.w, CORE.s], [CORE.e, CORE.s], [CORE.w, CORE.n]] as const) parts.push(box([u - 0.13, v - 0.13, u + 0.13, v + 0.13], sill - 0.05, head, MULLION));
  parts.push(box([w + 0.12, CORE.s - 0.05, e - 0.12, s - 0.12], y0 - 0.02, y0 + 0.02, SOFFIT), box([CORE.e - 0.05, 0, e - 0.12, CORE.s], y0 - 0.02, y0 + 0.02, SOFFIT), box([w + 0.12, 10.5, CORE.w, CORE.s], y0 - 0.02, y0 + 0.02, SOFFIT), box([w + 0.12, n + 0.12, 24.7, CORE.n], y0 - 0.02, y0 + 0.02, SOFFIT), box([w + 0.12, CORE.n - 0.05, CORE.w, PORCH.n], y0 - 0.02, y0 + 0.02, SOFFIT));
  for (const b of [[24.42, 18.42, 25.02, 19.05], [28.52, 18.42, 29.12, 19.05], [20.08, 13.05, 20.68, 14.1], [20.08, -10.3, 20.68, -9.1]] as const) parts.push(box(b, 0, y0, LIMESTONE));
  const P = BED.top, k = 0.26;
  const walls: readonly (readonly [number, number, number, number])[] = [
    [BED.w, s - k, e, s], [BED.w, BED.wN, BED.w + k, s - k], [BED.w + k, BED.wN, CORE.w, BED.wN + k], [e - k, BED.stepS, e, s - k], [CORE.e, BED.stepS, e - k, BED.stepS + k],
    [e - k, -0.27, e, BED.stepN], [CORE.e, BED.stepN - k, e - k, BED.stepN], [BED.w, BED.n, 24.8, BED.n + k], [BED.w, BED.n + k, BED.w + k, PORCH.n - 0.3], [BED.w + k, PORCH.n - 0.3 - k, CORE.w, PORCH.n - 0.3], [24.8, BED.n, 24.8 + 0.1, CORE.n],
  ];
  walls.forEach((b) => parts.push(box(b, 0, P, GRANITE)));
  for (const b of [[BED.w + k, CORE.s + 0.1, e - k, s - k], [BED.w + k, BED.wN + k, CORE.w, CORE.s + 0.1], [CORE.e + 0.05, BED.stepS + k, e - k, CORE.s + 0.1], [CORE.e + 0.05, -0.27, e - k, BED.stepN - k], [BED.w + k, BED.n + k, 24.8, CORE.n], [BED.w + k, CORE.n - 0.05, CORE.w, PORCH.n - 0.3 - k]] as const) parts.push(box(b, 0.3, P - 0.1, SOIL));
  parts.push(box([22.3, s, 34, s + 0.45], 0, 0.36, GRANITE), box([e, BED.stepS + 0.9, 34, s], 0, 0.36, GRANITE), box([e, 0, 34, BED.stepN - 0.95], 0, 0.36, GRANITE), box([BED.w - 0.45, BED.n, BED.w, PORCH.n - 0.6], 0, 0.36, GRANITE));
  parts.push(upright(facingS(BED.w, s), range(9).map((i) => 1.4 + 1.45 * i), 0.37, P, 0.02, GRANITE_SEAM), upright(facingE(e, s), [1.5, 3, 4.5, 6, 12, 13.5, 15, 16.5, 18], 0.37, P, 0.02, GRANITE_SEAM), upright(facingW(BED.w, BED.wN), [1.4, 2.8, 4.2, 5.6, 7], 0.05, P, 0.02, GRANITE_SEAM));
  parts.push(box([CORE.e, BED.stepN, 33.18, BED.stepS], 0, BED.floor, '#77756f'), box([33.18, BED.stepN, 33.52, BED.stepS], 0, BED.floor / 2, '#77756f'));
  for (const v of [12.7, 10.55]) parts.push(box([32.2, v - 0.03, 33.25, v + 0.03], BED.floor + 0.88, BED.floor + 0.93, FRAME), ...nearOnly([box([32.2, v - 0.025, 32.25, v + 0.025], BED.floor, BED.floor + 0.9, FRAME), box([33.2, v - 0.025, 33.25, v + 0.025], 0.1, BED.floor + 0.9, FRAME)]));
  parts.push(...vines(facingS(w, s), -0.55, [[1.6, 4], [5.3, 8.2], [9.3, 12.9]], P, head), ...vines(facingE(e, s), -0.55, [[0.6, 2.8], [3.6, 5.9], [11, 13.6], [14, 16.6], [17, 19]], P, head),
    ...vines(facingW(w, BED.wN), -0.3, [[3.9, 5.4], [5.8, 7.9]], P, head), ...vines(facingN(24.6, n), -0.5, [[0.4, 2.2], [2.8, 4]], P, head), ...vines(facingW(w, n), -0.3, [[3.4, 5.2], [5.5, 7.2]], P, head));
  return parts;
}

function roof(): RoofPart[] {
  const parts: RoofPart[] = [], k = 0.32;
  for (const b of [[w - 0.07, s - k, e + 0.07, s + 0.07], [w - 0.07, n - 0.07, e + 0.07, n + k], [w - 0.07, n + k, w + k, s - k], [e - k, n + k, e + 0.07, s - k]] as const) parts.push(box(b, top - 0.01, top + 0.22, COPING));
  parts.push(box([w + 0.2, n + 0.2, e - 0.2, s - 0.2], 12.5, STONE.roof + 0.05, MEMBRANE));
  const R = STONE.roof, screen = [[25.4, -3, 25.55, 9.8], [25.4, 9.65, 33, 9.8], [32.85, -3, 33, 9.65], [27.1, -3.15, 33, -3]] as const;
  screen.forEach((b) => parts.push(box(b, R + 0.3, 15.55, LOUVRE)));
  for (const F of [facingE(33, 9.8), facingS(25.4, 9.8), facingW(25.4, -3)]) parts.push({ type: 'scoreLines', faces: [face(F, 0, F.p(0, 0)[1] === 9.8 && F.p(1, 0)[1] === 9.8 ? 7.6 : 12.6, R + 0.35, 15.5)], dir: 'courses', pitch: 0.22, width: 0.05, colour: '#5f6667' });
  for (const [b, h, c] of [[[22.7, 0.7, 24.8, 6.1], 14.5, PLANT], [[28.7, -1.2, 31.4, 7.5], 15.9, PLANT], [[27.2, -5.1, 32.7, -3.2], 15.3, DUCT], [[25.8, -2, 27, 8.8], 14.4, DUCT], [[27, 7.6, 31.6, 8.8], 14.3, DUCT], [[23.6, -2.2, 26.6, -0.4], 14.6, PLANT], [[25.7, -9, 27.7, -6.3], 13.5, COPING]] as const) parts.push(box(b, R, h, c));
  return parts;
}

export const stoneBlock = (): RoofPart[] => [...faceOf(S_SIDE), ...faceOf(E_SIDE), ...faceOf(W_SIDE), ...faceOf(N_SIDE), ...openings(), ...groundFloor(), ...roof()];

export function doors(F: Front, s0: number, s1: number, y: number, h: number, frame: string, glass: string): RoofPart[] {
  const m = (s0 + s1) / 2, b = 0.12;
  return [
    strip([pane(F, s0, m, y + 0.2, y + h, 0, [1], glass), pane(F, m, s1, y + 0.2, y + h, 0, [1], glass)], frame, { bar: b, deep: 0.11, out: 0.03 }), slab(F, s0, s1, -0.05, 0.08, y, y + 0.22, frame),
    ...nearOnly([slab(F, s0 - 0.06, s0 + 0.03, 0, 0.14, y, y + h + 0.08, frame), slab(F, s1 - 0.03, s1 + 0.06, 0, 0.14, y, y + h + 0.08, frame), slab(F, s0, s1, 0, 0.14, y + h, y + h + 0.08, frame), slab(F, m - 0.17, m - 0.13, 0.1, 0.17, y + 0.75, y + 1.5, '#d3d2cc'), slab(F, m + 0.13, m + 0.17, 0.1, 0.17, y + 0.75, y + 1.5, '#d3d2cc')]),
  ];
}

export function entranceHall(): RoofPart[] {
  const parts: RoofPart[] = [], Z = HALL.top, S = facingS(CHIMNEY.e - 0.05, HALL.s - 0.2), N = facingN(HALL.e, HALL.n + 0.25), len = HALL.e - CHIMNEY.e + 0.05;
  parts.push(...curtain(S, 0, len, 10, [[CANOPY.y1, 4.57, PALE], [4.57, 8.43, CLEAR], [8.43, 9.05, CLEAR], [9.05, 11.88, CLEAR], [11.88, Z - 0.02, PALE]], { fin: 0.3 }));
  const seen = (a: number, y0: number, b: number, y1: number, h: number): RoofPart => hull([[a, y0], [b, y1]].flatMap(([d, y]) => [0, h].flatMap((k) => [0.025, 0.035].map((t): CrystalPoint => { const p = S.p(d!, t); return at3(p[0], y! + k, p[1]); }))), '#8b9793');
  parts.push(...nearOnly([seen(0.8, 4.75, 5.6, 7.7, 0.3), seen(0.8, 5.65, 5.6, 8.6, 0.06), seen(5.6, 7.7, 9.6, 7.7, 0.3), seen(9.6, 7.7, 10, 7.7, 0.3)]));
  parts.push(...curtain(N, 0, len, 10, [[PORCH.top, 4.55, PALE], [4.55, 7.55, CLEAR], [7.55, 8.8, PALE], [8.8, 11.88, CLEAR], [11.88, Z - 0.02, PALE]], { fin: 0.2 }));
  parts.push(...curtain(N, HALL.e - PORCH.w, len, 4, [[TERRACE.low + 0.05, PORCH.top, SHADE]]));
  parts.push(box([HALL.w - 0.12, HALL.n, HALL.w + 0.2, CHIMNEY.n], 6.8, Z + 0.3, '#8f8d86'), box([HALL.w + 0.2, HALL.n, CHIMNEY.e - 0.02, HALL.n + 0.45], 0, Z + 0.3, '#99958a'));
  const west = [face(facingW(HALL.w - 0.12, HALL.n), 0, CHIMNEY.n - HALL.n, 7, Z + 0.25), face(facingN(CHIMNEY.e - 0.02, HALL.n), 0, 1.1, 10.5, Z + 0.25)];
  parts.push({ type: 'scoreLines', faces: west, dir: 'courses', pitch: 0.24, width: 0.03, colour: '#77756e' });
  parts.push(box([CHIMNEY.e, HALL.s - 0.3, HALL.e, HALL.s + 0.06], Z, Z + 0.3, COPING), box([HALL.w + 0.2, HALL.n - 0.02, HALL.e, HALL.n + 0.34], Z - 0.01, Z + 0.32, COPING), box([HALL.w + 0.1, HALL.n + 0.3, HALL.e, HALL.s - 0.3], Z - 0.3, Z + 0.06, MEMBRANE), box([11.7, 0.6, 15.1, 4.8], Z, Z + 1, '#a9b4b4'));

  const { w: cw, e: ce, s: cs, y0: c0, y1: c1 } = CANOPY, F = facingS(cw, cs);
  parts.push(box([cw, HALL.s - 0.2, ce, cs], c0, c1, METAL), box([cw + 1.1, HALL.recess, ce, cs - 0.9], c0 - 0.12, c0 + 0.02, CEDAR), box([9.95, HALL.recess, cw + 1.1, HALL.s - 0.2], c0, c1, METAL), box([cw + 0.7, HALL.s + 0.3, ce - 0.7, cs - 0.4], c1 - 0.05, c1 + 0.1, SEDUM), box([12.93, 9.1, 13.05, 9.22], 0, c0, ALU));
  parts.push(upright(F, range(8).map((i) => 1.05 + i * 1.03), c0, c1, 0.025, METAL_SEAM), ...lettering(wallFrame(at(cw, cs), at(ce, cs), at(15, 0)), 2.45, c0 + 0.24, 0.27, 'GOLDRING STUDENT CENTRE', '#3d3a36', { bold: 0.16, t: -0.02, deep: 0.05 }).flatMap((p) => nearOnly([p])));
  const back = facingS(9.9, HALL.recess + 0.09), side = facingW(HALL.vestW - 0.09, HALL.recess), front = facingS(HALL.vestW - 0.09, HALL.vestS + 0.09);
  parts.push(...curtain(back, 0, HALL.vestW - 9.9, 5, [[0.06, c0 + 0.6, SHADE]]), ...curtain(side, 0, HALL.vestS - HALL.recess, 3, [[0.06, c0, SHADE]]), ...curtain(front, 0, 2.2, 3, [[0.06, c0, SHADE]]), ...curtain(front, 4.3, 5.35, 1, [[0.06, c0, SHADE]]), ...doors(front, 2.26, 4.24, 0.02, 2.3, ALU, SHADE), slab(front, 2.2, 4.3, -0.05, 0.05, 2.38, c0, ALU), slab(front, 5.35, 6.1, -0.05, 0.1, 0, c0, LIMESTONE));
  parts.push(box([9.9, HALL.s - 0.3, 20, 19], 0, 0.06, '#7c7b78'));

  const G = facingN(PORCH.e, PORCH.door - 0.08), P = facingN(PORCH.e, PORCH.n), wide = PORCH.e - PORCH.w;
  parts.push(box([PORCH.w, PORCH.n, PORCH.e, HALL.n + 0.2], 2.78, PORCH.top, METAL), box([PORCH.w, PORCH.n + 0.12, PORCH.e, PORCH.door + 0.05], 2.5, 2.8, CEDAR), box([PORCH.w, PORCH.n, PORCH.w + 0.62, HALL.n + 0.2], 0, 2.8, METAL), box([PORCH.w + 0.6, PORCH.n + 0.5, PORCH.w + 0.68, PORCH.door], 0, 2.5, CEDAR), box([PORCH.w + 0.4, PORCH.n + 0.3, PORCH.e - 0.2, HALL.n - 0.3], PORCH.top - 0.05, PORCH.top + 0.1, SEDUM));
  parts.push(box([CORE.w - 0.12, PORCH.n - 0.32, CORE.w + 0.05, PORCH.door], 0, STONE.y0, LIMESTONE), box([PORCH.e, PORCH.door - 0.1, CORE.w, PORCH.door + 0.05], 0, STONE.y0, LIMESTONE));
  parts.push(...curtain(G, 0.02, 1.08, 1, [[0.06, 2.5, SHADE]]), ...doors(G, 1.14, 3.06, 0.02, 2.2, ALU, SHADE), slab(G, 1.08, 3.12, -0.05, 0.05, 2.28, 2.5, ALU), ...curtain(G, 3.12, wide - 0.66, 2, [[0.06, 2.5, SHADE]]));
  parts.push(upright(P, range(5).map((i) => 0.95 + i * 0.95), 2.8, PORCH.top, 0.025, METAL_SEAM), ...lettering(wallFrame(at(PORCH.e, PORCH.n + 0.12), at(PORCH.w, PORCH.n + 0.12), at(15, 0)), 0.9, 2.55, 0.18, 'GOLDRING STUDENT CENTRE', '#d5cdbd', { bold: 0.22, t: -0.02, deep: 0.06 }).flatMap((p) => nearOnly([p])), box([PORCH.w, -7.6, PORCH.e, PORCH.door], 0, 0.03, '#7c7b78'));
  parts.push(box([14.1, 12.3, 14.87, 18], 0.4, 0.52, GRANITE), box([14.14, 12.34, 14.83, 17.96], 0, 0.41, '#b5b2aa'));
  return parts;
}

export function terraceBox(): RoofPart[] {
  const { w: bw, e: be, n: bn, s: bs, y0: b0, top: bt } = BOX, parts: RoofPart[] = [], BOARD = '#bbb3a1', SEAM = '#938c7d';
  const N = facingN(be, bn), E = facingE(be, bs), B = facingW(bw, bn), lights = [7, 3.5, 0, -3.5, -7].map((u) => be - u - 0.53), y: readonly [number, number] = [5.5, 8.4];
  const cut = (at: number[]): Opening[] => at.map((s0) => ({ s0, s1: s0 + 1.06, y0: y[0], y1: y[1] }));
  const eastAt = bs + 1.9 - 0.02, westAt = 1.65;
  const sides = [[N, be - bw, cut(lights)], [E, bs - HALL.n + 3.4 + 0.02, cut([eastAt])], [B, bs - bn, cut([westAt])]] as const;
  for (const [F, len, open] of sides) {
    parts.push(...wall(F, 0, len, b0, bt, 0.28, open, BOARD), strip(open.map((o) => pane(F, o.s0, o.s1, o.y0, o.y1, -0.1, [1], GLASS)), '#5d584e', { bar: 0.05, deep: 0.05, out: 0.02 }));
    parts.push(...range(10).map((k) => b0 + 0.585 * (k + 1)).flatMap((h): RoofPart[] => {
      const holes = open.filter((o) => h > o.y0 && h < o.y1), stops = [0, ...holes.flatMap((o) => [o.s0, o.s1]), len];
      return level(range(stops.length / 2).map((i) => face(F, stops[2 * i]!, stops[2 * i + 1]!, h - 0.05, h + 0.05)), [h], 0.025, SEAM);
    }));
    for (const k of range(11)) for (const i of range(Math.ceil(len / 2.4))) {
      const s0 = i * 2.4 + chance(k, 8) * 1.2, s1 = Math.min(len, s0 + 2.4), h0 = b0 + 0.585 * k + 0.02, h1 = Math.min(bt - 0.02, h0 + 0.55);
      if (s1 - s0 < 0.5 || open.some((o) => s0 < o.s1 && s1 > o.s0 && h0 < o.y1 && h1 > o.y0) || chance(i * 3 + k * 11, 9) > 0.6) continue;
      parts.push(tone(face(F, s0, s1, h0, h1), ['#c3bcaa', '#b0a896', '#b8b2a5'][Math.floor(chance(i + k * 5, 2) * 3)]!));
    }
  }
  const k = 0.42;
  for (const b of [[bw - 0.05, bn - 0.05, be + 0.05, bn + k], [bw - 0.05, bs - k, be - 0.9, bs], [bw - 0.05, bn + k, bw + k, bs - k], [be - k, bn + k, be + 0.05, HALL.n]] as const) parts.push(box(b, bt - 0.02, bt + 0.12, COPING));
  parts.push(box([bw + 0.2, bn + 0.2, be - 0.2, bs], 9, bt - 0.12, GRAVEL), box([bw + 1, bn + 1, be - 1, bs - 0.8], bt - 0.2, bt - 0.02, SEDUM), box([-4.2, -2, -3.2, -1.1], bt - 0.2, bt + 0.12, COPING), box([4.3, -2, 5.3, -1.1], bt - 0.2, bt + 0.12, COPING), box([bw + 0.05, bn + 0.05, be - 0.05, bs - 0.2], b0 - 0.05, b0 + 0.02, SOFFIT));
  const T = TERRACE.low, G = facingN(be - 0.15, bn + 0.06), row = [[T + 0.12, b0 - 0.03, SHADE]] as const, len = be - bw - 0.3, at3s = [lights[0]!, lights[2]!, lights[4]!].map((s0) => s0 - 0.12);
  parts.push(box([bw + 0.05, bn + 0.05, be - 0.05, bn + 0.2], T - 0.05, T + 0.13, MULLION), box([be - 0.2, bn + 0.05, be - 0.05, HALL.n], T - 0.05, T + 0.13, MULLION), box([bw + 0.05, bn + 0.05, bw + 0.2, -0.3], T - 0.05, T + 0.13, MULLION), box([bw + 0.04, bn + 0.04, bw + 0.24, bn + 0.24], T, b0, MULLION), box([be - 0.24, bn + 0.04, be - 0.04, bn + 0.24], T, b0, MULLION));
  const stops = [0, ...at3s.flatMap((s0) => [s0, s0 + 1.06]), len];
  for (const i of range(4)) { const a = stops[2 * i]!, b = stops[2 * i + 1]!; parts.push(...curtain(G, a, b, Math.max(1, Math.round((b - a) / 1.18)), row)); }
  for (const s0 of at3s) parts.push(strip([pane(G, s0, s0 + 1.06, T + 0.25, T + 2.45, 0, [1], SHADE), pane(G, s0, s0 + 1.06, T + 2.45, b0 - 0.03, 0, [1], SHADE)], ALU, { bar: 0.1, deep: 0.11, out: 0.03 }), slab(G, s0, s0 + 1.06, -0.05, 0.08, T, T + 0.27, ALU));
  parts.push(...curtain(facingE(be - 0.06, HALL.n), 0, HALL.n - bn - 0.15, 3, row), ...curtain(facingW(bw + 0.06, bn + 0.15), 0, 3.8, 3, row));
  return parts;
}

export function terraces(): RoofPart[] {
  const T = TERRACE, parts: RoofPart[] = [], FLOOR = '#686a6b', CREAM = '#c9b993', CAP = '#8e9192', ASHLAR = '#8d877b', RAIL = '#a9aaa6', EDGE = '#a5bcb4';
  const stepsN = BOX.n + 0.15, rise = T.low / T.risers;
  parts.push(box([-15.4, T.n, T.stepW, -0.25], 0, T.high, FLOOR), box([-15.4, -18.1, -12.05, T.n + 0.05], 0, T.high, FLOOR), box([T.stepW - 0.12, T.n, -11.1, -0.25], 0, 1.15, FLOOR), box([-11.22, T.n, T.stepE, -0.25], 0, 1, FLOOR));
  parts.push(box([T.stepE - 0.12, T.n, T.head, -0.25], 0, T.low, FLOOR), box([T.head - 0.1, BOX.n + 0.1, PORCH.w, HALL.n + 0.3], 0, T.low, FLOOR));
  for (const k of range(T.risers - 1)) parts.push(box([T.head + k * T.run - 0.15, T.n, T.head + (k + 1) * T.run, stepsN], 0, T.low - rise * (k + 1), FLOOR));
  const foot = T.head + (T.risers - 1) * T.run;
  parts.push(box([T.head, stepsN - 0.01, PORCH.w + 0.12, stepsN + 0.38], 0, T.low + 0.02, CREAM));
  parts.push(box([-10.4, T.n - 0.26, foot + 0.1, T.n], 0, T.low - 0.02, CREAM), box([-10.4, T.n - 0.32, foot + 0.16, T.n + 0.05], T.low - 0.03, T.low + 0.06, CAP), ...glassRail([foot, T.n - 0.12], [-10.3, T.n - 0.12], T.low + 0.05, { rail: RAIL, edge: EDGE }));
  parts.push(box([-12.12, -18.05, -11.82, T.n - 0.3], 0, 2.24, ASHLAR), box([-12.12, T.n - 0.3, -10.4, T.n], 0, 2.24, ASHLAR), box([-12.2, -18.08, -11.74, T.n - 0.2], 2.22, 2.34, CAP), box([-12.2, T.n - 0.38, -10.36, T.n + 0.06], 2.225, 2.345, CAP));
  const E = facingE(-11.82, T.n - 0.3), stone = face(E, 0, 10.4, 0.02, 2.2);
  parts.push({ type: 'scoreLines', faces: [stone, face(facingN(-10.4, T.n), 0, 1.7, 0.02, 2.2)], dir: 'courses', pitch: 0.2, width: 0.025, colour: '#6f6a60' });
  for (const i of range(60)) { const s0 = chance(i, 4) * 9.3, y = 0.21 + 0.2 * Math.floor(chance(i, 7) * 9.5); parts.push(tone(face(E, s0, s0 + 0.35 + 0.6 * chance(i, 3), y, y + 0.17), ['#9d978a', '#7d776c', '#a8a193'][i % 3]!)); }
  parts.push(...doors(E, 1.2, 3.1, 0.02, 1.95, ALU, SHADE), strip([pane(E, 3.2, 4.4, 0.05, 2.05, 0.02, [1], PALE), pane(E, 5.4, 7.1, 0.9, 1.75, 0.02, [1, 1], SHADE), pane(E, 8, 9.7, 0.9, 1.75, 0.02, [1, 1], SHADE)], ALU, { bar: 0.07, deep: 0.08, out: 0.03 }));
  for (const v of [T.n + 0.12, (T.n + stepsN) / 2, stepsN - 0.1]) parts.push(...stepRail([T.head - 0.3, v], [foot, v], T.low, 0, RAIL));
  parts.push(...stepRail([T.stepW - 0.25, -4.6], [T.stepE + 0.1, -4.6], T.high, T.low, RAIL));
  parts.push(box([-7.6, -8.95, 16.2, -8.7], 0, 0.72, '#a3a29d'));
  return parts;
}
export function stepRail(a: readonly [number, number], b: readonly [number, number], ya: number, yb: number, colour: string, h = 0.92): RoofPart[] {
  return [sloped(a, ya + h, b, yb + h, colour), ...nearOnly([box([a[0] - 0.025, a[1] - 0.025, a[0] + 0.025, a[1] + 0.025], ya - 0.05, ya + h, colour), box([b[0] - 0.025, b[1] - 0.025, b[0] + 0.025, b[1] + 0.025], Math.max(0, yb - 0.05), yb + h, colour)])];
}
const sloped = (a: readonly [number, number], ya: number, b: readonly [number, number], yb: number, colour: string): RoofPart => bar([a[0], ya, a[1]], [b[0], yb, b[1]], 0.05, colour);
