import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { collegeStreetGate } from './kit/college-street-gate.ts';
import { glazing } from './kit/glass-walls.ts';
import {
  ab, at3, BACK, COURT, EAST, EAVE, FLOOR, FRONT, GABLE, KING, LIP, LOW, PORCH, RANGE, rect, RIDGE, SEATS, SIDE, SIGN, SOUTH, STUB, treadEnds, treadTop, wall, WALLS, WEST, YARD, type AB,
} from './kit/lassonde-plan.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { archOutline, circle, face, loft, ringStones, squareWindow, type Face } from './kit/stonework.ts';


const BRICK = '#67463c', RUST = '#7a5042', SHADE = '#3e2b26', MORTAR = '#7a6158';
const ROCK = '#584b43', ROCKS = ['#67584f', '#4e423b', '#625247', '#6e5f55', '#554942'], CAP = '#413a36';
const STONE = '#7f685c', PINK = '#957a6c', WORN = '#5f5149';
const GREEN = '#2b4f44', DEEP = '#203c33', LIME = '#3f6b5c';
const GLASS = '#59707a', WOOD = '#6a412c', OAK = '#7d5136';
const SLATE = '#5a626a', SLATE_LINE = '#4b5259', ZINC = '#99a2a7';
const METAL = '#3b3a3f', SEAM = '#2b2a2e', SOLAR = '#2d3642', CELLS = '#445262', PANEL = '#424a54';
const STEP = '#b09a80', PALE = '#c0b7a6', GRANITE = '#454341', SEAT = '#c5beb0', IRON = '#24272a', STEEL = '#8f9699';

type Pt = readonly [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const mix = (i: number, j: number, k: number): number => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
const box = (s: number, w: number, y0: number, y1: number): Pt[] => [[s - w / 2, y0], [s + w / 2, y0], [s + w / 2, y1], [s - w / 2, y1]];
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.1): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], from, out, colour);
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: rect(a0, b0, a1, b1).map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, colour });
const lines = (F: Face, rects: readonly { s0: number; s1: number; y0: number; y1: number }[], t: number, dir: 'courses' | 'ribs', pitch: number, width: number, colour: string, start = 0): RoofPart =>
  ({ type: 'scoreLines', faces: rects.map(({ s0, s1, y0, y1 }) => [F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)]), dir, pitch, width, colour, start, out: 0.015 });
const between = (pts: readonly AB[], low: (a: number, b: number) => number, high: (a: number, b: number) => number, colour: string): RoofPart & { type: 'crystal' } =>
  ({ type: 'crystal', colour, corners: pts.flatMap(([a, b]) => [at3(a, b, low(a, b)), at3(a, b, high(a, b))]) });
const flat2 = (p: CrystalPoint): LocalXZ => [p[0], p[2]];
const plane = (left: AB, right: AB, inside: AB): Face => face(flat2(at3(left[0], left[1], 0)), flat2(at3(right[0], right[1], 0)), flat2(at3(inside[0], inside[1], 0)));

const Y = { rock: 2.85, water: 3.05, sill: [3.84, 4.05], first: [4.1, 7.12], frieze: [7.15, 7.78], string: 8.05, sill2: [9.16, 9.35], second: [9.36, 12.36], third: [14.28, 17.08], cap: 17.84, architrave: [18.3, 18.75], cornice: 19.18 } as const;
const BASE = { y: 0.55, h: 1.85 } as const, BANDS = 0.44;

const sash = (F: Face, s: number, y: number, w: number, h: number, out = 0.1): RoofPart[] => [
  squareWindow(F, s, y, w, h, 1, 1, GREEN, GLASS, { out, bar: 0.1 }),
  ...nearOnly([F.solid(box(s, w - 0.04, y + h * 0.5 - 0.04, y + h * 0.5 + 0.05), out - 0.02, out + 0.1, LIME), ...(w > 1.6 ? [F.solid(box(s, 0.07, y + h * 0.5, y + h - 0.06), out - 0.02, out + 0.09, LIME)] : [])]),
];
const lintel = (F: Face, s: number, w: number, y: number, t = 0): RoofPart[] => {
  const e = w / 2 + 0.04;
  return nearOnly([
    ...[-1, 1].map((k) => F.solid([[s + k * (e - 0.26), y], [s + k * e, y], [s + k * (e + 0.26), y + 0.5], [s + k * (e - 0.12), y + 0.5]], -0.05, t + 0.07, STONE)),
    F.solid([[s - 0.12, y - 0.02], [s + 0.12, y - 0.02], [s + 0.19, y + 0.62], [s - 0.19, y + 0.62]], -0.05, t + 0.15, STONE),
    F.solid([[s - e + 0.26, y], [s + e - 0.26, y], [s + e - 0.12, y + 0.44], [s - e + 0.12, y + 0.44]], -0.05, t + 0.035, SHADE),
  ]);
};
const ledge = (F: Face, s: number, w: number, y: number): RoofPart[] => nearOnly([F.solid(box(s, w + 0.24, y - 0.15, y), -0.05, 0.19, STONE)]);
const lunette = (F: Face, s: number): RoofPart[] => {
  const w = 2.86, y = Y.third[0], spring = 15.66, r = w / 2, out = 0.1;
  return [
    { ...F.solid(archOutline(s, y, w, spring, r, 10), -0.05, out, GREEN), glass: GLASS, bands: [{ from: F.at3(s, out, y + 0.1), to: F.at3(s, out, spring + r), width: w - 0.2 }] },
    ...ringStones(F, s, w + 0.06, spring, STONE, { deep: 0.42, out: 0.14, k: 10 }),
    ...nearOnly([
      ...ringStones(F, s, w - 0.2, spring, GREEN, { deep: 0.1, out: out + 0.1, k: 10, t0: out - 0.02 }), ...ringStones(F, s, w + 0.62, spring, PINK, { deep: 0.13, out: 0.2, k: 10, t0: 0.1 }),
      ...[-1, 1].map((k) => F.solid(box(s + (k * w) / 6, 0.09, y, spring + 1.33), out - 0.02, out + 0.1, LIME)), F.solid(box(s, w - 0.05, spring - 0.04, spring + 0.05), out - 0.02, out + 0.09, LIME),
      F.solid([[s - 0.13, spring + r - 0.04], [s + 0.13, spring + r - 0.04], [s + 0.21, spring + r + 0.62], [s - 0.21, spring + r + 0.62]], 0, 0.27, STONE), F.solid(box(s, w + 0.3, y - 0.15, y), -0.05, 0.2, STONE),
    ]),
  ];
};
const hood = (F: Face, s: number, half: number, brackets: readonly number[]): RoofPart[] => {
  const y = Y.second[1] + 0.05, r = 0.74, shelf = y + 0.78;
  const ring = (g: number, deep: number, out: number, colour: string): RoofPart[] => ringStones(F, s, 2 * (r - g), shelf - 0.08, colour, { deep, out, k: 8 });
  return [
    F.solid(box(s, 2 * half - 0.3, y, shelf - 0.12), -0.05, 0.09, STONE), F.solid(archOutline(s, shelf - 0.1, 2 * r, shelf - 0.05, r, 8), -0.05, 0.12, PINK), ...ring(0, 0.2, 0.42, STONE),
    ...[-1, 1].map((k) => F.solid(box(s + (k * (half + r)) / 2, half - r, shelf - 0.12, shelf + 0.1), -0.05, 0.44, WORN)),
    ...nearOnly([
      ...ring(-0.2, 0.08, 0.5, WORN), ...[-1, 1].map((k) => F.solid(box(s + (k * (half + r)) / 2, half - r, shelf - 0.26, shelf - 0.12), 0, 0.24, STONE)),
      ...brackets.flatMap((d) => [F.solid(box(s + d, 0.24, y + 0.12, shelf - 0.12), 0.05, 0.34, STONE), F.solid([[s + d - 0.11, y - 0.32], [s + d + 0.11, y - 0.32], [s + d + 0.11, y + 0.12], [s + d - 0.11, y + 0.12]], 0.02, 0.24, STONE), F.solid([[s + d, y - 0.68], [s + d + 0.08, y - 0.5], [s + d + 0.08, y - 0.32], [s + d - 0.08, y - 0.32], [s + d - 0.08, y - 0.5]], 0.02, 0.17, STONE)]),
      F.solid([[s, y + 0.3], [s + 0.24, y + 0.55], [s + 0.27, y + 0.98], [s, y + 1.12], [s - 0.27, y + 0.98], [s - 0.24, y + 0.55]], 0.08, 0.34, STONE), F.solid([[s, y + 0.44], [s + 0.15, y + 0.62], [s + 0.16, y + 0.9], [s - 0.16, y + 0.9], [s - 0.15, y + 0.62]], 0.3, 0.4, PINK),
      ...[-1, 1].map((k) => F.solid([[s + k * 0.26, y + 0.5], [s + k * 0.6, y + 0.78], [s + k * 0.44, y + 1.1], [s + k * 0.24, y + 1.02]], 0.08, 0.26, STONE)),
    ]),
  ];
};

type Layer = readonly [y0: number, y1: number, out: number, colour: string, near?: boolean];
interface Ends { left: boolean; right: boolean }
const mould = (F: Face, layers: readonly Layer[], e: Ends, s0 = 0, s1 = F.length): RoofPart[] =>
  layers.flatMap(([y0, y1, out, colour, near]) => { const p = bar(F, s0 - (e.left && s0 === 0 ? out : 0), s1 + (e.right && s1 === F.length ? out : 0), y0, y1, out, colour); return near ? nearOnly([p]) : [p]; });
const FOOT: Layer[] = [[Y.rock, Y.water, 0.27, WORN], [Y.sill[0], Y.sill[1], 0.14, STONE]];
const STRING: Layer[] = [[Y.frieze[0], Y.frieze[1], 0.06, STONE], [Y.frieze[1] - 0.14, Y.frieze[1], 0.18, STONE, true], [Y.frieze[1], Y.string, 0.34, WORN]];
const SILLS: Layer[] = [[Y.sill2[0], Y.sill2[1], 0.15, WORN]];
const HEAD: Layer[] = [[Y.architrave[0], 18.6, 0.1, GREEN], [18.6, Y.architrave[1], 0.2, LIME]];
const CORNICE: Layer[] = [[Y.cornice, 19.42, 0.22, DEEP], [19.63, 19.86, 0.76, GREEN], [19.86, LIP + 0.02, EAVE, LIME]];
const blocks = (F: Face, e: Ends): RoofPart[] => {
  const s0 = e.left ? -0.5 : 0.2, s1 = F.length + (e.right ? 0.5 : -0.2), n = Math.max(1, Math.round((s1 - s0) / 0.6));
  return nearOnly(range(n + 1).map((i) => F.solid(box(s0 + (i * (s1 - s0)) / n, 0.26, 19.4, 19.64), 0.15, 0.64, i % 2 ? GREEN : '#325c4f')));
};
type Win = readonly [s: number, w: number];
const rock = (F: Face, wins: readonly Win[], e: Ends, gaps: readonly (readonly [number, number])[] = []): RoofPart[] => {
  const T = 0.22, L = F.length, holes = [...wins.map(([s, w]) => [s - w / 2, s + w / 2, BASE.y, BASE.y + BASE.h] as const), ...gaps.map(([p, q]) => [p, q, 0, Y.rock] as const)].sort((p, q) => p[0] - q[0]);
  const cuts = [-(e.left ? T : 0), ...holes.flatMap(([p, q]) => [p, q]), L + (e.right ? T : 0)], piers = range(cuts.length / 2).map((i) => [cuts[2 * i]!, cuts[2 * i + 1]!] as const).filter(([p, q]) => q - p > 0.04);
  const C = Y.rock / 8, lumps: RoofPart[] = [];
  for (const [p, q] of piers) for (const i of range(8)) for (let s = p + 0.05, k = 0; s < q - 0.3; k++) {
    const w = Math.min(q - s - 0.04, 0.5 + 0.75 * mix(i, k, p + L)), m = mix(k, i, L);
    if (m > 0.42) { const d = 0.04, y0 = i * C + 0.03, y1 = (i + 1) * C - 0.03, t = T + 0.03 + 0.07 * mix(i, k, 3);
      lumps.push({ type: 'crystal', colour: ROCKS[Math.floor(m * 991) % ROCKS.length]!, corners: [...([[s, y0], [s + w, y0], [s + w, y1], [s, y1]] as const).map(([u, v]) => F.at3(u, T - 0.02, v)), ...([[s + d, y0 + d], [s + w - d, y0 + d], [s + w - d, y1 - d], [s + d, y1 - d]] as const).map(([u, v]) => F.at3(u, t, v))] }); }
    s += w + 0.05;
  }
  return [
    ...piers.map(([p, q]) => bar(F, p, q, 0, Y.rock, T, ROCK, -0.02)), ...holes.filter(([, , y]) => y > 0).flatMap(([p, q, y0, y1]) => [bar(F, p, q, 0, y0, T + 0.03, ROCK, -0.02), bar(F, p, q, y1, Y.rock, T, ROCK, -0.02)]),
    lines(F, piers.map(([p, q]) => ({ s0: p, s1: q, y0: 0.05, y1: Y.rock - 0.05 })), T + 0.005, 'courses', C, 0.05, '#4d413a'), ...nearOnly(lumps),
    ...wins.flatMap(([s, w]) => sash(F, s, BASE.y, w, BASE.h, 0.05)),
  ];
};
const joints = (F: Face, wins: readonly Win[], gaps: readonly (readonly [number, number])[] = [], t = 0.045): RoofPart => {
  const holes = [...wins.map(([s, w]) => [s - w / 2, s + w / 2] as const), ...gaps].sort((p, q) => p[0] - q[0]), cuts = [0, ...holes.flat(), F.length];
  return lines(F, [...range(cuts.length / 2).filter((i) => cuts[2 * i + 1]! - cuts[2 * i]! > 0.1).map((i) => ({ s0: cuts[2 * i]!, s1: cuts[2 * i + 1]!, y0: Y.sill[1] + 0.05, y1: Y.frieze[0] }))], t, 'courses', BANDS, 0.07, SHADE, 0.12);
};
const pilaster = (F: Face, s0: number, s1: number, top: number = Y.architrave[0], out = 0.17, colour = BRICK): RoofPart[] => [
  bar(F, s0, s1, Y.string, top, out, colour, -0.05), lines(F, [{ s0, s1, y0: Y.sill2[1] + 0.3, y1: top - 0.5 }], out + 0.004, 'courses', 0.225, 0.03, MORTAR),
  ...nearOnly([bar(F, s0 - 0.07, s1 + 0.07, Y.sill2[0], Y.sill2[1] + 0.02, out + 0.13, WORN, 0), bar(F, s0 - 0.04, s1 + 0.04, Y.sill2[1], Y.sill2[1] + 0.26, out + 0.07, STONE, 0), bar(F, s0 - 0.05, s1 + 0.05, top - 0.42, top - 0.3, out + 0.06, STONE, 0), bar(F, s0 - 0.09, s1 + 0.09, top - 0.14, top, out + 0.1, STONE, 0)]),
];

interface Front {
  base?: readonly Win[]; first?: readonly Win[]; second?: readonly Win[]; third?: readonly Win[]; arches?: readonly number[];
  strips?: readonly (readonly [s0: number, s1: number, top?: number])[];
  door?: number;
  keys?: boolean; colour?: string;
}
const pair = (s: number, d: number, w: number): Win[] => [[s - d, w], [s + d, w]];
const lower = (F: Face, e: Ends, f: Front): RoofPart[] => {
  const c = F.length / 2, gap = f.door ? [[c - f.door, c + f.door] as const] : [], ends = f.door ? [[0, c - f.door], [c + f.door, F.length]] as const : [[0, F.length]] as const;
  return [
    ...rock(F, f.base ?? [], e, gap), joints(F, f.first ?? [], gap), ...ends.flatMap(([p, q]) => mould(F, FOOT, e, p, q)), ...mould(F, STRING, e),
    ...(f.first ?? []).flatMap(([s, w]) => [...sash(F, s, Y.first[0], w, Y.first[1] - Y.first[0]), ...(f.keys ? lintel(F, s, w, Y.first[1] + 0.02, 0.06) : [])]),
  ];
};
const upper = (F: Face, e: Ends, f: Front): RoofPart[] => [
  ...mould(F, [...SILLS, ...HEAD, ...CORNICE], e), ...blocks(F, e), ...(f.strips ?? []).flatMap(([p, q, top]) => pilaster(F, p, q, top, undefined, f.colour)),
  ...(f.second ?? []).flatMap(([s, w]) => [...sash(F, s, Y.second[0], w, Y.second[1] - Y.second[0]), ...lintel(F, s, w, Y.second[1] + 0.02)]),
  ...(f.third ?? []).flatMap(([s, w]) => [...sash(F, s, Y.third[0], w, Y.third[1] - Y.third[0]), ...lintel(F, s, w, Y.third[1] + 0.02), ...ledge(F, s, w, Y.third[0])]), ...(f.arches ?? []).flatMap((s) => lunette(F, s)),
];
const plain = (F: Face, e: Ends, f: Front, bridge?: { s0: number; s1: number; y0: number; y1: number }): RoofPart[] => [
  ...([[0, 2.9, 0.06, ROCK], [2.9, 3.05, 0.12, WORN], [Y.frieze[1], Y.string, 0.12, WORN], ...HEAD, [Y.cornice, 19.5, 0.22, GREEN], [19.5, 19.86, 0.6, DEEP], CORNICE[2]!] as Layer[]).flatMap((l) =>
    bridge && l[0] < bridge.y1 && l[1] > bridge.y0 ? [...mould(F, [l], e, 0, bridge.s0), ...mould(F, [l], e, bridge.s1)] : mould(F, [l], e)),
  ...(f.base ?? []).flatMap(([s, w]) => sash(F, s, BASE.y, w, BASE.h, 0.12)),
  ...([[f.first, Y.first], [f.second, Y.second], [f.third, Y.third]] as const).flatMap(([wins, [y0, y1]]) => (wins ?? []).flatMap(([s, w]) => [...sash(F, s, y0, w, y1 - y0 - 0.3), ...lintel(F, s, w, y1 - 0.28), ...ledge(F, s, w, y0)])),
];

const EDGES = WALLS.map((p, i) => {
  const n = WALLS.length, q = WALLS[(i + 1) % n]!, o = WALLS[(i + n - 1) % n]!, r = WALLS[(i + 2) % n]!, turn = (u: AB, v: AB, w: AB): boolean => (v[0] - u[0]) * (w[1] - v[1]) - (v[1] - u[1]) * (w[0] - v[0]) > 0;
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), inside: AB = [(p[0] + q[0]) / 2 - (q[1] - p[1]) / l, (p[1] + q[1]) / 2 + (q[0] - p[0]) / l];
  return { F: wall(q, p, inside), left: turn(p, q, r), right: turn(o, p, q) };
});

const portal = (F: Face, s: number, bay: number): RoofPart[] => {
  const r = 1.52, spring = 4.98, top = Y.frieze[0], out = 0.3, y = FLOOR, transom = 4.62, arc = (q: number, g = 0): [number, number] => [s - (r + g) * Math.cos(q), spring + (r + g) * Math.sin(q)];
  const light = (d: number, y0: number, y1: number, w: number): { from: CrystalPoint; to: CrystalPoint; width: number } => ({ from: F.at3(s + d, 0.09, y0), to: F.at3(s + d, 0.09, y1), width: w });
  return [
    ...[-1, 1].map((k) => F.solid(box(s + (k * (r + bay)) / 2, bay - r, 0, top), -0.05, out, BRICK)),
    ...range(8).map((i) => { const p = arc((Math.PI * i) / 8), q = arc((Math.PI * (i + 1)) / 8); return F.solid([p, q, [q[0], top], [p[0], top]], -0.05, out, BRICK); }),
    ...ringStones(F, s, 2 * r, spring, PINK, { deep: 0.56, out: out + 0.09, k: 13 }), F.solid(box(s, 2 * bay, Y.frieze[0], Y.frieze[1]), -0.05, out + 0.06, STONE), F.solid(box(s, 2 * bay + 0.4, Y.frieze[1], Y.string), -0.05, out + 0.32, WORN),
    lines(F, [-1, 1].map((k) => { const u = [s + k * (r + 0.02), s + k * bay]; return { s0: Math.min(...u), s1: Math.max(...u), y0: 2.6, y1: top - 0.02 }; }), out + 0.004, 'courses', BANDS, 0.06, SHADE, 0.12),
    F.solid(box(s, 2 * r, y, spring), -0.05, 0.05, WOOD), { ...F.solid(box(s, 2 * r - 0.04, y, transom), 0, 0.09, WOOD), glass: '#3c4542', bands: [light(-0.42, y + 0.62, transom - 0.3, 0.46), light(0.42, y + 0.62, transom - 0.3, 0.46), light(-1.2, y + 0.45, transom - 0.12, 0.34), light(1.2, y + 0.45, transom - 0.12, 0.34)] },
    { ...F.solid(archOutline(s, spring - 0.02, 2 * r, spring, r, 12), -0.05, 0.09, WOOD), glass: '#77775a', bands: [{ from: F.at3(s, 0.09, spring + 0.08), to: F.at3(s, 0.09, spring + r), width: 2 * r - 0.24 }] },
    F.solid(box(s, 2 * r, transom, spring + 0.04), 0, 0.24, WOOD), F.solid(box(s, 2 * r - 0.1, y - 0.02, y + 0.1), 0, 0.3, STONE),
    ...nearOnly([
      ...ringStones(F, s, 2 * r - 0.26, spring, OAK, { deep: 0.13, out: 0.24, k: 13, t0: 0.05 }), ...ringStones(F, s, 1.72, spring, OAK, { deep: 0.13, out: 0.24, k: 10, t0: 0.05 }),
      ...[0.27, 0.5, 0.73].map((q) => { const [c, v] = [Math.cos(Math.PI * q), Math.sin(Math.PI * q)], n = 0.06; return F.solid([[s + 0.94 * c - n * v, spring + 0.94 * v + n * c], [s + 0.94 * c + n * v, spring + 0.94 * v - n * c], [s + 1.42 * c + n * v, spring + 1.42 * v - n * c], [s + 1.42 * c - n * v, spring + 1.42 * v + n * c]], 0.05, 0.22, OAK); }),
      ...[-0.94, 0.94].map((d) => F.solid(box(s + d, 0.17, y, transom), 0.05, 0.24, OAK)), F.solid(box(s, 2 * r, transom + 0.22, transom + 0.33), 0.2, 0.32, OAK),
      F.solid(box(s, 0.03, y + 0.1, transom), 0.08, 0.13, '#3f2618'), ...[-0.09, 0.09].map((d) => F.solid(box(s + d, 0.07, y + 0.85, y + 1.45), 0.08, 0.17, '#b08d4c')), ...[-0.42, 0.42].map((d) => F.solid(box(s + d, 0.68, y + 0.12, y + 0.4), 0.08, 0.12, '#8a9a80')),
      ...[-1, 1].flatMap((k) => range(6).map((i) => { const w = i % 2 ? 0.56 : 0.86, y0 = 2.76 + i * BANDS - (i ? 0.44 : 0.7) + 0.03; return F.solid(box(s + k * (r + w / 2), w, Math.max(y, y0), 2.76 + i * BANDS - 0.03), 0.2, out + 0.05, PINK); })),
      F.solid([[s - 0.17, spring + r - 0.12], [s + 0.17, spring + r - 0.12], [s + 0.3, Y.frieze[1]], [s - 0.3, Y.frieze[1]]], 0.2, out + 0.34, STONE), F.solid([[s, 6.62], [s + 0.27, 6.95], [s + 0.36, 7.4], [s + 0.18, 7.62], [s - 0.18, 7.62], [s - 0.36, 7.4], [s - 0.27, 6.95]], out + 0.2, out + 0.5, WORN), F.solid([[s, 6.8], [s + 0.13, 7.1], [s + 0.1, 7.5], [s - 0.1, 7.5], [s - 0.13, 7.1]], out + 0.45, out + 0.6, STONE),
      ...[-1, 1].flatMap((k) => { const c = s + k * (bay - 0.42), L = (y0: number, w0: number, y1: number, w1: number, colour: string): RoofPart => F.solid([[c - w0, y0], [c + w0, y0], [c + w1, y1], [c - w1, y1]], out + 0.1, out + 0.1 + w1 * 2, colour); return [L(4.28, 0.1, 4.78, 0.16, '#cfc8ae'), L(4.18, 0.03, 4.28, 0.11, IRON), L(4.78, 0.18, 4.95, 0.05, IRON), F.solid(box(c, 0.05, 4.9, 5.12), out, out + 0.22, IRON), ...[-0.13, 0, 0.13].map((d) => F.solid(box(c + d, 0.025, 4.26, 4.8), out + 0.38, out + 0.44, IRON))]; }),
    ]),
  ];
};

const pediment = (F: Face, window: boolean, fine = true): RoofPart[] => {
  const c = F.length / 2, H = c + EAVE, apex = GABLE * H, y = LIP + apex * 0.38;
  const rake = (k: number, v0: number, v1: number, t0: number, out: number, colour: string): RoofPart => F.solid([[c + k * (H - v0 / GABLE), LIP], [c, LIP + apex - v0], [c, LIP + apex - v1], [c + k * (H - v1 / GABLE), LIP]], t0, out, colour);
  const n = Math.round((H - 1.6) / 0.6);
  return [
    F.solid([[c - H + 0.7, LIP - 0.1], [c + H - 0.7, LIP - 0.1], [c, LIP + apex - 0.4]], -0.4, 0, BRICK),
    ...[-1, 1].flatMap((k) => [rake(k, 0, 0.17, -0.3, EAVE, LIME), rake(k, 0.17, 0.4, -0.3, 0.76, GREEN), rake(k, 0.4, 0.66, -0.3, 0.22, DEEP)]),
    ...(fine ? nearOnly([-1, 1].flatMap((k) => range(n).map((i) => { const s = 0.4 + i * 0.6, g = (d: number): number => LIP + apex - GABLE * d - 0.4; return F.solid([[c + k * s, g(s)], [c + k * (s + 0.26), g(s + 0.26)], [c + k * (s + 0.26), g(s + 0.26) - 0.22], [c + k * s, g(s) - 0.22]], 0.1, 0.64, GREEN); }))) : []),
    ...(window ? [
      F.solid(circle([c, y], 0.66, 14).map(([p, q]): Pt => [p, q]), -0.05, 0.12, STONE), { ...F.solid(circle([c, y], 0.46, 14).map(([p, q]): Pt => [p, q]), 0, 0.15, GREEN), glass: '#50636d', bands: [{ from: F.at3(c, 0.15, y - 0.46), to: F.at3(c, 0.15, y + 0.46), width: 0.8 }] },
      ...nearOnly([[0, 1], [1, 0], [0, -1], [-1, 0]].map(([p, q]) => F.solid(box(c + p! * 0.72, 0.34, y + q! * 0.72 - 0.17, y + q! * 0.72 + 0.17), 0, 0.22, STONE))),
    ] : []),
  ];
};

const drum = (F: Face, s: number, t: number, y0: number, r0: number, y1: number, r1: number, colour: string, n = 12): RoofPart => { const c = flat2(F.at3(s, t, 0)); return loft(circle(c, r0, n), y0, circle(c, r1, n), y1, colour); };
const column = (F: Face, s: number): RoofPart[] => {
  const t = 0.16, y0 = 9.98, y1 = 17.7, r0 = 0.44, r1 = 0.37, n = 14, ring = (r: number, y: number, i: number): CrystalPoint => { const c = F.at3(s, t, y), q = (2 * Math.PI * i) / n; return [c[0] + r * Math.cos(q), y, c[2] + r * Math.sin(q)]; };
  const mid = F.at3(s, t, 0), out = F.at3(s, 5, 0), faces = range(n).filter((i) => { const p = ring(1, 0, i + 0.5); return (p[0] - mid[0]) * (out[0] - mid[0]) + (p[2] - mid[2]) * (out[2] - mid[2]) > 0.5; });
  return [
    F.solid(box(s, 1.16, Y.string, Y.sill2[0]), -0.05, 0.72, BRICK), F.solid(box(s, 1.3, Y.sill2[0], Y.sill2[1]), -0.05, 0.8, WORN), F.solid(box(s, 1.08, Y.sill2[1], 9.6), -0.05, 0.68, STONE),
    drum(F, s, t, 9.6, 0.54, 9.8, 0.54, STONE, n), drum(F, s, t, 9.8, 0.5, y0, 0.46, STONE, n), drum(F, s, t, y0, r0, y1, r1, BRICK, n), F.solid(box(s, 1.02, 18.08, Y.architrave[0]), -0.05, 0.62, STONE), F.solid(box(s, 0.86, y1, 18.1), -0.05, 0.54, STONE),
    { type: 'scoreLines', faces: faces.map((i) => [ring(r0 + 0.004, y0, i + 1), ring(r0 + 0.004, y0, i), ring(r1 + 0.004, y1, i), ring(r1 + 0.004, y1, i + 1)]), dir: 'courses', pitch: 0.225, width: 0.04, colour: '#54393a', out: 0.012 },
    ...nearOnly([...[-1, 1].flatMap((k) => [F.solid(circle([s + k * 0.4, 17.86], 0.2, 10), 0.3, 0.66, STONE), F.solid(circle([s + k * 0.4, 17.86], 0.09, 8), 0.6, 0.71, PINK)]), F.solid(box(s, 1.24, Y.string, Y.string + 0.16), 0, 0.77, WORN), F.solid(box(s, 0.7, 17.62, 17.72), 0, 0.6, STONE)]),
  ];
};
const south = (): RoofPart[] => {
  const [L, M, R, WS, ES, WR, ER] = [EDGES[20]!, EDGES[18]!, EDGES[16]!, EDGES[22]!, EDGES[14]!, EDGES[21]!, EDGES[15]!];
  const c = SOUTH.half, P = wall([SOUTH.c - SOUTH.half, SOUTH.low], [SOUTH.c + SOUTH.half, SOUTH.low], [SOUTH.c, 45]), both: Ends = { left: true, right: true };
  const bays = (at: readonly number[], F: Face): Front => ({
    base: at.flatMap((s) => pair(s, 0.87, 1.36)), first: at.flatMap((s) => pair(s, 0.84, 1.26)), second: at.flatMap((s) => pair(s, 0.87, 1.28)), arches: at,
    strips: [...at.slice(1).map((s, i): [number, number, number] => { const m = (s + at[i]!) / 2; return [m - 0.6, m + 0.6, 15.66]; }), [0, at[0]! - 1.92, 15.66], [at[at.length - 1]! + 1.92, F.length, 15.66]],
  });
  const wing = (F: Face): Front => {
    const m = F.length / 2, three = [m - 1.85, m, m + 1.85], ends = [2.5, F.length - 2.5], all = (w: number): Win[] => [...ends, ...three].map((s) => [s, w]);
    return { base: all(1.24), first: all(1.24), second: all(1.24), third: all(1.24), strips: [[0, 1.35], [m - 4.35, m - 3.2], [m + 3.2, m + 4.35], [F.length - 1.35, F.length]] };
  };
  const one = (F: Face): Front => ({ base: [[F.length / 2, 1.24]], first: [[F.length / 2, 1.24]], second: [[F.length / 2, 1.24]], third: [[F.length / 2, 1.24]] });
  const low = (F: Face): Front => ({ base: [[c - 5.35, 1.95], [c + 5.35, 1.95]], first: [[c - 5.35, 2.05], [c + 5.35, 2.05]], door: 2.75, keys: true });
  const lb = bays([2.5, 7.5, 12.5], L.F), rb = bays([2.6, 7.75, 12.9], R.F), ww = wing(WS.F), ew = wing(ES.F), S = M.F;
  return [
    ...lower(L.F, L, lb), ...upper(L.F, L, lb), ...lower(R.F, R, rb), ...upper(R.F, R, rb), ...lower(WS.F, WS, ww), ...upper(WS.F, WS, ww), ...lower(ES.F, ES, ew), ...upper(ES.F, ES, ew),
    ...[WR, ER].flatMap((E) => [...lower(E.F, E, one(E.F)), ...upper(E.F, E, one(E.F))]),
    ...[WS, ES].flatMap(({ F }) => hood(F, F.length / 2, 2.85, [-2.6, 2.6])),
    ...lower(P, both, low(P)), ...upper(S, both, { second: [[c - 5.35, 2.05], [c + 5.35, 2.05], ...pair(c, 0.94, 1.26)], third: [[c - 5.35, 2.05], [c + 5.35, 2.05], ...pair(c, 0.94, 1.26)] }),
    ...[wall([SOUTH.c - SOUTH.half, RANGE.b1], [SOUTH.c - SOUTH.half, SOUTH.low], [SOUTH.c, 45]), wall([SOUTH.c + SOUTH.half, SOUTH.low], [SOUTH.c + SOUTH.half, RANGE.b1], [SOUTH.c, 45])].flatMap((F, i) => lower(F, { left: i === 1, right: i === 0 }, {})), ...[EDGES[19]!, EDGES[17]!].flatMap((E) => upper(E.F, E, {})),
    ...[-7.7, -3, 3, 7.7].flatMap((d) => column(S, c + d)), bar(S, c - 8.3, c + 8.3, Y.architrave[0], 18.6, 0.42, GREEN), bar(S, c - 8.35, c + 8.35, 18.6, Y.architrave[1], 0.55, LIME),
    ...hood(S, c, 2, [-1.78, 0, 1.78]), ...pediment(S, true), ...portal(P, c, 2.75), ...frontSteps(P), ...board(SOUTH.c - 9.05, 52.2, 0, true),
  ];
};
const rail = (p: CrystalPoint, q: CrystalPoint, high = 0.95, o: { colour?: string; bars?: boolean; thick?: number } = {}): RoofPart[] => {
  const { colour = IRON, bars = false, thick = 0.028 } = o, l = Math.hypot(q[0] - p[0], q[2] - p[2]), nx = (thick * (q[2] - p[2])) / l, nz = (-thick * (q[0] - p[0])) / l;
  const run = (y: number, h: number): RoofPart => ({ type: 'crystal', colour, corners: [p, q].flatMap(([x, v, z]) => [-1, 1].flatMap((k): CrystalPoint[] => [[x + k * nx, v + y, z + k * nz], [x + k * nx, v + y + h, z + k * nz]])) });
  const side = (u: CrystalPoint, v: CrystalPoint): CrystalPoint[] => [[u[0], u[1] + 0.06, u[2]], [v[0], v[1] + 0.06, v[2]], [v[0], v[1] + high, v[2]], [u[0], u[1] + high, u[2]]];
  const post = ([x, v, z]: CrystalPoint): RoofPart => ({ type: 'crystal', colour, corners: [0, high].flatMap((h) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]): CrystalPoint => [x + i! * thick, v + h, z + j! * thick])) });
  return [run(high - 0.06, 0.06), ...nearOnly([post(p), post(q), run(high * 0.5, 0.04)]), ...(bars ? [{ type: 'scoreLines' as const, faces: [side(p, q), side(q, p)], dir: 'ribs' as const, pitch: 0.14, width: 0.028, out: 0.004, colour }] : [])];
};
const rough = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number): RoofPart[] => {
  const n = Math.max(1, Math.round((y1 - y0) / 0.36)), h = (y1 - y0) / n, out: RoofPart[] = [];
  for (const i of range(n)) for (let s = s0 + 0.03, k = 0; s < s1 - 0.12; k++) {
    const w = Math.min(s1 - s - 0.03, 0.45 + 0.5 * mix(i, k, s0 + y1)), y = y0 + i * h, m = mix(k, i, s1 + t), d = 0.045;
    out.push({ type: 'crystal', colour: ROCKS[Math.floor(m * 991) % ROCKS.length]!, corners: [...([[s, y + 0.02], [s + w, y + 0.02], [s + w, y + h - 0.02], [s, y + h - 0.02]] as const).map(([u, v]) => F.at3(u, t - 0.03, v)), ...([[s + d, y + 0.02 + d], [s + w - d, y + 0.02 + d], [s + w - d, y + h - 0.02 - d], [s + d, y + h - 0.02 - d]] as const).map(([u, v]) => F.at3(u, t + 0.03 + 0.05 * m, v))] });
    s += w + 0.045;
  }
  return nearOnly(out);
};
const cheek = (a0: number, b0: number, a1: number, b1: number, top: number): RoofPart[] => {
  const c: AB = [(a0 + a1) / 2, (b0 + b1) / 2], corners = rect(a0, b0, a1, b1), y = top - 0.2;
  return [
    slab(a0, b0, a1, b1, 0, y, ROCK), slab(a0 - 0.07, b0 - 0.07, a1 + 0.07, b1 + 0.07, y, top, CAP),
    ...range(4).flatMap((i) => { const F = plane(corners[(i + 1) % 4]!, corners[i]!, c); return rough(F, 0, F.length, 0.02, y, 0); }),
  ];
};
const frontSteps = (P: Face): RoofPart[] => {
  const { landing, half, runs } = FRONT, c = SOUTH.c, H = half[0]!, ends = treadEnds(runs), foot = landing + ends[ends.length - 1]![1], b0 = SOUTH.low + 0.05;
  const line = (d: number): CrystalPoint[] => [at3(c + d, landing - 0.3, FLOOR), at3(c + d, landing + 0.1, FLOOR), at3(c + d, foot - 0.2, 0.12)];
  return [
    slab(c - H, SOUTH.low - 0.1, c + H, landing, 0, FLOOR, STEP), ...ends.map(([t0, t1], i) => slab(c - half[i]!, landing + t0 - 0.02, c + half[i]!, landing + t1, 0, treadTop(i), i % 3 === 1 ? '#a68f75' : STEP)), slab(c - 4.3, foot - 0.1, c + 4.3, foot + 0.42, 0, 0.02, STEP),
    ...nearOnly([slab(c - H, landing - 0.05, c + H, landing + 0.03, FLOOR - 0.1, FLOOR, '#c2ad93'), ...ends.map(([, t1], i) => slab(c - half[i]!, landing + t1 - 0.03, c + half[i]!, landing + t1 + 0.02, treadTop(i) - 0.06, treadTop(i) + 0.002, '#8a7660')).slice(0, -1)]),
    ...[-1, 1].flatMap((k) => {
      const p = c + k * H, q = c + k * (H + 1.2), [a0, a1] = [Math.min(p, q), Math.max(p, q)], F = k < 0 ? plane([a0, b0], [a0, 55.7], [a1, 53]) : plane([a1, 55.7], [a1, b0], [a0, 53]), d = k < 0 ? 1.35 : F.length - 1.35;
      return [
        ...cheek(a0, b0, a1, 55.7, FLOOR + 0.95), ...cheek(a0, 55.72, a1, 57.6, FLOOR - 0.25),
        F.solid(archOutline(d, 0, 1.3, 1.35, 0.55, 8), 0, 0.09, '#1d1a19'), F.solid(archOutline(d, 0, 1, 1.35, 0.42, 6), 0, 0.12, '#5c3324'), ...ringStones(F, d, 1.3, 1.35, STONE, { deep: 0.3, out: 0.13, k: 9, rise: 0.55 }), ...nearOnly([F.solid(box(d + 0.28, 0.06, 0.85, 1.05), 0.1, 0.18, '#b08d4c'), F.solid(box(d, 0.7, 1.1, 1.5), 0.1, 0.15, '#3c4542')]),
        ...rail(at3(c + k * 5.25, 52.4, 0), at3(c + k * 5.25, 55.3, 0), 0.95), ...rail(at3(c + k * 5.25, 55.3, 0), at3(c + k * 5.25, 58.2, 0), 0.95), slab(c + k * 5.25 - 0.12, 52.3, c + k * 5.25 + 0.12, 58.3, 0, 0.16, '#a49c8e'),
      ];
    }),
    ...range(2).flatMap((i) => { const p = line(0.75); return rail(p[i]!, p[i + 1]!, 0.95); }), ...nearOnly([P.solid(box(P.length / 2 - 2.15, 0.36, 3.1, 3.4), 0.3, 0.36, '#6d4a34'), P.solid(box(P.length / 2 + 2.15, 0.36, 3.1, 3.4), 0.3, 0.36, '#6d4a34')]),
  ];
};
const board = (a: number, b: number, turn: 0 | 1, blue: boolean): RoofPart[] => {
  const w = 1.5, F = turn ? plane([a, b - w / 2], [a, b + w / 2], [a + 1, b]) : plane([a - w / 2, b], [a + w / 2, b], [a, b - 1]), ink = blue ? '#eceef4' : '#3a4046';
  return [
    F.solid(box(w / 2, w, 0.35, 1.95), -0.06, 0.06, blue ? '#20285c' : '#b9bfc4'), ...[-0.06, w + 0.06].flatMap((s) => [F.solid(box(s, 0.1, 0, 2.02), -0.07, 0.07, '#4b4f54'), F.solid(box(s, 0.34, 0, 0.09), -0.17, 0.17, '#b7ad9c')]),
    ...nearOnly([
      ...lettering(F, 0.14, 1.62, 0.19, 'I', ink, { t: 0.04, deep: 0.05, bold: 0.2 }), ...lettering(F, 0.36, 1.62, 0.19, '0', ink, { t: 0.04, deep: 0.05, bold: 0.2 }), F.solid(box(0.26, 0.13, 1.79, 1.83), 0.04, 0.09, ink), F.solid([[0.23, 1.6], [0.27, 1.6], [0.325, 1.8], [0.285, 1.8]], 0.04, 0.09, ink), ...lettering(F, 0.14, 1.16, 0.14, 'LASSONDE', ink, { t: 0.04, deep: 0.05, bold: 0.22 }),
      ...lettering(F, 0.14, 0.94, 0.14, 'MINING', ink, { t: 0.04, deep: 0.05, bold: 0.22 }), ...lettering(F, 0.14, 0.72, 0.14, 'BUILDING', ink, { t: 0.04, deep: 0.05, bold: 0.22 }), F.solid([[1.12, 1.62], [1.27, 1.62], [1.3, 1.82], [1.2, 1.88], [1.09, 1.82]], 0.03, 0.09, ink), F.solid(box(0.24, 0.2, 0.42, 0.62), 0.03, 0.09, ink),
    ]),
  ];
};

const sidePavilion = (i: number, e: Ends, extra: Partial<Front> = {}): RoofPart[] => {
  const { F } = EDGES[i]!, c = F.length / 2, d = 4.22, tall: Win[] = [[c - d, 1.31], [c + d, 1.31], ...pair(c, 0.88, 1.23)];
  const f: Front = { base: [[c - d, 1.31], [c + d, 1.31]], first: [[c - d, 1.39], [c + d, 1.39]], second: tall, third: tall, strips: [[0, 1.3], [c - 2.95, c - 2.05], [c + 2.05, c + 2.95], [F.length - 1.3, F.length]], door: 2.87, ...extra };
  return [...lower(F, e, f), ...upper(F, e, f), ...hood(F, c, 1.98, [-1.76, 0, 1.76]), ...pediment(F, i === 25), ...portal(F, c, 2.87)];
};
const sides = (): RoofPart[] => {
  const [N, S, YN, YS] = [EDGES[27]!, EDGES[23]!, EDGES[9]!, EDGES[13]!], at = [4.75, 10.85, 16.95], two = at.flatMap((s) => pair(s, 0.87, 1.27)), one = (s: number): Win[] => pair(s, 0.87, 1.27);
  const n: Front = { base: two, first: two, second: two, third: two, strips: [[0, 2.35], [6.9, 8.7], [13, 14.8], [19.15, N.F.length]], colour: BRICK };
  const s: Front = { base: [[3.3, 1.3]], first: [[3.3, 1.3]], second: one(3.3), third: one(3.3), strips: [[0, 1.2], [5.4, S.F.length]] }, y1: Front = { base: one(3.5), first: one(3.5), second: one(3.5), third: one(3.5), strips: [[0, 1.2], [5.8, YN.F.length]] };
  const y2: Front = { ...y1, base: one(3.05), first: one(3.05), second: one(3.05), third: one(3.05), strips: [[0, 1.1], [5, YS.F.length]] }, both: Ends = { left: true, right: true };
  const end = EDGES[0]!, e: Front = { base: one(4.3), first: one(4.3), second: [...one(4.3), ...one(12.2)], third: [...one(4.3), ...one(12.2)] };
  return [
    ...([[N, n], [S, s], [YN, y1], [YS, y2], [end, e]] as const).flatMap(([E, f]) => [...lower(E.F, E, f), ...upper(E.F, E, f)]), ...[24, 26, 10, 12].flatMap((i) => [...lower(EDGES[i]!.F, EDGES[i]!, {}), ...upper(EDGES[i]!.F, EDGES[i]!, {})]),
    ...sidePavilion(25, both, { base: [[KING.half + 4.22, 1.31]] }), ...sidePavilion(11, both),
    ...westSteps(), ...sideDoor(), ...sign(), ...yardSteps(), ...board(-54.2, 45.1, 1, false),
  ];
};
const westSteps = (): RoofPart[] => {
  const { landing, half, runs } = SIDE, c = KING.c, H = half[0]!, ends = treadEnds(runs), foot = landing - ends[ends.length - 1]![1], a1 = KING.face - 0.05;
  return [
    slab(landing, c - H, KING.face + 0.1, c + H, 0, FLOOR, PALE), ...ends.map(([t0, t1], i) => slab(landing - t1, c - half[i]!, landing - t0 + 0.02, c + half[i]!, 0, treadTop(i), i < 8 ? (i % 2 ? '#b5ab99' : PALE) : GRANITE)), slab(foot - 0.45, c - 3.4, foot + 0.1, c + 3.4, 0, 0.02, GRANITE),
    ...nearOnly(ends.slice(0, -1).map(([, t1], i) => slab(landing - t1 - 0.02, c - half[i]!, landing - t1 + 0.03, c + half[i]!, treadTop(i) - 0.05, treadTop(i) + 0.002, i < 8 ? '#978e7e' : '#5d5a57'))),
    ...[-1, 1].flatMap((k) => { const q = [c + k * H, c + k * (H + 1)], b0 = Math.min(...q), b1 = Math.max(...q); return [...cheek(-55.3, b0, a1, b1, FLOOR + 0.8), ...cheek(-57, b0, -55.32, b1, FLOOR - 0.3)]; }),
    ...rail(at3(landing + 0.3, c, FLOOR), at3(landing - 0.1, c, FLOOR), 0.95), ...rail(at3(landing - 0.1, c, FLOOR), at3(landing - 2.72, c, treadTop(7)), 0.95),
    ...SEATS.flatMap(([p, b, q, d, top]) => [slab(p, b, q, d, 0, top, SEAT), ...nearOnly(range(Math.round((d - b) / 1.2) - 1).map((i) => slab(p - 0.01, b + (i + 1) * 1.2 - 0.02, q + 0.01, b + (i + 1) * 1.2 + 0.02, 0.02, top + 0.005, '#8f897d')))]),
    ...[[34.3, -1.5, 0.78], [41.7, 0.1, 0.78]].map(([b, d, top]) => slab(-59.1, b! + d!, -58, b! + d! + 1.4, 0, top!, '#b9b2a4')),
    ...nearOnly([23, 24.6, 26.2, 27.8].flatMap((b) => ringStones(plane([-58.4, b - 1], [-58.4, b + 1], [-50, b]), 1, 0.6, 0.62, '#9aa1a4', { deep: 0.05, out: 0.03, k: 8, t0: -0.03, rise: 0.36 }).concat([slab(-58.43, b - 0.03, -58.37, b + 0.03, 0, 0.62, '#9aa1a4')]))),
  ];
};
const sideDoor = (): RoofPart[] => {
  const F = EDGES[25]!.F, s = PORCH.b0 + 1.1 - (KING.c - KING.half), top = PORCH.top;
  return [
    slab(PORCH.a, PORCH.b0, KING.face + 0.05, PORCH.b1, 0, top, GRANITE), slab(PORCH.a - PORCH.run, PORCH.b0, PORCH.a + 0.02, PORCH.b1, 0, top / 2, GRANITE), slab(PORCH.a - 2 * PORCH.run, PORCH.b0, PORCH.a - PORCH.run + 0.05, PORCH.b1, 0, 0.02, GRANITE),
    F.solid(box(s, 1.7, top, Y.rock - 0.12), 0, 0.27, '#2c3032'), { ...F.solid(box(s, 1.56, top + 0.03, Y.rock - 0.2), 0, 0.31, '#2c3032'), glass: '#5f6f72', bands: [{ from: F.at3(s + 0.22, 0.31, top + 0.12), to: F.at3(s + 0.22, 0.31, top + 2), width: 0.86 }, { from: F.at3(s - 0.55, 0.31, top + 0.12), to: F.at3(s - 0.55, 0.31, top + 2), width: 0.34 }] },
    ...nearOnly([F.solid(box(s - 0.28, 0.05, top + 0.5, top + 1.6), 0.3, 0.42, '#c9cdce')]),
    slab(PORCH.a + 0.7, PORCH.b0 + 0.02, KING.face - 0.2, PORCH.b1 - 0.02, 2.7, 2.77, '#9fb4b6'), slab(PORCH.a + 0.7, PORCH.b0 + 0.04, KING.face - 0.2, PORCH.b0 + 0.1, top, 2.7, '#8ea5a8'),
  ];
};
const sign = (): RoofPart[] => {
  const F = plane([SIGN.a - 0.26, SIGN.b0], [SIGN.a - 0.26, SIGN.b1], [SIGN.a + 1, 26]), L = F.length, ink = '#3b4a57', right = (text: string, y: number, size: number): RoofPart[] => lettering(F, L - 0.28 - textWidth(text, size), y, size, text, ink, { t: 0.05, deep: 0.05, bold: 0.17 });
  const topAt = (s: number): number => SIGN.low + ((SIGN.high - SIGN.low) * s) / L;
  return [
    { ...F.solid([[0, 0.1], [L, 0.1], [L, SIGN.high], [0, SIGN.low]], -0.32, 0.04, '#dfe6e7'), glass: '#e8f0f1', bands: [{ from: F.at3(L / 2, 0.04, 0.13), to: F.at3(L / 2, 0.04, 1.7), width: L - 0.02 }] },
    F.solid([[-0.05, 0], [0.03, 0], [0.03, topAt(0) + 0.03], [-0.05, topAt(0) + 0.03]], -0.34, 0.06, '#25282a'), F.solid([[L - 0.03, 0], [L + 0.05, 0], [L + 0.05, SIGN.high + 0.03], [L - 0.03, SIGN.high + 0.03]], -0.34, 0.06, '#25282a'), F.solid(box(L / 2, L, 0, 0.12), -0.3, 0.02, '#3c3f41'),
    ...nearOnly([
      ...right('LASSONDE', 1.24, 0.24), ...right('MINING', 0.9, 0.24), ...right('BUILDING', 0.56, 0.24), ...range(3).map((i) => F.solid([[(L * (i + 1)) / 4 - 0.012, 0.12], [(L * (i + 1)) / 4 + 0.012, 0.12], [(L * (i + 1)) / 4 + 0.012, topAt((L * (i + 1)) / 4) - 0.01], [(L * (i + 1)) / 4 - 0.012, topAt((L * (i + 1)) / 4) - 0.01]], 0.05, 0.1, '#a9b6b9')),
      ...lettering(F, 0.72, 0.62, 0.15, 'UNIVERSITY OF TORONTO', ink, { t: 0.06, deep: 0.06, bold: 0.2 }), ...lettering(F, 0.72, 0.4, 0.13, 'APPLIED SCIENCE', ink, { t: 0.06, deep: 0.06, bold: 0.22 }), F.solid([[0.42, 0.38], [0.55, 0.52], [0.55, 0.78], [0.29, 0.78], [0.29, 0.52]], 0.05, 0.13, ink),
    ]),
  ];
};
const yardSteps = (): RoofPart[] => {
  const { a0, a1, half, runs } = BACK, c = YARD.c, ends = treadEnds(runs), foot = half + ends[ends.length - 1]![1];
  return [
    slab(YARD.face - 0.1, c - half, a1, c + half, 0, FLOOR, '#a59b8b'),
    ...[1, -1].flatMap((k) => {
      const at = (d: number): number => c + k * d, span = (p: number, q: number, x0: number, x1: number, y0: number, y1: number, colour: string): RoofPart => slab(x0, Math.min(at(p), at(q)), x1, Math.max(at(p), at(q)), y0, y1, colour);
      return [
        ...ends.map(([t0, t1], i) => span(half + t0 - 0.02, half + t1, a0, a1, 0, treadTop(i), i % 2 ? '#9c9282' : '#a59b8b')), span(foot - 0.1, foot + 0.42, a0, a1, 0, 0.02, '#a59b8b'), span(half - 0.02, half + 2.6, YARD.face - 0.1, a0, 0, 1.1, ROCK), span(half, half + 2.66, YARD.face - 0.1, a0 + 0.04, 1.1, 1.2, CAP),
        ...rail(at3(a1 - 0.08, at(half), FLOOR), at3(a1 - 0.08, at(foot - 0.3), 0.1), 0.95, { bars: true }), ...rail(at3(a0 + 0.08, at(half), FLOOR), at3(a0 + 0.08, at(foot - 0.3), 0.1), 0.95, { bars: true }), ...rail(at3(YARD.face + 0.3, at(half - 0.06), FLOOR), at3(a0 + 0.08, at(half - 0.06), FLOOR), 0.95, { bars: true }),
      ];
    }),
    ...rail(at3(a1 - 0.08, c - half, FLOOR), at3(a1 - 0.08, c + half, FLOOR), 0.95, { bars: true }), ...(() => { const F = plane([a1, c + half], [a1, c - half], [30, c]); return rough(F, 0, F.length, 0.02, FLOOR - 0.12, 0); })(),
  ];
};

const court = (): RoofPart[] => {
  const two = (...at: number[]): Win[] => at.flatMap((s) => pair(s, 0.86, 1.2)), all = (w: Win[], base: Win[] = []): Front => ({ base, first: w, second: w, third: w }), F = EDGES[4]!.F, c = F.length / 2, ends: Win[] = [[1.8, 1.2], [9.6, 1.2]];
  return [
    ...plain(EDGES[1]!.F, EDGES[1]!, all(two(3.4, 9, 14.4), two(3.4, 9, 14.4))), ...plain(EDGES[2]!.F, EDGES[2]!, all([...two(3, 8.6), [13.6, 1.2]], [[13.6, 1.2]])), ...[3, 5, 7].flatMap((i) => plain(EDGES[i]!.F, EDGES[i]!, {})),
    
    ...plain(F, EDGES[4]!, { first: ends, second: ends, third: [[c - 3.6, 1.2], ...two(c), [c + 3.6, 1.2]] }, { s0: 9.15 - 5.4, s1: 12 - 5.4, y0: 5.9, y1: 9.9 }), ...pediment(F, false, false), ...plain(EDGES[6]!.F, EDGES[6]!, all(two(3, 7.2, 11.4))), 
    ...plain(EDGES[8]!.F, EDGES[8]!, { ...all([...two(9.4, 14), [18.9, 1.2]], [[14, 1.2]]), third: [...two(14), [18.9, 1.2]] }, { s0: EAST.a1 - 25.91, s1: EAST.a1 - 22.09, y0: 14.6, y1: 20.4 }),
    ...((): RoofPart[] => {
      const { a0, a1, b0, top } = LOW.roof, w0 = COURT.c - COURT.half, w1 = COURT.c + COURT.half, kerb = '#33363a', gravel = '#7b776f', y0 = top - 0.25, y1 = top + 0.22;
      return [slab(a0 - 0.04, b0 - 0.04, a1 + 0.04, b0 + 0.3, y0, y1, kerb), slab(a0 - 0.04, b0, a0 + 0.3, RANGE.b0, y0, y1, kerb), slab(a1 - 0.3, b0, a1 + 0.04, RANGE.b0, y0, y1, kerb),
        slab(a0 + 0.3, b0 + 0.3, a1 - 0.3, COURT.face, top - 0.1, top + 0.04, gravel), slab(a0 + 0.3, COURT.face, w0, RANGE.b0, top - 0.1, top + 0.04, gravel), slab(w1, COURT.face, a1 - 0.3, RANGE.b0, top - 0.1, top + 0.04, gravel)];
    })(),
    slab(LOW.hut.a0 - 0.1, LOW.hut.b0 - 0.1, LOW.hut.a1 + 0.1, LOW.hut.b1 + 0.1, LOW.hut.top - 0.15, LOW.hut.top + 0.1, '#5a5d60'),
    ...[[-22, 17.5, 1.4, 1], [-18.5, 17.8, 1.4, 1], [-21.6, 22, 1.7, 1.3], [-9.6, 16.5, 1.2, 1.1], [-7.4, 16.6, 1.2, 1.1], [-2, 17, 1.5, 0.9]].map(([a, b, w, h]) => { const y = LOW.roof.top; return slab(a! - w! / 2, b! - w! / 2.6, a! + w! / 2, b! + w! / 2.6, y, y + h!, '#a4a8a8'); }),
    slab(-17.2, 21, -15.2, 23.4, LOW.roof.top, LOW.roof.top + 0.5, '#6f777b'), ...nearOnly([slab(-17.05, 21.15, -15.35, 23.25, LOW.roof.top + 0.48, LOW.roof.top + 0.56, '#9fb3ba'), slab(-20.4, 24.6, -14.4, 25.1, LOW.roof.top + 0.35, LOW.roof.top + 0.85, STEEL), slab(-9.9, 20, -6.2, 20.4, LOW.roof.top + 0.3, LOW.roof.top + 0.7, STEEL)]),
    ...nearOnly([EDGES[2]!.F.solid(box(16.4, 0.3, 10.4, 10.8), 0, 0.2, '#c9b58a')]),
  ];
};

type Height = (a: number, b: number) => number;
const RISE = { range: (RIDGE.range - LIP) / ((RANGE.b1 - RANGE.b0) / 2 + EAVE), west: (RIDGE.west - LIP) / ((WEST.a1 - WEST.a0) / 2 + EAVE), east: (RIDGE.east - LIP) / ((EAST.a1 - EAST.a0) / 2 + EAVE) };
const RS: Height = (_, b) => LIP + RISE.range * (RANGE.b1 + EAVE - b), RN: Height = (_, b) => LIP + RISE.range * (b - RANGE.b0 + EAVE);
const WW: Height = (a) => LIP + RISE.west * (a - WEST.a0 + EAVE), WE: Height = (a) => LIP + RISE.west * (WEST.a1 + EAVE - a), WN: Height = (_, b) => LIP + RISE.west * (b - WEST.b0 + EAVE), WS: Height = (_, b) => LIP + RISE.west * (WEST.b1 + EAVE - b);
const EW: Height = (a) => LIP + RISE.east * (a - EAST.a0 + EAVE), EE: Height = (a) => LIP + RISE.east * (EAST.a1 + EAVE - a), EN: Height = (_, b) => LIP + RISE.east * (b - EAST.b0 + EAVE), ES: Height = (_, b) => LIP + RISE.east * (EAST.b1 + EAVE - b);
const lift = (h: Height, d: number): Height => (a, b) => h(a, b) + d;
const sheet = (pts: readonly AB[], h: Height, thick: number, colour: string): RoofPart & { type: 'crystal' } => between(pts, lift(h, -0.12), lift(h, thick), colour);
const courses = (faces: readonly { pts: readonly AB[]; h: Height; colour?: string; pitch?: number }[], pitch = 0.16, colour = SLATE_LINE, width = 0.03, dir: 'courses' | 'ribs' = 'courses'): RoofPart => ({ type: 'scoreLines', faces: faces.map(({ pts, h }) => up(pts.map(([a, b]) => at3(a, b, h(a, b))))), dir, pitch, width, colour, out: 0.02 });
const up = (p: CrystalPoint[]): CrystalPoint[] => { let n = 0; p.forEach((u, i) => { const v = p[(i + 1) % p.length]!; n += (v[0] - u[0]) * (v[2] + u[2]); }); return n > 0 ? p : [...p].reverse(); };
const skylight = (a: number, b: number, wide: number, long: number, h: Height, dir: 'a' | 'b', bars = 1): RoofPart[] => {
  const [da, db] = dir === 'a' ? [long / 2, wide / 2] : [wide / 2, long / 2], top = lift(h, 0.17), e = 0.1;
  const p = dir === 'a' ? sheetPoint(a - da + e, b, top) : sheetPoint(a, b - db + e, top), q = dir === 'a' ? sheetPoint(a + da - e, b, top) : sheetPoint(a, b + db - e, top);
  return [{ ...sheet(rect(a - da, b - db, a + da, b + db), h, 0.17, '#4a5156'), glass: '#8ba3ad', bands: [{ from: p, to: q, width: wide - 0.2 }] },
    ...nearOnly(range(bars).map((i) => { const d = ((i + 1) / (bars + 1) - 0.5) * wide, w = 0.03; return dir === 'a' ? sheet(rect(a - da, b + d - w, a + da, b + d + w), h, 0.28, '#4a5156') : sheet(rect(a + d - w, b - db, a + d + w, b + db), h, 0.28, '#4a5156'); }))];
};
const sheetPoint = (a: number, b: number, h: Height): CrystalPoint => at3(a, b, h(a, b));
const chimney = (a: number, b: number, wa: number, wb: number, y0: number, y1: number, plainTop = false): RoofPart[] => {
  const at = (g: number): LocalXZ[] => rect(a - wa / 2 - g, b - wb / 2 - g, a + wa / 2 + g, b + wb / 2 + g).map(([p, q]) => ab(p, q)), c: AB = [a, b], ring = rect(a - wa / 2, b - wb / 2, a + wa / 2, b + wb / 2), h = Math.min(1, (y1 - y0) * 0.25), sidesOf = range(4).map((i) => plane(ring[(i + 1) % 4]!, ring[i]!, c));
  if (plainTop) return [loft(at(0), y0, at(0), y1 - 0.16, RUST), loft(at(0.06), y1 - 0.16, at(0.06), y1, WORN), lines(sidesOf[0]!, [{ s0: 0, s1: sidesOf[0]!.length, y0, y1: y1 - 0.2 }], 0.004, 'courses', 0.225, 0.03, MORTAR)];
  return [
    loft(at(0), y0, at(0), y1 - h, RUST), loft(at(0.03), y1 - h, at(0.24), y1 - 0.34, RUST), loft(at(0.27), y1 - 0.34, at(0.27), y1 - 0.12, BRICK), loft(at(0.12), y1 - 0.12, at(0.1), y1, WORN),
    ...nearOnly([loft(at(0.09), y1 - h - 0.12, at(0.09), y1 - h, STONE), ...sidesOf.flatMap((F) => { const w = F.length; return y1 - h - y0 > 1.6 ? [F.solid(box(w / 2, w - 0.66, y0 + 0.9, y1 - h - 0.5), -0.02, 0.05, BRICK), ...[-1, 1].map((k) => F.solid(box(w / 2 + k * (w / 2 - 0.15), 0.26, y0 + 0.5, y1 - h - 0.3), -0.02, 0.07, RUST))] : []; })]),
  ];
};
const roofs = (): RoofPart[] => {
  const O = EAVE, R = { b0: RANGE.b0 - O, b1: RANGE.b1 + O, m: (RANGE.b0 + RANGE.b1) / 2 }, w = { a0: WEST.a0 - O, a1: WEST.a1 + O, b0: WEST.b0 - O, b1: WEST.b1 + O, m: (WEST.a0 + WEST.a1) / 2 }, e = { a0: EAST.a0 - O, a1: EAST.a1 + O, b0: EAST.b0 - O, b1: EAST.b1 + O, m: (EAST.a0 + EAST.a1) / 2 };
  const wd = w.m - w.a0, ed = e.m - e.a0, low = LIP - 0.08;
  const hip = (r: typeof w, d: number, top: number): RoofPart => ({ type: 'crystal', colour: SLATE, corners: [...rect(r.a0, r.b0, r.a1, r.b1).flatMap(([a, b]) => [at3(a, b, low), at3(a, b, LIP)]), at3(r.m, r.b0 + d, top), at3(r.m, r.b1 - d, top)] });
  const gable = (along: 'a' | 'b', c: number, half: number, f: number, back: number): { part: RoofPart[]; top: number } => {
    const H = half + O, top = LIP + GABLE * H, p = (u: number, v: number, y: number): CrystalPoint => (along === 'b' ? at3(u, v, y) : at3(v, u, y)), dir = Math.sign(back - f), wallAt = f + dir * O;
    const cover = (k: number): RoofPart => ({ type: 'crystal', colour: SLATE, corners: [f + dir * 0.02, wallAt + dir * 0.3].flatMap((v) => [p(c, v, top + 0.05), p(c, v, top - 0.03), p(c + k * H, v, LIP + 0.05), p(c + k * H, v, LIP - 0.03)]) });
    return { top, part: [{ type: 'crystal', colour: SLATE, corners: [wallAt + dir * 0.05, back].flatMap((v) => [p(c - H, v, low), p(c - H, v, LIP), p(c + H, v, low), p(c + H, v, LIP), p(c, v, top)]) }, cover(1), cover(-1), { type: 'crystal', colour: ZINC, corners: [f + dir * 0.02, back].flatMap((v) => [p(c, v, top + 0.12), p(c - 0.2, v, top - 0.02), p(c + 0.2, v, top - 0.02)]) }] };
  };
  const sg = gable('b', SOUTH.c, SOUTH.half, SOUTH.face + O, 40.2), kg = gable('a', KING.c, KING.half, KING.face - O, -45.6), yg = gable('a', YARD.c, YARD.half, YARD.face + O, 24.2), cg = gable('b', COURT.c, COURT.half, COURT.face - O, 32.8);
  const gutter = (pts: readonly AB[], h: Height): RoofPart => between(pts, lift(h, -0.1), lift(h, 0.035), ZINC);
  const roll = (p: CrystalPoint, q: CrystalPoint, r = 0.11, colour = ZINC): RoofPart => { const l = Math.hypot(q[0] - p[0], q[2] - p[2]), nx = (r * (q[2] - p[2])) / l, nz = (-r * (q[0] - p[0])) / l; return { type: 'crystal', colour, corners: [p, q].flatMap(([x, y, z]): CrystalPoint[] => [[x + nx, y - 0.05, z + nz], [x - nx, y - 0.05, z - nz], [x + nx * 0.6, y + 0.1, z + nz * 0.6], [x - nx * 0.6, y + 0.1, z - nz * 0.6]]) }; };
  const G = 0.55, solar: AB[] = [[-34.4, 46.3], [-36.6, 44], [-36.6, 38.1], [-11.8, 38.1], [-11.8, 40.6], [-18.9, 46.3]];
  const strip = (b: number): RoofPart[] => { const a0 = -31.8, a1 = -22, top = lift(RS, 0.12); return [
    { ...sheet(rect(a0, b - 0.55, a1, b + 0.55), RS, 0.12, '#232a31'), glass: '#9fb4ba', bands: [{ from: at3(a0 + 0.08, b, top(0, b)), to: at3(a1 - 0.08, b, top(0, b)), width: 1 }] }, ...nearOnly(range(9).map((i) => { const a = a0 + ((i + 1) * (a1 - a0)) / 10; return sheet(rect(a - 0.035, b - 0.5, a + 0.035, b + 0.5), RS, 0.24, '#232a31'); }))]; };
  const seam = { a0: -32.4, a1: -17.15, b0: 28.35, b1: 33.4, y: 21.72 }, top = RN(0, seam.b1) + 0.02, SM: Height = (_, b) => seam.y + ((top - seam.y) * (b - seam.b0)) / (seam.b1 - seam.b0), K = plane([seam.a1, seam.b0 + 0.05], [seam.a0, seam.b0 + 0.05], [-25, 35]);
  return [
    hip(w, wd, RIDGE.west), hip(e, ed, RIDGE.east),
    { type: 'crystal', colour: SLATE, corners: [...[-41.8, e.a0 + 8.4].flatMap((a) => [R.b0, R.b1].flatMap((b) => [at3(a, b, low), at3(a, b, LIP)])), at3(-42.2, R.m, RIDGE.range), at3(20.4, R.m, RIDGE.range)] },
    ...sg.part, ...kg.part, ...yg.part, ...cg.part,
    gutter([[w.a0, w.b0], [w.a0, KING.c - KING.half - O], [w.a0 + G, KING.c - KING.half - O], [w.a0 + G, w.b0 + G]], WW), gutter([[w.a0, KING.c + KING.half + O], [w.a0, w.b1], [w.a0 + G, w.b1 - G], [w.a0 + G, KING.c + KING.half + O]], WW), gutter([[w.a0, w.b0], [w.a1, w.b0], [w.a1 - G, w.b0 + G], [w.a0 + G, w.b0 + G]], WN), gutter([[w.a0, w.b1], [w.a1, w.b1], [w.a1 - G, w.b1 - G], [w.a0 + G, w.b1 - G]], WS),
    gutter([[w.a1, w.b0], [w.a1, R.b0], [w.a1 - G, R.b0], [w.a1 - G, w.b0 + G]], WE), gutter([[w.a1, R.b1], [w.a1, w.b1], [w.a1 - G, w.b1 - G], [w.a1 - G, R.b1 - G]], WE), gutter([[w.a1 - 0.4, R.b1 - G], [SOUTH.c - SOUTH.half - O, R.b1 - G], [SOUTH.c - SOUTH.half - O, R.b1], [w.a1, R.b1]], RS), gutter([[SOUTH.c + SOUTH.half + O, R.b1 - G], [e.a0, R.b1 - G], [e.a0, R.b1], [SOUTH.c + SOUTH.half + O, R.b1]], RS),
    gutter([[w.a1, R.b0], [COURT.c - COURT.half - O, R.b0], [COURT.c - COURT.half - O, R.b0 + G], [w.a1, R.b0 + G]], RN), gutter([[COURT.c + COURT.half + O, R.b0], [STUB.a0 - O, R.b0], [STUB.a0 - O, R.b0 + G], [COURT.c + COURT.half + O, R.b0 + G]], RN),
    gutter([[e.a0, e.b1], [e.a1, e.b1], [e.a1 - G, e.b1 - G], [e.a0 + G, e.b1 - G]], ES), gutter([[e.a0, R.b1], [e.a0, e.b1], [e.a0 + G, e.b1 - G], [e.a0 + G, R.b1]], EW), gutter([[e.a1, e.b1], [e.a1, YARD.c + YARD.half + O], [e.a1 - G, YARD.c + YARD.half + O], [e.a1 - G, e.b1 - G]], EE), gutter([[e.a1, YARD.c - YARD.half - O], [e.a1, e.b0], [e.a1 - G, e.b0 + G], [e.a1 - G, YARD.c - YARD.half - O]], EE), gutter([[e.a0, e.b0], [e.a1, e.b0], [e.a1 - G, e.b0 + G], [e.a0 + G, e.b0 + G]], EN),
    ...([[w, wd, RIDGE.west], [e, ed, RIDGE.east]] as const).flatMap(([r, d, y]) => [...[[r.a0, r.b0], [r.a1, r.b0], [r.a0, r.b1], [r.a1, r.b1]].map(([a, b]) => roll(at3(a!, b!, LIP + 0.04), at3(r.m, b === r.b0 ? r.b0 + d : r.b1 - d, y))), roll(at3(r.m, r.b0 + d, y), at3(r.m, r.b1 - d, y))]), roll(at3(-32, R.m, RIDGE.range), at3(20.6, R.m, RIDGE.range)),
    courses([
      { pts: [[w.a0, w.b0], [w.a0, w.b1], [w.m, w.b1 - wd], [w.m, w.b0 + wd]], h: lift(WW, 0.01) }, { pts: [[w.a1, w.b0], [w.a1, w.b1], [w.m, w.b1 - wd], [w.m, w.b0 + wd]], h: lift(WE, 0.01) }, { pts: [[w.a0, w.b0], [w.a1, w.b0], [w.m, w.b0 + wd]], h: lift(WN, 0.01) }, { pts: [[w.a0, w.b1], [w.a1, w.b1], [w.m, w.b1 - wd]], h: lift(WS, 0.01) },
      { pts: [[e.a0, e.b0], [e.a0, e.b1], [e.m, e.b1 - ed], [e.m, e.b0 + ed]], h: lift(EW, 0.01) }, { pts: [[e.a1, e.b0], [e.a1, e.b1], [e.m, e.b1 - ed], [e.m, e.b0 + ed]], h: lift(EE, 0.01) }, { pts: [[e.a0, e.b0], [e.a1, e.b0], [e.m, e.b0 + ed]], h: lift(EN, 0.01) }, { pts: [[e.a0, e.b1], [e.a1, e.b1], [e.m, e.b1 - ed]], h: lift(ES, 0.01) },
      { pts: [[-10, R.m], [20, R.m], [13, R.b1], [-1, R.b1]], h: lift(RS, 0.01) }, { pts: [[-15, R.m], [20, R.m], [13, R.b0], [-5, R.b0]], h: lift(RN, 0.01) },
    ]),
    sheet(solar, RS, 0.05, SOLAR), courses([{ pts: solar, h: lift(RS, 0.05) }], 0.62, CELLS, 0.05), courses([{ pts: solar, h: lift(RS, 0.05) }], 1.05, CELLS, 0.035, 'ribs'), ...strip(40.4), ...strip(44.35), ...skylight(-34.6, 43.7, 0.9, 1.1, RS, 'b', 0),
    { type: 'crystal', colour: PANEL, corners: [seam.a0, seam.a1].flatMap((a) => [at3(a, seam.b0 + 0.1, LIP + 0.3), at3(a, seam.b0 + 0.1, seam.y - 0.2), at3(a, seam.b1, top - 0.02), at3(a, seam.b1, LIP + 0.3)]) }, between(rect(seam.a0, seam.b0 - 0.2, seam.a1, seam.b1), lift(SM, -0.22), SM, PANEL), courses([{ pts: rect(seam.a0, seam.b0 - 0.2, seam.a1, seam.b1), h: SM }], 0.45, '#363b41', 0.05, 'ribs'),
    ...glazing(K, { s0: 0.05, s1: K.length - 0.05, y0: 20.86, y1: seam.y - 0.24 }, 11, 1, '#33363a', '#a2aa9b', { out: 0.1, bar: 0.12 }), ...nearOnly(range(4).map((i) => between(rect(seam.a0 + 0.6 + i * 3.8, seam.b0 + 0.55 + (i % 2) * 0.35, seam.a0 + 3.6 + i * 3.8, seam.b0 + 0.62 + (i % 2) * 0.35), SM, lift(SM, 0.16), '#23262a'))),
    slab(STUB.a0 - O, EAST.b0 - O, e.a0 + 0.3, R.b0 + 0.3, LIP - 0.05, LIP + 0.08, '#a9adad'), slab(STUB.a0 - O + 0.2, EAST.b0 - O + 0.2, e.a0, R.b0 + 0.2, LIP + 0.05, LIP + 0.12, '#7d8082'),
    ...[-1.4, 7.1].flatMap((a): RoofPart[] => [
      { type: 'crystal', colour: '#565d64', corners: [...[a - 0.95, a + 0.95].flatMap((x) => [at3(x, 29.6, 21), at3(x, 29.6, 22.2), at3(x, 32.2, 22.2), at3(x, 31, 21)])] }, { type: 'crystal', colour: SLATE, corners: [...[a - 1.2, a + 1.2].flatMap((x) => [at3(x, 29.35, 22.15), at3(x, 32.4, 22.15)]), at3(a, 30.9, 23.25), at3(a, 34, 23.25)] },
      squareWindow(plane([a + 0.95, 29.6], [a - 0.95, 29.6], [a, 32]), 0.95, 21.2, 1.4, 0.85, 1, 1, GREEN, GLASS, { out: 0.06, bar: 0.1 }),
    ]),
    ...skylight(-42.4, 14.2, 1.7, 2.3, WN, 'b'), ...skylight(-48, 20.6, 1.5, 2, WW, 'a'), ...skylight(-37, 21, 1.5, 2, WE, 'a'), ...skylight(-42.6, 47.8, 1.9, 2.5, WS, 'b'),
    sheet(rect(-36.1, 14, -35.3, 14.8), WE, 0.3, '#3f464c'), sheet(rect(-36.2, 47.6, -35.4, 48.3), WE, 0.3, '#3f464c'), sheet(rect(23.6, 48.7, 24.6, 49.4), ES, 0.28, '#7d868b'), sheet(rect(17.6, 45.5, 18.3, 46.3), EW, 0.3, '#3f464c'),
    ...chimneys(sg.top), ...pipes(), ...lantern(),
  ];
};
const chimneys = (apex: number): RoofPart[] => [
  ...chimney(-49.3, 24.8, 1.35, 2.1, 20.6, 25.9), ...chimney(-35, 24.4, 1.5, 1.7, 20.2, 25.5), ...chimney(-14.7, 27.4, 2, 2.3, 19.8, 25.4), ...chimney(-18.2, 36.9, 1.1, 1.3, 24, 26.7), ...chimney(-6.6, 39.4, 1.1, 0.9, 23, 26.2), ...chimney(20.6, 37.2, 1.1, 1.3, 23.6, 26.6),
  ...chimney(-16.8, 48.9, 2.3, 0.75, 20.3, 22.1, true), ...chimney(-13.2, 48.2, 2.3, 0.8, 21.4, apex + 0.45, true), ...chimney(-4.6, 48.9, 2.6, 0.75, 20.3, 22.2, true),
  ...[KING.c - 4.6, KING.c + 5.2].flatMap((b) => chimney(-50.7, b, 0.75, 1.9, 20.3, 21.9, true)), ...[YARD.c - 5, YARD.c + 5.1].flatMap((b) => chimney(29.4, b, 0.75, 1.9, 20.3, 21.9, true)),
];
const pipes = (): RoofPart[] => {
  const b = 36.3, pipe = (a: number, y: number, r: number): RoofPart => loft(circle(flat2(at3(a, b, 0)), r, 7), 23.6, circle(flat2(at3(a, b, 0)), r, 7), y, STEEL), row = (a0: number, a1: number, n: number, y: number): RoofPart[] => range(n).map((i) => pipe(a0 + (i * (a1 - a0)) / (n - 1), y + 0.14 * ((i * 7) % 3), 0.17));
  return [
    ...row(-6.6, 7.6, 17, 29.6), ...row(12.7, 16.4, 5, 28.9), ...[26.6, 28.7].flatMap((y) => [slab(-7, b + 0.2, 8, b + 0.34, y, y + 0.14, '#7e8588'), slab(12.4, b + 0.2, 16.7, b + 0.34, y - 0.5, y - 0.36, '#7e8588')]),
    ...nearOnly([-7, -2, 3, 8, 12.4, 16.7].map((a) => slab(a - 0.06, b + 0.34, a + 0.06, b + 0.46, 24, a > 10 ? 28.3 : 28.8, '#7e8588'))),
  ];
};
const lantern = (): RoofPart[] => {
  const N = 27.55, S = 36.9, nw: AB = [-48.3, N], sw: AB = [-46.7, S], y0 = 20.1, yw = 29.1, ye = 30.1, lean = (y: number): number => -31.2 - 0.162 * (y - 20.5), up2 = 0.62;
  const F = plane([lean(20.5), N], nw, [-40, 32]), W = plane(nw, sw, [-40, 32]), s = (a: number): number => lean(20.5) - a, topAt = (a: number): number => yw + ((ye - yw) * (a + 48.3)) / 15.6;
  const E = (b: number, y: number, t = 0): CrystalPoint => at3(lean(y) + t, b, y);
  const kerb = (p: AB, q: AB, r: AB, t: AB, wide = false): RoofPart => ({ type: 'crystal', colour: METAL, corners: [p, q, r, t].flatMap(([a, b]) => [at3(a, b, topAt(a) - 0.3), at3(a, b, topAt(a) + up2 + (wide ? 0.04 : 0))]) });
  const e0 = lean(ye), T = 0.35;
  const shield = (a: number, y: number, t = 0): CrystalPoint => at3(a, 36.75 + (31.3 - y) * 0.486 + t, y), plate = (pts: readonly (readonly [number, number])[], colour: string): RoofPart => ({ type: 'crystal', colour, corners: pts.flatMap(([a, y]) => [shield(a, y), shield(a, y, 0.16)]) });
  const big = [[-45.4, 31.3], [-37.2, 31.3], [-33.2, 28.8], [-32.8, 26.2], [-44.6, 26.2], [-45.8, 27.1]] as const, small = [[-44.6, 26.2], [-32.8, 26.2], [-34, 23.9], [-42.4, 23.9]] as const, onShield = (pts: readonly (readonly [number, number])[]): CrystalPoint[] => pts.map(([a, y]) => shield(a, y, 0.165)).reverse();
  const wallN: CrystalPoint[] = [F.at3(0, 0, y0), F.at3(F.length, 0, y0), F.at3(F.length, 0, yw + up2), F.at3(s(e0), 0, ye + up2)], wallW: CrystalPoint[] = [W.at3(0, 0, y0), W.at3(W.length, 0, y0), W.at3(W.length, 0, topAt(-46.7) + up2), W.at3(0, 0, yw + up2)], wallE: CrystalPoint[] = [E(S, y0), E(N, y0), E(N, ye), E(S, ye)];
  const seams = (pts: CrystalPoint[]): RoofPart => ({ type: 'scoreLines', faces: [pts], dir: 'courses', pitch: 0.44, width: 0.045, colour: SEAM, out: 0.012 });
  const glow = '#a9b0a6', clear = '#8fa0a2', cols = 8, w = 1.08;
  return [
    { type: 'crystal', colour: METAL, corners: [at3(nw[0], nw[1], y0), at3(nw[0], nw[1], yw), at3(sw[0], sw[1], y0), at3(sw[0], sw[1], topAt(sw[0])), E(N, y0), E(N, ye), E(S, y0), E(S, ye)] },
    kerb(nw, [e0, N], [e0, N + T], [nw[0] + T, N + T]), kerb([e0, N], [e0, S], [e0 - T, S], [e0 - T, N]), kerb(nw, sw, [sw[0] + T, S], [nw[0] + T, N]), kerb(sw, [e0, S], [e0, S - T], [sw[0], S - T]),
    { type: 'crystal', colour: '#d8dad8', corners: rect(-46.4, 29, -36.5, 33.4).flatMap(([a, b]) => [at3(a, b, topAt(a) - 0.1), at3(a, b, topAt(a) + 0.42)]) }, slab(-36, 29.4, -34.2, 32.6, 29.5, 30.3, '#8f9598'),
    seams([...wallN].reverse()), seams([...wallW].reverse()), seams([...wallE].reverse()), seams(wallN), seams(wallW), seams(wallE),
    ...glazing(F, { s0: s(-33.6), s1: F.length + 0.02, y0: 24.95, y1: 26.25 }, 7, 1, '#26282b', clear, { out: 0.06, bar: 0.1 }), ...nearOnly([bar(F, s(-33.6), F.length, 25.25, 25.32, 0.17, '#26282b', 0.05), ...range(13).map((i) => F.solid(box(s(-33.6) + ((i + 0.5) * (F.length - s(-33.6))) / 13, 0.07, 24.95, 26.25), 0.05, 0.17, '#26282b'))]),
    ...range(cols).flatMap((i): RoofPart[] => { const s0 = s(-33.5) + i * w, foot = Math.max(20.75, WE(lean(20.5) - s0 - w, 0) + 0.12); return 24.85 - foot < 0.5 ? [] : [squareWindow(F, s0 + w / 2, foot, w, 24.92 - foot, 1, 1, '#3a3d40', glow, { out: 0.06, bar: 0.08 }), ...nearOnly(range(Math.floor((24.9 - foot) / 1.06)).map((k) => bar(F, s0, s0 + w, 24.88 - (k + 1) * 1.06, 24.95 - (k + 1) * 1.06, 0.16, '#3a3d40', 0.05)))]; }),
    ...glazing(W, { s0: 0.02, s1: 7.4, y0: 24.95, y1: 26.25 }, 4, 1, '#26282b', clear, { out: 0.06, bar: 0.1 }), ...glazing(W, { s0: 3.9, s1: 7.4, y0: 22.1, y1: 24.95 }, 2, 1, '#26282b', clear, { out: 0.06, bar: 0.1 }), ...nearOnly([bar(W, 3.9, 7.4, 23.3, 23.38, 0.16, '#26282b', 0.05), W.solid(box(3.9, 0.1, 22.1, 26.25), 0.05, 0.18, '#26282b')]),
    { type: 'crystal', colour: '#26282b', glass: '#9fb0b3', corners: [[S - 2.6, 25], [S - 0.3, 25], [S - 0.3, 27.2], [S - 2, 27.2]].flatMap(([b, y]) => [E(b!, y!, -0.05), E(b!, y!, 0.07)]), bands: [{ from: E(S - 1.4, 25.1, 0.07), to: E(S - 1.4, 27.1, 0.07), width: 2.2 }] },
    ...nearOnly([[-38.5, 1.7], [-42, 2.6]].map(([a, v]) => F.solid(box(s(a!), v!, 28, 29.1), 0, 0.05, SEAM))),
    { type: 'crystal', colour: '#232528', corners: [[-44.2, 30.6], [-37.4, 30.6], [-33.9, 28.4], [-33.6, 26], [-34.6, 24.1], [-42.2, 24.1]].flatMap(([a, y]) => [shield(a!, y!, 0.02), at3(a!, S - 0.1, y!)]) },
    plate(big, PANEL), plate(small, '#59636c'), { type: 'scoreLines', faces: [onShield(big)], dir: 'courses', pitch: 0.5, width: 0.05, colour: '#2f353c', out: 0.012 }, { type: 'scoreLines', faces: [onShield(big), onShield(small)], dir: 'ribs', pitch: 1, width: 0.05, colour: '#2f353c', out: 0.012 }, { type: 'scoreLines', faces: [onShield(small)], dir: 'courses', pitch: 0.75, width: 0.05, colour: '#3c444b', out: 0.012 },
  ];
};

const ivy = (): RoofPart[] => {
  const green = ['#3f5229', '#48602d', '#354722', '#526833', '#43572a'], edge = ['#636c36', '#5a4631', '#5c6733'], out: RoofPart[] = [];
  const spread = (F: Face, t: (y: number) => number, s0: number, s1: number, y0: number, y1: number, holes: readonly (readonly [number, number, number, number])[], cover: (s: number, y: number) => number): void => {
    range(Math.floor((y1 - y0) / 0.21)).forEach((i) => range(Math.floor((s1 - s0) / 0.22)).forEach((j) => {
      const m = mix(i, j, s0), q = mix(j, i, y0), s = s0 + (j + 0.1 + 0.8 * m) * 0.22, y = y0 + (i + q) * 0.21, c = cover(s, y);
      if (mix(j, i, s0 + y1) > c || holes.some(([p, r, u, v]) => s > p && s < r && y > u && y < v)) return;
      const r = 0.15 + 0.1 * q, turn = m * 6.3, hue = q > 0.45 + c * 0.45 ? edge : green, d = t(y);
      out.push({ type: 'crystal', colour: hue[Math.floor(m * 997) % hue.length]!, corners: [...range(3).map((k) => F.at3(s + r * Math.cos(turn + (k * 2 * Math.PI) / 3), d, y + r * Math.sin(turn + (k * 2 * Math.PI) / 3))), F.at3(s, d + 0.05 + 0.05 * m, y - 0.05)] });
    }));
  };
  const fade = (v: number): number => Math.max(0, Math.min(1, v)), hole = (s: number, w: number, r: readonly [number, number]): [number, number, number, number] => [s - w / 2 - 0.05, s + w / 2 + 0.05, r[0] - 0.05, r[1] + 0.05], base = [BASE.y, BASE.y + BASE.h] as const, deep = (y: number): number => (y < Y.rock ? 0.25 : y < Y.water ? 0.28 : 0.09);
  const S = wall([SOUTH.c - SOUTH.half, SOUTH.low], [SOUTH.c + SOUTH.half, SOUTH.low], [SOUTH.c, 45]), K = EDGES[25]!.F, W = EDGES[23]!.F, N = EDGES[27]!.F, c = SOUTH.half, k = KING.half;
  spread(S, deep, 0, c - 2.6, 0.2, 7.9, [hole(c - 5.35, 2.05, Y.first), hole(c - 5.35, 1.95, base)], (s, y) => fade(1.25 - 0.09 * y - (s < 1.6 ? 0.5 : 0)) * fade((7.9 - y) + 0.2));
  spread(K, deep, k + 3, K.length, 0.2, 8.8, [hole(k + 4.22, 1.39, Y.first), hole(k + 4.22, 1.31, base)], (s, y) => fade((8.6 - y) * 0.6 + 0.2) * 0.92);
  spread(W, deep, 0, W.length, 0.2, 8, [hole(3.3, 1.3, Y.first), hole(3.3, 1.3, base)], (s, y) => fade((8 - 0.55 * Math.max(0, s - 2.5) - y) * 0.8 + 0.1) * 0.92);
  const holes = [4.75, 10.85, 16.95].flatMap((s) => [-0.87, 0.87].flatMap((d) => [hole(s + d, 1.27, Y.first), hole(s + d, 1.27, base)]));
  spread(N, deep, 0.5, 15.2, 1.6, 7.6, holes, (s, y) => fade(0.95 - Math.abs(y - 3.4) * 0.28) * (0.55 + 0.45 * Math.sin(s * 0.9 + 1)));
  const mat = (F: Face, s0: number, s1: number, y1: number): RoofPart[] => [bar(F, s0, s1, 0.3, Math.min(y1, Y.water), 0.255, '#34431f', 0), ...(y1 > Y.water ? [bar(F, s0, s1, Y.water, y1, 0.075, '#34431f', 0)] : [])];
  return nearOnly([...mat(S, 1.7, c - 6.45, 5.6), ...mat(S, c - 4.25, c - 2.85, 6.4), ...mat(K, k + 3, k + 3.4, 6.8), ...mat(K, k + 5, K.length, 7), ...mat(W, 0, 2.5, 6.8), ...mat(W, 4.1, 5.6, 5.8), ...out]);
};

const on = (...points: AB[]): LocalXZ[] => points.map(([a, b]) => ab(a, b));

export default {
  osm: 'w12873543',
  name: 'Lassonde Mining Building',
  style: 'blank', wall: BRICK, roof: SLATE, trim: STONE, glass: GLASS,
  surface: 'brick', mortar: MORTAR,
  wallColours: [
    { parts: on([SOUTH.c, 53], ...treadEnds(FRONT.runs).map(([t0, t1]): AB => [SOUTH.c, FRONT.landing + (t0 + t1) / 2 - 0.12]), [31.5, YARD.c], ...treadEnds(BACK.runs).flatMap(([t0, t1]) => [1, -1].map((k): AB => [33, YARD.c + k * (BACK.half + (t0 + t1) / 2 - 0.12)]))), colour: STEP, minLength: 0.1 },
    { parts: on([-53, KING.c], ...treadEnds(SIDE.runs).map(([t0, t1]): AB => [SIDE.landing - (t0 + t1) / 2 + 0.12, KING.c]), ...SEATS.map(([a0, b0, a1, b1]): AB => [(a0 + a1) / 2, (b0 + b1) / 2])), colour: PALE, minLength: 0.1 },
    { parts: on([PORCH.a + 0.5, 33.7], [PORCH.a - 0.1, 33.7]), colour: GRANITE, minLength: 0.1 }, { parts: on([SIGN.a, 26]), colour: '#dfe6e7', minLength: 0.1 }, 
    { parts: on([-20, 18]), walls: on([-12, LOW.roof.b0], [LOW.roof.a0, 21], [LOW.roof.a1, 21]), colour: '#6b625c' }, { parts: on([-3.5, 22.5]), colour: '#8b8d8c', minLength: 0.1 },
  ],
  roofParts: [...south(), ...sides(), ...court(), ...roofs(), ...ivy(),
    ...collegeStreetGate('east')],
} satisfies BuildingProfile;
