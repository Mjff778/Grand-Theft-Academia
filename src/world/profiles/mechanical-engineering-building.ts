import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import {
  ab, BAYS, BUMP, BUTTRESS, COURT, DECK, EAST, GABLE, HALL_DECK, LAB, LIFT, MID, NICHE, NORTH, PENT, PLANT, SLOT, SOUTH, STAIR, TOWER, wall, WEST, WING, YARD, type AB,
} from './kit/mechanical-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { archOutline, circle, ringStones, squareWindow, type Face } from './kit/stonework.ts';


const STONE = '#b8aa96', JOINT = '#c8bca8', TINTS = ['#c0b19b', '#afa18d', '#bba691'];
const FRAME = '#35322e', GLASS = '#46535a', SILL = '#4b4842', CAP = '#4d4a43', EDGE = '#66756a', RIM = '#5b5d59';
const RED = '#a3553f', DARK_RED = '#8f5443';
const BRICK = '#998d7a', SOOT = '#6b6358', BUFF = '#aea18a', LINE = '#817666';
const SAND = '#bda57c', SANDY = '#ad9570', WORN = '#94856d';
const BROWN = '#3a322e', PANE = '#59646a', COPPER = '#8fb8a4';
const SLATE = '#6b7072', MEMBRANE = '#73746f', TAR = '#827b6d', PALE = '#c9c8c0', WHITE = '#dcdcd6', METAL = '#a7aba9', RIBS = '#585c5a';
const ROCK = '#c7bcab', IRON = '#2a2b2c';

type Pt = readonly [s: number, y: number];
interface Open { s0: number; s1: number; y0: number; y1: number }
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const box = (s0: number, s1: number, y0: number, y1: number): Pt[] => [[s0, y0], [s1, y0], [s1, y1], [s0, y1]];
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.1): RoofPart => F.solid(box(s0, s1, y0, y1), from, out, colour);
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [ab(a0, b0), ab(a1, b0), ab(a1, b1), ab(a0, b1)], y: y0, height: y1 - y0, colour });
const plate = (outline: readonly AB[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: outline.map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, colour });
const at3 = (a: number, b: number, y: number): CrystalPoint => { const [x, z] = ab(a, b); return [x, y, z]; };
const hull = (colour: string, points: readonly (readonly [a: number, b: number, y: number])[]): RoofPart => ({ type: 'crystal', colour, corners: points.map((p) => at3(...p)) });
const lines = (F: Face, rects: readonly Open[], t: number, dir: 'courses' | 'ribs', pitch: number, width: number, colour: string, start = 0): RoofPart =>
  ({ type: 'scoreLines', faces: rects.map(({ s0, s1, y0, y1 }) => [F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)]), dir, pitch, width, colour, start, out: 0.02 });

const SKIN = 0.2, COURSE = 0.68, BLOCK = 1.4;
const chance = (i: number, j: number): number => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
function remains(r: Open, open: readonly Open[]): Open[] {
  const cuts = [...new Set([r.y0, r.y1, ...open.flatMap((o) => [o.y0, o.y1])])].filter((y) => y >= r.y0 && y <= r.y1).sort((m, n) => m - n), out: Open[] = [];
  for (let k = 0; k + 1 < cuts.length; k++) {
    const y0 = cuts[k]!, y1 = cuts[k + 1]!;
    let s = r.s0;
    for (const o of open.filter((q) => q.y0 < y1 - 1e-6 && q.y1 > y0 + 1e-6).sort((m, n) => m.s0 - n.s0)) { if (o.s0 > s + 0.02) out.push({ s0: s, s1: o.s0, y0, y1 }); s = Math.max(s, o.s1); }
    if (r.s1 > s + 0.02) out.push({ s0: s, s1: r.s1, y0, y1 });
  }
  return out;
}
function ashlar(F: Face, r: Open, open: readonly Open[] = [], seed = 0): RoofPart[] {
  const rects = remains(r, open), joints: Open[] = [], tinted: Open[][] = TINTS.map(() => []);
  rects.forEach((q) => {
    for (let k = Math.floor(q.y0 / COURSE); k * COURSE < q.y1; k++) {
      const y0 = Math.max(q.y0, k * COURSE), y1 = Math.min(q.y1, (k + 1) * COURSE), shift = (k % 2) * BLOCK * 0.5 + (chance(k, seed) - 0.5) * 0.5;
      if (y1 - y0 < 0.12) continue;
      for (let j = Math.floor((q.s0 - shift) / BLOCK); shift + j * BLOCK < q.s1; j++) {
        const s = shift + j * BLOCK, pick = chance(k + seed * 17, j);
        if (s > q.s0 + 0.12 && s < q.s1 - 0.12) joints.push({ s0: s - 0.02, s1: s + 0.02, y0, y1 });
        if (s >= q.s0 && s + BLOCK <= q.s1 && pick < 0.36) tinted[Math.floor(pick / 0.12)]!.push({ s0: s, s1: s + BLOCK, y0, y1 });
      }
    }
  });
  return [
    ...rects.map((q) => bar(F, q.s0, q.s1, q.y0, q.y1, SKIN, STONE)),
    ...tinted.flatMap((list, i) => (list.length ? [lines(F, list, SKIN - 0.005, 'ribs', BLOCK, BLOCK - 0.01, TINTS[i]!)] : [])),
    ...(joints.length ? [lines(F, joints, SKIN + 0.01, 'ribs', 1, 0.024, JOINT)] : []), lines(F, rects, SKIN + 0.01, 'courses', COURSE, 0.024, JOINT),
  ];
}
const cooler = (F: Face, s: number, y: number, out = 0.5): RoofPart[] => nearOnly([bar(F, s - 0.32, s + 0.32, y, y + 0.44, out, '#d4d3cc', 0), bar(F, s - 0.26, s + 0.26, y + 0.07, y + 0.37, out + 0.02, '#8f918d', out - 0.03)]);
const FLOORS: readonly Pt[] = [[5.57, 7.2], [9.45, 11.08], [13.33, 14.96]];
function ribbon(F: Face, s0: number, s1: number, y0: number, y1: number, n: number, lights = 3, o: { glass?: string; open?: boolean; units?: readonly number[] } = {}): RoofPart[] {
  const w = (s1 - s0) / n, u = w / lights, { glass = GLASS, open = true, units = [] } = o;
  return [
    squareWindow(F, (s0 + s1) / 2, y0, s1 - s0, y1 - y0, n, 1, FRAME, glass, { out: 0.03, bar: 0.1 }), bar(F, s0 - 0.14, s1 + 0.14, y0 - 0.14, y0 + 0.02, SKIN + 0.16, SILL, 0),
    ...nearOnly([
      ...range(n * lights + 1).map((i) => { const h = i % lights === 0 ? 0.045 : 0.025, s = Math.min(s1 - h, Math.max(s0 + h, s0 + i * u)); return bar(F, s - h, s + h, y0, y1, 0.12, FRAME, 0); }),
      bar(F, s0, s1, y1 - 0.06, y1, 0.12, FRAME, 0), ...(open ? range(n).flatMap((i) => { const s = s0 + i * w + (lights > 2 ? u : 0); return [bar(F, s, s + u, y0 + 0.5, y0 + 0.56, 0.13, FRAME, 0), bar(F, s + u - 0.1, s + u - 0.03, y0, y0 + 0.5, 0.13, FRAME, 0)]; }) : []),
      bar(F, s0 - 0.12, s1 + 0.12, y1, y1 + 0.1, SKIN + 0.05, TINTS[0]!, 0), bar(F, s0 - 0.12, s0, y0, y1, SKIN + 0.05, TINTS[0]!, 0), bar(F, s1, s1 + 0.12, y0, y1, SKIN + 0.05, TINTS[0]!, 0),
    ]),
    ...units.flatMap((i) => cooler(F, s0 + i * w + (lights > 2 ? 1.5 : 0.5) * u, y0 + 0.62)),
  ];
}
const sash = (F: Face, s: number, y: number, w: number, h: number, glass = GLASS): RoofPart[] => [
  squareWindow(F, s, y, w, h, 1, 1, FRAME, glass, { out: 0.03, bar: 0.12 }), bar(F, s - w / 2 - 0.1, s + w / 2 + 0.1, y - 0.12, y, SKIN + 0.1, TINTS[1]!, 0),
  ...nearOnly([bar(F, s - 0.04, s + 0.04, y, y + h, 0.12, FRAME, 0), bar(F, s - w / 2, s + w / 2, y + h * 0.62, y + h * 0.62 + 0.07, 0.12, FRAME, 0)]),
];
const hole = (s: number, w: number, y0: number, y1: number): Open => ({ s0: s - w / 2, s1: s + w / 2, y0, y1 });

const BAY = { a: -52.3, b0: -51.75, y: 3.35 } as const, DOOR = { b: -19.9, w: 3.7, h: 3.14 } as const;
const front = (): RoofPart[] => {
  const G = wall([WEST, NORTH], [WEST, TOWER.b0], [-40, -30]), F = wall([BAY.a, BAY.b0], [BAY.a, TOWER.b0], [-40, -30]), L = F.length, s = (b: number): number => b - NORTH, q = (b: number): number => b - BAY.b0;
  const long = [0, q(-23.35)] as const, single = [q(-21.25), q(-18.55)] as const, ground = [-24.3, -27.75, -31.2, -34.65, -38.1, -41.55, -45, -48.45].map(s), d = s(DOOR.b);
  const N = wall([WEST, BAY.b0], [BAY.a, BAY.b0], [-51.5, -40]);
  return [
    ...ashlar(G, { s0: -SKIN, s1: s(BAY.b0), y0: BAY.y, y1: DECK }, [], 1), ...ashlar(G, { s0: -SKIN, s1: G.length, y0: 0, y1: BAY.y }, [...ground.map((c) => hole(c, 1.5, 1.1, 3.17)), hole(d, DOOR.w, 0, DOOR.h)], 2),
    ...ground.flatMap((c) => sash(G, c, 1.1, 1.5, 2.07)), ...nearOnly([bar(G, 1.2, 2.25, 10.4, 10.85, SKIN + 0.05, '#d3c9b6', 0), bar(G, -SKIN, G.length, 0, 0.34, SKIN + 0.05, TINTS[1]!, 0)]),
    bar(F, 0, L, BAY.y, DECK, 0, STONE, -1.5), ...ashlar(F, { s0: 0, s1: L, y0: BAY.y, y1: DECK }, FLOORS.flatMap(([y0, y1]) => [{ s0: long[0], s1: long[1], y0, y1 }, { s0: single[0], s1: single[1], y0, y1 }]), 3),
    ...ashlar(N, { s0: 0.1, s1: N.length + SKIN, y0: BAY.y, y1: DECK }, FLOORS.map(([y0, y1]) => ({ s0: 0.55, s1: N.length + SKIN, y0, y1 })), 4),
    ...FLOORS.flatMap(([y0, y1], i) => [
      ...ribbon(F, long[0], long[1], y0, y1, 11, 3, { units: [[2, 5, 8], [1, 4, 6, 9], [0, 3, 7, 10]][i]! }), ...ribbon(F, single[0], single[1], y0, y1, 1, 3, { units: i === 1 ? [0] : [] }),
      squareWindow(N, 1.05, y0, 0.96, y1 - y0, 1, 1, FRAME, GLASS, { out: 0.03, bar: 0.1 }), bar(N, 0.45, N.length + 0.3, y0 - 0.14, y0 + 0.02, SKIN + 0.16, SILL, 0),
    ]),
    ...nearOnly([bar(F, 0, L, BAY.y - 0.02, BAY.y + 0.12, SKIN + 0.03, TINTS[1]!, -1.4)]),
    ...entrance(G, d),
  ];
};
const entrance = (G: Face, d: number): RoofPart[] => {
  const w = DOOR.w / 4, leaf = 2.54, s0 = d - DOOR.w / 2;
  return [
    squareWindow(G, d, 0.1, DOOR.w, leaf - 0.1, 4, 1, FRAME, '#5b676b', { out: 0.03, bar: 0.18 }), squareWindow(G, d, leaf, DOOR.w, DOOR.h - leaf, 4, 1, FRAME, '#5b676b', { out: 0.03, bar: 0.12 }),
    ...nearOnly([
      ...range(5).map((i) => bar(G, s0 + i * w - 0.05, s0 + i * w + 0.05, 0, DOOR.h, 0.15, '#8b8a84', 0)), bar(G, s0, s0 + DOOR.w, leaf - 0.05, leaf + 0.07, 0.16, '#8b8a84', 0), bar(G, s0, s0 + DOOR.w, 0, 0.12, 0.14, '#8b8a84', 0),
      ...range(4).flatMap((i) => [0.62, 1.12, 1.62, 2.1].map((y) => bar(G, s0 + i * w + 0.05, s0 + (i + 1) * w - 0.05, y, y + 0.05, 0.11, '#8b8a84', 0))),
      ...[0.86, 1.14, 2.86, 3.14].map((k) => bar(G, s0 + k * w - 0.03, s0 + k * w + 0.03, 0.85, 1.3, 0.22, '#b9bab4', 0.1)),
      slab(-52.3, -18.2, -51.6, -17.75, 0, 1.15, '#7c8287'), slab(-52.35, -18.25, -51.55, -17.7, 1.15, 1.22, '#3c4043'),
    ]),
    slab(-54.2, -22.9, -53.55, -22.25, 0, 3.32, STONE), slab(-54.2, -18.1, -53.65, -17.45, 0, 3.32, STONE), slab(-54.15, -23.05, -50.7, -16.75, 3.3, 3.55, TINTS[1]!), slab(-54.45, -23.25, -52.4, -16.6, 3.55, 3.74, CAP),
    ...nearOnly([[-22.9, -22.25], [-18.1, -17.45]].flatMap(([b0, b1]) => [slab(-54.26, b0! - 0.06, -53.5, b1! + 0.06, 0, 0.3, TINTS[1]!), slab(-54.21, b0! - 0.01, -53.5, b1! + 0.01, 1.6, 1.63, JOINT)])),
    ...nearOnly([slab(-53, -21.6, -51.1, -18.3, 0.01, 0.04, '#4a4b4a')]),
  ];
};
const clock = (F: Face, s: number, y: number, r: number): RoofPart[] => {
  const ray = (q: number, r0: number, r1: number, h: number, t: number, colour: string): RoofPart => {
    const u = [Math.sin(q), Math.cos(q)] as const, p = (d: number, k: number): Pt => [s + u[0] * d + u[1] * k * h, y + u[1] * d - u[0] * k * h];
    return F.solid([p(r0, -1), p(r1, -1), p(r1, 1), p(r0, 1)], SKIN - 0.02, SKIN + t, colour);
  };
  return nearOnly([...range(12).map((i) => ray((i * Math.PI) / 6, r * 0.68, r, i % 3 === 0 ? 0.055 : 0.04, 0.09, '#8a7f6f')), ray(1.2, -0.12, r * 0.55, 0.05, 0.14, '#6e675c'), ray(4.05, -0.15, r * 0.85, 0.04, 0.17, '#6e675c')]);
};
const tower = (): RoofPart[] => {
  const { a0, a1, b0, b1, top } = TOWER, IN: AB = [-50, -13], F = wall([a0, b0], [a0, b1], IN), N = wall([a1, b0], [a0, b0], IN), S = wall([a0, b1], [a1, b1], IN), E = wall([a1, b1], [a1, b0], IN);
  const corner = a1 - WEST, cap = SLOT.top;
  const fin = F.length, G = wall([SLOT.a, -10], [SLOT.a, SLOT.b1], IN), R = wall([SLOT.a, SLOT.b1], [WEST, SLOT.b1], [-51, -9]), g0 = 0.82, g1 = G.length, rows = 8, h = (cap - 0.5) / rows, r1 = 1.5;
  return [
    ...ashlar(F, { s0: -SKIN, s1: fin, y0: 0, y1: top }, [], 5), ...ashlar(N, { s0: 0, s1: corner, y0: DECK, y1: top }, [], 6), ...ashlar(N, { s0: corner, s1: N.length, y0: 0, y1: top }, [], 7),
    ...ashlar(S, { s0: 0, s1: a0 * -1 + WEST, y0: cap, y1: top }, [], 8), ...ashlar(S, { s0: a0 * -1 + WEST, s1: S.length, y0: HALL_DECK, y1: top }, [], 9), ...ashlar(E, { s0: 0, s1: E.length, y0: HALL_DECK, y1: top }, [], 10),
    ...clock(F, 2.75, 17.75, 0.98), ...nearOnly([bar(F, 0.75, 1.8, 1.75, 2.15, SKIN + 0.04, '#cfc5b1', 0), bar(F, -SKIN, fin, 0, 0.34, SKIN + 0.05, TINTS[1]!, 0)]),
    bar(F, fin - 0.16, fin + 0.18, 0, cap, 0.86, '#c6baa4', -0.05),
    ...range(rows).flatMap((i) => [
      squareWindow(G, (g0 + g1) / 2, 0.4 + i * h, g1 - g0, h, 1, 1, FRAME, '#3b464c', { out: 0.07, bar: 0.1 }), squareWindow(R, r1 / 2, 0.4 + i * h, r1, h, 1, 1, FRAME, '#3b464c', { out: 0.07, bar: 0.1 }),
    ]),
    bar(G, g0, g1, 0, 0.42, 0.1, STONE), bar(R, 0, r1, 0, 0.42, 0.1, STONE), bar(R, r1, R.length, 0, cap, 0.16, '#c6baa4'),
    ...nearOnly(range(rows).flatMap((i) => [bar(G, g0, g1, 0.4 + i * h - 0.05, 0.4 + i * h + 0.4, 0.13, '#2e2c29', 0), bar(R, 0, r1, 0.4 + i * h - 0.05, 0.4 + i * h + 0.4, 0.13, '#2e2c29', 0)])),
    slab(-54.45, -9.7, WEST + 0.3, -7.45, cap, cap + 0.2, CAP), slab(-54.3, -9.55, WEST + 0.3, -7.6, cap + 0.2, cap + 0.42, EDGE), slab(-54.15, -9.4, WEST + 0.3, -7.75, cap + 0.42, cap + 0.45, RIM),
    slab(a0 - 0.62, b0 - 0.62, a1 + 0.42, b1 + 0.62, top, top + 0.16, CAP), slab(a0 - 0.55, b0 - 0.55, a1 + 0.35, b1 + 0.55, top + 0.16, top + 0.4, EDGE), slab(a0 - 0.4, b0 - 0.4, a1 + 0.2, b1 + 0.4, top + 0.4, top + 0.43, RIM), slab(a0 + 0.4, b0 + 0.4, a1 - 0.4, b1 - 0.4, top + 0.43, top + 0.46, MEMBRANE),
  ];
};
const hall = (): RoofPart[] => {
  const F = wall([WEST, SLOT.b1], [WEST, SOUTH], [-40, 0]), S = wall([WEST, SOUTH], [EAST, SOUTH], [-40, 0]), E = wall([EAST, SOUTH], [EAST, BUMP.b1], [-40, 0]), L = F.length, strip = [1.15, L - 1] as const;
  return [
    ...ashlar(F, { s0: 0, s1: L + SKIN, y0: 0, y1: HALL_DECK }, [{ s0: strip[0], s1: strip[1], y0: 13.32, y1: 14.96 }], 11), ...ribbon(F, strip[0], strip[1], 13.32, 14.96, 6, 2, { glass: '#6d838e', open: false, units: [0] }),
    ...ashlar(S, { s0: 0, s1: S.length, y0: 0, y1: HALL_DECK }, [], 12), ...ashlar(E, { s0: -SKIN, s1: E.length, y0: 0, y1: HALL_DECK }, [], 16), ...nearOnly([bar(F, 0, L, 0, 0.34, SKIN + 0.05, TINTS[1]!, 0), bar(S, 0, S.length, 0, 0.34, SKIN + 0.05, TINTS[1]!, 0)]),
  ];
};
const north = (): RoofPart[] => {
  const F = wall([STAIR.a0, NORTH], [WEST, NORTH], [-44, -40]), B = wall([STAIR.a1, STAIR.b], [STAIR.a0, STAIR.b], [-34, -40]), E = wall([STAIR.a1, -54], [STAIR.a1, STAIR.b], [-34, -50]), s = (a: number): number => STAIR.a0 - a;
  const long = [s(-39.2), s(-48.7)] as const, mid = B.length / 2, d = s(-45.2);
  return [
    ...ashlar(F, { s0: 0, s1: F.length, y0: 0, y1: DECK }, [...FLOORS.map(([y0, y1]) => ({ s0: long[0], s1: long[1], y0, y1 })), hole(s(-39.9), 1.5, 1.1, 3.17), hole(s(-42.3), 1.5, 1.1, 3.17), hole(s(-48.2), 1.5, 1.1, 3.17), hole(d, 1.9, 0, 2.5)], 13),
    ...FLOORS.flatMap(([y0, y1], i) => [...ribbon(F, long[0], long[1], y0, y1, 4, 3, { units: [[1], [3], [0, 2]][i]! }), ...ribbon(B, mid - 1.15, mid + 1.15, y0, y1, 1, 2)]),
    ...[-39.9, -42.3, -48.2].flatMap((a) => sash(F, s(a), 1.1, 1.5, 2.07)),
    ...ashlar(B, { s0: -SKIN, s1: B.length + SKIN, y0: 0, y1: DECK }, [...FLOORS.map(([y0, y1]) => ({ s0: mid - 1.15, s1: mid + 1.15, y0, y1 })), hole(mid, 1.5, 1.1, 3.17)], 14), ...sash(B, mid, 1.1, 1.5, 2.07), ...ashlar(E, { s0: 0, s1: E.length, y0: 0, y1: DECK }, [], 15),
    bar(F, d - 0.95, d + 0.95, 0, 2.5, 0.06, '#54585a'), ...nearOnly([bar(F, d - 0.015, d + 0.015, 0, 2.45, 0.09, '#2f3132', 0), ...[-0.12, 0.12].map((k) => bar(F, d + k - 0.03, d + k + 0.03, 0.9, 1.25, 0.14, '#b9bab4', 0)), ...[-0.48, 0.48].map((k) => bar(F, d + k - 0.17, d + k + 0.17, 1.3, 2, 0.09, '#39454b', 0)), bar(F, d - 1.15, d + 1.15, 2.5, 2.68, 0.75, CAP, 0)]),
  ];
};

const back = (): RoofPart[] => {
  const S = wall([EAST, BUMP.b1], [BUMP.a, BUMP.b1], [-30, -3]), E = wall([EAST, TOWER.b0], [EAST, -54], [-40, -30]), H = wall([EAST, BUMP.b0], [EAST, TOWER.b0], [-40, -12]), s0 = 0.1, s1 = 1.35, y0 = 2.95, rows = 18, h = (16.55 - y0) / rows;
  const steel = (F: Face, s: number, y: number, w: number): RoofPart[] => [
    squareWindow(F, s, y, w, 1.75, 1, 1, '#4c4a45', GLASS, { out: 0.05, bar: 0.1 }), bar(F, s - w / 2 - 0.1, s + w / 2 + 0.1, y - 0.14, y, 0.12, '#b5a994'),
    ...nearOnly([...range(3).map((i) => bar(F, s - w / 2 + ((i + 1) * w) / 4 - 0.025, s - w / 2 + ((i + 1) * w) / 4 + 0.025, y, y + 1.75, 0.13, '#4c4a45', 0)), ...[0.58, 1.17].map((v) => bar(F, s - w / 2, s + w / 2, y + v, y + v + 0.05, 0.13, '#4c4a45', 0)), bar(F, s - w / 2 - 0.1, s + w / 2 + 0.1, y + 1.75, y + 1.95, 0.06, '#7f4636', 0)]),
  ];
  return [
    ...range(6).map((i) => squareWindow(S, (s0 + s1) / 2, y0 + i * 3 * h, s1 - s0, 3 * h, 1, 1, FRAME, i < 3 ? '#4c5659' : '#c0c9c8', { out: 0.05, bar: 0.08 })),
    ...nearOnly([...range(rows + 1).map((i) => bar(S, s0, s1, y0 + i * h - 0.025, y0 + i * h + 0.025, 0.12, FRAME, 0)), ...range(4).map((i) => bar(S, s0 + (i * (s1 - s0)) / 3 - 0.025, s0 + (i * (s1 - s0)) / 3 + 0.025, y0, 16.55, 0.12, FRAME, 0)),
      ...[5, 11].map((i) => bar(S, s0, s1, y0 + i * h, y0 + (i + 1) * h, 0.1, '#8b8577', 0)),
      bar(S, 0.2, 1.25, 0.05, 2.25, 0.1, '#35507c', 0), bar(S, 0.45, 1, 1.2, 1.9, 0.12, '#27313a', 0), bar(S, 0.1, 1.35, 2.25, 2.35, 0.95, '#6d7073', 0), bar(S, 1.55, BUMP.a - EAST, 2.6, 2.75, 0.05, '#7f4636', 0)]),
    ...[-26.4, -29.9, -33.4, -36.9, -40.2].flatMap((b) => [9.45, 13.33].flatMap((y) => steel(E, TOWER.b0 - b, y, 2.7))),
    ...[-8, -11.4, -14.8].flatMap((b) => [1.3, 5.57, 9.45].flatMap((y) => steel(H, BUMP.b0 - b, y, 2.2))),
  ];
};

const duct = (line: readonly (readonly [a: number, b: number, y: number])[], r: number, colour: string): RoofPart[] => line.slice(1).map((q, i): RoofPart => {
  const p = line[i]!, d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]] as const, l = Math.hypot(...d), u = d.map((v) => v / l), upright = Math.abs(u[2]!) > 0.9, e: readonly number[] = upright ? [1, 0, 0] : [-u[1]!, u[0]!, 0], f: readonly number[] = upright ? [0, 1, 0] : [0, 0, 1];
  return hull(colour, [p, q].flatMap((c, k) => range(8).map((j) => { const t = (Math.PI * (j + 0.5)) / 4, x = Math.cos(t) * r, y = Math.sin(t) * r, g = (k ? 1 : -1) * r * 0.4; return [c[0] + e[0]! * x + f[0]! * y + u[0]! * g, c[1] + e[1]! * x + f[1]! * y + u[1]! * g, c[2] + e[2]! * x + f[2]! * y + u[2]! * g] as const; })));
});
const roofs = (): RoofPart[] => {
  const W = BAY.a - SKIN - 0.42, W0 = WEST - SKIN - 0.42, N = NORTH - SKIN - 0.42, NB = STAIR.b - SKIN - 0.42, E = EAST + 0.5, S = SOUTH + SKIN + 0.42, k = 0.07;
  const eave = (g: number): AB[] => [[W0 + g, N + g], [STAIR.a0 - 0.6 + g, N + g], [STAIR.a0 - 0.6 + g, NB + g], [E - g, NB + g], [E - g, TOWER.b0 - 0.05], [W + g, TOWER.b0 - 0.05], [W + g, BAY.b0 - 0.6 + g], [W0 + g, BAY.b0 - 0.6 + g]];
  const hallEave = (g: number): AB[] => [[W0 + g, TOWER.b1 + 0.1], [TOWER.a1 + 0.1, TOWER.b1 + 0.1], [TOWER.a1 + 0.1, TOWER.b0], [E - g, TOWER.b0], [E - g, BUMP.b0 - 0.4 + g], [BUMP.a + 0.45 - g, BUMP.b0 - 0.4 + g], [BUMP.a + 0.45 - g, BUMP.b1 + 0.4 - g], [E - g, BUMP.b1 + 0.4 - g], [E - g, S - g], [W0 + g, S - g]];
  const Y = DECK + 0.32, H = HALL_DECK + 0.3, P = Y + 0.75, box2 = (a: number, b: number, w: number, d: number, h: number, colour = METAL, y = P): RoofPart => slab(a - w / 2, b - d / 2, a + w / 2, b + d / 2, y, y + h, colour);
  const monitor = (b0: number, b1: number, a0: number, a1: number): RoofPart[] => {
    const y = H + 1.05, F = wall([a1, b0 + 0.35], [a0, b0 + 0.35], [(a0 + a1) / 2, b1]);
    return [
      hull(RIBS, [[a0, b0 + 0.35, H - 0.05], [a1, b0 + 0.35, H - 0.05], [a0, b0 + 0.35, y], [a1, b0 + 0.35, y], [a0, b1, H + 0.22], [a1, b1, H + 0.22], [a0, b1, H - 0.05], [a1, b1, H - 0.05]]),
      squareWindow(F, F.length / 2, H + 0.16, F.length - 0.2, 0.78, 6, 1, '#6a6d6b', '#8a9a9e', { out: 0.04, bar: 0.1 }),
      { type: 'scoreLines', faces: [[at3(a0, b1, H + 0.22), at3(a1, b1, H + 0.22), at3(a1, b0 + 0.35, y), at3(a0, b0 + 0.35, y)]], dir: 'ribs', pitch: 0.45, width: 0.07, colour: '#6f7371', out: 0.03 },
      slab(a0 - 0.15, b0 + 0.15, a1 + 0.15, b0 + 0.5, y - 0.03, y + 0.09, '#777b79'),
    ];
  };
  return [
    plate(eave(0), DECK - 0.04, DECK + 0.14, CAP), plate(eave(k), DECK + 0.14, Y - 0.06, EDGE), plate(eave(0.22), Y - 0.06, Y - 0.03, RIM), plate(eave(1), Y - 0.03, Y, MEMBRANE), plate(hallEave(0), HALL_DECK - 0.04, HALL_DECK + 0.12, CAP), plate(hallEave(k), HALL_DECK + 0.12, H - 0.06, EDGE), plate(hallEave(0.22), H - 0.06, H - 0.03, RIM), plate(hallEave(1), H - 0.03, H, MEMBRANE),
    slab(-44.4, -53.6, -33.4, -25.2, Y - 0.05, P, '#7c7e7a'), ...nearOnly([slab(-44.7, -53.6, -44.35, -20, P - 0.1, P + 0.12, WHITE), ...range(12).map((i) => slab(-44, -52.5 + i * 2.75, -43.3, -51.9 + i * 2.75, P, P + 0.35, PALE)), ...range(9).map((i) => slab(-50.9, -49 + i * 3.4, -50.75, -48.1 + i * 3.4, Y, Y + 0.5, METAL)), slab(-50.9, -49.5, -50.8, -20, Y + 0.45, Y + 0.52, METAL)]),
    slab(PLANT.a0 - 0.4, PLANT.b0 - 0.4, PLANT.a1 + 0.4, PLANT.b1 + 0.4, PLANT.top, PLANT.top + 0.45, COPPER), slab(PLANT.a0 + 0.55, PLANT.b0 + 0.55, PLANT.a1 - 0.55, PLANT.b1 - 0.55, PLANT.top + 0.45, PLANT.top + 0.48, TAR),
    ...nearOnly([slab(PLANT.a0 - 0.06, PLANT.b0 + 1.2, PLANT.a0, PLANT.b0 + 2.1, P, P + 2, '#6c7072'), slab(PLANT.a0 - 0.08, PLANT.b0 + 2.7, PLANT.a0, PLANT.b0 + 4.6, P + 0.8, P + 2.2, '#5a6063')]),
    ...duct([[-43.2, -40.9, 19.3], [-28.2, -40.9, 19.3], [-28.2, -40.9, 8]], 0.52, WHITE), ...duct([[-43.2, -35.6, 19.3], [-29.6, -35.6, 19.3], [-29.6, -35.6, 8]], 0.52, WHITE), ...duct([[-43.2, -40.9, 19.3], [-43.2, -35.6, 19.3]], 0.52, WHITE),
    ...nearOnly([
      ...duct([[-48.6, -52.8, 18.2], [-44.6, -53.2, 18.4], [-42, -52.6, 18.4], [-42, -46, 18.4]], 0.3, WHITE), ...duct([[-48.2, -50.4, 17.9], [-45.6, -50, 18.4], [-41, -50, 18.4]], 0.24, PALE), ...duct([[-47.8, -47.6, 17.8], [-44.6, -47.2, 18.3], [-41, -47.4, 18.3]], 0.28, WHITE), ...duct([[-33.8, -53.4, 18.8], [-33.8, -42.6, 18.8], [-28.4, -42.3, 18.8]], 0.36, WHITE),
      ...duct([[-44.5, -33.2, 18.3], [-36, -33.2, 18.3], [-34.4, -31.8, 18.3]], 0.3, WHITE), ...duct([[-46.4, -31.4, 17.6], [-44, -31, 18.2], [-39, -30.8, 18.2], [-37.6, -29.2, 18.2]], 0.26, PALE), ...duct([[-43, -28.6, 18.3], [-38.6, -28.6, 18.3], [-35.2, -30.2, 18.3], [-33.4, -30.2, 18.3]], 0.42, WHITE), ...duct([[-42.6, -26.6, 18.1], [-38.4, -26.6, 18.1], [-36.8, -27.8, 18.1], [-34, -27.8, 18.1]], 0.36, WHITE),
      ...duct([[-37.4, -37.6, 17.7], [-37.4, -37.6, 20]], 0.22, METAL), ...duct([[-35.4, -38.8, 17.7], [-35.4, -38.8, 20.2]], 0.2, METAL), ...duct([[-39.8, -31.9, 17.7], [-39.8, -31.9, 19.6]], 0.16, METAL), ...duct([[-46.6, -44.8, 17], [-46.6, -44.8, 18.2]], 0.2, METAL),
      box2(-40.6, -38.3, 3, 2.2, 1.3, '#c6c4bb'), box2(-36.6, -43.6, 2.4, 1.6, 1.5, PALE), box2(-45.9, -49, 1.8, 1.2, 1, WHITE, Y), box2(-40.8, -34.3, 2.6, 1.3, 1.1, PALE), box2(-35, -33.8, 1.8, 1.6, 1.3, '#8b8f8d'), box2(-41.6, -24.4, 2.4, 1.6, 1.2, '#b8b9b2', Y), box2(-37.4, -23.2, 1.6, 1.4, 1.4, PALE, Y), box2(-40, -21, 1.4, 1.2, 0.9, WHITE, Y), box2(-34.8, -24.9, 1.6, 0.9, 1.6, METAL, Y), box2(-46.8, -36.8, 1, 1.4, 0.7, METAL, Y), box2(-47.4, -27.6, 1.5, 1, 0.8, METAL, Y),
    ]),
    slab(TOWER.a1, PENT.b0 - 0.3, PENT.a1 + 0.35, PENT.b1 + 0.3, PENT.top, PENT.top + 0.2, RIBS), ...nearOnly(range(20).map((i) => slab(TOWER.a1 + 0.3 + i * 0.52, PENT.b0 - 0.3, TOWER.a1 + 0.37 + i * 0.52, PENT.b1 + 0.3, PENT.top + 0.2, PENT.top + 0.26, '#6f7371'))),
    ...((): RoofPart[] => { const F = wall([TOWER.a1, PENT.b1], [PENT.a1, PENT.b1], [-42, -13]); return [squareWindow(F, F.length - 1.7, 18.45, 1.6, 0.9, 1, 1, '#3f4243', GLASS, { out: 0.06, bar: 0.1 }), ...nearOnly([bar(F, F.length - 1.75, F.length - 1.65, 18.45, 19.35, 0.13, '#3f4243', 0)])]; })(),
    ...monitor(-8, -3.6, -46.6, -35.4), ...monitor(0.7, 5.2, -48.2, -35.8),
    ...nearOnly([
      ...duct([[-49, -7.6, 18.3], [-49, -5.6, 18.3]], 0.35, PALE), slab(-48.6, -2.5, -44.4, -1.2, H, H + 0.85, '#9a7a62'), slab(-44.4, -2.2, -36, -1.6, H + 0.2, H + 0.75, WHITE), slab(-48.6, 0, -35.2, 0.5, H + 0.1, H + 0.6, WHITE), slab(-35.2, -9, -34.6, 0.5, H + 0.1, H + 0.6, WHITE), slab(-50, -1.2, -49.4, 5.8, H + 0.1, H + 0.55, WHITE), slab(-50, 5.3, -44.6, 5.8, H + 0.1, H + 0.55, WHITE),
      slab(-34.9, 1.2, -33.7, 3.8, H, H + 1.05, WHITE), ...[1.85, 3.15].map((b): RoofPart => ({ type: 'crystal', colour: '#3c4043', corners: circle(ab(-34.3, b), 0.45, 8).flatMap(([x, z]): CrystalPoint[] => [[x, H + 1.03, z], [x, H + 1.12, z]]) })),
    ]),
    slab(LIFT.a0 - 0.15, LIFT.b0 - 0.15, LIFT.a1 + 0.15, LIFT.b1 + 0.15, LIFT.top, LIFT.top + 0.22, CAP), slab(LIFT.a0 + 0.3, LIFT.b0 + 0.3, LIFT.a1 - 0.3, LIFT.b1 - 0.3, LIFT.top + 0.22, LIFT.top + 0.25, MEMBRANE),
  ];
};

const lab = (): RoofPart[] => {
  const BACK = NICHE.b - LAB.b0, arch = { w: 3.1, sill: 0.72, spring: 6.1 }, top = LAB.top;
  const bay = (c: number, i: number): RoofPart[] => {
    const F = wall([c + NICHE.half, LAB.b0], [c - NICHE.half, LAB.b0], [c, -48]), G = wall([c + NICHE.half, NICHE.b], [c - NICHE.half, NICHE.b], [c, -48]), m = F.length / 2, g = G.length / 2, W = 2 * m, r = arch.w / 2, R = m, side = 0.28;
    const ys = 8.42, seg = 6, head = (q: number): Pt => [m - R * Math.cos(q), arch.spring + R * Math.sin(q)], [d0, d1] = [2.5, 4.2], door = i === 1;
    const upper = [m - 1.25, m, m + 1.25];
    const inArch = (s: number): number => arch.spring + Math.sqrt(Math.max(0, r * r - (s - g) * (s - g)));
    return [
      {
        ...G.solid(archOutline(g, arch.sill, arch.w, arch.spring, r, 8), -0.05, 0.05, BROWN), glass: PANE,
        bands: [{ from: G.at3(g, 0.05, arch.sill + 0.08), to: G.at3(g, 0.05, d0), width: arch.w - 0.14 }, { from: G.at3(g, 0.05, d1), to: G.at3(g, 0.05, arch.spring + r), width: arch.w - 0.14 }],
      },
      ...nearOnly([
        ...ringStones(G, g, arch.w - 0.2, arch.spring, BROWN, { deep: 0.1, out: 0.14, k: 8, t0: 0 }), ...[-r + 0.05, r - 0.05].map((k) => bar(G, g + k - 0.05, g + k + 0.05, arch.sill, arch.spring, 0.14, BROWN, 0)),
        ...[-0.52, 0.52].map((k) => bar(G, g + k - 0.07, g + k + 0.07, arch.sill, inArch(g + k), 0.18, BROWN, 0)), ...[arch.sill, d0 - 0.06, d1 - 0.06, 5.86].map((y) => bar(G, g - r, g + r, y, y + 0.13, 0.17, BROWN, 0)),
        ...[-1.04, 0, 1.04].map((k) => bar(G, g + k - 0.025, g + k + 0.025, arch.sill, inArch(g + k), 0.12, '#aba291', 0)), ...[1.6, 5.03, 6.75].map((y) => { const h = y > arch.spring ? Math.sqrt(r * r - (y - arch.spring) ** 2) : r; return bar(G, g - h, g + h, y, y + 0.05, 0.12, '#aba291', 0); }),
        ...range(3).map((k) => bar(G, g - 1.42 + k * 0.99, g - 0.58 + k * 0.99, d0 + 0.16, d1 - 0.16, 0.1, '#4a413b', 0)),
        ...(door ? [bar(G, g - 0.5, g + 0.5, 0.02, 2.44, 0.2, '#46403a', 0), bar(G, g - 0.34, g + 0.34, 1.15, 2.2, 0.215, PANE, 0), bar(G, g + 0.36, g + 0.42, 1, 1.2, 0.26, '#a9a08c', 0.1)] : []),
        ...ringStones(G, g, arch.w, arch.spring, BUFF, { deep: 0.1, out: 0.16, k: 10, t0: -0.05 }), ...ringStones(G, g, arch.w + 0.2, arch.spring, BRICK, { deep: 0.1, out: 0.29, k: 10, t0: -0.05 }),
        ...[-1, 1].flatMap((k) => [bar(G, g + k * (r + 0.05) - 0.05, g + k * (r + 0.05) + 0.05, 0, arch.spring, 0.16, BUFF, 0), bar(G, g + k * (r + 0.15) - 0.05, g + k * (r + 0.15) + 0.05, 0, arch.spring, 0.29, BRICK, 0)]),
        ...ringStones(F, m, W, arch.spring, BUFF, { deep: 0.24, out: 0.035, k: 12, t0: -0.1 }), ...ringStones(F, m, W + 0.48, arch.spring, SOOT, { deep: 0.07, out: 0.06, k: 12, t0: -0.1 }),
      ]),
      bar(F, 0, W, 0, 0.58, 0, BRICK, -BACK - 0.05), bar(F, 0.02, W - 0.02, 0.58, 0.74, 0.07, SAND, -BACK),
      ...range(seg).map((k) => { const p = head((Math.PI * k) / seg), q = head((Math.PI * (k + 1)) / seg); return F.solid([p, q, [q[0], ys], [p[0], ys]], -BACK - 0.02, 0, BRICK); }),
      bar(F, 0, W, ys, 9, 0, BRICK, -BACK - 0.02), bar(F, 0, W, 9, 10.55, -0.16, BRICK, -BACK - 0.02), bar(F, 0, W, 10.55, top, 0, BRICK, -BACK - 0.02),
      bar(F, -side, W + side, 8.8, 8.98, 0.16, SANDY), bar(F, -side, W + side, 10.52, 10.88, 0.06, SAND),
      ...upper.map((s) => squareWindow(F, s, 9, 0.8, 1.52, 1, 1, BROWN, PANE, { out: -0.1, bar: 0.08 })),
      ...nearOnly([
        lines(F, [{ s0: 0.02, s1: W - 0.02, y0: 10.9, y1: top - 0.05 }], 0, 'courses', 0.15, 0.014, LINE), lines(F, [{ s0: -side, s1: W + side, y0: ys, y1: 8.78 }], 0, 'courses', 0.15, 0.014, LINE),
        ...upper.flatMap((s) => [bar(F, s - 0.4, s + 0.4, 9.72, 9.79, -0.03, BROWN, -0.2), bar(F, s - 0.02, s + 0.02, 9.79, 10.5, -0.05, '#aba291', -0.2), bar(F, s - 0.4, s + 0.4, 10.13, 10.16, -0.05, '#aba291', -0.2)]),
        ...[m - 0.625, m + 0.625].flatMap((s) => [bar(F, s - 0.21, s + 0.21, 8.98, 10.52, 0.02, BRICK, -0.2), bar(F, s - 0.25, s + 0.25, 10.32, 10.52, 0.1, WORN, -0.2), bar(F, s - 0.14, s + 0.14, 10.16, 10.32, 0.08, WORN, -0.2)]),
        ...[0.04, W - 0.04].map((s) => bar(F, s - 0.08, s + 0.08, 8.98, 10.52, 0.02, BRICK, -0.2)),
        bar(F, -side, W + side, 8.66, 8.8, 0.13, BRICK), ...range(14).flatMap((k) => { const s = -side + 0.15 + k * ((W + 2 * side - 0.3) / 13); return [bar(F, s - 0.065, s + 0.065, 8.5, 8.66, 0.11, BRICK), bar(F, s + 0.02, s + 0.13, 8.34, 8.5, 0.07, SOOT)]; }),
        bar(F, 0, W, 10.98, 11.06, 0.05, BRICK), bar(F, 0, W, 12.06, 12.16, 0.05, BRICK), ...[0.06, W - 0.06].map((s) => bar(F, s - 0.05, s + 0.05, 11.06, 12.06, 0.05, BRICK)),
        ...range(16).map((k) => { const s = 0.2 + chance(k, i) * (W - 0.6), y = 11.1 + Math.floor(chance(i, k + 9) * 6) * 0.15; return bar(F, s, s + 0.22, y, y + 0.075, 0.015, SOOT); }),
        ...[-1.05, 0, 1.05].flatMap((k) => { const s = m + k, y = 11.56, d = 0.3, e = 0.38; return [F.solid([[s, y - e], [s + e * 0.8, y], [s, y + e], [s - e * 0.8, y]], 0, 0.04, SOOT), F.solid([[s, y - d], [s + d * 0.8, y], [s, y + d], [s - d * 0.8, y]], 0, 0.09, SAND), ...([[0, e], [0, -e], [e * 0.8, 0], [-e * 0.8, 0]] as const).map(([u, v]) => bar(F, s + u - 0.055, s + u + 0.055, y + v - 0.055, y + v + 0.055, 0.075, SAND, 0))]; }),
        ...(i % 3 === 1 ? cooler(F, upper[i % 2 ? 2 : 0]!, 9.98, 0.35) : []),
      ]),
      bar(F, -side, W + side, top - 0.06, top + 0.2, 0.3, BROWN), bar(F, -side, W + side, top + 0.2, top + 0.27, 0.34, COPPER, -0.35),
    ];
  };
  const piers = BUTTRESS.at.flatMap((c): RoofPart[] => {
    const F = wall([c + BUTTRESS.half, BUTTRESS.b], [c - BUTTRESS.half, BUTTRESS.b], [c, -50]), w = F.length;
    return [
      slab(c - BUTTRESS.half - 0.07, BUTTRESS.b - 0.07, c + BUTTRESS.half + 0.07, BUTTRESS.back + 0.05, BUTTRESS.top, BUTTRESS.top + 0.2, WORN), bar(F, -0.04, w + 0.04, 10.52, 10.88, 0.05, SAND, -0.4),
      ...nearOnly([bar(F, -0.05, w + 0.05, 0, 0.62, 0.06, BRICK, -0.4), bar(F, -0.07, w + 0.07, 0.62, 0.74, 0.09, SAND, -0.4), ...range(4).map((k) => bar(F, 0.05 + k * (w / 4), 0.15 + k * (w / 4), 11.3, 12.95, 0.05, k % 2 ? SOOT : BRICK, 0)), ...range(9).map((k) => { const y = 1.2 + Math.floor(chance(k, c * 3) * 60) * 0.15; return bar(F, 0.02 + 0.45 * chance(c, k), 0.24 + 0.45 * chance(c, k), y, y + 0.075, 0.012, SOOT); })]),
    ];
  });
  const E = wall([LAB.s1, LAB.b1], [LAB.a1, LAB.b0], [10, -50]), S = wall([LAB.a0, LAB.b1], [LAB.s1, LAB.b1], [0, -50]), e = E.length;
  return [
    ...BAYS.flatMap(bay), ...piers,
    ...[e - 3.1, e - 6.7].flatMap((s, i): RoofPart[] => [
      { ...E.solid(archOutline(s, i ? 4.2 : 0.8, 2.2, 6.1, 1.1, 6), -0.05, 0.05, BROWN), glass: PANE, bands: [{ from: E.at3(s, 0.05, i ? 4.3 : 0.9), to: E.at3(s, 0.05, 7.2), width: 2.05 }] },
      ...nearOnly([...ringStones(E, s, 2.2, 6.1, BUFF, { deep: 0.3, out: 0.1, k: 8 }), ...[-0.35, 0.35].map((k) => bar(E, s + k - 0.05, s + k + 0.05, i ? 4.2 : 0.8, 7.1, 0.12, BROWN, 0)), ...[4.2, 5.9].map((y) => bar(E, s - 1.1, s + 1.1, y, y + 0.1, 0.12, BROWN, 0))]),
      ...[-0.6, 0.6].map((k) => squareWindow(E, s + k, 9, 0.8, 1.5, 1, 1, BROWN, PANE, { out: 0.05, bar: 0.08 })),
    ]),
    bar(E, 0, e, 8.8, 8.98, 0.1, SANDY), bar(E, 0, e, 10.52, 10.88, 0.05, SAND), bar(E, 0, e, top - 0.06, top + 0.24, 0.16, COPPER),
    ...BAYS.flatMap((c) => [-1.25, 0, 1.25].flatMap((k) => [squareWindow(S, c + k - LAB.a0, 10.5, 0.8, 1.3, 1, 1, BROWN, PANE, { out: 0.05, bar: 0.08 }), ...nearOnly([bar(S, c + k - LAB.a0 - 0.4, c + k - LAB.a0 + 0.4, 11.12, 11.19, 0.12, BROWN, 0), bar(S, c + k - LAB.a0 - 0.5, c + k - LAB.a0 + 0.5, 10.38, 10.5, 0.12, SANDY, 0)])])),
    bar(S, 0, S.length, top - 0.06, top + 0.2, 0.3, BROWN), bar(S, 0, S.length, top + 0.2, top + 0.27, 0.34, COPPER, -0.35),
    plate([[LAB.a0, LAB.b0 + 0.35], [LAB.a1 - 0.15, LAB.b0 + 0.35], [LAB.s1 - 0.15, LAB.b1 - 0.35], [LAB.a0, LAB.b1 - 0.35]], top - 0.02, top + 0.12, TAR), slab(-9.8, -49, -8.8, -48.1, top + 0.12, top + 0.6, '#6d5344'), ...nearOnly(duct([[17.4, -46.4, top], [17.4, -46.4, top + 0.9]], 0.18, WHITE)),
    ...rail([-14.3, -57.3], [19.4, -57.3], 1.02),
  ];
};
function rail(p: AB, q: AB, h: number, gap = 1.9): RoofPart[] {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / gap)), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l] as const, post = (k: number): RoofPart => { const a = p[0] + u[0] * k, b = p[1] + u[1] * k; return slab(a - 0.04, b - 0.04, a + 0.04, b + 0.04, 0, h, IRON); };
  return [...[h, h * 0.66, h * 0.33].map((y) => slab(Math.min(p[0], q[0]) - 0.04, Math.min(p[1], q[1]) - 0.04, Math.max(p[0], q[0]) + 0.04, Math.max(p[1], q[1]) + 0.04, y - 0.05, y, IRON)), ...range(n + 1).map((i) => post((i * l) / n))];
}

const gable = (): RoofPart[] => {
  const { a0, b, c, eaves, ridge } = GABLE, F = wall([LAB.a0, b], [a0, b], [c, -50]), L = F.length, m = LAB.a0 - c, base = 3.35, door = { w: 1.9, spring: 2.2, rise: 0.45 };
  const quoins = (s: number, dir: 1 | -1, y0: number, y1: number, long: number, short: number, out: number): RoofPart[] => { const n = Math.round((y1 - y0) / 0.46), h = (y1 - y0) / n; return range(n).map((k) => { const w = k % 2 ? short : long; return bar(F, dir > 0 ? s : s - w, dir > 0 ? s + w : s, y0 + k * h, y0 + (k + 1) * h, out, k % 3 === 1 ? SANDY : SAND); }); };
  const HALF = 1.85, rake = (s: number, y: number): readonly [Pt, Pt] => [[s, y], [m, y + (ridge - eaves) + 0.1]];
  const dark = (s: number, y0: number, w: number, h: number, cols = 1): RoofPart[] => [squareWindow(F, s, y0, w, h, cols, 1, BROWN, PANE, { out: 0.05, bar: 0.1 }), ...nearOnly([bar(F, s - w / 2, s + w / 2, y0 + h * 0.5, y0 + h * 0.5 + 0.07, 0.12, BROWN, 0), bar(F, s - w / 2 - 0.12, s + w / 2 + 0.12, y0 - 0.12, y0, 0.14, SANDY, 0)])];
  const sides = [m - 2.75, m + 2.75], arc = (s: number, w: number, y: number, rise: number, deep: number, out: number, colour: string, k = 8): RoofPart[] => ringStones(F, s, w, y, colour, { deep, out, rise, k });
  return [
    hull(SLATE, [[a0 - 0.3, b + 0.3, eaves], [LAB.a0 + 0.3, b + 0.3, eaves], [c, b + 0.3, ridge], [a0 - 0.3, LAB.b1 - 0.1, eaves], [LAB.a0 + 0.3, LAB.b1 - 0.1, eaves], [c, LAB.b1 - 0.1, ridge]]),
    F.solid([[0, eaves], [L, eaves], [m, ridge + 0.05]], -0.4, 0, BRICK), ...[[-0.12, 1], [L + 0.12, -1]].map(([s]) => { const [p, q] = rake(s!, eaves + 0.02); return F.solid([p, q, [q[0], q[1] + 0.3], [p[0], p[1] + 0.3]], -0.45, 0.16, SAND); }), bar(F, -0.2, 0.55, eaves - 0.4, eaves + 0.3, 0.2, SAND, -0.45), bar(F, L - 0.55, L + 0.2, eaves - 0.4, eaves + 0.3, 0.2, SAND, -0.45),
    ...remains({ s0: -0.06, s1: L + 0.06, y0: 0, y1: base }, [...sides.map((s) => hole(s, 0.75, 0.55, 2.45)), hole(m, 2 * HALF, 0, base)]).map((q) => bar(F, q.s0, q.s1, q.y0, q.y1, 0.12, SAND)),
    ...sides.flatMap((s) => [...dark(s, 0.55, 0.75, 1.9), ...dark(s, 4.55, 0.85, 1.85), ...dark(s, 8.4, 0.85, 1.85)]),
    ...nearOnly([
      ...quoins(-0.06, 1, base, eaves - 0.4, 0.95, 0.62, 0.1), ...quoins(L + 0.06, -1, base, eaves - 0.4, 0.95, 0.62, 0.1), ...quoins(m - HALF, -1, base, 11.6, 0.42, 0.14, 0.08), ...quoins(m + HALF, 1, base, 11.6, 0.42, 0.14, 0.08),
      ...sides.flatMap((s) => [4.55, 8.4].map((y) => F.solid([[s - 0.42, y + 1.85], [s + 0.42, y + 1.85], [s + 0.6, y + 2.25], [s - 0.6, y + 2.25]], -0.05, 0.03, '#7f7566'))), lines(F, [{ s0: -0.06, s1: m - HALF, y0: 0.1, y1: base }, { s0: m + HALF, s1: L + 0.06, y0: 0.1, y1: base }], 0.115, 'courses', 0.55, 0.025, WORN), bar(F, -0.1, m - HALF, 0, 0.42, 0.18, WORN), bar(F, m + HALF, L + 0.1, 0, 0.42, 0.18, WORN),
      ...sides.flatMap((s) => cooler(F, s, 8.42, 0.4)),
    ]),
    ...remains({ s0: m - HALF, s1: m + HALF, y0: 0, y1: 11.75 }, [hole(m, door.w, 0, door.spring + door.rise), hole(m, 2.35, 4.42, 7.25), hole(m, 2.35, 8.65, 11.05)]).map((q) => bar(F, q.s0, q.s1, q.y0, q.y1, 0.26, SAND)), ...[4.42, 8.65].map((y, i) => squareWindow(F, m, y, 2.35, i ? 2.4 : 2.83, 2, 1, BROWN, PANE, { out: 0.06, bar: 0.12 })),
    bar(F, m - HALF - 0.12, m + HALF + 0.12, 11.7, 11.95, 0.42, SANDY), bar(F, m - HALF - 0.1, m + HALF + 0.1, 4.2, 4.42, 0.42, SAND), bar(F, m - HALF - 0.16, m + HALF + 0.16, 4.42, 4.48, 0.5, COPPER),
    ...nearOnly([
      ...[4.42, 8.65].flatMap((y, i) => { const h = i ? 2.4 : 2.83; return [bar(F, m - 1.175, m + 1.175, y + h * 0.66, y + h * 0.66 + 0.11, 0.16, BROWN, 0), bar(F, m - 0.06, m + 0.06, y, y + h, 0.16, BROWN, 0), bar(F, m - 1.25, m + 1.25, y + h, y + h + 0.14, 0.32, SANDY), ...(i ? [bar(F, m - 1.28, m + 1.28, y - 0.12, y, 0.36, SANDY)] : [])]; }),
      ...[-1.4, -1.68, 1.4, 1.68].map((k) => bar(F, m + k - 0.07, m + k + 0.07, 4.5, 11.7, 0.36, SAND, 0.2)), bar(F, m - 1.1, m + 1.1, 7.5, 8.45, 0.3, SANDY), lines(F, [{ s0: m - HALF, s1: m - 1.2, y0: 4.5, y1: 11.6 }, { s0: m + 1.2, s1: m + HALF, y0: 4.5, y1: 11.6 }], 0.25, 'courses', 0.46, 0.02, WORN),
      ...arc(m, door.w, door.spring, door.rise, 0.34, 0.3, SAND, 7), ...[-1, 0, 1].map((k) => { const q = 0.62 * k; return F.solid([[m + q * 0.95 - 0.13, door.spring + door.rise * Math.cos(k * 0.75) - 0.02], [m + q * 0.95 + 0.13, door.spring + door.rise * Math.cos(k * 0.75) - 0.02], [m + q * 1.35 + 0.18, 3.38 - Math.abs(k) * 0.12], [m + q * 1.35 - 0.18, 3.38 - Math.abs(k) * 0.12]], 0, 0.38, SANDY); }),
      bar(F, m - HALF - 0.1, m - 1.15, 3.12, 3.26, 0.44, SAND), bar(F, m + 1.15, m + HALF + 0.1, 3.12, 3.26, 0.44, SAND), ...arc(m, 2.3, 3.12, 0.42, 0.14, 0.44, SAND, 8), ...arc(m, 2.58, 3.12, 0.42, 0.05, 0.5, COPPER, 8), ...[[m - HALF - 0.1, m - 1.15], [m + 1.15, m + HALF + 0.1]].map(([s0, s1]) => bar(F, s0!, s1!, 3.26, 3.31, 0.5, COPPER)),
      bar(F, m - 0.12, m + 0.12, 3.02, 3.26, 0.55, IRON, 0.3), bar(F, m - 0.64, m + 0.64, 3.74, 4.17, 0.31, '#22262b', 0.2), ...(['ENGINEERING', 'MECHANICAL'] as const).flatMap((t, i) => lettering(F, m - textWidth(t, 0.13) / 2, 3.79 + i * 0.19, 0.13, t, '#c9cbcc', { bold: 0.16, t: 0.27, deep: 0.05 })),
      ...[-1, 1].flatMap((k) => [bar(F, m + k * 0.475 - 0.45, m + k * 0.475 + 0.45, 0.02, door.spring, 0.1, BROWN, 0), ...range(3).flatMap((i) => range(4).map((j) => bar(F, m + k * 0.475 - 0.32 + i * 0.22, m + k * 0.475 - 0.13 + i * 0.22, 1 + j * 0.27, 1.23 + j * 0.27, 0.115, '#56605f', 0))), bar(F, m + k * 0.06 - 0.025, m + k * 0.06 + 0.025, 0.95, 1.3, 0.17, '#c4c4bd', 0)]),
      bar(F, m - 0.02, m + 0.02, 0.02, door.spring + door.rise - 0.05, 0.12, '#241f1c', 0),
    ]),
    F.solid([...range(7).map((i): Pt => { const q = (Math.PI * i) / 6; return [m - (door.w / 2) * Math.cos(q), door.spring + door.rise * Math.sin(q)]; }), [m + door.w / 2, 0], [m - door.w / 2, 0]], -0.05, 0.06, BROWN), slab(c - 1.15, b - 0.75, c + 1.15, b, 0, 0.13, WORN),
    ...wing(),
  ];
};
const wing = (): RoofPart[] => {
  const { b0, b1, eaves, ridge } = WING, F = wall([GABLE.a0, b0], [STAIR.a1, b0], [-27, -48]), L = F.length, c = (b0 + b1) / 2;
  return [
    hull(SLATE, [[EAST + 0.02, b0 - 0.3, eaves], [EAST + 0.02, b1 + 0.3, eaves], [EAST + 0.02, c, ridge], [-19.4, b0 - 0.3, eaves], [-19.4, b1 + 0.3, eaves], [-19.4, c, ridge]]), bar(F, 0, L, eaves - 0.12, eaves + 0.05, 0.34, BROWN), bar(F, 0, L, eaves + 0.05, eaves + 0.12, 0.38, COPPER),
    ...[1.35, 3.8, 6.25].flatMap((s) => ([[1, 1.6], [4.55, 2.1], [8.35, 2]] as const).flatMap(([y, h]) => [
      squareWindow(F, s, y, 1.15, h, 1, 1, BROWN, PANE, { out: 0.05, bar: 0.1 }), ...nearOnly([bar(F, s - 0.575, s + 0.575, y + h * 0.5, y + h * 0.5 + 0.07, 0.12, BROWN, 0), bar(F, s - 0.7, s + 0.7, y - 0.15, y, 0.12, SANDY), bar(F, s - 0.75, s + 0.75, y + h, y + h + 0.26, 0.05, SAND)]),
    ])),
    bar(F, 0, L, 3.3, 3.5, 0.08, SAND),
  ];
};

const between = (): RoofPart[] => {
  const { a0, a1, b0, b1, b2, b3, top, foot, low } = MID, rim = 0.35, y = top + 0.4;
  return [
    slab(a0 + rim, b0 + rim, a1 - rim, b1 - rim, top - 0.03, top + 0.04, '#83878a'), slab(a0, b0, a1, b0 + rim, top, y, WHITE), slab(a0, b1 - rim, a1, b1, top, y, WHITE), slab(a0, b0 + rim, a0 + rim, b1 - rim, top, y, WHITE), slab(a1 - rim, b0 + rim, a1, b1 - rim, top, y, WHITE),
    hull('#cfd1cc', [[a0, b1, foot - 0.1], [a1, b1, foot - 0.1], [a0, b1, top + 0.3], [a1, b1, top + 0.3], [a0, b2, foot - 0.1], [a1, b2, foot - 0.1], [a0, b2, foot + 0.12], [a1, b2, foot + 0.12]]),
    { type: 'scoreLines', faces: [[at3(a0, b2, foot + 0.12), at3(a1, b2, foot + 0.12), at3(a1, b1, top + 0.3), at3(a0, b1, top + 0.3)]], dir: 'ribs', pitch: 0.6, width: 0.06, colour: '#a9aca8', out: 0.02 },
    hull(RIBS, [[a0, b2 + 0.02, low - 0.1], [a1, b2 + 0.02, low - 0.1], [a0, b2 + 0.02, foot], [a1, b2 + 0.02, foot], [a0, b3 + 0.15, low - 0.1], [a1, b3 + 0.15, low - 0.1], [a0, b3 + 0.15, low + 0.1], [a1, b3 + 0.15, low + 0.1]]),
    ...[-20.6, -9.8, 2].flatMap((a) => [...duct([[a, -36.8, top], [a, -36.8, top + 1]], 0.28, METAL), ...nearOnly(duct([[a, -36.8, top + 1], [a, -36.8, top + 1.3]], 0.42, METAL))]), ...nearOnly(duct([[-18.2, -38.2, top], [-18.2, -38.2, top + 0.7]], 0.1, METAL)),
    slab(EAST, -34.1, -27.3, -30.4, 9.18, 9.3, '#7b8287'), slab(EAST, -42.1, a0, -34.2, 7.98, 8.06, MEMBRANE), slab(a0, LAB.b1 + 0.05, a1, b0 - 0.05, 3.98, 4.05, RIBS),
    slab(EAST, b3 + 0.05, a1, COURT.b, COURT.top - 0.02, COURT.top + 0.05, '#77756f'), ...nearOnly([-22, -14, -6, 2].map((a) => slab(a - 1, -27.6, a + 1, -26, COURT.top, COURT.top + 0.45, METAL))),
  ];
};

const yard = (): RoofPart[] => {
  const seat = ([a0, b0, a1, b1, top]: readonly [number, number, number, number, number], rough: boolean, i: number): RoofPart[] => {
    const F = wall([a0, b0], [a0, b1], [a1, (b0 + b1) / 2]), n = Math.round((b1 - b0) / 0.85), w = F.length / n;
    return [
      slab(a0 - 0.03, b0 - 0.03, a1 + 0.03, b1 + 0.03, 0, top + 0.02, ROCK), ...(rough ? [slab(a0 - 0.45, i ? b0 + 1.3 : b0 + 0.1, a0, i ? b1 - 0.1 : b1 - 1.3, 0, 0.46, ROCK)] : []),
      ...nearOnly([
        slab(a0 - 0.05, b0 - 0.05, a1 + 0.05, b1 + 0.05, top - 0.04, top + 0.06, '#d5ccbd'), lines(F, [{ s0: 0, s1: F.length, y0: 0.02, y1: top - 0.04 }], 0.035, 'ribs', 1.7, 0.03, WORN),
        ...(rough ? range(n).filter((k) => chance(k, i + 3) > 0.35).map((k) => F.solid([[k * w + 0.04, 0.5], [(k + 1) * w - 0.03, 0.47], [(k + 1) * w - 0.07, top - 0.07], [k * w + 0.05, top - 0.05]], 0, 0.08 + 0.06 * chance(i, k), chance(k, 5) > 0.5 ? '#d8d0c3' : '#b9ad9c')) : []),
      ]),
    ];
  };
  const sign = wall([-58.6, -10.7], [-58.6, -9.4], [-58, -10]);
  return [
    ...YARD.seats.flatMap((w, i) => seat(w, true, i)), ...YARD.walls.flatMap((w, i) => seat(w, false, i)),
    ...rail([-52.9, -50.8], [-52.9, -24.6], 1.02), ...rail([-52.6, -7], [-52.6, 5.6], 1.02),
    ...nearOnly([slab(-58.6, -10.62, -58.52, -9.48, 0.55, 2.05, '#a9b7c2'), slab(-58.62, -10.62, -58.5, -9.48, 1.86, 2.05, '#27406b'), ...[-10.68, -9.42].map((b) => slab(-58.61, b - 0.05, -58.51, b + 0.05, 0, 2.1, '#5e666c')), ...(['MECHANICAL', 'ENGINEERING', 'BUILDING'] as const).flatMap((t, i) => lettering(sign, 0.18, 1.6 - i * 0.19, 0.13, t, '#28324a', { bold: 0.2, t: -0.04, deep: 0.06 }))]),
  ];
};

const on = (...points: AB[]): LocalXZ[] => points.map(([a, b]) => ab(a, b));

export default {
  osm: 'w354180331',
  name: 'Mechanical Engineering Building',
  style: 'blank', wall: BRICK, roof: MEMBRANE, trim: STONE, glass: GLASS,
  surface: 'brick', mortar: '#a69c8b',
  doors: [
    { wall: ab(WEST, DOOR.b), width: 3.6, height: 2.4, shape: 'rect' }, { wall: ab(GABLE.c, GABLE.b), width: 1.8, height: 2.1, shape: 'rect' }, { wall: ab(-45.2, NORTH), width: 1.8, height: 2.4, shape: 'rect' }, { wall: ab(-30.4, BUMP.b1), width: 1, height: 2.2, shape: 'rect' },
  ],
  wallColours: [
    { parts: on([-40, -40], [-40, 0]), colour: DARK_RED, minLength: 0.1 }, { parts: on([-50, -14], [-52, -8.6]), colour: STONE, minLength: 0.1 },
    { walls: on([WEST, -35], [-44, NORTH], [WEST, 0], [-40, SOUTH], [EAST, 3], [STAIR.a1, -55], [STAIR.a0, -55.8], [-34, STAIR.b]), parts: on([-40, -40], [-40, 0]), colour: STONE, minLength: 0.1 },
    { walls: on([BUMP.a, -3], [-30, BUMP.b1], [-30, BUMP.b0]), parts: on([-40, 0]), colour: RED }, { parts: on([-29, -22]), colour: RED }, { parts: on([-40, -14]), colour: PALE, minLength: 0.1 }, { parts: on([-37, -49]), colour: '#b5b2a6', minLength: 0.1 },
    { parts: on([-29, -32], [-29, -38]), colour: DARK_RED, minLength: 0.1 }, { parts: on([-10, -37], [-10, -32.4], [-10, -30.5], [-10, -26]), colour: '#8f8a80', minLength: 0.1 },
    { parts: on(...[...YARD.seats, ...YARD.walls].map(([a0, b0, a1, b1]): AB => [(a0 + a1) / 2, (b0 + b1) / 2])), colour: ROCK, minLength: 0.1 },
  ],
  roofParts: [...front(), ...tower(), ...hall(), ...north(), ...back(), ...roofs(), ...lab(), ...gable(), ...between(), ...yard()],
} satisfies BuildingProfile;
