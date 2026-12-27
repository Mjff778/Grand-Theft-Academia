import type { BuildingProfile, DoorSpec, RoofPart } from '../appearance/profile.ts';
import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import { nearOnly } from './kit/near-only.ts';
import { circle, face, type Face } from './kit/stonework.ts';
import {
  ab, BACK, BOX, CORE, CORNER, COURTS, DRIVE, GARAGE, GARDEN, GROUND, LOW, NORTH, rect, SLAB, STRIP, TERRACE, TOWER, wall, YARD, type AB,
} from './kit/rotman-95-st-george-street-plan.ts';

const SKY = '#9db0bb', SLATE = '#64727e', DUSK = '#55626e';
const PALE = '#a3b3bb', PALEDARK = '#7f909b';
const MULLION = '#2b3137', SOFFIT = '#25272a', LAMP = '#f2dcae';
const DARK = '#1d2427', FRAME = '#16191b';
const CLEAR = '#39403d', BLUEMETAL = '#4e5564', BLUELIGHT = '#5a6272', RIBBED = '#74787c';
const METAL = '#60636b', PANE = '#38434d', FIELD = '#8b9ea2', FASCIA = '#44474b', FASCIATOP = '#6b7072', BLACK = '#2a2c30', JOINT = '#17181a';
const CEILING = '#62656b', WHITE = '#dfe0dc', GREEN = '#6f7c46', DECK = '#9a8f82', STONE = '#33373a', CONCRETE = '#a9a59b', PURPLE = '#5a536d', HEDGE = '#4e6a35', STEEL = '#c3c6c7';

type Solid = RoofPart & { type: 'crystal' };
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const inner = (p: AB, q: AB): AB => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(p[0] + q[0]) / 2 + (3 * (q[1] - p[1])) / l, (p[1] + q[1]) / 2 - (3 * (q[0] - p[0])) / l]; };
const frame = (p: AB, q: AB): Face => wall(p, q, inner(p, q));
const free = (p: AB, q: AB): Face => face(ab(...p), ab(...q), ab(...inner(p, q)));
const p3 = (a: number, b: number, y: number): CrystalPoint => { const p = ab(a, b); return [p[0], y, p[1]]; };
const block = (pts: readonly AB[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: pts.map(([a, b]) => ab(a, b)), y: +y0.toFixed(3), height: +(y1 - y0).toFixed(3), colour });
const box = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => block(rect(a0, b0, a1, b1), y0, y1, colour);
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, t0 = -0.05): Solid => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, out, colour);
const field = (F: Face, s0: number, s1: number, y0: number, y1: number, t = 0): CrystalPoint[] => [F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)];
const lines = (dir: 'courses' | 'ribs', pitch: number, width: number, colour: string, faces: CrystalPoint[][], more: { start?: number; out?: number } = {}): RoofPart => ({ type: 'scoreLines', dir, pitch, width, colour, faces, out: 0.08, ...more });

const win = (F: Face, s0: number, s1: number, y0: number, y1: number, glass?: string, lights?: readonly number[]): StripWindow => ({ left: F.at(s0, 0), right: F.at(s1, 0), y: +y0.toFixed(3), height: +(y1 - y0).toFixed(3), ...(glass ? { glass } : {}), ...(lights ? { lights } : {}) });
const panes = (windows: StripWindow[], glass: string, colour: string, o: { bar?: number; deep?: number; out?: number } = {}): RoofPart => ({ type: 'stripWindows', windows, glass, colour, bar: 0.06, deep: 0.07, out: 0.03, ...o });
const curtain = (F: Face, s0: number, s1: number, ys: readonly number[], n: number, glass: string, colour = FRAME, o: { bar?: number; deep?: number; out?: number; spandrel?: string } = {}): RoofPart =>
  panes(ys.slice(1).flatMap((y1, i) => { const k = Math.max(1, Math.round(n / 3)), w = (s1 - s0) / n; return range(k).map((c) => { const p = Math.round((c * n) / k), q = Math.round(((c + 1) * n) / k); return win(F, s0 + p * w, s0 + q * w, ys[i]!, y1, o.spandrel && y1 - ys[i]! < 1.3 ? o.spandrel : undefined, Array.from({ length: q - p }, () => 1)); }); }), glass, colour, o);
const BAY = 3.02, KIND = { wide: [0, 1.06], slim: [1.59, 2.03], big: [2.03, 3.02] } as const;
const at = (k: keyof typeof KIND, from: number, s0: number, s1: number): [number, number][] => range(Math.max(0, Math.ceil((s1 - from) / BAY) + 1))
  .map((i): [number, number] => [Math.max(s0, from + i * BAY + KIND[k][0]), Math.min(s1, from + i * BAY + KIND[k][1])]).filter(([p, q]) => q - p > 0.12);

const ST = TOWER.storeys;
function towerFace(F: Face, from: number, s0: number, s1: number, storeys: readonly number[], clear?: readonly [s: number, storey: number]): RoofPart[] {
  const base: StripWindow[] = [], dark: StripWindow[] = [];
  for (const i of storeys) {
    const y0 = ST[i]! + 0.05, y1 = ST[i + 1]! - 0.05, cut = clear && i >= clear[1] ? clear[0] : s1;
    for (const p of range(Math.ceil((cut - from) / BAY)).map((k) => from + k * BAY)) if (Math.min(cut, p + BAY) - Math.max(s0, p) > 0.1) base.push(win(F, Math.max(s0, p), Math.min(cut, p + BAY), y0, y1));
    if (cut < s1) base.push(win(F, cut, s1, y0, y1, PALE, [1, 1, 1, 1]));
    for (const [p, q] of at('wide', from, s0, s1)) dark.push(win(F, p, q, y0, y1, p > cut - 0.1 ? PALEDARK : SLATE));
    for (const [p, q] of at('slim', from, s0, s1)) dark.push(win(F, p, q, y0, y1, p > cut - 0.1 ? PALEDARK : DUSK));
  }
  return [panes(base, SKY, MULLION, { bar: 0.05, deep: 0.04 }), panes(dark, SLATE, MULLION, { bar: 0.05, deep: 0.07, out: 0.045 })];
}
const open = (F: Face, s: number, y0: number, y1: number, w = 0.42): RoofPart => ({ type: 'crystal', colour: '#1c2024', glass: SKY, corners: [s - w / 2, s + w / 2].flatMap((x) => [F.at3(x, 0.05, y1), F.at3(x, 0.1, y1), F.at3(x, 0.42, y0), F.at3(x, 0.36, y0)]), bands: [{ from: F.at3(s, 0.1, y1 - 0.05), to: F.at3(s, 0.42, y0 + 0.05), width: w - 0.08 }] });

const T = TOWER, C = COURTS;
const [TW, TS, TE, TN] = [free([T.w, T.n], [T.w, T.s]), free([T.w, T.s], [T.e, T.s]), free([T.e, T.s], [T.e, T.n]), free([T.e, T.n], [T.w, T.n])];
const cut = (y0: number, y1: number, pieces: readonly (readonly [number, number, number, number])[]): RoofPart[] => pieces.map(([a0, b0, a1, b1]) => box(a0, b0, a1, b1, y0, y1, MULLION));
const [pl, mi, co] = [C.plant, C.middle, C.corner];
const BODY: RoofPart[] = [
  ...cut(ST[0], ST[3], [[T.w, T.n, T.e, T.s]]),
  ...cut(ST[3], ST[4], [[T.w, T.n, T.e, co[1]], [co[2], co[1], T.e, T.s], [T.w, co[1], co[0], T.s], [co[0], co[3], co[2], T.s]]),
  ...cut(ST[4], T.top, [[T.w, T.n, pl[0], pl[3]], [pl[2], T.n, T.e, pl[3]], [pl[0], T.n, pl[2], pl[1]], [T.w, pl[3], T.e, mi[1]], [T.w, mi[1], mi[0], mi[3]], [mi[2], mi[1], T.e, mi[3]], [T.w, mi[3], T.e, co[1]], [co[2], co[1], T.e, T.s], [T.w, co[1], co[0], T.s], [co[0], co[3], co[2], T.s]]),
];
const LID = T.top + 0.05;
const ROOF: RoofPart[] = [
  ...([[T.w + 0.35, T.n + 0.35, pl[0] - 0.2, pl[3] + 0.2], [T.w + 0.35, pl[3] + 0.2, T.e, mi[1] - 0.2], [T.w + 0.35, mi[1] - 0.2, mi[0] - 0.2, mi[3] + 0.2], [T.w + 0.35, mi[3] + 0.2, T.e, co[1] - 0.25], [co[2] + 0.2, co[1] - 0.25, T.e - 0.3, T.s - 0.35]] as const).map(([a0, b0, a1, b1]) => box(a0, b0, a1, b1, T.top - 0.05, LID, WHITE)),
  box(T.w - 0.03, T.n - 0.03, T.w + 0.2, T.s + 0.03, T.top - 0.12, T.top + 0.1, MULLION), box(T.w, T.s - 0.2, T.e + 0.03, T.s + 0.03, T.top - 0.12, T.top + 0.1, MULLION), box(T.w, T.n - 0.03, T.e, T.n + 0.2, T.top - 0.12, T.top + 0.1, MULLION),
  box(co[0], co[1], co[0] + 1.25, co[3], T.top - 0.35, T.top - 0.02, '#3a3f44'), box(co[0], co[3] - 1.25, co[2], co[3], T.top - 0.35, T.top - 0.03, '#3a3f44'),
  box(co[0], co[1], co[2], co[3], ST[3] - 0.02, ST[3] + 0.06, DECK),
  box(pl[0], pl[1], pl[2], pl[3], ST[4] - 0.05, ST[4] + 0.05, '#7d8183'), box(mi[0], mi[1], mi[2], mi[3], ST[4] - 0.05, ST[4] + 0.05, '#7d8183'),
  ...nearOnly([box(-0.4, -27.3, 4.4, -24.4, ST[4], T.top - 0.6, '#8d9296'), box(-2.2, -23.6, -0.6, -22.2, ST[4], ST[4] + 1.6, '#a9adaf'), box(0.2, -23.6, 1.8, -22.2, ST[4], ST[4] + 1.6, '#a9adaf'), box(2.8, -23.6, 4.4, -22.2, ST[4], ST[4] + 1.6, '#a9adaf')]), box(-2.4, -13.0, 0.2, -11.6, ST[4], ST[4] + 2.2, '#c4c7c8'),
];
const OPEN: RoofPart[] = nearOnly([[4, 0], [7, 1], [9, 0], [10, 2], [11, 1], [11, 3], [12, 0]].map(([k, i]) => open(TW, -0.41 + k! * BAY + 1.81, ST[i!]! + 0.75, ST[i! + 1]! - 0.75)).concat([[0, 1], [1, 3], [2, 0], [2, 1], [3, 0], [3, 2]].map(([k, i]) => open(TS, k! * BAY + 1.81, ST[i!]! + 0.75, ST[i! + 1]! - 0.75))));
const SPLITS: RoofPart[] = nearOnly(([[TW, -0.41, TW.length], [TS, 0, TS.length]] as const).flatMap(([F, from, end]) => at('slim', from, 0, end).flatMap(([p, q]) => range(3).flatMap((i) => [ST[i]! + 0.7, ST[i + 1]! - 0.72].map((y) => bar(F, p, q, y, y + 0.05, 0.075, MULLION, 0.05))))));
const lamp = (a0: number, b0: number, a1: number, b1: number, y: number): RoofPart => {
  const along = Math.abs(a1 - a0) > Math.abs(b1 - b0), m = along ? (b0 + b1) / 2 : (a0 + a1) / 2;
  return { type: 'crystal', colour: LAMP, glass: LAMP, corners: [y, y + 0.06].flatMap((h) => rect(a0, b0, a1, b1).map(([a, b]) => p3(a, b, h))), bands: [{ from: along ? p3(a0, m, y) : p3(m, b0, y), to: along ? p3(a1, m, y) : p3(m, b1, y), width: along ? b1 - b0 : a1 - a0 }] };
};
const UNDER: RoofPart[] = [
  box(T.w + 0.03, T.n + 0.03, T.core.w + 0.05, T.core.s, T.foot - 0.08, T.foot + 0.02, SOFFIT), box(T.w + 0.03, T.core.s, T.e - 0.03, T.s - 0.03, T.foot - 0.08, T.foot + 0.02, '#b5b5b0'),
  ...nearOnly(range(9).map((i) => lamp(T.w + 0.5, -26.4 + i * 3.1, T.w + 2.6, -26.28 + i * 3.1, T.foot - 0.1))), ...nearOnly(range(4).map((i) => box(T.w + 0.05, T.core.s + 2 + i * 2, T.e - 0.05, T.core.s + 2.03 + i * 2, T.foot - 0.09, T.foot, '#85867f'))),
  ...([[-3.6, 6.6], [4.6, 6.6]] as const).map(([a, b]): RoofPart => ({ type: 'block', outline: circle(ab(a, b), 0.32, 10), y: BACK.top, height: T.foot - BACK.top, colour: '#cfcdc6' })),
  curtain(frame([T.core.w, T.n], [T.core.w, T.core.s]), 0.05, T.core.s - T.n - 0.05, [STRIP.high - 0.35, T.foot - 0.1], 24, '#2c3336', FRAME), curtain(frame([T.core.w, T.core.s], [T.e, T.core.s]), 0.05, T.e - T.core.w - 0.05, [BACK.top + 0.1, T.foot - 0.1], 9, '#4a5353', FRAME),
];
const TOWERPARTS: RoofPart[] = [
  ...BODY, ...ROOF, ...towerFace(TW, -0.41, 0.04, TW.length - 0.04, [0, 1, 2, 3, 4], [-0.41 + 10 * BAY + 0.03, 3]), ...towerFace(TS, 0, 0.04, TS.length - 0.04, [0, 1, 2, 3, 4], [0, 3]),
  ...towerFace(TE, -1.0, 0.04, 10.3, [0, 1, 2, 3, 4]), ...towerFace(TN, 0, 0.04, TN.length - 0.04, [0, 1, 2, 3, 4]), ...OPEN, ...SPLITS, ...UNDER,
];

function strips(F: Face, s0: number, s1: number, levels: readonly number[], from = 0, odd = 0): RoofPart[] {
  const glass: StripWindow[] = [];
  levels.slice(1).forEach((y1, i) => { const f = from - ((i + odd) % 2 ? BAY / 2 : 0) - BAY; for (const k of ['slim', 'big'] as const) for (const [p, q] of at(k, f - (k === 'big' ? 0 : 0.5), s0, s1)) glass.push(win(F, p, q, levels[i]! + 0.05, y1 - 0.05)); });
  return [panes(glass, PANE, BLACK, { bar: 0.045, deep: 0.05, out: 0.025 }), ...levels.slice(1, -1).map((y) => bar(F, s0, s1, y - 0.03, y + 0.03, 0.03, JOINT))];
}
const LV = SLAB.storeys;
const LANE1 = frame([SLAB.e, LOW.s], [SLAB.e, SLAB.s]), LANE2 = frame([SLAB.e, SLAB.s], [SLAB.e, CORNER.n]), LANE3 = frame([SLAB.e, CORNER.n], [SLAB.e, T.n]);
const LOW1 = frame([LOW.w, LOW.s], [CORNER.w, LOW.s]), LOW2 = frame([CORNER.w, LOW.s], [SLAB.e, LOW.s]), SLABS = frame([T.e, SLAB.s], [SLAB.e, SLAB.s]), SLABN = frame([SLAB.e, T.n], [NORTH.e, T.n]), SLABN2 = frame([SLAB.e, T.n], [T.e, T.n]);
const H = SLAB.house, HT = SLAB.houseTop, LT = SLAB.top;
const fenceTo = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, t: number, colour: string): RoofPart[] => [box(a0, b0, a1, b0 + t, y0, y1, colour), box(a0, b1 - t, a1, b1, y0, y1, colour), box(a0, b0 + t, a0 + t, b1 - t, y0, y1, colour), box(a1 - t, b0 + t, a1, b1 - t, y0, y1, colour)];
const SLABPARTS: RoofPart[] = [
  ...strips(LANE1, 0.04, LANE1.length, [LV[0]!, LV[1]!, LV[2]!]), ...strips(LANE2, 0, LANE2.length, LV, -LANE1.length), ...strips(LANE3, 0, LANE3.length - 0.35, LV, -LANE1.length - LANE2.length),
  ...strips(LOW1, 0.04, LOW1.length, [LOW.foot, LOW.mid, LOW.top], 0, 1), ...strips(LOW2, 0, LOW2.length - 0.3, [LOW.foot, LOW.mid, LOW.top], -LOW1.length, 1),
  curtain(SLABS, 0.05, 7.8, [LV[2]! + 0.3, ...LV.slice(3, 8)], 8, FIELD, '#6c787b', { bar: 0.05, deep: 0.05 }), ...strips(SLABS, 7.8, SLABS.length - 0.1, LV.slice(2, 8), 0, 1), ...strips(SLABS, 0.04, SLABS.length - 0.1, LV.slice(7)),
  curtain(SLABN, 0.4, SLABN.length - 0.05, [0.8, 4.4, 5.6, 9.4, 10.5, 13.4, 14.5, 17.2, 18.2, 20.6], 6, '#2f3a47', FRAME, { spandrel: '#232a31' }), ...strips(SLABN2, 0.1, SLABN2.length - 0.1, LV.slice(4)),
  ...fenceTo(T.e, T.n, SLAB.e, SLAB.s, LT - 0.06, LT + 0.25, 0.4, '#777d83'), box(T.e, T.n + 0.4, SLAB.e - 0.4, SLAB.s - 0.4, LT - 0.05, LT + 0.05, WHITE),
  box(H[0], H[1], H[2], H[3], LT, HT, BLACK), box(T.e, H[1], H[0], C.east[1], LT, HT, BLACK), box(H[0], H[1] + 0.2, H[2] - 0.2, H[3] - 0.2, HT - 0.05, HT + 0.05, WHITE), box(T.e, H[1] + 0.2, H[0], C.east[1] - 0.2, HT - 0.05, HT + 0.05, WHITE),
  ...nearOnly(range(3).map((i) => box(C.east[0], -4.6 + i * 1.5, C.east[2], -4.45 + i * 1.5, HT - 0.3, HT - 0.1, '#9ba0a3'))), box(C.east[0] + 0.3, -5.6, C.east[2] - 0.3, -3.2, LT, LT + 1.7, '#8d9296'),
  ...fenceTo(LOW.w, SLAB.s, SLAB.e, LOW.s, LOW.top - 0.06, LOW.top + 0.2, 0.4, '#777d83'), box(LOW.w + 0.3, SLAB.s, SLAB.e - 0.4, LOW.s - 0.4, LOW.top - 0.05, LOW.top + 0.05, WHITE),
  curtain(frame([SLAB.e, CORNER.n], [SLAB.e, T.n]), 0.05, CORNER.n - T.n - 0.05, [0.75, 4.42], 16, '#343b3c', FRAME), box(SLAB.e - 0.05, T.n, TERRACE.e, CORNER.n, 0, 0.65, STONE),
  curtain(frame([LOW.w, LOW.s], [CORNER.w, LOW.s]), 0.05, CORNER.w - LOW.w - 0.05, [0.75, 4.42], 7, CLEAR, FRAME), box(LOW.w, LOW.s - 0.05, CORNER.w + 0.1, LOW.s + 0.12, 0, 0.7, STONE),
];
const G1 = frame([CORNER.w, LOW.s], [CORNER.w, CORNER.n]), G2 = frame([SLAB.e, CORNER.n], [CORNER.w, CORNER.n]);
const LEAVES = ['#6f9148', '#3c5529', '#64843f'], BED = free([21.95, 11.35], [21.95, -0.6]);
const strewn = (F: Face, y0: number, y1: number, out: number, density: number, size: number, colours: string[]): RoofPart => ({ type: 'flecks', faces: [{ left: F.at(0.1, out), right: F.at(F.length - 0.1, out), y0, y1 }], density, size, colours });
const CORNERPARTS: RoofPart[] = [
  box(CORNER.w, CORNER.n, SLAB.e - 0.05, LOW.s - 0.05, LOW.foot - 0.09, LOW.foot + 0.02, SOFFIT), ...nearOnly(range(4).flatMap((i) => range(3).map((k) => lamp(17.0 + i * 1.35, 0.6 + k * 4.8 + (i % 2) * 1.2, 17.1 + i * 1.35, 3.0 + k * 4.8 + (i % 2) * 1.2, LOW.foot - 0.12)))),
  curtain(G1, 0.05, G1.length - 0.05, [0.12, 4.36], 14, CLEAR, FRAME, { bar: 0.09, deep: 0.09 }), curtain(G2, 0.05, G2.length - 0.05, [0.12, 4.36], 5, CLEAR, FRAME, { bar: 0.09 }),
  bar(G1, 13.3, 15.1, 0.02, 2.35, 0.12, FRAME), panes([win(G1, 13.4, 15.0, 0.08, 2.27, undefined, [1, 1])], '#4a504c', BLACK, { bar: 0.07, deep: 0.16, out: 0.13 }),
  ...[11.9, 1.95].map((b): RoofPart => ({ type: 'block', outline: circle(ab(21.4, b), 0.37, 12), y: 0, height: LOW.foot - 0.05, colour: '#cbc8bf' })),
  ...fenceTo(20.35, -0.8, 22.2, 13.2, 0, 0.45, 0.16, STONE), box(20.5, -0.65, 22.05, 13.05, 0, 0.36, '#463c31'),
  box(20.55, -0.5, 21.0, 11.2, 0.3, 1.25, HEDGE), box(20.9, -0.6, 21.95, 11.35, 0.3, 1.55, '#577338'), ...nearOnly(range(24).map((i) => { const a = 20.6 + ((i * 7) % 10) * 0.09, b = -0.5 + i * 0.48; return box(a, b, a + 0.42, b + 0.5, 1.2, 1.55 + ((i * 5) % 4) * 0.07, i % 2 ? '#577338' : '#61803c'); })),
  ...[BED, free([20.55, 11.35], [21.95, 11.35])].flatMap((F) => [strewn(F, 0.45, 1.5, 0.01, 22, 0.24, LEAVES), strewn(F, 0.7, 1.52, 0.03, 4, 0.22, ['#eceee0', '#dfe6cd'])]),
  block([[17.3, 14.9], [17.5, 15.1], [20.5, 12.4], [20.3, 12.2]], 0, 1.4, CONCRETE),
  ...nearOnly(range(4).flatMap((i) => { const a = 18.35 + i * 0.52, b = 14.75 - i * 0.47; return [box(a, b, a + 0.42, b + 0.42, 0.04, 0.92, '#2f6b43'), box(a - 0.03, b - 0.03, a + 0.46, b + 0.46, 0.9, 1.0, '#275a38')]; })),
];

const NE = frame([NORTH.e, T.n], [NORTH.e, NORTH.b1]), NC = frame([NORTH.corner, NORTH.b0], [NORTH.corner, T.n]);
const NORTHPARTS: RoofPart[] = [
  curtain(NE, 0.05, NE.length - 0.05, [0.8, 4.4, 5.6, 9.4, 10.5, 13.4, 14.5, 17.2, 18.2, 20.4], 3, '#323a55', FRAME, { spandrel: '#262b40' }),
  curtain(NC, 0.05, NC.length - 0.05, [13.9, 16.3, 18.9], 4, '#28333d', FRAME), box(NORTH.corner, NORTH.b0, NORTH.w, T.n, NORTH.cornerTop - 0.05, NORTH.cornerTop + 0.12, FASCIA),
  box(NORTH.w, NORTH.b0, NORTH.e, T.n, NORTH.top - 0.05, NORTH.top + 0.08, '#c9ccca'), box(-2.4, -30.9, 6.3, T.n - 0.02, NORTH.top, NORTH.top + 1.5, '#8b9195'),
  box(NORTH.e - 0.03, TERRACE.s, TERRACE.e, T.n, 0, TERRACE.top, STONE), box(NORTH.e, TERRACE.s + 0.25, TERRACE.e - 0.3, T.n, TERRACE.top - 0.02, TERRACE.top + 0.03, BLACK),
];

const slope = (b: number): number => (b <= STRIP.b0 ? STRIP.low : b >= STRIP.b1 ? STRIP.high : STRIP.low + ((b - STRIP.b0) / (STRIP.b1 - STRIP.b0)) * (STRIP.high - STRIP.low));
const run = (a0: number, a1: number, b0: number, b1: number, d0: number, d1: number, colour: string): RoofPart => ({ type: 'crystal', colour, corners: [b0, b1].flatMap((b) => [a0, a1].flatMap((a) => [d0, d1].map((d) => p3(a, b, slope(b) + d)))) });
const SPANS: readonly (readonly [number, number])[] = [[STRIP.n, STRIP.b0], [STRIP.b0, STRIP.b1], [STRIP.b1, T.core.s]];
const NW = frame([STRIP.glass, STRIP.n], [STRIP.glass, BACK.n]), WN = frame([STRIP.glass, BACK.n], [STRIP.glass, BOX.n]), WD = frame([BACK.w, BOX.n], [BACK.w, BOX.s]);
const ROWS = [0.12, 3.85, 4.75, 8.6, 9.5, 13.1];
const STRIPPARTS: RoofPart[] = [
  ...SPANS.flatMap(([b0, b1]) => [run(STRIP.w - 0.35, STRIP.e + 0.02, b0, b1, -STRIP.thick, 0, FASCIA), run(STRIP.w - 0.25, STRIP.e, b0 + 0.03, b1 - 0.03, -0.05, 0.05, FASCIATOP)]),
  box(STRIP.w - 0.35, T.core.s, STRIP.w + 1.55, BACK.s + 0.02, STRIP.high - STRIP.thick, STRIP.high, FASCIA), box(STRIP.w - 0.25, T.core.s, STRIP.w + 1.45, BACK.s - 0.1, STRIP.high - 0.05, STRIP.high + 0.04, FASCIATOP),
  curtain(NW, 0.05, NW.length - 0.05, ROWS, 24, '#2f3937', FRAME, { spandrel: '#1f2527' }), curtain(WN, 0.02, WN.length - 0.02, [...ROWS, STRIP.high - STRIP.thick - 0.02], 4, '#2f3937', FRAME, { spandrel: '#1f2527' }),
  ...((): RoofPart[] => { const s = (b: number): number => b - STRIP.n, y = (b: number): number => slope(b) - STRIP.thick + 0.02, y0 = 13.15, b0 = STRIP.b0 + 0.6; return [{ ...NW.solid([[s(b0), y0], [s(BACK.n), y0], [s(BACK.n), y(BACK.n)], [s(b0), y(b0)]], -3.7, 0, BLACK), glass: '#2f3937', bands: range(14).map((i) => { const w = (BACK.n - b0) / 14, c = s(b0) + (i + 0.5) * w; return { from: NW.at3(c, 0, y0 + 0.08), to: NW.at3(c, 0, 17), width: w - 0.08 }; }) }]; })(),
  curtain(WD, 0.05, WD.length - 0.05, [BOX.top + 0.12, STRIP.high - STRIP.thick - 0.02], 22, '#38413f', FRAME, { bar: 0.07 }), curtain(WD, 0.05, 2.6, ROWS, 2, '#2f3937', FRAME, { spandrel: '#1f2527' }),
  bar(WN, 0.9, 3.0, 0.02, 2.75, 0.12, FRAME), panes([win(WN, 1.0, 2.9, 0.08, 2.65, undefined, [1, 1])], '#4a504c', BLACK, { bar: 0.07, deep: 0.17, out: 0.13 }),
];

const BS = frame([BACK.frame, BACK.s], [BACK.glass, BACK.s]), BE = frame([BACK.glass, BACK.s], [BACK.glass, LOW.s]);
const PLATES = range(8).map((i) => 1.05 + i * 2.1).filter((y) => y < BACK.top - 0.8);
const BACKPARTS: RoofPart[] = [
  box(BACK.glass - 0.02, BACK.s - 0.75, BACK.e, BACK.s, 0, BACK.top, BLACK), box(BACK.glass - 0.02, LOW.s, BACK.e, BACK.s, BACK.top - 1.0, BACK.top, BLACK), box(BACK.glass - 0.02, LOW.s, BACK.e, BACK.s - 0.75, DRIVE.head, DRIVE.head + 0.35, BLACK),
  curtain(BE, 0.75, BE.length - 0.02, [4.86, 5.3, 8.9, 9.5, 12.2, 12.8, 14.7, 15.98], 15, '#4a5a60', FRAME, { spandrel: '#2c373b' }),
  lines('courses', 2.1, 0.05, JOINT, [field(BS, 0, BS.length + 1.5, 0.3, BACK.top)], { start: 1.05 }), ...nearOnly(PLATES.flatMap((y, i) => [0.16, 0.42, 0.63, 0.86].map((k) => { const s = ((k + i * 0.137) % 1) * (BS.length + 1.4); return bar(BS, s, s + 0.04, y, Math.min(y + 2.1, BACK.top), 0.02, JOINT); }))),
  box(STRIP.w + 1.3, BACK.s - 1.4, BACK.e, BACK.s, BACK.top - 0.06, BACK.top + 0.14, FASCIA), box(BACK.e - 1.35, LOW.s - 11.9, BACK.e, BACK.s - 1.4, BACK.top - 0.06, BACK.top + 0.14, FASCIA),
  box(STRIP.w + 1.5, 13.6, BACK.e - 1.35, BACK.s - 1.4, BACK.top - 0.05, BACK.top + 0.1, GREEN), box(STRIP.w + 1.5, T.core.s, BACK.e - 1.35, 13.6, BACK.top - 0.05, BACK.top + 0.08, DECK),
  ...nearOnly([[-3, 17], [3.6, 17.2], [0.5, 23], [-3.4, 27], [4, 26.6]].map(([a, b]) => box(a! - 0.25, b! - 0.25, a! + 0.25, b! + 0.25, BACK.top, BACK.top + 0.45, '#d8d8d2'))),
];

const FW = frame([BOX.w, BOX.n], [BOX.w, BOX.s]), FN = frame([BOX.e, BOX.n], [BOX.w, BOX.n]), FS = frame([BOX.w, BOX.s], [BOX.e, BOX.s]);
const PANELS = [0.55, 1.15, 0.8, 0.4, 1.5, 0.7, 1.1, 0.45, 0.95, 1.3, 0.6, 0.85, 1.45, 0.5, 1.05, 0.75, 1.2];
const panels = (y0: number, y1: number, shift: number): RoofPart[] => { const out: RoofPart[] = []; let s = 0; for (let i = 0; s < FN.length - 0.05; i++) { const w = PANELS[(i + shift) % PANELS.length]!, e = Math.min(FN.length, s + w); if ((i + shift) % 2) out.push(bar(FN, s, e, y0, y1, 0.035, (i + shift) % 4 === 1 ? BLUELIGHT : '#454b58')); s = e; } return out; };
const GF = { a0: -15.6, y: BOX.top + 0.08 } as const;
const glassRail = (p: AB, q: AB, y: number, h = 1.05): RoofPart[] => { const F = free(p, q); return [{ ...bar(F, 0, F.length, y, y + h, 0.02, '#8fa09f', -0.02), glass: '#9db0ae', bands: [{ from: F.at3(F.length / 2, 0.02, y + 0.04), to: F.at3(F.length / 2, 0.02, y + h - 0.05), width: F.length - 0.1 }] }]; };
const SHRUBS = nearOnly([-12.4, -11.7, -11.0, -10.4].flatMap((a, i) => [2.4, 15.0].map((b) => box(a, b + (i % 2) * 0.1, a + 0.75, b + 0.85, BOX.top + 0.7, BOX.top + 1.5 + (i % 3) * 0.25, i % 2 ? '#5d6f3a' : HEDGE))));
const BOXPARTS: RoofPart[] = [
  curtain(FW, 0.1, FW.length - 0.1, [BOX.foot + 0.1, BOX.mid, BOX.top - 0.05], 20, DARK, FRAME, { bar: 0.05, deep: 0.05, out: 0.03 }), bar(FW, -0.03, FW.length + 0.03, BOX.foot - 0.02, BOX.foot + 0.1, 0.09, '#54585b'), bar(FW, -0.03, 0.1, BOX.foot, BOX.top, 0.09, '#54585b'), bar(FW, FW.length - 0.1, FW.length + 0.03, BOX.foot, BOX.top, 0.09, '#54585b'),
  ...nearOnly([bar(FW, 0.1, FW.length - 0.1, 11.86, 11.92, 0.036, '#0f1213', 0.02)]),
  ...panels(BOX.foot, BOX.mid - 0.04, 0), ...panels(BOX.mid + 0.04, BOX.top, 5), lines('ribs', 0.32, 0.12, '#5e6266', [field(FS, 0.1, FS.length - 0.6, BOX.foot + 0.05, BOX.top - 0.25)], { out: 0.03 }),
  ...fenceTo(BOX.w, BOX.n, BOX.e, BOX.s, BOX.top - 0.05, BOX.top + 0.16, 0.55, FASCIA),
  box(BOX.w + 0.55, BOX.n + 0.55, GF.a0, BOX.s - 0.55, BOX.top - 0.05, BOX.top + 0.1, GREEN), box(GF.a0, BOX.n + 0.55, BOX.e, BOX.s - 0.55, BOX.top - 0.05, GF.y, DECK),
  ...glassRail([GF.a0, BOX.n + 1.0], [GF.a0, BOX.s - 1.1], GF.y), ...glassRail([GF.a0, BOX.s - 1.1], [BOX.e, BOX.s - 1.1], GF.y), ...glassRail([BOX.e, BOX.n + 1.0], [GF.a0, BOX.n + 1.0], GF.y),
  ...[2.3, 14.9].map((b) => box(-12.6, b, -9.5, b + 1.1, BOX.top, BOX.top + 0.85, '#8a837b')), ...SHRUBS,
  box(BOX.w + 0.12, BOX.n + 0.12, GROUND.w + 0.1, GROUND.s, BOX.foot - 0.09, BOX.foot + 0.02, CEILING), box(BOX.w + 0.12, DRIVE.n, DRIVE.core + 0.1, BOX.s - 0.12, BOX.foot - 0.09, BOX.foot + 0.02, CEILING), box(DRIVE.core, DRIVE.n, BACK.w, DRIVE.s, BOX.foot - 0.09, BOX.foot + 0.02, CEILING), box(BACK.w, DRIVE.n, BACK.e, DRIVE.s, DRIVE.head - 0.08, DRIVE.head + 0.02, '#6e6e6b'),
  ...nearOnly([...range(7).map((i) => lamp(BOX.w + 0.4 + (i % 2) * 0.5, -1.0 + i * 2.6, GROUND.w - 0.3, -0.9 + i * 2.6, BOX.foot - 0.12)), ...range(3).flatMap((k) => range(4).map((i) => lamp(-23.6 + i * 4.0 + k * 0.8, 17 + k * 1.9, -21.4 + i * 4.0 + k * 0.8, 17.1 + k * 1.9, BOX.foot - 0.12))), lamp(-23.4, 25.0, -21.2, 25.1, BOX.foot - 0.12), ...range(4).map((i) => lamp(-7 + i * 3.6, 18.8, -4.8 + i * 3.6, 18.9, DRIVE.head - 0.11))]),
];

const GW = frame([GROUND.w, GROUND.n], [GROUND.w, GROUND.s]), GS1 = frame([GROUND.w, GROUND.s], [DRIVE.core, GROUND.s]), GS2 = frame([DRIVE.core, GROUND.s], [BACK.w, GROUND.s]), GS3 = frame([BACK.w, GROUND.s], [BACK.glass, GROUND.s]), GN = frame([BACK.w, GROUND.n], [GROUND.w, GROUND.n]);
const CW = frame([DRIVE.core, DRIVE.s], [DRIVE.core, CORE.s]), CN = frame([BACK.glass, DRIVE.s], [DRIVE.core, DRIVE.s]), CS = frame([DRIVE.core, CORE.s], [BACK.frame, CORE.s]);
const pierced = (F: Face, s0: number, s1: number, y0: number, y1: number): RoofPart[] => [bar(F, s0, s1, y0, y1, 0.12, '#24222b'), lines('courses', 0.2, 0.075, PURPLE, [field(F, s0 + 0.05, s1 - 0.05, y0 + 0.05, y1 - 0.05, 0.12)], { out: 0.02 }), lines('ribs', 0.2, 0.1, '#24222b', [field(F, s0 + 0.05, s1 - 0.05, y0 + 0.05, y1 - 0.05, 0.12)], { out: 0.03 })];
const NUMBER = ((s: number, y: number, k: number): RoofPart[] => ([[0, 0.45, 0.12, 1], [0.42, 0, 0.54, 1], [0, 0.88, 0.54, 1], [0, 0.42, 0.54, 0.54], [0.06, 0, 0.54, 0.12], [0.8, 0.5, 0.92, 1], [0.8, 0.88, 1.32, 1], [0.8, 0.48, 1.32, 0.6], [1.22, 0, 1.34, 0.56], [0.78, 0, 1.32, 0.12]] as const).map(([u0, v0, u1, v1]) => bar(GW, s + u0 * k, s + u1 * k, y + v0 * k, y + v1 * k, 0.11, '#e8eae8', 0.06)))(0.5, 3.35, 0.32);
const D0 = 0.32, D1 = 1.98;
const GROUNDPARTS: RoofPart[] = [
  panes([win(GW, 0.05, D0 - 0.06, 0.45, 4.8), win(GW, D0 - 0.06, D1 + 0.06, 2.95, 4.8, undefined, [1, 1]), win(GW, D1 + 0.06, GW.length - 0.05, 0.45, 4.8, undefined, [0.75, 1, 0.8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1])], CLEAR, FRAME, { bar: 0.08, deep: 0.09 }),
  box(GROUND.w - 0.06, GROUND.n + D1 + 0.06, GROUND.w + 0.05, GROUND.s, 0, 0.45, STONE),
  bar(GW, D0 - 0.06, D1 + 0.06, 0.02, 2.95, 0.1, FRAME), panes([win(GW, D0, D1, 0.06, 2.87, undefined, [1, 1])], '#515a55', '#3a3f43', { bar: 0.08, deep: 0.15, out: 0.12 }), ...nearOnly([bar(GW, 1.02, 1.06, 0.1, 2.8, 0.24, STEEL, 0.2), bar(GW, 1.24, 1.28, 0.1, 2.8, 0.24, STEEL, 0.2), ...NUMBER]),
  curtain(GN, 0.05, GN.length - 0.05, [0.12, 4.8], 11, CLEAR, FRAME, { bar: 0.08 }), curtain(GS1, 0.05, GS1.length, [0.75, 4.8], 4, CLEAR, FRAME, { bar: 0.08 }), curtain(GS2, 0, GS2.length - 0.05, [0.75, 4.8], 9, CLEAR, FRAME, { bar: 0.08 }), curtain(GS3, 0.05, GS3.length - 0.05, [0.75, 4.35], 14, CLEAR, FRAME, { bar: 0.08 }), box(GROUND.w - 0.05, GROUND.s - 0.05, BACK.e, GROUND.s + 0.1, 0, 0.7, STONE),
  lines('ribs', 1.5, 0.04, JOINT, [field(CN, 0.1, CN.length - 0.1, 0.1, DRIVE.head - 0.15)], { out: 0.03 }), ...([[3.0, 1.1], [9.6, 2.0], [16.8, 1.1]] as const).flatMap(([s, w]) => [bar(CN, s, s + w, 0.02, 2.3, 0.05, '#3b3d41')]), bar(CW, 0.35, 1.45, 0.02, 2.4, 0.06, '#3b3d41'),
  ...pierced(CW, 1.7, CW.length, 0.1, CORE.top), ...pierced(CS, 0, CS.length, 0.1, CORE.top), box(DRIVE.core, BOX.s, BACK.frame, CORE.s, CORE.top - 0.05, CORE.top + 0.06, FASCIA),
  { type: 'block', outline: circle(ab(-22, 23.85), 0.27, 12), y: 0, height: BOX.foot - 0.05, colour: '#b9b6ad' }, { type: 'block', outline: circle(ab(-22.55, 14.6), 0.24, 12), y: 0, height: BOX.foot - 0.05, colour: '#8f8c84' },
  ...nearOnly(range(6).flatMap((i) => { const a = -18.6, b = 24.6 + i * 0.95; return [box(a - 0.75, b - 0.03, a - 0.69, b + 0.03, 0, 0.85, STEEL), box(a - 0.05, b - 0.03, a + 0.01, b + 0.03, 0, 0.85, STEEL), box(a - 0.75, b - 0.03, a + 0.01, b + 0.03, 0.8, 0.86, STEEL)]; })),
];
const Y = GARDEN, GO = frame([Y.w, Y.n], [Y.w, Y.s]);
const GARDENPARTS: RoofPart[] = [
  box(Y.w, Y.n, Y.e, Y.s, 0, Y.top - 0.08, '#555b5f'), box(Y.w - 0.03, Y.n - 0.03, Y.e + 0.03, Y.s, Y.top - 0.08, Y.top, '#8f918e'), lines('ribs', 0.85, 0.05, '#42474b', [field(GO, 0.05, GO.length - 0.1, 0.05, Y.top - 0.1)], { out: 0.06 }),
  block([[Y.end.w, Y.s], [GROUND.w, Y.s], [GROUND.w, GROUND.s], [GROUND.w - 0.1, Y.end.b1], [Y.end.w, Y.end.b1]], 0, Y.end.top, STONE),
  ...glassRail([GROUND.w, Y.n + 0.05], [Y.e, Y.n + 0.05], 0.02, 1.1), box(Y.e, Y.n + 0.1, GROUND.w, Y.s, 0, 0.03, '#2b2d2d'),
];

const GG = frame([GARAGE.gate, GARAGE.n], [GARAGE.gate, GARAGE.s]);
const GARAGEPARTS: RoofPart[] = [
  box(GARAGE.gate, GARAGE.n, GARAGE.e, GARAGE.s, 0, GARAGE.top, '#232527'), box(GARAGE.gate + 0.2, GARAGE.n + 0.2, GARAGE.e, GARAGE.s - 0.2, GARAGE.top - 0.02, GARAGE.top + 0.05, '#34373a'),
  lines('ribs', 0.62, 0.05, '#4a4d50', [field(GG, 0.3, GG.length - 0.3, 0.1, GARAGE.top - 0.15)], { out: 0.03 }),
  bar(GG, -0.15, GG.length + 0.15, 2.3, 2.75, 0.2, '#2a2b2d', 0.05), bar(GG, -0.15, 1.3, 2.31, 2.74, 0.22, '#345f94', 0.1), bar(GG, 4.2, GG.length + 0.15, 2.31, 2.74, 0.22, '#345f94', 0.1), ...nearOnly([bar(GG, 1.6, 2.6, 2.45, 2.58, 0.22, '#c2473a', 0.1), bar(GG, 3.0, 3.8, 2.45, 2.55, 0.22, '#c2473a', 0.1)]),
  bar(GG, -0.15, -0.03, 0, 2.75, 0.18, '#2a2b2d', 0.06), bar(GG, GG.length + 0.03, GG.length + 0.15, 0, 2.75, 0.18, '#2a2b2d', 0.06),
  box(...GARAGE.kerb, 0, GARAGE.kerbTop - 0.25, '#b9b6ae'), box(-28.35, -25.95, -27.2, -25.5, 0, 1.3, '#2f5f9e'), ...nearOnly([box(-28.38, -25.85, -28.34, -25.6, 0.75, 1.15, '#e8ebee')]),
];
const YARDPARTS: RoofPart[] = [
  ...fenceTo(YARD.w, YARD.n, YARD.e, YARD.s, 0, YARD.top, 0.15, '#24222b'),
  ...((F: Face) => [...pierced(F, 0, F.length, 0.1, YARD.top), bar(F, 0, 1.9, 0.1, YARD.top + 0.25, 0.4, HEDGE, 0.05), bar(F, 1.9, 4.6, 2.6, YARD.top + 0.35, 0.45, '#567339', 0.05), bar(F, 4.6, F.length, 0.1, YARD.top + 0.2, 0.38, HEDGE, 0.05), bar(F, 2.2, 3.4, 1.7, 2.7, 0.36, '#567339', 0.05)])(free([YARD.w, YARD.s], [YARD.e, YARD.s])),
  ...((F: Face) => [...pierced(F, 0, F.length, 0.1, YARD.top), bar(F, 0, 2.4, 0.4, YARD.top + 0.15, 0.35, HEDGE, 0.05)])(free([YARD.e, YARD.s], [YARD.e, YARD.n])), ...pierced(free([YARD.e, YARD.n], [YARD.w, YARD.n]), 0, YARD.e - YARD.w, 0.1, YARD.top),
];

const DOORS: DoorSpec[] = ([[GROUND.w, GROUND.n + 1.15, 1.7], [STRIP.glass, BACK.n + 1.95, 1.9]] as const).map(([a, b, width]) => ({ wall: ab(a, b), width, height: 2.6, shape: 'rect' }));

export default {
  osm: 'w22201203',
  name: 'Rotman School of Management (95 St. George Street)',
  wall: BLACK,
  roof: '#4b4e50',
  trim: FASCIA,
  glass: PANE,
  style: 'blank',
  wallColours: [
    { walls: [LANE1.at(6, 0), LANE2.at(2, 0), LANE3.at(12, 0), LOW1.at(4, 0), LOW2.at(3, 0), SLABS.at(10, 0), SLABN.at(4, 0)], colour: METAL },
    { walls: [FN.at(8, 0)], colour: BLUEMETAL }, { walls: [FS.at(3, 0), FS.at(12, 0)], colour: RIBBED },
  ],
  doors: DOORS,
  roofParts: [...TOWERPARTS, ...SLABPARTS, ...CORNERPARTS, ...NORTHPARTS, ...STRIPPARTS, ...BACKPARTS, ...BOXPARTS, ...GROUNDPARTS, ...GARDENPARTS, ...GARAGEPARTS, ...YARDPARTS],
} satisfies BuildingProfile;
