import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import {
  ab, type AB, ATRIUM, BENCHES, BRIDGE, DECK, DECK_N, DRUM, DRUM_TOP, EAST_SLOPE, eastAt, inset, LOBBY, PLANT, railAt, RAMP, RAMP_N, rect, RIM, ROOF, ROOM, side, slopeAt, SOFFIT, SQUARE, STAIR, STAIR_TREADS, STOREY, strip as strap, T, TOP, TOWER, TREADS, UPPER, WEST_EDGE, WEST_SLOPE,
} from './kit/donnelly-plan.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { circle, type Face, loft } from './kit/stonework.ts';

const FRAME = '#bccaca', WHITE = '#dfe5e4', BAR = '#39474a', PALE = '#b9cbcb', MID = '#8fa2a6', GREY = '#61747b', DARK = '#3d5057', CLEAR = '#4f6972', AIRY = '#7b959b', BLIND = '#d6e5e4', HAZE = '#a3b7ba', TOPLIGHT = '#c6d9d9';
const LOUVRE = '#d0d4d2', SOFFITS = '#8f928e', METAL = '#9aa1a1', RIB = '#737b7c', FELT = '#5f6362', TILE = '#d6d9d7', STEEL = '#c3c8c8', FLUE = '#c9cdcd';
const GRANITE = '#b7b2a8', GRANITE2 = '#86837d', PAVE = '#a9a59c', CONCRETE = '#b5b2aa', PLASTER = '#d8d3c6', EARTH = '#626b3d', MOSAIC = '#a5231f', LAMP = '#f3dfae';

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const point = (a: number, b: number, y: number): CrystalPoint => { const p = ab(a, b); return [p[0], y, p[1]]; };
const flat = (ring: readonly AB[]) => ring.map(([a, b]) => ab(a, b));
const block = (a0: number, b0: number, a1: number, b1: number, y: number, height: number, colour: string): RoofPart => ({ type: 'block', outline: flat(rect(a0, b0, a1, b1)), y, height, colour });
const drum = (a: number, b: number, r: number, y0: number, y1: number, colour: string, n = 10): RoofPart => { const c = circle(ab(a, b), r, n); return loft(c, y0, c, y1, colour); };
const shaft = (a: number, b: number, r: number, y0: number, y1: number, colour: string): RoofPart[] => [drum(a, b, r * 0.94, y0, y1 - 0.01, colour, 7), ...nearOnly([drum(a, b, r, y0, y1, colour, 14)])];
const rod = (p: readonly [number, number, number], q: readonly [number, number, number], r: number, colour: string): RoofPart => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = l > 0.01 ? (-(q[1] - p[1]) / l) * r : r, z = l > 0.01 ? ((q[0] - p[0]) / l) * r : 0;
  return { type: 'crystal', colour, corners: [p, q].flatMap(([a, b, y]) => (l > 0.01 ? [[x, z, 0], [-x, -z, 0], [0, 0, r], [0, 0, -r]] : [[x, 0, 0], [-x, 0, 0], [0, r, 0], [0, -r, 0]]).map(([u, v, h]) => point(a + u!, b + v!, y + h!))) };
};
type Span = readonly [s0: number, s1: number, y0: number, y1: number];
const box = ([s0, s1, y0, y1]: Span): [number, number][] => [[s0, y0], [s1, y0], [s1, y1], [s0, y1]];
const sheet = (F: Face, [s0, s1, y0, y1]: Span, t = 0): CrystalPoint[] => [F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)];
const lines = (faces: CrystalPoint[][], dir: 'courses' | 'ribs', pitch: number, width: number, colour: string, out: number, start = 0): RoofPart => ({ type: 'scoreLines', faces, dir, pitch, width, start, out, colour });
const MIDDLE: AB = [50.3, -13];
const EAST = side([TOWER.e, TOWER.s], [TOWER.e, TOWER.n], MIDDLE), WEST = side([TOWER.w, TOWER.nw], [TOWER.w, TOWER.s], MIDDLE);
const SOUTH = side([TOWER.w, TOWER.s], [TOWER.e, TOWER.s], MIDDLE), NORTH_W = side([TOWER.jog, TOWER.nw], [TOWER.w, TOWER.nw], MIDDLE), NORTH_E = side([TOWER.e, TOWER.n], [TOWER.jog, TOWER.n], MIDDLE);


const FACE = 0.05;
type Panes = Map<string, Span[]>;
const put = (panes: Panes, colour: string, ...spans: Span[]): void => { panes.set(colour, [...(panes.get(colour) ?? []), ...spans.filter(([s0, s1, y0, y1]) => s1 - s0 > 0.05 && y1 - y0 > 0.05)]); };
function skin(F: Face, area: Span, panes: Panes, back = -0.3, face = FACE, frame = FRAME): RoofPart[] {
  return [...panes].map(([glass, spans], i): RoofPart => ({
    ...F.solid(box(area), i ? back + 0.04 : back, i ? face - 0.006 : face, frame), glass,
    bands: spans.map(([s0, s1, y0, y1]) => ({ from: F.at3((s0 + s1) / 2, face, y0), to: F.at3((s0 + s1) / 2, face, y1), width: s1 - s0 })),
  }));
}
function runs(codes: string, most: number): { code: string; from: number; to: number }[] {
  const out: { code: string; from: number; to: number }[] = [];
  [...codes].forEach((code, i) => { const last = out.at(-1); if (last && last.code === code && last.to - last.from < most) last.to = i + 1; else out.push({ code, from: i, to: i + 1 }); });
  return out;
}


const BAY = 0.9, COL = (EAST.length - BAY) / 36, LOW = 1.05;
const HUE: Record<string, string> = {
  r: '#b8291d', m: '#701526', o: '#c4651f', b: '#72452a', l: '#9ab81c', g: '#39852b', t: '#1b5b54', u: '#155fa6', n: '#1a2452', p: '#46286a',
};
const TALL = {
  upper: ['DDdlllllllDdDDdDLlhDlLldlhDlLlLLlLLl', 'DDDDlLDdDDlDLlLDdDDdDLllLlLLlDLlDlll', 'LDDDDdDDdDhlLLdLLdDDdLDdDLlDLlLLlLLd', 'DDDDDDCDDDDDhlllLLllLlDDDDlLDdDLlLlD', 'DDDDDhldDDdLLDDLlLllDDllLlDDdDLlDLdD', 'hllDDDDhDDLDDDDDDDDDDDDDDDDDDDDDDDDD'],
  lower: ['LDDDLlDClDDdLLDLLldLldLdLLlLLlLDlLDl', 'DDlLdDDLlDDdLlDDLlLLdDlLDDlLdDDlLLdD', 'LlDDdLDDlLlDDDdLlDLlDDLldDDLLlDdDLlL', 'DDDlLDdDDlLDDLlDDdDLlDDDlLdDDLlDDdLl'],
};
type Strip = readonly (readonly [hue: string, from: number, to: number])[];
const STRIPS: Record<'upper' | 'lower', readonly Strip[]> = {
  upper: [
    [['t', 4.7, 5], ['r', 5.2, 5.8], ['p', 6, 7.2], ['l', 7.3, 8], ['n', 8.1, 8.7], ['u', 8.7, 9.8], ['l', 10, 10.6], ['b', 10.7, 11.1], ['l', 11.5, 13], ['n', 13.1, 13.4], ['r', 13.5, 14], ['o', 21.2, 21.6], ['n', 21.8, 22], ['g', 22.2, 22.5], ['r', 22.6, 23], ['u', 23, 24], ['n', 24.9, 25.1], ['u', 25.4, 26.4], ['r', 27.5, 27.8], ['g', 28, 28.6], ['o', 29, 29.9], ['n', 31.7, 32.8]],
    [['u', 7.9, 8.1], ['r', 8.1, 8.6], ['o', 9, 11], ['n', 12.3, 12.6], ['u', 13.3, 14.9], ['n', 15, 15.6], ['m', 15.9, 16.7], ['l', 17.3, 17.9], ['g', 18, 19], ['u', 19, 19.3], ['u', 33, 34]],
    [['g', 1.5, 2], ['r', 2, 3.1], ['m', 3.1, 3.5], ['t', 3.6, 4.9], ['n', 20, 21], ['m', 26.5, 27], ['l', 27, 27.4], ['o', 27.5, 27.9], ['b', 28, 28.9], ['n', 30, 30.5], ['r', 31, 31.3], ['p', 31.4, 31.7], ['l', 32, 32.6]],
    [['u', 14.5, 15], ['o', 15, 15.9], ['n', 16.1, 16.6], ['t', 16.6, 17], ['o', 17, 17.8], ['l', 18.6, 19], ['t', 19, 20], ['g', 20.4, 20.8], ['l', 21, 22.1], ['b', 22.5, 23], ['t', 23.2, 23.6], ['o', 23.6, 23.9], ['n', 24.4, 25], ['l', 25.4, 26.8], ['o', 27.3, 28.4], ['r', 28.4, 28.7]],
    [['o', 14, 14.4], ['r', 23.3, 24], ['b', 24.2, 25], ['l', 25, 26], ['o', 26.1, 26.6], ['g', 26.6, 26.9], ['n', 27, 27.5], ['u', 27.5, 28], ['l', 29, 29.8], ['m', 30, 30.5], ['r', 32.7, 33], ['l', 33, 34]],
    [['l', 5.3, 6], ['r', 7.1, 7.3], ['u', 8.1, 8.4], ['n', 8.6, 8.9], ['l', 9.1, 9.5], ['o', 10, 11], ['l', 12, 13], ['u', 15.1, 15.4], ['o', 15.6, 15.9], ['r', 16.1, 16.3], ['t', 16.6, 17], ['r', 18.3, 19], ['n', 27.3, 27.7], ['g', 28, 28.4], ['r', 28.5, 28.7], ['r', 29, 29.5], ['g', 30.2, 30.5], ['l', 31, 32], ['m', 32.6, 33.1]],
  ],
  lower: [
    [['g', 3.3, 4], ['l', 4.2, 4.8], ['n', 5, 5.3], ['u', 5.5, 6.1], ['l', 6.2, 6.5], ['l', 21.2, 21.8], ['m', 23.5, 24.2], ['n', 24.9, 25.2], ['l', 25.4, 25.6], ['r', 26, 26.4], ['u', 26.5, 27.1], ['o', 27.5, 28.6], ['r', 28.9, 29.2], ['r', 32.7, 33.3]],
    [['g', 8, 9], ['o', 9.4, 10.2], ['n', 11, 11.4], ['l', 12.2, 13.4], ['r', 13.6, 14], ['g', 18, 18.9], ['u', 20, 21], ['o', 22, 22.6], ['l', 27, 28.2], ['r', 28.4, 28.8]],
    [['r', 4, 4.6], ['l', 6, 7.2], ['o', 12, 12.8], ['u', 13, 14], ['g', 16.6, 17.4], ['l', 24, 25], ['m', 25.4, 26], ['n', 31, 31.6]],
    [['l', 2, 3], ['g', 7.4, 8], ['r', 10, 10.6], ['u', 15, 16], ['o', 19, 20], ['l', 22, 22.8], ['g', 29, 30]],
  ],
};
function eastSkin(tall: readonly string[], strips: readonly Strip[], head: number, rim: number, foot: number): RoofPart[] {
  const panes: Panes = new Map([[BLIND, []]]), at = (i: number): number => BAY + i * COL, L = EAST.length, area: Span = [0, L, foot, rim], floors = tall.map((_, k) => head - 3.3 - LOW - k * STOREY + 0.05);
  tall.forEach((codes, k) => {
    const last = k === tall.length - 1, y1 = k ? floors[k - 1]! : head, y0 = floors[k]! + LOW, sill = y0 + 0.75, half = (y0 + y1) / 2;
    put(panes, DARK, [0.06, BAY - 0.06, y0 + 0.08, y1 - 0.08]);
    for (const { code, from, to } of runs(codes, 3)) {
      const s0 = at(from) + 0.03, s1 = at(to) - 0.03, lower = y0 + 0.08, upper = y1 - 0.08;
      if (code === 'L') put(panes, BLIND, [s0, s1, lower, upper]);
      else if (code === 'l') put(panes, BLIND, [s0, s1, sill, upper]), put(panes, DARK, [s0, s1, lower, sill - 0.05]);
      else if (code === 'h') put(panes, BLIND, [s0, s1, half, upper]), put(panes, DARK, [s0, s1, lower, half]);
      else if (code === 'C') put(panes, HUE[k === 3 ? 'o' : 'm']!, [s0, s1, lower, upper]);
      else put(panes, code === 'D' ? DARK : GREY, [s0, s1, lower, upper]);
    }
    const z0 = last ? foot + 0.12 : floors[k]! + 0.07, z1 = y0 - 0.07, coloured = strips[k]!.map(([hue, a, b]) => [HUE[hue]!, at(a) + 0.02, at(b) - 0.02] as const);
    for (const [colour, s0, s1] of coloured) put(panes, colour, [s0, s1, z0, z1]);
    const cuts = [0.06, ...coloured.flatMap(([, s0, s1]) => [s0 - 0.03, s1 + 0.03]), L - 0.06];
    for (const i of range(cuts.length / 2)) {
      const s0 = cuts[2 * i]!, s1 = cuts[2 * i + 1]!, n = Math.max(1, Math.round((s1 - s0) / 9));
      if (s1 - s0 > 0.2) put(panes, last ? HAZE : i % 3 === 1 ? MID : HAZE, ...range(n).map((j): Span => [s0 + ((s1 - s0) * j) / n, s0 + ((s1 - s0) * (j + 1)) / n, z0, z1]));
    }
  });
  return [
    ...skin(EAST, area, panes),
    lines([sheet(EAST, [BAY - 0.02, L - 0.02, foot, rim])], 'ribs', COL, 0.08, BAR, FACE + 0.062),
    lines([sheet(EAST, [0, L, foot + 0.3, rim])], 'courses', STOREY, 0.13, WHITE, FACE + 0.066, floors[0]!), lines([sheet(EAST, [0, L, foot + 0.3, rim])], 'courses', STOREY, 0.13, WHITE, FACE + 0.066, floors[0]! + LOW),
  ];
}


const LOUVRES = {
  upper: ['XXXXKKPPKKMKPPKP', 'XXXXhhPMKPKKKKPP', 'PMKKMMKKPPPPPPDD', 'PMMKKKKKKPDDXXXX', 'DPKKMKKMKMKKXXXX', 'PMPKPMPPMPKKPPKM'],
  lower: ['PMKPKMPKKKhhhKPh', 'XXKKPMKKPPPMPPPD', 'XXXXXXPPPPPPKDPP', 'XXXXXXKKPMPPMPPM'],
};
const TONE: Record<string, string> = { P: PALE, M: MID, K: GREY, D: CLEAR };
const LCOL = SOUTH.length / 16, SHIFT = 0.55;
interface Glass { from: number; to: number; y0: number; y1: number }
function southSkin(rows: readonly string[], sill: number, rim: number, foot: number, boxes: readonly Glass[]): RoofPart[] {
  const panes: Panes = new Map([[PALE, []]]), hem = foot + 0.65, sills: [Span[], Span[]] = [[], []];
  const clear = (i: number, y: number): boolean => boxes.some((b) => i >= b.from && i < b.to && y > b.y0 && y < b.y1);
  rows.forEach((codes, k) => [...codes].forEach((code, i) => {
    if (code === 'X') return;
    const down = i % 2 ? SHIFT : 0, y0 = Math.max(hem + 0.1, sill - k * STOREY - down), y1 = k && !clear(i, sill - (k - 1) * STOREY - down + 0.2) ? sill - (k - 1) * STOREY - down - 0.12 : k ? boxes.find((b) => i >= b.from && i < b.to)!.y0 - 0.1 : rim - 0.9;
    const s0 = i * LCOL + 0.05, s1 = (i + 1) * LCOL - 0.05, lower = y0 + 0.16;
    if (code === 'h') put(panes, PALE, [s0, s1, y0 + 1.5, y1]), put(panes, CLEAR, [s0, s1, lower, y0 + 1.45]);
    else put(panes, TONE[code]!, [s0, s1, lower, y1]);
    sills[i % 2]!.push([s0 - 0.03, s1 + 0.03, y0 - 0.02, y0 + 0.14]);
  }));
  const bright = boxes.some((b) => b.y1 > rim - 0.5) ? boxes.find((b) => b.y1 > rim - 0.5)!.to : 0;
  put(panes, TOPLIGHT, ...range(4).map((i): Span => { const w = (16 - bright) / 4; return [(bright + i * w) * LCOL + 0.06, (bright + (i + 1) * w) * LCOL - 0.06, rim - 0.84, rim - 0.1]; }));
  const under = boxes.some((b) => b.y0 < foot + 1) ? boxes.find((b) => b.y0 < foot + 1)!.to : 0;
  put(panes, MID, ...range(4).map((i): Span => { const w = (16 - under) / 4; return [(under + i * w) * LCOL + 0.04, (under + (i + 1) * w) * LCOL - 0.04, foot + 0.08, hem]; }));
  const parts = skin(SOUTH, [0, SOUTH.length, foot, rim], panes);
  return [
    ...parts,
    lines(rows.flatMap((codes, k) => runs(codes.replace(/[PMK]/g, 'P'), 16).filter((r) => r.code === 'P').map((r) => sheet(SOUTH, [r.from * LCOL + 0.05, r.to * LCOL - 0.05, Math.max(hem, sill - k * STOREY - SHIFT), k ? sill - (k - 1) * STOREY - SHIFT : rim - 0.9]))), 'courses', 0.31, 0.05, '#7f9092', FACE + 0.062),
    lines(sills.flat().map((s) => sheet(SOUTH, [s[0], s[1], s[2], s[3] + 0.02])), 'ribs', 99, LCOL - 0.06, WHITE, 0.2),
    lines([sheet(SOUTH, [0, SOUTH.length, foot, rim])], 'ribs', LCOL, 0.07, BAR, FACE + 0.066),
  ];
}
function glassBox({ from, to, y0, y1 }: Glass, open = false): RoofPart[] {
  const s0 = from * LCOL, s1 = to * LCOL, n = to - from, bars = range(Math.round((y1 - y0) / STOREY)).flatMap((k) => [y0 + k * STOREY + 1.1, ...(k ? [y0 + k * STOREY] : [])]), t = 0.16;
  const bar = (span: Span, colour: string, out = t): RoofPart => SOUTH.solid(box(span), open ? -0.14 : 0, out, colour);
  const panes: Panes = new Map([[CLEAR, []]]);
  for (const i of range(Math.ceil(n / 2))) [y0, ...bars].forEach((y, j) => put(panes, (i * 2 + j) % 3 === 1 ? AIRY : CLEAR, [s0 + i * 2 * LCOL + 0.08, Math.min(s1, s0 + (i + 1) * 2 * LCOL) - 0.08, y + 0.05, (bars[j] ?? y1) - 0.05]));
  const cells = open ? [] : skin(SOUTH, [s0, s1, y0, y1], panes, -0.05, 0.1);
  return [
    ...cells, ...(open ? (p: RoofPart[]) => p : nearOnly)([bar([s0 - 0.05, s1 + 0.05, y1 - 0.08, y1 + 0.08], WHITE, 0.22), bar([s0 - 0.05, s1 + 0.05, y0 - 0.08, y0 + 0.08], WHITE, 0.22), bar([s1 - 0.08, s1 + 0.08, y0, y1], WHITE, 0.22), bar([s0 - 0.03, s0 + 0.08, y0, y1], WHITE, 0.22)]),
    ...(open ? (p: RoofPart[]) => p : nearOnly)([...range(n - 1).map((i) => bar([s0 + (i + 1) * LCOL - 0.03, s0 + (i + 1) * LCOL + 0.03, y0, y1], BAR)), ...bars.map((y) => bar([s0, s1, y - 0.04, y + 0.04], BAR, t + 0.02))]),
    ...nearOnly(range(Math.round((y1 - y0) / STOREY)).flatMap((k) => { const y = y0 + k * STOREY + 1.1, a = s0 + Math.max(1, Math.floor(n / 3)) * LCOL, b = a + 2 * LCOL; return b < s1 ? [bar([a, b, y + 0.68, y + 0.76], BAR, t + 0.03)] : []; })),
  ];
}
const UP_BOXES: readonly Glass[] = [{ from: 0, to: 4, y0: 49.4, y1: 57.9 }, { from: 12, to: 16, y0: 37.1, y1: 45.4 }], LOW_BOXES: readonly Glass[] = [{ from: 0, to: 2, y0: 19.1, y1: 23.1 }, { from: 0, to: 6, y0: 10.75, y1: 19 }];


const ROOMS: readonly Strip[] = [
  [['#6f9fc4', -27, -20], ['#b8323a', -18.6, -15.3], ['#a9cbb4', -5, 4]], [['#c3cf62', -18.6, -13]], [['#86bd6e', -32, -22], ['#5b94c0', -19, -15]],
  [['#cf6a34', -25.5, -22], ['#c3cf62', -18.6, -13.4]], [['#8fc47c', -18.6, -16], ['#6f9fc4', -5, 4]], [['#b8323a', -18.6, -15], ['#cfd460', -5, 4.5]],
];
const FRIT = ['#8c9fa3', '#b3c3c3', '#657a80', '#9db0b2'] as const;
interface Hung { b0: number; b1: number; y0: number; y1: number; rooms: Strip; stair?: readonly [b0: number, y0: number, b1: number, y1: number] }
const HUNG: readonly Hung[] = [
  { b0: -40.4, b1: -30.8, y0: 49.3, y1: 57.6, rooms: [] },
  { b0: -13, b1: 6.2, y0: 41, y1: 53.4, rooms: [['#d08a5e', -5.4, 4], ['#c6cc7c', -5.4, 4], ['#a9cbb4', -5.4, 4]], stair: [-11, 41.6, 2.4, 49.8] },
  { b0: -34.1, b1: -22.8, y0: 32.4, y1: 41.1, rooms: [['#cdd48a', -32.6, -24], ['#8fb0c6', -33, -27]], stair: [-31.5, 33.6, -25.6, 37.6] },
].map((h) => ({ ...h, rooms: h.rooms as Strip, stair: h.stair as Hung['stair'] }));
function westSkin(): RoofPart[] {
  const panes: Panes = new Map([[FRIT[0], []]]), L = WEST.length, s = (b: number): number => b - TOWER.nw, floors = range(6).map((k) => 53.45 - k * STOREY), n = 36, w = L / n;
  floors.forEach((y0, k) => {
    const y1 = k ? floors[k - 1]! : TOP - 0.25, mid = y0 + 2.55, taken = HUNG.filter((h) => h.y0 < y0 + 1 && h.y1 > y1 - 1).map((h) => [s(h.b0), s(h.b1)] as const);
    const free = (s0: number, s1: number): boolean => !taken.some(([p, q]) => s0 > p - 0.3 && s1 < q + 0.3);
    for (const i of range(9)) if (free(i * 4 * w, (i + 1) * 4 * w)) put(panes, i % 3 === k % 3 ? FRIT[1] : TOPLIGHT, [i * 4 * w + 0.05, (i + 1) * 4 * w - 0.05, mid + 0.05, y1 - 0.1]);
    const walls = ROOMS[k]!.map(([hue, a, b]) => [hue, s(a), s(b)] as const).filter(([, p, q]) => free(p, q)), cuts = [0, ...walls.flatMap(([, p, q]) => [p, q]), L];
    for (const [hue, p, q] of walls) put(panes, hue, [p + 0.03, q - 0.03, y0 + 0.1, mid]);
    for (const i of range(cuts.length / 2)) {
      const p = cuts[2 * i]!, q = cuts[2 * i + 1]!, m = Math.max(1, Math.round((q - p) / (3 * w)));
      for (const j of range(m)) { const c = p + ((q - p) * j) / m, d = p + ((q - p) * (j + 1)) / m; if (free(c, d)) put(panes, FRIT[(j * 3 + i + k * 2) % 4]!, [c + 0.03, d - 0.03, y0 + 0.1, mid]); }
    }
  });
  put(panes, MID, ...range(9).map((i): Span => [i * 4 * w + 0.04, (i + 1) * 4 * w - 0.04, UPPER + 0.1, floors[5]! - 0.12]));
  const face = [sheet(WEST, [0, L, UPPER, TOP])];
  const vents = [[-28.4, 56.1], [-23.4, 56.2], [8, 56.2], [-31.2, 51.9], [-20.4, 51.9], [14.2, 52], [-35, 39.6], [9.7, 39.4], [-20, 43.6], [11.6, 47.7]];
  return [
    ...skin(WEST, [0, L, UPPER, TOP], panes),
    lines(face, 'ribs', w, 0.06, BAR, FACE + 0.062), lines(face, 'courses', STOREY, 0.08, BAR, FACE + 0.066, floors[0]! + 1.05), lines(face, 'courses', STOREY, 0.16, FRAME, FACE + 0.07, floors[0]!),
    ...nearOnly(vents.map(([b, y]): RoofPart => ({ type: 'crystal', colour: WHITE, corners: [[0.08, 0], [0.5, -0.05], [0.08, 0.1], [0.5, 0.05]].flatMap(([t, v]) => [s(b!), s(b!) + w].map((q) => WEST.at3(q, t!, y! + v!))) }))),
    ...HUNG.flatMap(hung),
  ];
}
function hung({ b0, b1, y0, y1, rooms, stair }: Hung): RoofPart[] {
  const out = 2, F = side([TOWER.w - out, b0], [TOWER.w - out, b1], MIDDLE), L = F.length, storeys = Math.round((y1 - y0) / STOREY), h = (y1 - y0 - 0.35) / storeys, n = Math.round(L / COL / 2);
  const panes: Panes = new Map([[CLEAR, []]]), ends: { from: CrystalPoint; to: CrystalPoint; width: number }[] = [];
  for (const k of range(storeys)) {
    const top = y1 - 0.1 - k * h, foot = top - h, room = rooms[k];
    for (const i of range(n)) {
      const p = (i * L) / n + 0.05, q = ((i + 1) * L) / n - 0.05, m = (p + q) / 2 + b0, wall = room && m > room[1] && m < room[2] ? room[0] : null;
      put(panes, (i + k) % 3 ? AIRY : CLEAR, [p, q, wall ? foot + 2.6 : foot + 1.2, top - 0.06]), put(panes, CLEAR, [p, q, foot + 0.06, wall ? foot + 0.5 : foot + 1.12]);
      if (wall) put(panes, wall, [p, q, foot + 0.55, foot + 2.55]);
    }
    for (const b of [b0, b1]) ends.push({ from: point(TOWER.w - out / 2, b, foot + 0.1), to: point(TOWER.w - out / 2, b, top - 0.1), width: out - 0.2 });
  }
  const face = [sheet(F, [0, L, y0, y1])];
  return [
    { type: 'crystal', colour: FRAME, glass: CLEAR, corners: rect(TOWER.w - out + 0.02, b0, TOWER.w + 0.02, b1).flatMap(([a, b]) => [point(a, b, y0), point(a, b, y1)]), bands: ends },
    ...skin(F, [0, L, y0, y1], panes, -0.1, 0.02),
    lines(face, 'ribs', L / Math.round(L / COL), 0.07, BAR, 0.085), lines(face, 'courses', h, 0.1, BAR, 0.09, y1 - 0.1), lines(face, 'courses', h, 0.06, BAR, 0.09, y1 - 0.1 - h + 1.16),
    F.slab(-0.05, L + 0.05, -out, 0.12, y1 - 0.06, 0.14, WHITE), F.slab(-0.05, L + 0.05, -out, 0.08, y0 - 0.06, 0.2, FRAME),
    ...(stair ? [[0, 0.3, WHITE, 0.1], [-0.28, 0.14, '#5b6a6e', 0.09], [1, 0.07, '#e9eeed', 0.09]].map(([lift, deep, colour, t]): RoofPart => { const [p, y, q, v] = stair, u = lift as number; return F.solid([[p - b0, y + u], [q - b0, v + u], [q - b0, v + u + (deep as number)], [p - b0, y + u + (deep as number)]], 0, t as number, colour as string); }) : []),
  ];
}

function lowWest(): RoofPart[] {
  return ([[0, 5.7, 0.2], [51.1, WEST.length, SOFFIT]] as const).flatMap(([s0, s1, foot]) => {
    const panes: Panes = new Map([[FRIT[0], []]]);
    range(4).forEach((k) => [0, 1].forEach((i) => { const y = 23.1 - k * STOREY, m = (s1 - s0) / 2, p = s0 + i * m; put(panes, FRIT[(i + k) % 4]!, [p + 0.05, p + m - 0.05, y + 0.1, y + 2.6]); put(panes, FRIT[1], [p + 0.05, p + m - 0.05, y + 2.7, Math.min(RIM - 0.1, y + STOREY)]); }));
    return [...skin(WEST, [s0, s1, foot, RIM], panes), lines([sheet(WEST, [s0, s1, SOFFIT, RIM])], 'ribs', COL, 0.06, BAR, FACE + 0.062)];
  });
}


function northSkin(): RoofPart[] {
  const w = NORTH_W.length, e = NORTH_E.length, joints = (F: Face, y0: number, y1: number): RoofPart[] => [lines([sheet(F, [0, F.length, y0, y1])], 'ribs', F.length / Math.round(F.length / 1.5), 0.07, BAR, FACE + 0.062), lines([sheet(F, [0, F.length, y0, y1])], 'courses', STOREY, 0.12, FRAME, FACE + 0.066, 0.2)];
  const blank = (y0: number, y1: number): RoofPart[] => {
    const panes: Panes = new Map([[GREY, range(Math.floor((y1 - y0) / STOREY)).flatMap((k): Span[] => range(3).map((i) => [(i * w) / 3 + 0.05, ((i + 1) * w) / 3 - 0.05, y0 + 0.15 + k * STOREY, y0 + (k + 1) * STOREY - 0.05]))]]);
    return [...skin(NORTH_W, [0, w, y0, y1], panes), ...joints(NORTH_W, y0, y1)];
  };
  const strips = (y0: number, y1: number): RoofPart[] => {
    const panes: Panes = new Map([[PALE, []]]);
    for (const k of range(Math.floor((y1 - y0) / STOREY))) { const y = y0 + 0.2 + k * STOREY; for (const i of range(4)) { const p = (i * e) / 4 + 0.05, q = ((i + 1) * e) / 4 - 0.05; put(panes, (i + k) % 3 ? DARK : GREY, [p, q, y + 1.1, y + 3.2]); put(panes, (i + 2 * k) % 5 ? PALE : MID, [p, q, y + 3.3, y + 3.95], [p, q, y + 0.1, y + 1]); } }
    return [...skin(NORTH_E, [0, e, y0, y1], panes), ...joints(NORTH_E, y0, y1)];
  };
  const F = side([LOBBY.e, TOWER.n], [TOWER.jog, TOWER.n], MIDDLE), n = 5, p = F.length / n, foot = skin(F, [0, F.length, 0, SOFFIT], new Map([[GREY, range(n).flatMap((i): Span[] => [[i * p + 0.05, (i + 1) * p - 0.05, i === 3 ? 2.75 : 0.35, 4.9], [i * p + 0.05, (i + 1) * p - 0.05, 5, SOFFIT - 0.1]])]]), -0.05, 0.05, '#6d7a7b');
  return [...blank(UPPER, TOP), ...blank(0, RIM), ...strips(UPPER, TOP), ...strips(SOFFIT, RIM), ...foot,
    ...nearOnly([F.slab(3 * p + 0.05, 4 * p - 0.05, 0, 0.12, 0, 2.6, '#7d8788'), F.slab(3.5 * p - 0.02, 3.5 * p + 0.02, 0.1, 0.17, 0.05, 2.5, BAR), ...[-0.18, 0.12].map((d) => F.slab(3.5 * p + d, 3.5 * p + d + 0.06, 0.1, 0.2, 0.9, 0.35, STEEL))])];
}


function between(): RoofPart[] {
  const h = UPPER - DECK, wide = { w: 40.9, e: 59.9, n: -2.6, s: PLANT.s }, sides = (w: number, e: number, n: number, s: number): Face[] => [side([w, n], [w, s], [50, (n + s) / 2]), side([e, s], [e, n], [50, (n + s) / 2]), side([w, s], [e, s], [50, (n + s) / 2])];
  const slats = (F: Face, out: number): RoofPart => lines([sheet(F, [0, F.length, DECK + 0.1, UPPER - 0.1])], 'courses', 0.46, 0.14, '#878e8e', out);
  const rail = (p: AB, q: AB): RoofPart[] => { const F = side(p, q, MIDDLE), n = Math.max(1, Math.round(F.length / 2.8)); return [F.slab(0, F.length, -0.12, -0.06, 28.55, 0.06, STEEL), ...nearOnly(range(n + 1).map((i) => F.slab(Math.max(0, (i * F.length) / n - 0.03), (i * F.length) / n + 0.03, -0.12, -0.06, RIM, 1, STEEL)))]; };
  return [
    { type: 'block', outline: flat([[TOWER.w, TOWER.nw], [TOWER.jog, TOWER.nw], [TOWER.jog, TOWER.n], [TOWER.e, TOWER.n], [TOWER.e, TOWER.s], [TOWER.w, TOWER.s]]), y: UPPER, height: ROOF - UPPER, colour: SOFFITS },
    ...nearOnly([...range(5).map((i) => block(TOWER.w + 0.1, 9.6 + i * 1.6, TOWER.e - 0.1, 9.68 + i * 1.6, UPPER - 0.05, 0.08, '#6f726f')), ...range(8).map((i) => block(TOWER.w + (i + 0.5) * 2.8, PLANT.s, TOWER.w + (i + 0.5) * 2.8 + 0.08, TOWER.s - 0.1, UPPER - 0.05, 0.08, '#6f726f'))]),
    block(wide.w, wide.n, wide.e, wide.s, DECK - 0.1, h + 0.15, LOUVRE), ...sides(wide.w, wide.e, wide.n, wide.s).map((F) => slats(F, 0.03)), ...sides(PLANT.w, PLANT.e, PLANT.n, wide.n).slice(0, 2).map((F) => slats(F, 0.09)),
    side([PLANT.e, -9], [PLANT.e, -20], MIDDLE).slab(0, 11, -0.05, 0.12, DECK, h, '#6f716d'),
    ...[42.4, 50.2, 58.4].flatMap((a) => [14.8, 9.8].flatMap((b) => shaft(a, b, 0.36, DECK, UPPER, WHITE))),
    block(TOWER.w + 0.3, 8.1, TOWER.e - 0.3, TOWER.s - 0.3, DECK - 0.05, 0.1, PAVE), ...rail([TOWER.w, 7.2], [TOWER.w, TOWER.s]), ...rail([TOWER.w, TOWER.s], [TOWER.e, TOWER.s]), ...rail([TOWER.e, TOWER.s], [TOWER.e, 6]),
    block(TOWER.w - 0.04, -38.3, TOWER.w + 0.3, 7.3, DECK - 0.1, RIM - DECK + 0.1, FRAME),
  ];
}


const backdrop = (F: Face, y0: number, y1: number, rows: number, cols: number, colour: string, glass: string, skip: (i: number, k: number) => boolean = () => false): RoofPart => {
  const h = (y1 - y0) / rows, w = F.length / cols;
  return { ...F.solid(box([0, F.length, y0, y1]), -0.05, 0.06, colour), glass, bands: range(rows).flatMap((k) => range(cols).filter((i) => !skip(i, k)).map((i) => ({ from: F.at3((i + 0.5) * w, 0.06, y0 + k * h + 0.3), to: F.at3((i + 0.5) * w, 0.06, y0 + (k + 1) * h - 0.5), width: w - 0.3 }))) };
};
function cornerRoom(): RoofPart[] {
  const { w, s } = TOWER, B = side([w, ROOM.back], [ROOM.e, ROOM.back], [44, 0]), tree = (a: number, b: number, y: number, k: number): RoofPart[] => [
    drum(a, b, 0.35 * k, y, y + 0.5, '#d9d7cf', 8), drum(a, b, 0.05, y + 0.5, y + 1.6 * k, '#6b5b48', 5),
    ...[[0, 0, 2.2], [0.35, 0.2, 2.9], [-0.25, -0.2, 3.3]].map(([p, q, v]): RoofPart => ({ type: 'crystal', colour: '#4d6440', corners: [[0.75, 0], [0.45, 0.55], [0.45, -0.55]].flatMap(([r, dy]) => circle(ab(a + p! * k, b + q! * k), r! * k, 6).map(([x, z]): CrystalPoint => [x, y + (v! + dy!) * k, z])) })),
  ];
  return [
    block(w, ROOM.back, ROOM.e, s, SOFFIT, 0.62, FRAME), block(w, ROOM.back, ROOM.e, s, ROOM.top - 0.6, DECK - ROOM.top + 0.6, SOFFITS), block(w, ROOM.back, ROOM.e, s - 1.1, 14.7, 0.35, WHITE),
    block(ROOM.e - 0.02, ROOM.back, ROOM.e + 0.02, s - 0.1, SOFFIT, ROOM.top - SOFFIT, PLASTER),
    backdrop(B, 10.72, 19.2, 2, 5, PLASTER, '#8a8f86', (i, k) => (i + k) % 3 === 1), ...nearOnly([...tree(40.6, 15.9, 10.72, 1), ...tree(44.2, 15.6, 10.72, 1.05), ...tree(42.4, 14.6, 15.05, 0.9), rod([w + 0.6, 15, 18.6], [ROOM.e - 0.4, 15, 18.6], 0.3, WHITE), rod([w + 0.6, 14.4, 14.1], [ROOM.e - 0.4, 14.4, 14.1], 0.25, WHITE)]),
  ];
}

const HALF = 5.6, S0 = side([LOBBY.w, LOBBY.s], [LOBBY.e, LOBBY.s], MIDDLE), LBAY = S0.length / 10;
function lobby(): RoofPart[] {
  const { w, e, s, back } = LOBBY, E0 = side([e, s], [e, back], MIDDLE), top = SOFFIT - 0.05, B = side([w, back], [e, back], MIDDLE);
  const bars = (F: Face, ats: readonly number[]): RoofPart[] => [
    ...ats.map((at) => F.solid(box([at - 0.05, at + 0.05, T, top]), -0.26, 0.04, BAR)), F.slab(0, F.length, -0.1, 0.05, HALF - 0.05, 0.1, BAR), F.slab(0, F.length, -0.12, 0.05, T, 0.12, BAR), F.slab(0, F.length, -0.12, 0.05, top - 0.3, 0.3, BAR), F.slab(0, F.length, -0.1, -0.04, T + 1.1, 0.05, BAR),
  ];
  const globes = [[43.2, 12.6, 7.9], [44.1, 11.4, 7.3], [44.8, 12.8, 7], [45.5, 11.9, 7.5], [46.2, 12.9, 7.8], [46.6, 11.2, 7.1], [47.3, 12.2, 8.2], [45, 10.3, 8], [43.8, 10.4, 6.8], [47.8, 13, 7.4], [46.9, 9.9, 7.7]] as const;
  const p0 = LBAY, p1 = 4 * LBAY, d0 = p0 + 0.5, d1 = d0 + 4.8, head = T + 2.5;
  const doors: Panes = new Map([['#5d7370', range(4).map((i): Span => [d0 + 0.08 + i * 1.18, d0 + 1.2 + i * 1.18, T + 0.06, head - 0.05])]]);
  return [
    block(TOWER.w + 0.02, back, TOWER.e - 0.1, 17.02, 0, T, GRANITE), block(TOWER.w, back, TOWER.e, TOWER.s, SOFFIT - 0.07, 0.12, SOFFITS),
    ...bars(S0, range(11).map((i) => i * LBAY)), ...bars(E0, range(7).map((i) => (i * E0.length) / 6)),
    block(TOWER.w + 0.02, back, w, s, T, top - T, '#b9b1a0'),
    backdrop(B, T, top, 2, 9, PLASTER, '#a39a83', (i, k) => (i === 4 && k === 0) || (i + k) % 4 === 3), ...[42.4, 50.2, 58.4].flatMap((a) => [14, 7.6].flatMap((b) => shaft(a, b, 0.36, T, SOFFIT, WHITE))),
    block(50.6, back, e - 0.3, 12.6, HALF - 0.42, 0.42, WHITE), block(50.6, 12.52, e - 0.3, 12.6, HALF, 1, '#8fa3a0'), block(50.25, 5.4, 50.55, 13.2, T, HALF - T + 1, CONCRETE),
    { type: 'crystal', colour: WHITE, corners: [47.9, 50.2].flatMap((a) => [point(a, 13, T), point(a, 12.5, T), point(a, 5.4, HALF - 0.35), point(a, 5.4, HALF), point(a, 12.9, T + 0.2)]) }, block(47.9, back, 50.6, 5.42, HALF - 0.35, 0.35, WHITE),
    block(53, 10.6, 57.4, 11.5, T, 1.1, '#6b5a48'),
    ...nearOnly([...globes.flatMap(([a, b, y]): RoofPart[] => [{ type: 'crystal', colour: LAMP, corners: [[0.24, 0], [0.16, 0.18], [0.16, -0.18]].flatMap(([r, d]) => circle(ab(a, b), r!, 6).map(([x, z]): CrystalPoint => [x, y + d!, z])) }, rod([a, b, y + 0.1], [a, b, top], 0.012, BAR)]),
      ...range(9).map((i) => block(TOWER.w + 0.1 + i * 2.45, back, TOWER.w + 0.18 + i * 2.45, TOWER.s - 0.05, SOFFIT - 0.1, 0.07, '#6f726f')), ...range(7).map((i) => drum(41 + i * 3, 16.6, 0.12, SOFFIT - 0.12, SOFFIT, LAMP, 6))]),
    S0.solid(box([p0 - 0.06, p1 + 0.06, HALF - 0.12, HALF + 0.12]), 0.05, 0.4, WHITE), S0.solid(box([p0 - 0.06, p0 + 0.06, T, HALF]), 0.05, 0.4, WHITE), S0.solid(box([p1 - 0.06, p1 + 0.06, T, HALF]), 0.05, 0.4, WHITE),
    ...skin(S0, [d0, d1 - 0.0, T, head], doors, -0.02, 0.1, BAR), S0.slab(d0 - 0.5, d1 + 0.5, -1.4, 1, head + 0.25, 0.14, '#7f9a96'), S0.slab(d0 - 0.3, d1 + 0.3, 0.02, 0.2, head, 0.16, WHITE),
    ...nearOnly([...[1.05, 1.3, 3.41, 3.66].map((v) => S0.slab(d0 + v - 0.03, d0 + v + 0.03, 0.14, 0.24, T + 0.7, 1.1, STEEL)), ...[p0 + 1.4, p1 - 1.4].map((v) => S0.slab(v - 0.03, v + 0.03, 0.2, 0.26, head + 0.38, HALF - head - 0.4, WHITE)),
      ...lettering(S0, 4.5 * LBAY - textWidth('IG0', 0.36) / 2, 2.85, 0.36, 'IG0', '#eef1f0', { t: 0.02, deep: 0.05, bold: 0.18 }), ...lettering(S0, 4.5 * LBAY - textWidth('COLLEGE STREET', 0.14) / 2, 2.58, 0.14, 'COLLEGE STREET', '#eef1f0', { t: 0.02, deep: 0.05, bold: 0.2 })]),
    S0.slab(4 * LBAY + 0.2, 5 * LBAY - 0.2, -0.06, 0.02, 2.45, 0.9, '#55706d'),
  ];
}

function laneSide(): RoofPart[] {
  const part = (b0: number, b1: number): RoofPart[] => {
    const F = side([LOBBY.e, b0], [LOBBY.e, b1], MIDDLE), n = Math.round(F.length / 3.2), w = F.length / n;
    const panes: Panes = new Map([['#4a6163', range(n).flatMap((i): Span[] => [[i * w + 0.05, (i + 1) * w - 0.05, 0.4, 3.1], [i * w + 0.05, (i + 1) * w - 0.05, HALF + 0.08, SOFFIT - 0.35]])], [MID, range(n).map((i): Span => [i * w + 0.05, (i + 1) * w - 0.05, 3.2, HALF - 0.08])]]);
    return [...skin(F, [0, F.length, 0, SOFFIT], panes, -0.05, 0.05, '#6d7a7b'), lines([sheet(F, [0, F.length, 0.3, SOFFIT])], 'ribs', w / 2, 0.06, BAR, 0.115)];
  };
  const skinFaces = DRUM.slice(1).map((q, i) => { const F = side(DRUM[i + 1]!, DRUM[i]!, [58, -28]); return [F.at3(0, 0, 0.1), F.at3(F.length, 0, 0.1), F.at3(F.length, 0, DRUM_TOP - 0.1), F.at3(0, 0, DRUM_TOP - 0.1)]; });
  return [
    block(LOBBY.e - 0.1, TOWER.n, TOWER.e, LOBBY.back, SOFFIT, DECK - SOFFIT, SOFFITS), ...part(LOBBY.back, -19.8), ...part(-35.8, TOWER.n),
    lines(skinFaces, 'courses', 0.42, 0.07, '#7f1712', 0.08, 0.2), lines(skinFaces, 'courses', 1.26, 0.08, '#c8463a', 0.085, 0.4),
    { type: 'block', outline: flat(inset(DRUM, -0.1)), y: DRUM_TOP - 0.02, height: 0.22, colour: '#8c908f' },
  ];
}


function atrium(): RoofPart[] {
  const { w, n, s } = ATRIUM, L = s - n, bays = 28, knee = [35.9, 22.2] as const, brow = [36.9, 26.95] as const, end = TOWER.w - 0.05, at = (i: number): number => n + (i * L) / bays;
  const strip = (p: readonly [number, number], q: readonly [number, number], lift: number): CrystalPoint[] => { const c = [point(p[0], n, p[1]), point(p[0], s, p[1]), point(q[0], s, q[1]), point(q[0], n, q[1])] as const; return c.map((v): CrystalPoint => [v[0], v[1] + lift, v[2]]); };
  const hues = ['#94abb0', '#a7babb', '#86a0a7'], wall = (hue: number) => range(bays / 2).filter((i) => i % 3 === hue).map((i) => ({ from: point(knee[0] + 0.02, at(2 * i + 1), knee[1] + 0.12), to: point(brow[0] - 0.02, at(2 * i + 1), brow[1] - 0.1), width: (2 * L) / bays - 0.1 }));
  const upper = (inner: number): CrystalPoint[] => [n + inner, s - inner].flatMap((b) => [point(knee[0] + inner, b, knee[1] - 0.1), point(brow[0] + inner, b, brow[1] - inner), point(end, b, 27.2 - inner), point(end, b, knee[1] - 0.1)]);
  const ends = [n, s].map((b) => ({ from: point(37.9, b, knee[1] + 0.2), to: point(37.9, b, 26.8), width: 2.2 }));
  return [
    { type: 'crystal', colour: WHITE, glass: '#9db4b8', corners: [n, s].flatMap((b) => [point(w, b, 19.8), point(w, b, 20.4), point(...([knee[0], b, knee[1]] as const)), point(end, b, knee[1]), point(end, b, 19.8)]),
      bands: range(bays).map((i) => ({ from: point(w + 0.15, at(i + 0.5), 20.5), to: point(knee[0] - 0.08, at(i + 0.5), knee[1]), width: L / bays - 0.12 })) },
    { type: 'crystal', colour: WHITE, glass: hues[0]!, corners: upper(0), bands: [...wall(0), ...ends, ...range(7).map((i) => ({ from: point(brow[0] + 0.15, at(4 * i + 2), 27), to: point(end - 0.1, at(4 * i + 2), 27.2), width: (4 * L) / bays - 0.2 }))] },
    ...[1, 2].map((h): RoofPart => ({ type: 'crystal', colour: WHITE, glass: hues[h]!, corners: upper(0.004), bands: wall(h) })),
    lines([strip(knee, brow, 0)], 'ribs', L / bays, 0.09, WHITE, 0.066), lines([strip(knee, brow, 0)], 'courses', 1.45, 0.07, '#7d9093', 0.07, 24.1),
  ];
}
function bridge(): RoofPart[] {
  const { w, e, n, floor, top } = BRIDGE, L = TOWER.nw - n, mid = (w + e) / 2, sides = [side([e, TOWER.nw], [e, n], [42, -50]), side([w, n], [w, TOWER.nw], [42, -50])];
  return [
    { type: 'skybridge', from: ab(mid, TOWER.nw + 0.2), to: ab(mid, n), width: e - w, y: floor, height: top - floor, sill: 0.55, band: top - floor - 0.8, glass: '#7d9f98', colour: FRAME },
    lines(sides.map((F) => sheet(F, [0, L, floor + 0.3, top - 0.1])), 'ribs', L / 8, 0.09, WHITE, 0.03), lines(sides.map((F) => sheet(F, [0, L, floor + 0.5, top - 0.2])), 'courses', 99, 0.07, WHITE, 0.03, floor + 1.6),
  ];
}


const HOUSE: readonly AB[] = [
  ...range(9).map((i): AB => { const q = Math.PI + (Math.PI * i) / 8; return [49 + 7.1 * Math.cos(q), -35 + 5.6 * Math.sin(q)]; }), [56.1, -14.5], [56.6, -12], [57.6, -10], [58.6, -8], [59.1, -5.5],
  ...range(11).map((i): AB => { const q = (Math.PI * i) / 10; return [50.5 + 8.6 * Math.cos(q), 6.8 + 6.6 * Math.sin(q)]; })];
const HOUSE_TOP = 63.5, PENT = { a0: 44.2, b0: -38.6, a1: 51.8, b1: -4, top: 66.8 } as const;
function roof(): RoofPart[] {
  const y = ROOF, faces = HOUSE.map((p, i) => { const F = side(p, HOUSE[(i + 1) % HOUSE.length]!, [50, -13]); return { F, pts: [F.at3(F.length, 0, y), F.at3(0, 0, y), F.at3(0, 0, HOUSE_TOP), F.at3(F.length, 0, HOUSE_TOP)] }; });
  const P = PENT, W = side([P.a0, P.b0], [P.a0, P.b1], MIDDLE), sides = [W, side([P.a1, P.b1], [P.a1, P.b0], MIDDLE), side([P.a0, P.b1], [P.a1, P.b1], MIDDLE)], grid = sides.map((F) => sheet(F, [0, F.length, HOUSE_TOP, P.top]));
  const flue = (b: number, duct: boolean): RoofPart[] => {
    const a = 58.6, r = 0.55;
    return [...shaft(a, b, r, y, 67.1, FLUE), ...nearOnly([59.6, 61.2, 63.4, 65.4, 66.9].map((v) => drum(a, b, r + 0.05, v, v + 0.12, '#a4a9a9', 12))),
      ...(duct ? [block(a - 0.6, b + 1.4, a + 0.5, b + 7, y + 1.1, 1, FLUE), { type: 'crystal', colour: FLUE, corners: [a - 0.5, a + 0.4].flatMap((v) => [point(v, b + 1.5, y + 1.1), point(v, b + 1.5, y + 2.1), point(v, b, y + 2.9), point(v, b, y + 4)]) } satisfies RoofPart, ...nearOnly([b + 2, b + 6].map((v) => block(a - 0.5, v, a + 0.4, v + 0.1, y, 1.1, '#6d7374')))] : [])];
  };
  const cowl = (a: number, b: number, r: number, y0: number, h: number): RoofPart[] => nearOnly([drum(a, b, r, y0, y0 + h, FLUE, 12)]);
  const mast = (a: number, b: number, h: number, c = '#5b5f60'): RoofPart[] => nearOnly([drum(a, b, 0.09, HOUSE_TOP, HOUSE_TOP + h, c, 5)]);
  const edge = (p: AB, q: AB): RoofPart[] => { const F = side(p, q, MIDDLE), n = Math.round(F.length / 3); return [F.slab(0, F.length, -0.5, -0.45, TOP + 0.75, 0.05, STEEL), F.slab(0, F.length, -0.5, -0.45, TOP + 0.3, 0.05, STEEL), ...range(n + 1).map((i) => F.slab((i * F.length) / n - 0.025, (i * F.length) / n + 0.025, -0.5, -0.45, ROOF, TOP - ROOF + 0.8, STEEL))]; };
  return [
    { type: 'block', outline: flat(rect(TOWER.w + 0.3, TOWER.n + 0.3, TOWER.e - 0.3, TOWER.s - 0.3)), y: y - 0.05, height: 0.1, colour: FELT }, block(TOWER.w + 0.3, TOWER.nw + 0.3, TOWER.jog - 0.3, TOWER.n + 0.3, y - 0.05, 0.1, FELT),
    { type: 'block', outline: flat(HOUSE), y, height: HOUSE_TOP - y, colour: METAL }, { type: 'block', outline: flat(inset(HOUSE, 0.35)), y: HOUSE_TOP - 0.05, height: 0.1, colour: FELT },
    lines(faces.map(({ pts }) => pts), 'ribs', 0.42, 0.17, RIB, 0.03),
    block(P.a0, P.b0, P.a1, P.b1, HOUSE_TOP, P.top - HOUSE_TOP, TILE), lines(grid, 'courses', 1.1, 0.06, '#9ea4a4', 0.025, HOUSE_TOP), lines(grid, 'ribs', 1.2, 0.06, '#9ea4a4', 0.025),
    ...nearOnly(range(5).map((i) => W.slab(14.3 + i * 2.2, 16.3 + i * 2.2, -0.02, 0.08, HOUSE_TOP + 0.6, 1.5, '#a7adad'))), block(P.a0 - 0.08, P.b0 - 0.08, P.a1 + 0.08, P.b1 + 0.08, P.top, 0.1, STEEL),
    ...flue(-16, false), ...flue(-25, true), ...flue(-34.2, true),
    block(43.4, -37, 44.3, -36, HOUSE_TOP, 4.2, FLUE), block(43.4, -37, 46, -36, P.top + 0.2, 1, FLUE), ...cowl(44.9, -33.6, 0.65, P.top, 1.3), block(43.3, -34.2, 44.9, -33, P.top - 0.4, 1.2, FLUE),
    ...cowl(50, 1, 1, HOUSE_TOP, 0.9), ...cowl(52.5, 6.4, 1.35, HOUSE_TOP, 1.1), ...cowl(46.4, 7, 0.7, HOUSE_TOP, 0.8), ...mast(47, -1.6, 1.6), ...mast(48.4, 9.2, 2.2, '#7b3b30'), ...mast(56.4, 1.4, 2.6, '#7b3b30'), ...mast(54.4, -9, 1.6), ...mast(53.4, -6.6, 1.6),
    ...nearOnly([drum(47.4, -26.6, 0.06, P.top, P.top + 2.4, WHITE, 5), drum(47.4, -22.6, 0.06, P.top, P.top + 2.4, WHITE, 5), rod([47.4, -26.6, P.top + 1.1], [47.4, -22.6, P.top + 1.1], 0.03, WHITE)]),
    ...([[43.2, 10.6], [50.6, 13.5], [57.4, 11]] as const).flatMap(([a, b]) => [block(a - 0.16, b, a + 0.16, b + 0.22, HOUSE_TOP - 0.9, 2, WHITE), ...nearOnly([block(a - 0.5, b - 0.1, a - 0.3, b + 0.12, HOUSE_TOP - 0.7, 1.2, '#4f5455'), block(a + 0.3, b - 0.1, a + 0.5, b + 0.12, HOUSE_TOP - 0.7, 1.2, WHITE)])]),
    ...nearOnly([...edge([TOWER.w, TOWER.nw], [TOWER.w, TOWER.s]), ...edge([TOWER.e, TOWER.s], [TOWER.e, TOWER.n]), ...edge([TOWER.w, TOWER.s], [TOWER.e, TOWER.s])]),
  ];
}


function square(): RoofPart[] {
  const fall = (b: number): number => slopeAt((b - RAMP.b0) / (RAMP.b1 - RAMP.b0)), end = RAMP.b0 + 0.9 * (RAMP.b1 - RAMP.b0);
  const hull = (colour: string, tops: readonly (readonly [number, number, number])[], feet: readonly AB[]): RoofPart => ({ type: 'crystal', colour, corners: [...tops.flatMap(([a, b, y]) => [point(a, b, y), point(a, b, 0)]), ...feet.map(([a, b]) => point(a, b, 0))] });
  const cuts = [RAMP.b0, 31.19, 35.57, 37.76, 42.14, end, RAMP.b1];
  const bench = (p: AB, q: AB, y: number): RoofPart[] => [{ type: 'block', outline: flat(strap(p, q, 0.24)), y: 0, height: y + 0.4, colour: GRANITE2 }, { type: 'block', outline: flat(strap(p, q, 0.3)), y: y + 0.4, height: 0.09, colour: GRANITE }];
  const height = (b: number): number => (b <= RAMP.b0 ? T : fall(b)), posts = range(14).map((i) => 31.2 + i * 1.58), line = posts.map((b): AB => [railAt(b), b]);
  return [
    { type: 'block', outline: flat(SQUARE), y: 0, height: T, colour: GRANITE },
    ...TREADS.map(({ b, end, top }, i): RoofPart => ({ type: 'block', outline: flat([[WEST_EDGE, b - 0.02], [railAt(b), b - 0.02], [railAt(end), end], [WEST_EDGE, end]]), y: 0, height: top, colour: i === 2 ? GRANITE : i % 2 ? GRANITE2 : PAVE })),
    ...cuts.slice(1).map((b1, i): RoofPart => { const b0 = cuts[i]!; return { type: 'crystal', colour: PAVE, corners: [b0, b1].flatMap((b) => [railAt(b), eastAt(b)].flatMap((a) => [point(a, b, 0), point(a, b, fall(b))])) }; }),
    ...[EAST_SLOPE, WEST_SLOPE].flatMap(({ a0, a1, b0, b1 }): RoofPart[] => { const m = a0 + 0.9 * (a1 - a0), lip = a1 + Math.sign(a1 - a0) * 0.6;
      return [{ type: 'crystal', colour: PAVE, corners: [b0, b1].flatMap((b) => [point(a0, b, 0), point(a0, b, T), point(m, b, 0), point(m, b, 0.12)]) }, block(Math.min(m, a1), b0, Math.max(m, a1), b1, 0, 0.12, PAVE),
        ...nearOnly([{ type: 'crystal', colour: PAVE, corners: [b0, b1].flatMap((b) => [point(a1, b, 0), point(a1, b, 0.115), point(lip, b, 0), point(lip, b, 0.015)]) }])]; }),
    ...nearOnly([hull(PAVE, [[railAt(RAMP.b1), RAMP.b1, 0.115], [eastAt(RAMP.b1), RAMP.b1, 0.115]], [[railAt(RAMP.b1), RAMP.b1 + 0.9], [eastAt(RAMP.b1), RAMP.b1 + 0.9]])]),
    hull(EARTH, [[57.52, 27.05, 1.12], [58.5, 26.02, 1.12], [58.02, 31.19, 1], [61.62, 37.76, 0.66]], [[65.2, 26.02], [64.3, 37.8]]), hull(EARTH, [[61.62, 37.76, 0.66], [60.72, 43, 0.4], [59.4, 50.8, 0.1]], [[63.6, 37.8], [61.6, 49.5]]),
    hull(EARTH, [[42.58, 20.85, 1.12], [44.98, 26, 1.12], [44.98, 31.7, 1.12]], [[38.6, 20.85], [42.3, 32]]), hull(EARTH, [[44.98, 31.72, 1.05], [44.98, 34.7, 0.78], [44.98, 43.4, 0.74], [44.98, 50.8, 0.04]], [[42.3, 32], [42.4, 45], [43.8, 51]]),
    ...line.slice(1).map((q, i) => rod([line[i]![0], line[i]![1], height(line[i]![1]) + 0.95], [q[0], q[1], height(q[1]) + 0.95], 0.035, STEEL)),
    ...nearOnly([...line.slice(1).map((q, i) => rod([line[i]![0], line[i]![1], height(line[i]![1]) + 0.5], [q[0], q[1], height(q[1]) + 0.5], 0.022, STEEL)), ...line.map(([a, b]) => drum(a, b, 0.035, height(b) - 0.1, height(b) + 0.95, STEEL, 6))]),
    ...BENCHES.flatMap(({ p, q, y }) => bench(p, q, y)),
  ];
}


function northStair(): RoofPart[] {
  const { a, b0, b1 } = STAIR, D = DECK_N, R = RAMP_N, treads = STAIR_TREADS, wide = treads[STAIR.wide]!, last = treads.at(-1)!, tone = '#b4c4c0', STRING = '#8b9696';
  const nose: readonly (readonly [number, number])[] = [[a, STAIR.rise], [wide.a0, wide.top], [wide.a1, wide.top], [last.a1, D.top], [D.a1 - 0.05, D.top]];
  const rail = (b: number, h: number, r: number): RoofPart[] => nose.slice(1).map(([a1, y1], i) => rod([nose[i]![0], b, nose[i]![1] + h], [a1, b, y1 + h], r, STEEL));
  const beam = (i: number): RoofPart => { const [[p, y], [q, v]] = [nose[i]!, nose[i + 1]!]; return { type: 'crystal', colour: STRING, corners: [-49.75, -48.55].flatMap((b) => [point(p, b, Math.max(0, y - 0.55)), point(p, b, Math.max(0.03, y - 0.27)), point(q, b, v - 0.55), point(q, b, v - 0.27)]) }; };
  const door = side([43.75, TOWER.nw], [41.75, TOWER.nw], MIDDLE), low = side([45.6, TOWER.nw], [44.4, TOWER.nw], MIDDLE), n = nose.flatMap(([p, y], i) => { const next = nose[i + 1]; if (!next) return [[p, y] as const]; const k = Math.max(1, Math.round((next[0] - p) / 1.15)); return range(k).map((j) => [p + ((next[0] - p) * j) / k, y + ((next[1] - y) * j) / k] as const); });
  return [
    ...treads.map(({ a0, a1, top }): RoofPart => block(a0, b0, a1 + 0.03, b1, Math.max(0, top - 0.24), Math.min(0.24, top), tone)), beam(0), beam(1), beam(2),
    block(D.a0, b0, D.a1, b1, D.top - 0.3, 0.3, tone), block(D.a0, b1, D.a1, D.b1, D.top - 0.3, 0.3, tone),
    ...shaft((wide.a0 + wide.a1) / 2, -49.15, 0.32, 0, wide.top - 0.24, CONCRETE), ...shaft(D.a1 - 0.35, b0 + 0.4, 0.2, 0, D.top - 0.3, CONCRETE), ...shaft(D.a0 + 0.35, -46.2, 0.2, 0, D.top - 0.3, CONCRETE),
    ...[b0 + 0.06, b1 - 0.06].flatMap((b, i) => rail(b, 1.02, 0.03).slice(0, i ? 3 : 4)), rod([D.a1 - 0.06, b0, D.top + 1.02], [D.a1 - 0.06, D.b1, D.top + 1.02], 0.03, STEEL), rod([D.a0 + 0.06, b1, D.top + 1.02], [D.a0 + 0.06, D.b1, D.top + 1.02], 0.03, STEEL),
    ...nearOnly([
      ...[b0 + 0.06, b1 - 0.06].flatMap((b, i) => [0.18, 0.46, 0.74].flatMap((h) => rail(b, h, 0.015).slice(0, i ? 3 : 4))), ...[b0 + 0.06, b1 - 0.06].flatMap((b, i) => n.filter(([p]) => !i || p < D.a0).map(([p, y]) => drum(p, b, 0.028, y - 0.1, y + 1.02, STEEL, 5))),
      ...[D.a0 + 0.06, D.a1 - 0.06].flatMap((p) => [...range(4).map((i) => drum(p, b1 + 0.2 + i * 1.2, 0.028, D.top, D.top + 1.02, STEEL, 5)), ...[0.18, 0.46, 0.74].map((h) => rod([p, b1, D.top + h], [p, D.b1, D.top + h], 0.015, STEEL))]),
    ]),
    ...skin(door, [0, 2, D.top, D.top + 2.6], new Map([[CLEAR, [[0.08, 0.96, D.top + 0.08, D.top + 2.2], [1.04, 1.92, D.top + 0.08, D.top + 2.2], [0.08, 1.92, D.top + 2.28, D.top + 2.54]]]]), 0, 0.16, STEEL), door.slab(-0.2, 2.2, 0, 1.3, D.top + 2.7, 0.12, '#7f9a96'),
    low.slab(0, 1.2, 0, 0.14, R.top, 2.2, WHITE), ...nearOnly([low.slab(0.12, 0.2, 0.1, 0.2, R.top + 0.95, 0.2, STEEL)]),
    block(R.a0, R.b0, R.end, TOWER.nw - 0.06, 0, R.top, CONCRETE), { type: 'crystal', colour: CONCRETE, corners: [R.b0, R.b1].flatMap((b) => [point(R.a0, b, 0), point(R.a0, b, R.top), point(R.a1 + 0.4, b, 0), point(R.a1 + 0.4, b, 0.115)]) },
    ...nearOnly([{ type: 'crystal', colour: CONCRETE, corners: [R.b0, R.b1].flatMap((b) => [point(R.a1 + 0.4, b, 0), point(R.a1 + 0.4, b, 0.115), point(R.a1 - 0.3, b, 0), point(R.a1 - 0.3, b, 0.015)]) }]),
    rod([R.a1 + 0.4, R.b0 + 0.08, 1.05], [R.a0, R.b0 + 0.08, R.top + 0.95], 0.03, STEEL), rod([R.a0, R.b0 + 0.08, R.top + 0.95], [R.end - 0.08, R.b0 + 0.08, R.top + 0.95], 0.03, STEEL), rod([R.end - 0.08, R.b0 + 0.08, R.top + 0.95], [R.end - 0.08, TOWER.nw, R.top + 0.95], 0.03, STEEL),
    ...nearOnly([...range(6).map((i) => { const p = R.a1 + 0.4 + (i * (R.a0 - R.a1 - 0.4)) / 5; return drum(p, R.b0 + 0.08, 0.03, 0, 1.05 + i * 0.08, STEEL, 5); }), ...range(7).map((i) => drum(R.end - 0.08, R.b0 + 0.08 + i * 1.4, 0.03, R.top, R.top + 0.95, STEEL, 5)), rod([R.a1 + 0.4, R.b0 + 0.08, 0.6], [R.a0, R.b0 + 0.08, R.top + 0.5], 0.02, STEEL)]),
  ];
}

export default {
  osm: 'w12873396',
  name: 'Donnelly Centre for Cellular and Biomolecular Research',
  wall: LOUVRE,
  roof: FELT,
  trim: STEEL,
  glass: CLEAR,
  style: 'blank',
  wallColours: [{ parts: [ab(64, -28)], colour: MOSAIC, minLength: 0.5 }],
  roofParts: [
    ...eastSkin(TALL.upper, STRIPS.upper, 57.7, TOP, UPPER), ...eastSkin(TALL.lower, STRIPS.lower, 27.35, RIM, SOFFIT),
    ...southSkin(LOUVRES.upper, 53.72, TOP, UPPER, UP_BOXES), ...UP_BOXES.flatMap((b) => glassBox(b)),
    ...westSkin(), ...lowWest(), ...northSkin(), ...between(), ...lobby(), ...laneSide(), ...atrium(), ...bridge(), ...roof(), ...square(), ...northStair(),
    ...southLow(),
  ],
} satisfies BuildingProfile;

function southLow(): RoofPart[] {
  const all = southSkin(LOUVRES.lower, 23.23, RIM, SOFFIT, LOW_BOXES), s = 6 * LCOL;
  const cut = all.flatMap((p): RoofPart[] => {
    if (p.type !== 'crystal') return [p];
    const lower = (p.bands ?? []).filter(({ from }) => from[1] < 19), upper = (p.bands ?? []).filter(({ from }) => from[1] >= 19), t = p === all[0] ? [-0.3, FACE] : [-0.26, FACE - 0.006];
    const piece = (area: Span, bands: typeof lower): RoofPart[] => (bands.length || p === all[0] ? [{ ...p, corners: t.flatMap((v) => box(area).map(([q, y]) => SOUTH.at3(q, v, y))), bands }] : []);
    return [...piece([s, SOUTH.length, SOFFIT, RIM], [...lower, ...upper.filter(({ from }) => along(from) > s)]), ...piece([0, s, 19, RIM], upper.filter(({ from }) => along(from) <= s))];
  });
  return [...cut, ...glassBox(LOW_BOXES[0]!), ...glassBox(LOW_BOXES[1]!, true), ...cornerRoom()];
}
function along(p: CrystalPoint): number { const o = SOUTH.at3(0, 0, 0), q = SOUTH.at3(1, 0, 0); return (p[0] - o[0]) * (q[0] - o[0]) + (p[2] - o[2]) * (q[2] - o[2]); }
