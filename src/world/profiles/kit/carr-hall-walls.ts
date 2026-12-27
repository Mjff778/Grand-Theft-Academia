import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { FleckFace } from '../../appearance/parts/flecks.ts';
import type { FacadeRule, LocalXZ, RoofPart } from '../../appearance/profile.ts';
import { at3, BODY, CAP, END, ENDS, exact, HALL, JOIN, LANTERN, MODULE, octagon, PART, rect, STAGE, TOP, TOWER, wall, WEST, WING, type UV } from './carr-hall-plan.ts';
import { BRONZE, COPING, COPPER, Dressing, FRAME, GILT, IRON, LIGHT, PATINA, range, round, slab, SMOOTH, WALL, words, type Box } from './carr-hall-stone.ts';
import { nearOnly } from './near-only.ts';
import { loft, type Face } from './stonework.ts';


const IN = { east: exact(35, -9), ends: [exact(51, -5.6), exact(51, -9.5), exact(51, -13.4)], west: exact(8, -9), hall: exact(1.5, -9), strip: exact(6, -2), tower: exact(TOWER.u + 3, TOWER.v), stage: exact(TOWER.u + 1.7, TOWER.v) } as const;
type Shape = FacadeRule['window']['shape'];
interface Row { shape: Shape; w: number; h: number; sill: number; step: number; margin: number; bar?: number; stone?: boolean }

interface Side { F: Face; part: LocalXZ; at: LocalXZ; rows: Row[] }
const FLOORS = {
  ground: { shape: 'rect', w: 0.62, h: 1.26, sill: 1.44, step: MODULE, margin: 0.9, bar: 0.5 },
  second: { shape: 'rect', w: 0.94, h: 1.96, sill: 4.25, step: 2 * MODULE, margin: 2.2, bar: 0.5 },
  third: { shape: 'rect', w: 0.64, h: 1.96, sill: 7.6, step: MODULE, margin: 0.9, bar: 0.36, stone: true },
  top: { shape: 'pointed', w: 0.62, h: 1.52, sill: 11, step: MODULE, margin: 0.9, bar: 0.66 },
} as const satisfies Record<string, Row>;
const LANCET = { shape: 'pointed', w: 0.66, h: 1.7, step: 100, margin: 0, bar: 0.68 } as const;

const wingS = wall([JOIN.e, WING.s], [END, WING.s]), wingN = wall([END, WING.n], [HALL.e, WING.n]), endS = wall([END, WING.s], [WING.e, WING.s]), endN = wall([WING.e, WING.n], [END, WING.n]);
const ends = [0, 1, 2].map((i) => wall([WING.e, ENDS[i]!], [WING.e, ENDS[i + 1]!])) as [Face, Face, Face];
const wingW = wall([WING.w, WING.n], [WING.w, WING.s]), wingNW = wall([HALL.e, WING.n], [WING.w, WING.n]), wingSW = wall([WING.w, WING.s], [JOIN.w, WING.s]);
const hallW = wall([HALL.w, HALL.n], [HALL.w, HALL.s]), hallS = wall([PART, HALL.s], [TOWER.u - BODY.r, HALL.s]), hallSW = wall([HALL.w, HALL.s], [PART, HALL.s]), hallN = wall([HALL.e, HALL.n], [HALL.w, HALL.n]), hallE = wall([HALL.e, WING.n], [HALL.e, HALL.n]);
const sides = (r: number, half: number): Face[] => { const o = octagon(r, half); return range(8).map((i) => wall(o[(12 - i) % 8]!, o[(11 - i) % 8]!)); };
const [towerS, towerSE, towerE, , , , towerW, towerSW] = sides(BODY.r, BODY.half) as [Face, Face, Face, Face, Face, Face, Face, Face];
const stage = sides(STAGE.r, STAGE.half), lantern = sides(LANTERN.r, LANTERN.half);

const mid = (a: UV, b: UV): LocalXZ => exact((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
const lancets = (sills: readonly number[]): Row[] => sills.map((sill) => ({ ...LANCET, sill }));
const { ground, second, third, top } = FLOORS;
const SIDES: Side[] = [
  { F: wingS, part: IN.east, at: exact(33.6, WING.s), rows: [ground, second, third, top] },
  { F: wingN, part: IN.east, at: exact(34.1, WING.n), rows: [ground, { ...second, w: 0.82, margin: 2.5 }, third, top] },
  { F: ends[0], part: IN.ends[0]!, at: exact(WING.e, -5.6), rows: [{ ...second, h: 1.34, sill: 1.2, step: 100, margin: 0 }, { ...ground, h: 1.7, sill: 4.4, step: 100, margin: 0 }, { ...third, step: 100, margin: 0 }] },
  { F: ends[1], part: IN.ends[1]!, at: exact(WING.e, -9.5), rows: [{ ...ground, h: 1.2, sill: 3.65, step: 100, margin: 0 }, { ...third, step: 0.88, margin: 0.9 }, { ...top, shape: 'rect', step: 100, margin: 0, bar: 0.5 }] },
  { F: ends[2], part: IN.ends[2]!, at: exact(WING.e, -13.4), rows: [{ ...ground, h: 1.62, sill: 2.9, step: 100, margin: 0 }, { ...third, step: 100, margin: 0 }, { ...top, shape: 'rect', step: 100, margin: 0, bar: 0.5 }] },
  { F: wingW, part: IN.west, at: exact(WING.w, -9.5), rows: [{ ...top, shape: 'rect', step: WEST, margin: 0.9, bar: 0.5 }] },
  { F: wingNW, part: IN.west, at: exact(11, WING.n), rows: [{ ...top, margin: 1 }] },
  { F: hallW, part: IN.hall, at: exact(0, -9.25), rows: [{ ...third, step: WEST, margin: 2.5 }, ...range(5).map((k): Row => ({ shape: 'rect', w: 0.62, h: 0.5, sill: 1.46 + k * 0.78, step: WEST, margin: 2.5 }))] },
  { F: hallS, part: IN.strip, at: exact(5.5, 0), rows: [{ ...third, step: 1.95, margin: 1.5 }, { shape: 'rect', w: 0.78, h: 0.64, sill: 1.28, step: 1.95, margin: 1.5 }] },
  { F: towerS, part: IN.tower, at: mid([TOWER.u, TOWER.v + BODY.r], [TOWER.u, TOWER.v + BODY.r]), rows: lancets([2.7, 6.75, 10.35, 13.75]) },
  { F: towerE, part: IN.tower, at: exact(TOWER.u + BODY.r, TOWER.v), rows: lancets([5.55, 9.1, 12.8]) },
  { F: towerW, part: IN.tower, at: exact(TOWER.u - BODY.r, TOWER.v), rows: lancets([10.9]) },
  ...[0, 2, 4, 6].map((i): Side => ({ F: stage[i]!, part: IN.stage, at: (([p, , q]) => [p, q] as const)(stage[i]!.at3(stage[i]!.length / 2, 0, 0)), rows: [{ ...LANCET, w: 0.6, h: 1.5, sill: 17.15 }] })),
];
export const facades: FacadeRule[] = SIDES.flatMap(({ part, at, rows }) => rows.map((r, i): FacadeRule => ({
  parts: [part], walls: [at], window: { shape: r.shape, width: r.w, height: r.h, spacing: r.step, margin: r.margin }, firstSill: r.sill, floorHeight: 3, rows: 1, ...(i ? { add: true } : {}),
})));
const NORTH = 14.4;
export const DOORS = { main: { wall: exact(TOWER.u + BODY.r, TOWER.v), width: 2.04, height: 3.2 }, east: { wall: exact(WING.e, -9.5), width: 1.94, height: 2.86 }, north: { wall: exact(NORTH, HALL.n), width: 1.94, height: 2.86 } } as const;

const centres = (F: Face, r: Row): number[] => { const n = Math.max(0, Math.floor((F.length - 2 * r.margin - r.w) / r.step) + 1); return range(n).map((i) => F.length / 2 + (i - (n - 1) / 2) * r.step); };

export function walls(M: Dressing): RoofPart[] {
  const parts: RoofPart[] = [], near: RoofPart[] = [];
  const open = new Map<Face, Box[]>();
  for (const { F, rows } of SIDES) {
    const boxes: Box[] = [];
    for (const r of rows) for (const s of centres(F, r)) {
      const small = r.h < 0.7, a = r.w / 2, y = r.sill;
      boxes.push(M.dress(F, s, y, r.w, r.h, { head: r.shape === 'rect' && !small, jamb: small ? 0.06 : 0.2 }));
      for (const [a0, a1, v0, v1] of [[-a, -a + 0.055, 0, r.shape === 'rect' ? r.h : r.h * 0.66], [a - 0.055, a, 0, r.shape === 'rect' ? r.h : r.h * 0.66], [-a, a, 0, 0.055]] as const) near.push(slab(F, s + a0, s + a1, y + v0, y + v1, -0.25, FRAME, -0.31));
      if (r.bar === undefined) continue;
      if (r.stone) near.push(slab(F, s - a, s + a, y + r.h * 0.66, y + r.h * 0.66 + 0.17, -0.04, SMOOTH, -0.31), slab(F, s - a, s + a, y + r.h * 0.34, y + r.h * 0.34 + 0.055, -0.24, FRAME, -0.31), slab(F, s - a, s + a, y + r.h * 0.66 - 0.08, y + r.h * 0.66, -0.25, FRAME, -0.31));
      else near.push(slab(F, s - a, s + a, y + r.h * r.bar - 0.03, y + r.h * r.bar + 0.03, -0.24, FRAME, -0.31));
    }
    open.set(F, boxes);
  }
  const boxes = (F: Face): Box[] => open.get(F) ?? [];

  const roof = TOP.wing - CAP, low = TOP.hall - CAP, all = (F: Face, y0: number, y1: number, extra: Box[] = []): void => M.stone(F, { s0: 0, s1: F.length, y0, y1 }, [...boxes(F), ...extra]);
  const FOOT = 1.36, D = ends[1].length / 2, door: Box = { s0: D - 1.25, s1: D + 1.25, y0: 0, y1: 3.3 };
  parts.push(...[wingS, wingN, endS, endN, ends[2]].flatMap((F) => M.foot(F, 0, F.length, FOOT, 0.45)), ...M.foot(ends[0], 0, ends[0].length, 1.08, 0.54), ...M.foot(ends[1], 0, D - 1.02, FOOT, 0.45), ...M.foot(ends[1], D + 1.02, ends[1].length, FOOT, 0.45));
  for (const F of [wingS, wingN, endN, ends[2]]) all(F, FOOT, roof);
  all(ends[0], 1.08, roof); all(ends[1], FOOT, roof, [door]); all(wingW, TOP.hall, roof); all(wingNW, TOP.hall, roof); all(wingSW, TOP.hall, roof);
  const g0 = centres(wingS, ground)[0]!, b2 = centres(wingS, second)[2]!;
  near.push(slab(wingS, g0 - 0.24, g0 + 0.24, 2.1, 2.6, -0.27, '#6d6a62', -0.31), ...range(6).map((i) => slab(wingS, g0 - 0.24, g0 + 0.24, 2.12 + i * 0.08, 2.155 + i * 0.08, -0.22, '#9b978c', -0.3)));
  near.push(slab(wingS, b2 - 0.3, b2 + 0.24, 4.34, 4.74, 0.16, '#b9b7ae', -0.31), slab(wingS, b2 - 0.26, b2 + 0.2, 4.38, 4.7, 0.175, '#8c8a82', 0.1));

  all(hallW, 0.5, low); all(hallS, 0.5, low); all(hallSW, 0.5, low); all(hallN, 0.5, low, [{ s0: HALL.e - NORTH - 1.25, s1: HALL.e - NORTH + 1.25, y0: 0, y1: 3.3 }]); all(hallE, 0.5, low);
  parts.push(...M.foot(hallW, 0, hallW.length, 0.5, 0.5, 0.02), ...M.foot(hallS, 0, hallS.length, 0.5, 0.5, 0.02), ...M.foot(hallSW, 0, hallSW.length, 0.5, 0.5, 0.02), ...M.foot(hallN, 0, HALL.e - NORTH - 1.02, 0.5, 0.5, 0.02), ...M.foot(hallN, HALL.e - NORTH + 1.02, hallN.length, 0.5, 0.5, 0.02), ...M.foot(hallE, 0, hallE.length, 0.5, 0.5, 0.02));
  const tall = { ...third, step: WEST, margin: 2.5 }, first = centres(hallW, tall), street = centres(hallS, { ...third, step: 1.95, margin: 1.5 });
  M.paint(hallW, 0.03, first[0]! - 0.55, 7.28, 7.52, LIGHT, 0.02); M.paint(hallW, first.at(-1)! + 0.55, hallW.length - 0.03, 7.28, 7.52, LIGHT, 0.02);
  M.paint(hallS, street.at(-1)! + 0.55, hallS.length - 0.03, 7.28, 7.52, LIGHT, 0.02); M.paint(hallS, 0.03, street[0]! - 0.55, 7.28, 7.52, LIGHT, 0.02);

  const height = TOP.tower - CAP, BASE = 1.5;
  const free = (F: Face, y0: number): void => { all(F, y0, height, F === towerE ? [{ s0: F.length / 2 - 1.75, s1: F.length / 2 + 1.75, y0: 0, y1: 5.1 }] : []); for (const s of [0.02, F.length - 0.22]) M.paint(F, s, s + 0.2, y0, height, SMOOTH, 0.013); };
  free(towerS, BASE); free(towerSE, BASE); free(towerE, BASE); free(towerSW, BASE); free(towerW, TOP.hall);
  for (const F of [towerS, towerSE, towerSW]) parts.push(...M.foot(F, 0, F.length, BASE, 0.5));
  parts.push(...M.foot(towerE, 0, towerE.length / 2 - 1.55, BASE, 0.5), ...M.foot(towerE, towerE.length / 2 + 1.55, towerE.length, BASE, 0.5));
  for (const [F, sills] of [[towerS, [2.7, 6.75, 10.35, 13.75]], [towerE, [5.55, 9.1, 12.8]]] as const)
    for (const i of range(sills.length - 1)) for (const k of [-1, 1]) { const s = F.length / 2 + k * 0.42; M.paint(F, s - 0.1, s + 0.1, sills[i]! + LANCET.h, sills[i + 1]! - 0.07, '#cbc2b1', 0.013); }
  near.push(...words(towerSE, 0.78, 1.18, 0.15, 'CARR HALL', '#6f6454', 0.055, 0.22), ...words(towerSE, 0.2, 0.72, 0.135, "ST. MICHAEL'S COLLEGE", '#6f6454', 0.055, 0.22));
  near.push(...range(9).map((i) => slab(towerS, towerS.length / 2 - 0.27, towerS.length / 2 + 0.27, 13.85 + i * 0.13, 13.92 + i * 0.13, -0.2, '#4a4b47', -0.3)));
  near.push(slab(towerSW, towerSW.length - 0.85, towerSW.length - 0.5, 0.78, 1.0, 0.06, '#b9bbb8'), slab(towerSW, towerSW.length - 0.8, towerSW.length - 0.7, 0.84, 0.95, 0.14, '#3b3a37'), slab(towerSW, towerSW.length - 0.65, towerSW.length - 0.55, 0.84, 0.95, 0.14, '#3b3a37'));

  for (const [i, F] of stage.entries()) if (i !== 3 && i !== 4 && i !== 5) M.stone(F, { s0: 0, s1: F.length, y0: TOP.tower, y1: TOP.stage - CAP }, boxes(F), { share: 0.5 });
  parts.push(...crown());
  for (const i of [0, 2, 4, 6]) {
    const F = lantern[i]!, c = F.length / 2, y = 20.5, arch = (a: number, h: number, up = 0): [number, number][] => [[c - a, y - up], [c + a, y - up], [c + a, y + h * 0.66], [c + a * 0.62, y + h * 0.86], [c, y + h + up], [c - a * 0.62, y + h * 0.86], [c - a, y + h * 0.66]];
    parts.push(F.solid(arch(0.29, 1.22, 0.05), -0.05, 0.03, '#58776b'), F.solid(arch(0.23, 1.12), -0.05, 0.05, '#1f2725'));
    near.push(...range(8).map((k) => { const v = y + 0.06 + k * 0.125, a = Math.min(0.23, 0.23 * Math.max(0.2, (1.16 - (v - y)) / 0.4)); return slab(F, c - a, c + a, v, v + 0.055, 0.085, '#456058', 0.02); }));
  }

  const wing = rect(WING.w, WING.n, WING.e, WING.s), hall = rect(HALL.w, HALL.n, HALL.e, HALL.s);
  parts.push(round(wing, 0.05, roof, TOP.wing, 0.45, COPING), round(hall, 0.08, low, TOP.hall, 0.5, COPING), round(octagon(BODY.r, BODY.half), 0.05, height, TOP.tower, 0.4, COPING), round(octagon(STAGE.r, STAGE.half), 0.05, TOP.stage - CAP, TOP.stage, 0.35, COPING));
  near.push(...[[wing, TOP.wing], [octagon(BODY.r, BODY.half), TOP.tower]].flatMap(([ring, y]) => edge(ring as readonly UV[], y as number)));
  parts.push(...creeper(M, boxes));
  parts.push(...entrance(near), ...sideDoor(near, ends[1], D), ...sideDoor(near, hallN, HALL.e - NORTH), ...signs(near), ...roofs());
  return [...parts, ...nearOnly(near)];
}

const edge = (ring: readonly UV[], y: number): RoofPart[] => ring.map((p, i) => { const q = ring[(i + 1) % ring.length]!, F = wall(q, p); return slab(F, -0.04, F.length + 0.04, y - 0.015, y + 0.03, 0.075, '#8ba898', -0.1); });

function crown(): RoofPart[] {
  const { r, half } = LANTERN, E = TOP.lantern, G = E + 0.72, A = 24.35, c = TOWER, o = 0.1;
  const p = (a: number, b: number, y: number): CrystalPoint => at3(c.u + a, c.v + b, y);
  const turn = (k: number) => (a: number, b: number): readonly [number, number] => ([[a, b], [-b, a], [-a, -b], [b, -a]] as const)[k]!;
  const out: RoofPart[] = [], dark: RoofPart[] = [];
  for (const k of range(4)) {
    const t = turn(k), q = (a: number, b: number, y: number): CrystalPoint => p(...t(a, b), y);
    out.push({ type: 'crystal', colour: WALL, corners: [r, r - 0.3].flatMap((a) => [q(a, -half, E - 0.05), q(a, half, E - 0.05), q(a, 0, G - 0.03)]) });
    for (const s of [-1, 1]) dark.push({ type: 'crystal', colour: BRONZE, corners: [r - 0.05, r + o + 0.02].flatMap((a) => [q(a, 0, G + 0.09), q(a, 0, G - 0.03), q(a, s * (half + 0.1), E + 0.01), q(a, s * (half + 0.1), E - 0.11)]) });
    dark.push({ type: 'crystal', colour: BRONZE, corners: [[r + o, half - 0.02], [half - 0.02, r + o], [r - 0.1, half - 0.1], [half - 0.1, r - 0.1]].flatMap(([a, b]) => [q(a!, b!, E - 0.1), q(a!, b!, E + 0.02)]) });
  }
  const eave = range(4).flatMap((k) => { const t = turn(k); return [p(...t(r + o, half), E + 0.02), p(...t(r + o, -half), E + 0.02), p(...t(r + o, 0), G + 0.09)]; });
  out.push({ type: 'crystal', colour: COPPER, corners: [...eave, p(0, 0, A)] }, ...dark);
  const faces = range(4).map((k): CrystalPoint[] => { const t = turn(k); return [p(...t(r + o, half), E + 0.02), p(...t(half, r + o), E + 0.02), p(0, 0, A)]; });
  out.push({ type: 'scoreLines', faces: faces.map((f) => (up(f) ? f : [f[1]!, f[0]!, f[2]!])), dir: 'courses', pitch: 0.24, width: 0.03, out: 0.012, colour: PATINA });
  const cross = (u0: number, u1: number, d: number, y0: number, y1: number): RoofPart => ({ type: 'crystal', colour: PATINA, corners: rect(c.u + u0, c.v - d, c.u + u1, c.v + d).flatMap(([a, b]) => [at3(a, b, y0), at3(a, b, y1)]) });
  out.push(cross(-0.09, 0.09, 0.09, A - 0.16, A + 0.08), cross(-0.04, 0.04, 0.035, A, A + 1.2), cross(-0.24, 0.24, 0.03, A + 0.78, A + 0.87));
  return out;
}
const up = (f: readonly CrystalPoint[]): boolean => { const [a, b, c] = f as [CrystalPoint, CrystalPoint, CrystalPoint]; return (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0; };

const LEAVES = ['#3c4f2f', '#455a33', '#35482b', '#4f6439', '#405431'], STEM = '#40592d';
function creeper(M: Dressing, boxes: (F: Face) => readonly Box[]): RoofPart[] {
  const cell = 0.24, row = 0.32, faces: FleckFace[] = [], back: RoofPart[] = [], S = wingS.length, N = HALL.e - NORTH, W = hallW.length;
  const over = (c: number, y1: number): Box => ({ s0: c - 1.15, s1: c + 1.15, y0: 0, y1 });
  const grown: readonly (readonly [F: Face, top: (s: number) => number, foot: number, clear: readonly Box[]])[] = [
    [wingS, (s) => (s < 0.9 ? 0 : s < 10.6 ? 12 - 0.085 * (s - 4.4) ** 2 : s > S - 3.4 ? 10.5 + 0.8 * (s - S + 3.4) : 0), 0.9, [{ s0: 2.6, s1: 3.4, y0: 0.9, y1: 1.85 }]], [endS, () => 13.6, 0.7, []],
    [ends[0], () => 13.5, 2.2, []], [ends[1], (s) => 13 - 1.9 * Math.max(0, s - 0.8), 1.6, [over(ends[1].length / 2, 3.2)]],
    [hallN, (s) => (s < 7.4 ? 9.2 - 0.28 * Math.abs(s - 4) ** 1.4 : 0), 2.75, [over(N, 2.95)]], [hallW, (s) => (s > W * 0.52 ? 6.4 + 3 * Math.min(1, (s - W * 0.52) / 3) : 0), 0.6, []],
  ];
  for (const [F, top, base, extra] of grown) {
    const clear = [...boxes(F).map((b) => ({ s0: b.s0 + 0.17, s1: b.s1 - 0.17, y0: b.y0 + 0.04, y1: b.y1 - 0.14 })), ...extra], n = Math.ceil(F.length / cell);
    for (let j = 0; j * row < 13.6; j++) {
      const y = (j + 0.5) * row, wave = 0.55 * Math.sin(y * 1.9) + 0.35 * Math.sin(y * 4.3 + 1);
      const on = (i: number): boolean => { const s = (i + 0.5) * cell, foot = base + 0.45 * Math.sin(s * 2.7) + 0.35 * Math.sin(s * 6.1); return i < n && y > foot && y < Math.min(top(s + wave), TOP.wing) + 0.5 * Math.sin(s * 5.3) - 0.3 && top(s) > 0 && !clear.some((q) => s > q.s0 && s < q.s1 && y > q.y0 && y < q.y1); };
      for (let i = 0; i < n; i++) {
        if (!on(i)) continue;
        let k = i;
        while (on(k + 1)) k++;
        if (k > i) { faces.push({ left: F.at(Math.max(-0.12, i * cell - 0.16), 0.05), right: F.at(Math.min(F.length + 0.12, (k + 1) * cell + 0.16), 0.05), y0: Math.max(0.05, y - row * 0.9), y1: y + row * 0.9 }); if (k - i > 1) M.paint(F, i ? i * cell + 0.2 : 0, k + 1 < n ? (k + 1) * cell - 0.2 : F.length, y - row / 2, y + row / 2, '#3a5129', 0.04); }
        i = k;
      }
    }
  }
  const strip = (F: Face, c: number, w: number, y0: number, y1: number): void => {
    let from = y0;
    for (const q of [...boxes(F)].filter((b) => b.s1 > c - w && b.s0 < c + w).sort((a, b) => a.y0 - b.y0)) { if (q.y0 - from > 0.6 && from < y1) back.push(slab(F, c - w, c + w, from, Math.min(y1, q.y0), 0.03, STEM)); from = Math.max(from, q.y1); }
    if (y1 - from > 0.6) back.push(slab(F, c - w, c + w, from, y1, 0.03, STEM));
  };
  const top = grown[0]![1];
  for (const c of centres(wingS, FLOORS.third).map((v) => v + MODULE / 2)) if (top(c) > 0 && c < S - 0.5) strip(wingS, c, 0.33, 1.7, top(c) - 0.7);
  for (const c of [0.8, 2.2]) strip(endS, c, 0.6, 1.4, 12.8);
  for (const c of [0.65, 3.05]) strip(ends[0], c, 0.55, 2.6, 12.6);
  strip(ends[1], 0.45, 0.4, 3.4, 11.6);
  for (const c of [1.6, 6.3]) strip(hallN, c, 0.9, 3.3, 6.8);
  for (const c of centres(hallW, { ...FLOORS.third, step: WEST, margin: 2.5 }).map((v) => v + WEST / 2)) if (c > W * 0.6) strip(hallW, Math.min(c, W - 0.5), 0.42, 1.2, 8.2);
  return [...back, { type: 'flecks', faces, density: 22, size: 0.35, colours: LEAVES, out: 0.03 }];
}

function entrance(near: RoofPart[]): RoofPart[] {
  const F = towerE, c = F.length / 2, parts: RoofPart[] = [], H = 4.8;
  for (const k of [-1, 1]) {
    const a = c + k * 1.32, nose = range(9).map((i): [number, number] => { const q = (Math.PI * i) / 8; return [a - 0.29 * Math.cos(q), 0.16 + 0.29 * Math.sin(q)]; });
    parts.push(loft([[a - 0.29, -0.05], ...nose, [a + 0.29, -0.05]].map(([s, t]) => plan(F, s!, t!)), 0, [[a - 0.29, -0.05], ...nose, [a + 0.29, -0.05]].map(([s, t]) => plan(F, s!, t!)), H, SMOOTH));
    parts.push(slab(F, Math.min(c + k * 1.02, c + k * 1.08), Math.max(c + k * 1.02, c + k * 1.08), 0, H, 0.12, SMOOTH));
    for (const y of [1.5, 3, 4.1]) near.push(loft([[a - 0.29, 0], ...nose, [a + 0.29, 0]].map(([s, t]) => plan(F, a + (s! - a) * 1.012, t! * 1.012)), y, [[a - 0.29, 0], ...nose, [a + 0.29, 0]].map(([s, t]) => plan(F, a + (s! - a) * 1.012, t! * 1.012)), y + 0.012, '#a29783'));
  }
  parts.push(slab(F, c - 1.02, c + 1.02, 3.2, H, 0.1, SMOOTH), slab(F, c - 1.72, c + 1.72, H, H + 0.2, 0.56, SMOOTH), slab(F, c - 1.74, c + 1.74, H + 0.2, H + 0.25, 0.6, '#6f7a70'));
  const g = (s0: number, s1: number, y0: number, y1: number, t = -0.16, colour = GILT): RoofPart => slab(F, c + s0, c + s1, y0, y1, t, colour, -0.31);
  near.push(g(-1.02, -0.9, 0, 3.2), g(0.9, 1.02, 0, 3.2), g(-0.92, 0.92, 3.08, 3.2), g(-0.92, 0.92, 2.2, 2.32));
  for (const k of [-1, 1]) {
    const lo = (a: number, b: number): [number, number] => (k < 0 ? [-b, -a] : [a, b]);
    near.push(g(...lo(0.01, 0.075), 0.03, 2.2, -0.2), g(...lo(0.83, 0.9), 0.03, 2.2, -0.2), g(...lo(0.075, 0.83), 0.03, 0.15, -0.2), g(...lo(0.075, 0.83), 2.12, 2.2, -0.2), g(...lo(0.075, 0.83), 0.96, 1.0, -0.2), g(...lo(0.09, 0.12), 0.82, 1.18, -0.12, '#c6b678'));
  }
  near.push(...tiered(F, c, 4.02, 0.1));
  return parts;
}
const plan = (F: Face, s: number, t: number): LocalXZ => { const p = F.at3(s, t, 0); return [p[0], p[2]]; };

function tiered(F: Face, s: number, y: number, t: number, colour = COPPER): RoofPart[] {
  return [[0.05, 0.2, 0.09], [0.15, 0.19, 0.09], [0.25, 0.165, 0.1], [0.35, 0.115, 0.11]].map(([up, r, h]): RoofPart => ({ type: 'crystal', colour, corners: [
    ...range(5).map((i) => { const q = (Math.PI * i) / 4; return F.at3(s - r! * Math.cos(q), t + r! * 0.8 * Math.sin(q), y + up!); }), F.at3(s - r! * 0.4, t, y + up! + h!), F.at3(s + r! * 0.4, t, y + up! + h!), F.at3(s, t + r! * 0.35, y + up! + h!)] }));
}

function sideDoor(near: RoofPart[], F: Face, c: number): RoofPart[] {
  const w = 0.97, g = (s0: number, s1: number, y0: number, y1: number, t = -0.2, colour = '#bcb7aa'): RoofPart => slab(F, c + s0, c + s1, y0, y1, t, colour, -0.31);
  near.push(g(-w, -w + 0.09, 0, 2.86), g(w - 0.09, w, 0, 2.86), g(-w, w, 2.77, 2.86), g(-w, w, 2.18, 2.28), g(-0.035, 0.035, 2.28, 2.8), g(-0.085, 0.085, 0.02, 2.2), g(-w, w, 0.02, 0.2), ...range(3).map((i) => g(-w, w, 0.64 + i * 0.5, 0.685 + i * 0.5, -0.22)));
  near.push(...[-1, 1].flatMap((k) => [g(k * 0.13 - 0.018, k * 0.13 + 0.018, 0.82, 1.22, -0.1, '#9fa3a3'), g(k * 0.13 - 0.018, k * 0.13 + 0.018, 0.96, 1.0, -0.12)]), ...tiered(F, c, 3.02, 0.03, '#474d4c'));
  return [slab(F, c - 1.2, c - 0.97, 0, 3.02, 0.035, SMOOTH), slab(F, c + 0.97, c + 1.2, 0, 3.02, 0.035, SMOOTH), slab(F, c - 1.2, c + 1.2, 2.86, 3.02, 0.05, SMOOTH)];
}

function signs(near: RoofPart[]): RoofPart[] {
  const parts: RoofPart[] = [], board = (F: Face, s0: number): void => {
    parts.push(slab(F, s0, s0 + 0.72, 0.62, 2.25, 0.05, '#e4e6e6'));
    near.push(...words(F, s0 + 0.09, 1.95, 0.2, 'CR', '#2c5fa8', 0.062), slab(F, s0 + 0.07, s0 + 0.65, 1.86, 1.873, 0.06, '#2c5fa8'), slab(F, s0 + 0.09, s0 + 0.6, 1.7, 1.755, 0.06, '#33373c'), ...range(4).map((i) => slab(F, s0 + 0.09, s0 + 0.42 + (i % 2) * 0.13, 1.52 - i * 0.1, 1.55 - i * 0.1, 0.06, '#5a5f66')), slab(F, s0 + 0.09, s0 + 0.2, 0.98, 1.08, 0.06, '#33373c'));
  };
  board(hallN, HALL.e - NORTH - 2.05); board(ends[1], 0.02);
  const q = HALL.e - 9.7;
  parts.push(slab(hallN, q - 0.75, q - 0.4, 0, TOP.hall - CAP, 0.07, SMOOTH), slab(hallN, q, q + 0.3, 0.12, 2.25, 0.3, '#b22a2c'));
  near.push(slab(hallN, q + 0.05, q + 0.25, 2.25, 2.4, 0.24, '#3a5fae', 0.06), slab(hallN, q + 0.05, q + 0.25, 1.05, 1.45, 0.31, '#8c1f22', 0.28));
  const n = 20.75 - JOIN.e;
  near.push(slab(wingS, n, n + 0.45, 1.08, 1.64, 0.05, '#e2e3e0'), ...range(5).map((i) => slab(wingS, n + 0.05, n + 0.38 - (i % 2) * 0.1, 1.5 - i * 0.08, 1.52 - i * 0.08, 0.058, '#7d8184')));
  return parts;
}

function roofs(): RoofPart[] {
  const box = (u0: number, v0: number, u1: number, v1: number, y: number, h: number, colour: string): RoofPart => ({ type: 'block', outline: rect(u0, v0, u1, v1).map(([u, v]) => exact(u, v)), y, height: h, colour });
  const FELT = '#76746d', y = TOP.hall - CAP - 2, h = 2.03, W = TOP.wing - CAP;
  return [
    box(HALL.w + 0.42, HALL.n + 0.42, WING.w - 0.02, HALL.s - 0.42, y, h, FELT), box(WING.w - 0.02, HALL.n + 0.42, HALL.e - 0.42, WING.n - 0.02, y, h, FELT), box(WING.w - 0.02, WING.s + 0.02, TOWER.u - BODY.r - 0.03, HALL.s - 0.42, y, h, FELT),
    box(7.6, -17.5, 10.3, -15.8, TOP.hall - 0.1, 1.5, '#8d9294'), box(6.7, -17.2, 7.6, -16.2, TOP.hall - 0.1, 0.8, '#7c8183'), box(10.3, -17, 11.4, -16.2, TOP.hall - 0.1, 0.7, '#7c8183'),
    ...nearOnly([[9.6, -17.1], [9.6, -16.3]].map(([u, v]) => box(u! - 0.32, v! - 0.32, u! + 0.32, v! + 0.32, TOP.hall + 1.4, 0.1, IRON))),
    box(1.3, -17.2, 1.7, -16.8, TOP.hall - 0.1, 1.1, '#6a6e6f'),
    { type: 'crystal', colour: '#b9b9b4', corners: [...range(10).map((i) => { const a = (2 * Math.PI * i) / 10; return at3(5.2 + 0.42 * Math.cos(a), -2.6, TOP.hall + 0.85 + 0.45 * Math.sin(a)); }), at3(5.2, -2.78, TOP.hall + 0.85)] }, box(5.15, -2.8, 5.25, -2.7, TOP.hall - 0.12, 0.7, '#8d8f8e'),
    box(47.9, -13.1, 48.6, -12.3, W, 0.9, '#5c6062'), ...nearOnly([[24, -5.2], [31, -5], [38, -5.1], [11.5, -14], [41.5, -14.4]].map(([u, v]) => box(u! - 0.12, v! - 0.12, u! + 0.12, v! + 0.12, W, 0.45, '#55595a'))),
  ];
}
