import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';
import { GERRARD, SHAFT } from '../profiles/kit/aura-plan.ts';
import { glassCanopy } from '../profiles/kit/college-park-condos.ts';
import { surround } from '../profiles/kit/facade-pieces.ts';
import { lettering } from '../profiles/kit/lettering.ts';
import { nearOnly } from '../profiles/kit/near-only.ts';
import { packGrid } from '../profiles/kit/pack-grid.ts';
import type { Face } from '../profiles/kit/stonework.ts';
import { panel, type Hole } from '../profiles/kit/wall-panel.ts';

const STONE = '#c0b5a2', GRANITE = '#2c2d2f', MULLION = '#6e7d80', GLASS = '#7f9c9c', DARK = '#33424b', SLAB = '#c3c8c6', STEEL = '#8b9496', SQUARE = '#9d9b96';
const BLUE = '#1f4fa8', YELLOW = '#f2c521';
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const bands = (parts: LocalXZ[], list: [number, number][], depth: number, colour: string): RoofPart => ({ type: 'wallBands', parts, minLength: 0.5, bands: list, depth, colour });

const P = packGrid(16.3, [1025.8463, 399.8806]);
const IN: [number, number] = [10, 0];
const yonge = P.wall([44.3, GERRARD(44.3)], [44.3, -34], IN), park = P.wall([44.3, -34], [-15.7, -34], IN);
const gerrard = P.wall([-25, GERRARD(-25)], [44.3, GERRARD(44.3)], IN);
const bayFront = P.wall([-47.5, GERRARD(-47.5)], [-25, GERRARD(-25)], [-36, 10]), bayBack = P.wall([-47.5, 18], [-25, 18], [-36, 10]);
const lane = P.wall([-51.5, -11], [-51.5, GERRARD(-51.5)], IN), low = P.wall([-15.7, -18.5], [-49, -18.5], [-30, -14]);
const box = (a0: number, b0: number, a1: number, b1: number, y: number, height: number, colour: string): RoofPart => ({ type: 'block', outline: [P.at(a0, b0), P.at(a1, b0), P.at(a1, b1), P.at(a0, b1)], y, height, colour });

const YONGE_SHOPS: [number, number][] = [[1, 6.8], [8.4, 19.6], [21, 32.4], [33.8, 44.2], [45.6, 53.4], [54.8, 63.2]];
const GERRARD_SHOPS: [number, number][] = [[2.4, 9.6], [11.2, 18.4], [20, 27.2], [28.8, 36], [37.6, 44.8], [46.4, 55.2], [57, 67.6]];
const PARK_SHOPS: [number, number][] = [[2, 12], [13.6, 22], [24, 33], [34.6, 44], [46, 57.4]];
const EAST_OF_BAY = 26.52;
const granite = (F: Face, shops: [number, number][]): RoofPart[] => [
  ...panel(F, 0, F.length, 0, 6, GRANITE, shops.map(([a, b]): Hole => ({ at: (a + b) / 2, width: b - a, y0: 0, y1: 4.5 })), 0.07),
];
const store = (F: Face, s: number, y: number, w: number, t: number): RoofPart[] => {
  const h = w * 0.4;
  return [
    F.slab(s - w / 2, s + w / 2, 0, t, y, h, BLUE), F.solid(range(12).map((i): [number, number] => [s + w * 0.47 * Math.cos((i * Math.PI) / 6), y + h / 2 + h * 0.44 * Math.sin((i * Math.PI) / 6)]), t - 0.02, t + 0.06, YELLOW),
    ...nearOnly(lettering(F, s - w * 0.31, y + h * 0.3, h * 0.4, 'IDKEA', BLUE, { t: t + 0.05, deep: 0.06, bold: 0.26 })),
  ];
};
const fins = (F: Face, s0: number, s1: number, ys: number[]): RoofPart[] => nearOnly(ys.map((y) => F.slab(s0, s1, 0.02, 0.4, y, 0.12, STEEL)));
const prow = ((): RoofPart => {
  const ring: [number, number][] = [[44.2, -24], [45.5, -28.5], [45.6, -32], [44.6, -34.9], [41, -35.7], [35, -35.2], [34.6, -33.5]], y0 = 7.5, y1 = 23.6;
  const pts = ring.map(([a, b]) => P.at(a, b));
  return {
    type: 'crystal', colour: '#4b575c', glass: DARK, corners: [y0, y1].flatMap((y) => pts.map(([x, z]): CrystalPoint => [x, y, z])),
    bands: pts.slice(1, 6).flatMap((b, i) => { const a = pts[i]!, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const, l = Math.hypot(b[0] - a[0], b[1] - a[1]); return range(5).map((k) => ({ from: [m[0], y0 + 0.2 + k * 3.2, m[1]] as CrystalPoint, to: [m[0], y0 + 3.2 + k * 3.2, m[1]] as CrystalPoint, width: l - 0.12 })); }),
  };
})();
const podium: RoofPart[] = [
  bands([P.at(41, 0), P.at(-13, -25)], [[6, 7.5], [12.9, 14.2], [19.2, 20.4]], 0.35, STONE), bands([P.at(-40, 5)], [[6, 7.5], [12.9, 14.2], [19.2, 20.4], [30.2, 31.2]], 0.35, STONE),
  bands([P.at(-15, 10)], [[26.3, 27.2]], 0.3, '#5c686b'), bands([P.at(-30, -15)], [[6, 7.5], [11.8, 13]], 0.35, STONE), bands([P.at(-36, 24)], [[0, 4.2], [12.6, 13.6], [24.6, 25.6]], 0.35, STONE),
  ...granite(yonge, YONGE_SHOPS), ...granite(gerrard, GERRARD_SHOPS), ...granite(park, PARK_SHOPS), prow,
  ...fins(yonge, 0.2, 53, [9.3, 11.1, 15.9, 17.6]), ...fins(gerrard, 0.2, 69, [9.3, 11.1, 15.9, 17.6]), ...fins(park, 12, 59.8, [9.3, 11.1, 15.9, 17.6]),
  ...glassCanopy(yonge, 8, 63.4, 2.4, 4.75, '#8fb3a8'), ...glassCanopy(gerrard, 1.4, 68, 2.4, 4.75, '#8fb3a8'), ...glassCanopy(park, 14, 58.6, 2.2, 4.75, '#8fb3a8'),
  ...surround(yonge, 9.4, 21.2, 7.6, 12.8, 0.4, 0.55, BLUE), ...surround(gerrard, 24, 33.6, 7.6, 12.8, 0.4, 0.55, BLUE), ...surround(gerrard, 1.4, 8.6, 7.6, 12.8, 0.4, 0.55, BLUE), ...store(yonge, 27.5, 12.65, 4.6, 0.6), ...store(gerrard, 60.5, 15.6, 5.2, 0.6), ...store(park, 33, 12.65, 4.8, 0.6),
  ...surround(yonge, 0.5, 7.4, 0, 4.75, 0.5, 0.4, YELLOW),
  ...nearOnly([...lettering(yonge, 30, 19.35, 0.9, 'MARTIALS', BLUE, { t: 0.36, deep: 0.1, bold: 0.2 }), ...lettering(gerrard, 8, 19.35, 0.9, 'MARTIALS', BLUE, { t: 0.36, deep: 0.1, bold: 0.2 }), ...lettering(yonge, 33, 14.9, 0.7, 'HOME NONSENSE', '#d4d8d6', { t: 0.42, deep: 0.08, bold: 0.14 })]),
  ...nearOnly([...lettering(yonge, 2.6, 3.75, 0.4, 'IDKEA', YELLOW, { t: 0.08, deep: 0.06, bold: 0.22 }), ...lettering(gerrard, 61, 3.95, 0.4, 'IDKEA', YELLOW, { t: 0.08, deep: 0.06, bold: 0.22 }), ...lettering(yonge, 23.2, 3.97, 0.38, 'BANK OF MONTROUBLE', '#f3f6f9', { t: 0.08, deep: 0.06, bold: 0.2 }), ...lettering(yonge, 36, 3.97, 0.38, 'ROYAL ISH BANK', '#f5d547', { t: 0.08, deep: 0.06, bold: 0.2 })]),
  yonge.slab(0, 8.6, -0.05, 0.42, 7.5, 5.4, '#8e6f5e'), yonge.slab(0.5, 8.1, 0.4, 0.46, 7.9, 3.5, '#d7b9a2'), ...range(3).map((i) => yonge.slab(1.1 + i * 2.4, 2.7 + i * 2.4, 0.44, 0.5, 8.0, 2.6 - (i % 2) * 0.4, ['#7a3f3a', '#3f5a63', '#a0683e'][i]!)), gerrard.slab(62, 69.3, -0.05, 0.42, 7.5, 5.4, GRANITE),
  yonge.slab(48.2, 48.5, 0.3, 2.2, 11.6, 3.2, GRANITE),
  ...nearOnly([
    ...lettering(yonge, 0.9, 11.65, 0.9, 'AURA', '#e9ebea', { t: 0.42, deep: 0.08, bold: 0.18 }), ...lettering(yonge, 4.6, 11.75, 0.34, 'SHOPS AT AURA', '#e9ebea', { t: 0.42, deep: 0.06, bold: 0.16 }), ...lettering(gerrard, 62.9, 9.4, 1.5, 'AURA', '#e9ebea', { t: 0.42, deep: 0.1, bold: 0.17 }),
    ...lettering(gerrard, 47.2, 4.7, 0.46, 'AURA CONCOURSE', '#e9ebea', { t: 0.08, deep: 0.06, bold: 0.17 }), ...lettering(yonge, 46.9, 3.95, 0.4, 'SHOPS AT AURA', '#e9ebea', { t: 0.08, deep: 0.06, bold: 0.17 }),
  ]),
  ...[-46.6, -39.6, -32.6, -25.9].map((a) => box(a - 0.65, 26, a + 0.65, 27.3, 0, 5.6, SQUARE)), ...[[0.6, 6.4], [7.6, 13.6], [14.8, 21.4]].map(([a, b]) => bayBack.slab(a!, b!, -0.05, 0.08, 0, 4.4, '#232425')),
  bayFront.slab(16.4, 21.6, 1.2, 1.6, 0, 1.7, '#5c6468'), ...nearOnly(lettering(bayFront, 16.9, 0.6, 0.75, 'AURA', '#e4e7e7', { t: 1.6, deep: 0.05, bold: 0.18 })), ...range(4).map((i) => bayFront.slab(1.2 + i * 5.2, 5 + i * 5.2, 0.3, 0.42, 7.6, 1.1, '#857f74')),
  ...panel(lane, 0, lane.length, 0, 6, STONE, [], 0.1), lane.slab(8, 13, 0, 0.16, 0, 3.4, '#3b3e3f'),
  ...[0.4, 8.6, 16.8, 25, 32.3].map((s) => low.slab(s, s + 1, 0, 2.7, 0, 12.2, SQUARE)), low.slab(0.4, 33.3, 1.6, 2.7, 12.2, 1.1, SQUARE), low.slab(0.4, 33.3, 0, 1.6, 12.4, 0.5, '#8c8b87'),
];

const T = packGrid(16.3, [1040.7457, 394.7733]);
const t = (a: number, b: number): [number, number] => [a - 15.73, b + 0.72];
const MID = t(15, 0), STOREY = 2.92;
const west = T.wall(t(-0.4, -27), t(-0.4, 17), MID), east = T.wall(t(29.8, 17), t(36, -29), MID), southEnd = T.wall(t(-0.4, 17), t(29.8, 17), MID);
const flatsW = T.wall(t(-0.4, 17), t(-0.4, 27.4), t(15, 22)), flatsS = T.wall(t(-0.4, 27.4), t(28.4, 27.4), t(15, 22)), flatsE = T.wall(t(28.4, 27.4), t(29.8, 17), t(15, 22));
const decks = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number): RoofPart[] => range(Math.floor((y1 - y0) / STOREY)).map((k) => F.slab(s0, s1, -0.05, out, y0 + k * STOREY, 0.3, SLAB));
const crown = ((): RoofPart => {
  const sin = Math.sin((16.3 * Math.PI) / 180), cos = Math.cos((16.3 * Math.PI) / 180);
  const ring = SHAFT.map(([a, b]) => T.corner(...t(a, b))), top = ([x, z]: LocalXZ): number => 271.6 - 0.36 * (x * sin + z * cos + 32.2);
  return {
    type: 'crystal', colour: '#5d6d74', glass: '#54707d', corners: ring.flatMap((p): CrystalPoint[] => [[p[0], 249.5, p[1]], [p[0], top(p), p[1]]]),
    bands: ring.map((a, i) => { const b = ring[(i + 1) % ring.length]!, m: LocalXZ = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return { from: [m[0], 250.1, m[1]] as CrystalPoint, to: [m[0], top(m) + 4, m[1]] as CrystalPoint, width: Math.hypot(b[0] - a[0], b[1] - a[1]) - 0.25 }; }),
  };
})();
const tower: RoofPart[] = [
  crown,
  ...decks(west, 16, 43.4, 30, 150, 1.5), ...decks(east, 0.6, 30, 30, 150, 1.5), ...decks(southEnd, 1, 21, 53, 150, 1.2),
  ...decks(flatsS, 0.4, flatsS.length - 0.4, 23.2, 49, 1.6), ...decks(flatsW, 1, flatsW.length, 33, 49, 1.4), ...decks(flatsE, 0, flatsE.length - 0.6, 29.5, 49, 1.4),
  ...[16, 29.8, 43.4].map((s) => west.slab(s - 0.25, s + 0.25, -0.05, 1.55, 28, 123.5, '#a9b2b2')), ...[0.6, 15.2, 30].map((s) => east.slab(s - 0.25, s + 0.25, -0.05, 1.55, 28, 123.5, '#a9b2b2')), ...[7.5, 14.4].map((s) => west.slab(s - 0.2, s + 0.2, -0.05, 0.25, 33, 118, '#4f5c62')),
  ...[0.4, 9.8, 19.2, flatsS.length - 0.4].map((s) => flatsS.slab(s - 0.25, s + 0.25, -0.05, 1.65, 21, 28.4, '#a9b2b2')),
  { type: 'cornice', parts: [T.at(...t(33, -20))], height: 1.2, overhang: 0.25, colour: '#a9b2b2' }, { type: 'parapet', parts: [T.at(...t(15, 22))], height: 1.1, depth: 0.25, colour: '#5c686b' },
];

const bar = (count: number) => ({ count, colour: STEEL });
const unit = ([from, to]: [number, number]): { from: number; to: number } => ({ from, to });
const at = (list: [number, number][], wall: LocalXZ, i: number): { from: number; to: number; wall: LocalXZ } => {
  const d = list === GERRARD_SHOPS ? EAST_OF_BAY : 0, [from, to] = list[i]!;
  return { from: Math.round((from + d) * 100) / 100, to: Math.round((to + d) * 100) / 100, wall };
};
const G: LocalXZ = P.at(10, GERRARD(10)), Q: LocalXZ = P.at(10, -34);

const entries: StreetEntry[] = [
  {
    osm: 'w303565465', archetype: 'shop-row', front: yonge.at(20, 0), note: '384 Yonge Street, Aura',
    wall: MULLION, roof: '#8e8f8a', trim: STEEL, glass: GLASS, material: 'glass',
    bands: [{ to: 7.4, window: 'none' }, { material: 'glass', window: { width: 1.9, height: 1.72 }, floor: 1.8, spacing: 2.0, firstSill: 0.04 }],
    roofShape: { shape: 'flat' },
    shop: { height: 4.5, frame: STEEL, mullions: bar(3), riser: { height: 0.3, colour: GRANITE } },
    shops: [
      { ...unit(YONGE_SHOPS[0]!), fascia: BLUE, door: { at: 2.9, width: 2 } }, { ...unit(YONGE_SHOPS[1]!), fascia: BLUE },
      { ...unit(YONGE_SHOPS[2]!), fascia: '#2468b4', door: { at: 9, width: 1.8 } }, { ...unit(YONGE_SHOPS[3]!), fascia: '#1f4f9c', door: { at: 2, width: 1.8 } },
      { ...unit(YONGE_SHOPS[4]!), fascia: GRANITE, door: { at: 3.9, width: 2.4 } }, { ...unit(YONGE_SHOPS[5]!), sign: { text: 'BLISTER & SOLE', colour: '#e8e9e6', textColour: '#c9402f', weight: 'bold' }, door: { at: 1.4 } },
      { ...at(GERRARD_SHOPS, G, 0), sign: { text: 'RUSTY ANCHOR BAR', colour: '#b9a27c', textColour: '#c8362a', weight: 'bold' }, door: { at: 5.6 } }, { ...at(GERRARD_SHOPS, G, 1), sign: { text: 'RED OTTER TAVERN', colour: '#26282a', textColour: '#d8473a', weight: 'bold' }, door: { at: 1.4 } },
      { ...at(GERRARD_SHOPS, G, 2), fascia: GRANITE }, { ...at(GERRARD_SHOPS, G, 3), fascia: '#b98d4f', fill: '#b98d4f' }, { ...at(GERRARD_SHOPS, G, 4), fascia: GRANITE, door: { at: 1.2 } },
      { ...at(GERRARD_SHOPS, G, 5), fascia: GRANITE, door: { at: 6.4, width: 1.8 } }, { ...at(GERRARD_SHOPS, G, 6), fascia: BLUE, mullions: bar(4) },
      { ...at(PARK_SHOPS, Q, 0), sign: { text: 'BLISTER & SOLE', colour: '#e8e9e6', textColour: '#c9402f', weight: 'bold' } }, { ...at(PARK_SHOPS, Q, 1), sign: { text: 'TEA O CLOCK', colour: '#23282b', textColour: '#e9e6de' }, door: { at: 4.2 } },
      { ...at(PARK_SHOPS, Q, 2), sign: { text: 'GILDED LENS', colour: '#23282b', textColour: '#e25a35', weight: 'bold' }, door: { at: 6.8 } }, { ...at(PARK_SHOPS, Q, 3), fascia: GRANITE, door: { at: 4.7, width: 2.2 } }, { ...at(PARK_SHOPS, Q, 4), sign: { text: 'SUIT YOURSELF', colour: '#23282b', textColour: '#e9e6de', font: 'serif' }, door: { at: 2 } },
    ],
    parts: podium,
  },
  {
    osm: 'w261802899', archetype: 'tower', front: east.at(20, 0), note: '388 Yonge Street, Aura tower',
    wall: '#74858c', roof: '#7c8080', trim: STEEL, glass: '#5b7784', material: 'glass',
    bands: [{ material: 'glass', window: { width: 1.4, height: 2.6 }, floor: STOREY, spacing: 1.5, firstSill: 0.2 }], roofShape: { shape: 'flat' },
    parts: tower,
  },
];

export default entries;
