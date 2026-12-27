import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { RoofPart } from '../appearance/profile.ts';
import type { BandSpec, StreetEntry, WindowAt } from '../appearance/street-profile.ts';
import { wallFrame, type WallFrame } from '../profiles/kit/wall-frame.ts';

const row = (ats: number[], width: number, height: number, extra: Partial<WindowAt> = {}): WindowAt[] =>
  ats.map((at) => ({ at, width, height, ...extra }));
const brick = (shop: number, mortar: string, material: 'brick' | 'painted-brick' = 'brick'): BandSpec[] => [
  { to: shop, material, mortar, window: 'none' },
  { material, mortar, window: { width: 0.9, height: 1.6 }, floor: 3.3, spacing: 2.6, firstSill: 0.9 },
];

const BLACK = '#1f1f21';
const SASH = '#26272a';

const F443 = wallFrame([-12.41, -14.8], [-2.76, 19.1], [0, 0]);
const F441 = wallFrame([-10, 0.17], [-8.65, 4.99], [0, 0]);
const F437 = wallFrame([-15.88, 1.63], [-14.53, 6.49], [0, 0]);
const F435 = wallFrame([-17.09, 2.13], [-15.75, 6.95], [0, 0]);
const F433 = wallFrame([-17, 2.46], [-15.85, 6.62], [0, 0]);
const F431 = wallFrame([-17.16, 1.88], [-15.69, 7.19], [0, 0]);
const F429 = wallFrame([-14.51, 1.34], [-13.08, 6.47], [0, 0]);
const F425 = wallFrame([-16.02, -0.2], [-13.68, 8.23], [0, 0]);
const F421 = wallFrame([-20.44, 1.83], [-18.48, 8.84], [0, 0]);
const F417 = wallFrame([-8.57, -1.46], [-6.24, 6.67], [0, 0]);
const F415 = wallFrame([-9.09, -0.08], [-7.73, 4.65], [0, 0]);
const F413 = wallFrame([-9.55, 0.25], [-8.21, 4.86], [0, 0]);
const F411 = wallFrame([-9.45, -0.37], [-7.92, 4.93], [0, 0]);
const F409 = wallFrame([-10.17, 0.25], [-8.76, 5.13], [0, 0]);
const F407 = wallFrame([-9.34, -0.3], [-7.84, 4.85], [0, 0]);
const F405 = wallFrame([-9.41, 0.13], [-7.96, 5.09], [0, 0]);
const F403 = wallFrame([-15.52, 1.57], [-14.04, 6.67], [0, 0]);
const F401 = wallFrame([-15.98, 1.93], [-14.55, 6.86], [0, 0]);
const F399 = wallFrame([-15.8, 1.89], [-14.37, 6.8], [0, 0]);
const F397 = wallFrame([-15.83, 1.78], [-14.35, 6.91], [0, 0]);
const F395 = wallFrame([-13.85, 1.53], [-12.53, 6.07], [0, 0]);
const F393 = wallFrame([-13.95, 1.65], [-12.67, 6.06], [0, 0]);
const F389 = wallFrame([-10.29, -1.6], [-7.87, 6.73], [0, 0]);
const F383 = wallFrame([-14.28, -2.45], [-10.65, 10.1], [0, 0]);
const F381 = wallFrame([-14.2, 0.67], [-12.36, 6.97], [0, 0]);
const S381 = wallFrame([-12.36, 6.97], [6.78, 1.47], [0, 0]);
const E381 = wallFrame([6.78, 1.47], [4.97, -4.85], [0, 0]);

const N443 = wallFrame([2.72, -19.13], [-12.41, -14.8], [0, 0]);
const S443 = wallFrame([-2.76, 19.1], [12.44, 14.8], [0, 0]);
const E443 = wallFrame([12.44, 14.8], [2.72, -19.13], [0, 0]);
const STONE = '#b9ac97', STONE_LOW = '#98938b', BRONZE = '#4a4642', RENDER = '#a59c8e', FASCIA = '#979084';
const PIERS: [number, number][] = [[0, 0.75], [7.5, 9.5], [16.7, 18.6], [25.3, 27.4], [34.5, 35.25]];
const BAYS: [number, number][] = [[0.75, 7.5], [9.5, 16.7], [18.6, 25.3], [27.4, 34.5]];
const pier = (f: WallFrame, a: number, b: number): RoofPart[] => [f.slab(a, b, 0, 0.35, 0, 6.95, STONE), f.slab(a, b, 0, 0.42, 0, 2.7, STONE_LOW)];
const bayWindows = ([a, b]: [number, number], sill: number): WindowAt[] => {
  const w = (b - a - 0.3) / 3;
  return row([0, 1, 2].map((i) => a + 0.15 + w * (i + 0.5)), w - 0.22, 3.05 - sill, { sill, panes: [2, 2] });
};
const bun = (f: WallFrame, s: number, y: number): RoofPart[] => {
  const slice = (w0: number, w1: number, y0: number, y1: number, t: number, colour: string): RoofPart => ({
    type: 'crystal', colour,
    corners: [0.3, t].flatMap((o): CrystalPoint[] => [f.at3(s - w0, o, y + y0), f.at3(s + w0, o, y + y0), f.at3(s + w1, o, y + y1), f.at3(s - w1, o, y + y1)]),
  });
  return [f.slab(s - 0.85, s + 0.85, 0.3, 0.5, y, 1.7, '#eceae4'), slice(0.6, 0.72, 0.12, 0.42, 0.56, '#e8862e'), slice(0.74, 0.74, 0.5, 1.1, 0.56, '#c83a26'), slice(0.72, 0.5, 1.18, 1.58, 0.56, '#e8862e')];
};
const BURGER = { text: 'BURGER THING', colour: '#2b2927', textColour: '#f4f2ec', weight: 'bold' } as const;

const tiles = (f: WallFrame, ats: number[], colour: string): RoofPart[] => ats.map((s) => f.slab(s - 0.4, s + 0.4, 0, 0.1, 7.4, 0.28, colour));
const cap = (f: WallFrame, s: number, colour: string): RoofPart => f.slab(s, s + 0.35, -0.3, 0.2, 11.45, 0.35, colour);

const shopDoor = (f: WallFrame, at: number, width: number, frame: string, head = 2.3): RoofPart[] => [
  f.slab(at - width / 2 + 0.05, at + width / 2 - 0.05, 0, 0.1, 0, 0.63, '#272b30'), f.slab(at - width / 2, at + width / 2, 0, 0.1, head - 0.02, 0.09, frame),
];
const flats = (f: WallFrame, at: number, width: number, frame: string): RoofPart => f.slab(at - width / 2 - 0.2, at + width / 2 + 0.2, 0, 0.12, 2.49, 0.08, frame);

function archRing(f: WallFrame, s: number, y: number, r: number, half: number, thick: number, colour: string, n = 8, out = 0.09): RoofPart[] {
  const end = Math.asin(half / r);
  const point = (k: number, radius: number, t: number): CrystalPoint => {
    const a = -end + (2 * end * k) / n;
    return f.at3(s + radius * Math.sin(a), t, y + radius * Math.cos(a));
  };
  return Array.from({ length: n }, (_, k): RoofPart => ({
    type: 'crystal', colour, corners: [0, out].flatMap((t) => [point(k, r - thick, t), point(k + 1, r - thick, t), point(k + 1, r, t), point(k, r, t)]),
  }));
}
function oriel(f: WallFrame, box = '#dcdad4', cornice = '#e4e2dc', roof = '#3a3c40'): RoofPart[] {
  const plan = (grow: number): [number, number][] => [[0.95 - grow, 0], [4.0 + grow, 0], [3.45 + grow * 0.6, 0.6 + grow], [1.5 - grow * 0.6, 0.6 + grow]];
  const solid = (g0: number, g1: number, y0: number, y1: number, colour: string, extra: object = {}): RoofPart => ({
    type: 'crystal', colour, corners: [...plan(g0).map(([s, t]) => f.at3(s, t, y0)), ...plan(g1).map(([s, t]) => f.at3(s, t, y1))], ...extra,
  });
  const light = (s: number, t: number, width: number) => ({ from: f.at3(s, t, 4.45), to: f.at3(s, t, 5.62), width });
  return [
    solid(0, 0, 3.95, 5.75, box, { glass: '#39424a', bands: [light(1.86, 0.6, 0.46), light(2.47, 0.6, 0.46), light(3.08, 0.6, 0.46), light(1.22, 0.3, 0.44), light(3.73, 0.3, 0.44)] }),
    solid(0.16, 0.2, 5.75, 6.0, cornice),
    solid(0.12, -0.35, 6.0, 6.4, roof),
  ];
}

const hood = (f: WallFrame, s0: number, s1: number, y: number, colour: string): RoofPart[] => [
  f.slab(s0, s1, 0, 0.12, y, 0.14, colour), f.slab(s0, s0 + 0.14, 0, 0.12, y - 0.65, 0.65, colour), f.slab(s1 - 0.14, s1, 0, 0.12, y - 0.65, 0.65, colour),
];
const disc = (f: WallFrame, s: number, y: number, r: number, colour: string): RoofPart => ({
  type: 'crystal', colour,
  corners: [0.02, 0.14].flatMap((t) => Array.from({ length: 8 }, (_, k) => f.at3(s + r * Math.cos((k * Math.PI) / 4), t, y + r * Math.sin((k * Math.PI) / 4)))),
});
const halfDisc = (f: WallFrame, s: number, y: number, r: number, t0: number, t1: number, colour: string, rise = r): RoofPart => ({
  type: 'crystal', colour,
  corners: [t0, t1].flatMap((t) => Array.from({ length: 6 }, (_, k) => f.at3(s + r * Math.cos((k * Math.PI) / 5), t, y + rise * Math.sin((k * Math.PI) / 5)))),
});

const SLATE = '#4b3e39', EAVE = '#4a302b', CREAM = '#cdc5b2', PANE = '#3a434c';
const EAVES = 7.5;
const slope = (foot: [number, number, number, number], top: [number, number, number, number], y: number, colour: string, y0 = EAVES): RoofPart => ({
  type: 'crystal', colour,
  corners: ([[foot, y0], [top, y]] as const).flatMap(([[s0, s1, t0, t1], h]): CrystalPoint[] => [F381.at3(s0, t0, h), F381.at3(s1, t0, h), F381.at3(s1, t1, h), F381.at3(s0, t1, h)]),
});
const pavilion = (foot: [number, number, number, number], top: [number, number, number, number], y: number): RoofPart[] => {
  const [s0, s1, t0, t1] = top;
  const wide: [number, number, number, number] = [s0 - 0.28, s1 + 0.28, t0 - 0.28, t1 + 0.28];
  return [slope(foot, top, y, SLATE), slope(top, wide, y + 0.32, '#673a34', y), slope(wide, wide, y + 0.5, '#3b302d', y + 0.32)];
};
const dormer = (f: WallFrame, s: number): RoofPart[] => [
  f.slab(s - 0.58, s + 0.58, -1.0, 0.04, 7.72, 1.55, CREAM), halfDisc(f, s, 9.22, 0.72, -1.2, 0.1, CREAM, 0.8),
  f.slab(s - 0.8, s + 0.8, -0.3, 0.16, 9.14, 0.16, CREAM), f.slab(s - 0.72, s + 0.72, -0.1, 0.2, 7.62, 0.12, CREAM),
  sash(f, s, 7.84, 0.76, 1.32, 0.04), halfDisc(f, s, 9.16, 0.36, 0, 0.17, PANE, 0.34),
];
function sash(f: WallFrame, s: number, y: number, width: number, height: number, out = 0): RoofPart {
  return f.window(s, y, width, height, '#dedcd6', PANE, { depth: 0.08 + out, bar: 0.07 });
}
const surround = (f: WallFrame, s: number, y0: number, y1: number, width: number): RoofPart[] => {
  const half = width / 2 + 0.2, rise = 0.22, r = (half * half + rise * rise) / (2 * rise);
  return [
    f.slab(s - half, s - half + 0.2, 0, 0.12, y0, y1 - y0, CREAM), f.slab(s + half - 0.2, s + half, 0, 0.12, y0, y1 - y0, CREAM),
    f.slab(s - half + 0.1, s + half - 0.1, 0, 0.09, y1 - 0.06, 0.16, '#c0b59d'), ...archRing(f, s, y1 + rise + 0.12 - r, r, half, 0.2, CREAM, 4, 0.14),
  ];
};
const paint = (pieces: [number, number, number, number][], colour: string): RoofPart[] => pieces.map(([a, b, y0, y1]) => S381.slab(a, b, 0, 0.06, y0, y1 - y0, colour));
const barred = (f: WallFrame, s: number, y: number, width: number, height: number, colour: string): RoofPart[] => [
  f.window(s, y, width, height, colour, PANE, { depth: 0.1, bar: 0.05 }),
  ...[-0.25, 0, 0.25].map((k) => f.slab(s + k * width - 0.015, s + k * width + 0.015, 0.1, 0.17, y, height, colour)),
];

const entries: StreetEntry[] = [
  {
    osm: 'w204344894', archetype: 'shop-row', front: [-7.6, 2.1], note: '443 Spadina Avenue (College corner)',
    wall: BRONZE, roof: '#5a5a58', trim: '#5c5852', glass: '#30363a', material: 'plain',
    bands: [{ material: 'plain', window: 'none' }],
    roofShape: { shape: 'flat' },
    floorsFrom: 3.75,
    floors: [{ height: 3.2, frame: '#57534d', lintel: 'none', windows: [...bayWindows(BAYS[0]!, 0.4), ...bayWindows(BAYS[1]!, 0.4), ...bayWindows(BAYS[2]!, 1.35), ...bayWindows(BAYS[3]!, 0.9)] }],
    shop: { height: 3.75, frame: '#3a3734', mullions: { count: 3, colour: '#57534d' }, riser: { height: 0.45, colour: '#a39c90' } },
    shops: [
      { from: 0.8, to: 7.45, signHeight: 0.6, sign: BURGER },
      { from: 9.55, to: 13.0, signHeight: 0.55, fascia: BRONZE, mullions: { count: 2, colour: '#57534d' } },
      { from: 13.0, to: 16.65, signHeight: 0.55, fascia: BRONZE, fill: '#34322f', mullions: { count: 2, colour: '#57534d' }, door: { at: 0.7, height: 2.4 } },
      { from: 18.65, to: 25.25, height: 4.95, signHeight: 1.1, sign: { text: 'POPEYELESS CHICKEN', colour: '#2f2622', textColour: '#ee7a26', weight: 'bold' }, frame: '#4a3a30', door: { at: 0.9, width: 1.5 } },
      { from: 27.45, to: 34.45, height: 4.5, signHeight: 1.05, sign: { text: 'PIZZA NOVELLA', colour: '#2f6e45', textColour: '#e0473a', font: 'serif', weight: 'bold' }, mullions: { count: 4, colour: '#57534d' }, door: { at: 6.1, width: 1.5 } },
      { wall: [-1.4, -17.95], from: 1.0, to: 5.1, height: 3.9, signHeight: 1.0, sign: { text: 'GRILL & GO', colour: '#19191a', textColour: '#f2f0ea', weight: 'bold' }, door: { at: 3.3 } },
      { wall: [-3.7, -17.3], from: 5.3, to: 8.3, height: 3.75, signHeight: 0.6, sign: { text: 'PIXEL PLAZA CAFE', colour: '#3a8a52', textColour: '#f2f0ea', font: 'serif' }, mullions: { count: 2 }, door: { at: 2.2 } },
      { wall: [-10, -15.5], from: 11.1, to: 14.6, signHeight: 0.6, sign: BURGER, mullions: { count: 2 }, door: { at: 1.7, width: 1.6 } },
    ],
    parts: [
      ...PIERS.flatMap(([a, b]) => pier(F443, a, b)),
      ...pier(N443, 0, 0.95), F443.slab(-0.35, 0, -0.95, 0.35, 0, 6.95, STONE), F443.slab(-0.42, 0, -0.95, 0.42, 0, 2.7, STONE_LOW),
      F443.slab(-0.55, 35.45, -0.3, 0.55, 6.95, 0.8, FASCIA), N443.slab(-0.05, 15.74, -0.3, 0.55, 6.95, 0.8, FASCIA),
      F443.slab(18.6, 25.3, 0, 0.6, 6.7, 0.24, '#c2453c'), F443.slab(18.0, 18.22, 0.35, 0.95, 3.5, 2.8, '#cc3328'),
      F443.slab(13.1, 14.3, 0.1, 0.8, 0, 0.18, '#8c8a86'), F443.slab(32.6, 34.4, 0.1, 0.8, 0, 0.18, '#8c8a86'),
      ...bun(F443, 8.5, 4.75), ...bun(N443, 14.8, 4.75),
      ...[2.25, 4.45, 6.65, 8.95, 11.2, 13.45].map((s) => N443.window(s, 4.2, 2.05, 2.55, '#57534d', '#30363a')),
      N443.slab(8.45, 10.95, 0.02, 1.3, 0, 2.75, '#d3c7a2'), N443.slab(9.2, 10.2, 1.3, 1.36, 0.9, 1.4, '#6a3a34'),
      S443.slab(0, 15.8, 0, 0.1, 0, 7.7, RENDER), E443.slab(0, 35.3, 0, 0.1, 0, 7.7, RENDER),
      S443.slab(0.6, 9.5, 0.1, 0.13, 0.3, 2.5, '#3c4a4c'), S443.slab(1.4, 3.6, 0.13, 0.15, 0.5, 2.1, '#5f8a3e'), S443.slab(4.6, 7.2, 0.13, 0.15, 0.4, 1.3, '#8a4a38'),
    ],
  },
  {
    osm: 'w1017584899', archetype: 'shop-row', front: [-9.33, 2.58], note: '441 Spadina Avenue',
    wall: '#937c72', roof: '#9aa0a0', trim: '#2a2628', glass: '#30353a',
    bands: brick(4.4, '#b3a79d'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.55, sill: 0.3, frame: SASH, lintel: 'none', windows: row([1.42, 3.82], 0.85, 2.15, { panes: [1, 2] }) },
      { height: 3.0, sill: 0.15, frame: SASH, lintel: '#85685c', windows: row([1.42, 3.82], 0.85, 2.15, { head: 'round', panes: [1, 2] }) },
    ],
    doors: [{ at: 0.6, width: 0.8, height: 2.3, colour: '#2c2624', panels: 3, recess: 0.15 }],
    mouldings: {
      courses: [{ at: 4.4, height: 0.15, out: 0.14, colour: '#28282a' }, { at: 6.97, height: 0.24, colour: '#a39489' }, { at: 7.88, height: 0.14, out: 0.08, colour: '#94857a' }],
      pilasters: { at: [0.18, 2.62, 4.78], width: 0.35, out: 0.08, colour: '#8a7268', from: 4.55 },
      cornice: { colour: '#5e544e', height: 0.5, out: 0.3, brackets: 10 },
    },
    shop: { height: 4.4, frame: BLACK, riser: { height: 0.62, colour: BLACK } },
    shops: [{ from: 0.05, to: 4.96, signHeight: 0.95, fascia: BLACK, fill: '#9fb0aa', mullions: { count: 3, colour: BLACK }, door: { at: 1.55, width: 0.85 } }],
    parts: [
      ...shopDoor(F441, 1.6, 0.85, BLACK), flats(F441, 0.6, 0.8, BLACK),
      ...tiles(F441, [1.42, 3.82], '#8a7a70'), wallFrame([8.6, -5.02], [-10, 0.17], [0, 0]).slab(3.1, 19.3, 0, 0.1, 0, 11.4, '#8a6a5e'),
    ],
  },
  {
    osm: 'w1017584898', archetype: 'shop-row', front: [-15.2, 4.06], note: '437 Spadina Avenue',
    wall: '#876a5f', roof: '#a4a9a8', trim: '#735a50', glass: '#30353a',
    bands: brick(4.4, '#a5978c'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.55, sill: 0.3, frame: SASH, lintel: 'none', windows: row([1.75, 3.85], 0.8, 2.15, { panes: [1, 2] }) },
      { height: 3.0, sill: 0.15, frame: SASH, lintel: '#7a5c50', windows: row([1.75, 3.85], 0.8, 2.15, { head: 'round', panes: [1, 2] }) },
    ],
    mouldings: {
      courses: [{ at: 4.4, height: 0.15, out: 0.14, colour: '#28282a' }, { at: 6.97, height: 0.24, colour: '#94837a' }, { at: 7.88, height: 0.14, out: 0.08, colour: '#887468' }],
      pilasters: { at: [0.18, 2.8], width: 0.35, out: 0.08, colour: '#7d6156', from: 4.55 },
      cornice: { colour: '#584e48', height: 0.5, out: 0.3, brackets: 10 },
    },
    shop: { height: 4.4, frame: BLACK, riser: { height: 0.62, colour: BLACK } },
    shops: [{ from: 0.4, to: 4.9, height: 4.3, signHeight: 0.95, sign: { text: 'SNUG CORNER GIFTS', colour: '#c08a48', textColour: '#2a2019', weight: 'bold' }, mullions: { count: 3, colour: BLACK }, door: { at: 0.75, width: 0.9 } }],
    parts: [...shopDoor(F437, 1.15, 0.9, BLACK), ...tiles(F437, [1.75, 3.85], '#7e6a60')],
  },
  {
    osm: 'w1017584897', archetype: 'shop-row', front: [-16.42, 4.54], note: '435 Spadina Avenue',
    wall: '#9b8a83', roof: '#5a5654', trim: '#2a2628', glass: '#30353a',
    bands: brick(4.4, '#bdb2aa'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.55, sill: 0.3, frame: SASH, lintel: 'none', windows: row([1.6, 3.7], 0.85, 2.15, { panes: [1, 2] }) },
      { height: 3.0, sill: 0.15, frame: SASH, lintel: 'none', windows: row([1.6, 3.7], 0.85, 2.15, { head: 'round', panes: [1, 2] }) },
    ],
    doors: [{ at: 0.7, width: 0.8, height: 2.3, colour: '#2c2624', panels: 3, recess: 0.15, transom: 0.6 }],
    mouldings: {
      courses: [{ at: 4.4, height: 0.15, out: 0.14, colour: '#28282a' }, { at: 6.97, height: 0.24, colour: '#a08c82' }, { at: 7.9, height: 0.12, out: 0.1, colour: '#b9b6b0' }],
      pilasters: { at: [0.18, 4.78], width: 0.35, out: 0.12, colour: '#8c6c62', from: 4.55 },
      cornice: { colour: '#6e645e', height: 0.35, out: 0.2 },
    },
    shop: { height: 4.4, frame: BLACK, riser: { height: 0.62, colour: BLACK } },
    shops: [{ from: 0.05, to: 4.95, signHeight: 0.95, sign: { text: "PLUM'S GARDEN", colour: BLACK, textColour: '#c4c6c8', weight: 'bold' }, mullions: { count: 1, colour: BLACK }, door: { at: 2.0, width: 0.85 } }],
    parts: [
      ...shopDoor(F435, 2.05, 0.85, BLACK),
      ...tiles(F435, [1.6, 3.7], '#8e8078'), F435.slab(0.4, 4.6, 0, 0.1, 10.35, 0.36, '#a9a49e'), cap(F435, 0, '#8a6458'), cap(F435, 4.65, '#8a6458'),
    ],
  },
  {
    osm: 'w1017584896', archetype: 'shop-row', front: [-16.42, 4.54], note: '433 Spadina Avenue',
    wall: '#705549', roof: '#a4a9a8', trim: '#2a2628', glass: '#30353a',
    bands: brick(4.4, '#857468'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.55, sill: 0.3, frame: SASH, lintel: 'none', windows: row([1.42, 3.36], 0.82, 2.15, { head: 'segment', panes: [1, 2] }) },
      { height: 3.0, sill: 0.15, frame: SASH, lintel: '#66493d', windows: row([1.42, 3.36], 0.82, 2.15, { head: 'round', panes: [1, 2] }) },
    ],
    doors: [{ at: 3.65, width: 0.78, height: 2.3, colour: '#2c2624', panels: 3, recess: 0.15 }],
    mouldings: {
      courses: [{ at: 4.4, height: 0.15, out: 0.14, colour: '#28282a' }, { at: 6.97, height: 0.26, colour: '#8d7c67' }, { at: 7.88, height: 0.14, out: 0.08, colour: '#6a5247' }],
      cornice: { colour: '#4a3f39', height: 0.5, out: 0.3, brackets: 8 },
    },
    shop: { height: 4.4, frame: BLACK, riser: { height: 0.62, colour: BLACK } },
    shops: [{ from: 0.05, to: 4.25, signHeight: 0.95, fascia: BLACK, fill: '#8ea39e', mullions: { count: 1, colour: BLACK }, door: { at: 2.3, width: 0.9 } }],
    parts: [...shopDoor(F433, 2.35, 0.9, BLACK), flats(F433, 3.65, 0.78, BLACK), ...tiles(F433, [1.42, 3.36], '#66503f')],
  },
  {
    osm: 'w1017584895', archetype: 'shop-row', front: [-16.42, 4.54], note: '431 Spadina Avenue',
    wall: '#955a50', roof: '#a4a9a8', trim: '#2a2628', glass: '#30353a',
    bands: brick(4.4, '#7e4a42', 'painted-brick'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.55, sill: 0.3, frame: SASH, lintel: 'none', windows: row([1.55, 4.05], 0.88, 2.15, { panes: [1, 2] }) },
      { height: 3.0, sill: 0.15, frame: SASH, lintel: '#8a4c43', windows: row([1.55, 4.05], 0.88, 2.15, { head: 'round', panes: [1, 2] }) },
    ],
    doors: [{ at: 0.65, width: 0.8, height: 2.3, colour: '#2c2624', panels: 3, recess: 0.15 }],
    mouldings: {
      courses: [{ at: 4.4, height: 0.15, out: 0.14, colour: '#28282a' }, { at: 6.97, height: 0.26, colour: '#b3a395' }, { at: 7.88, height: 0.14, out: 0.08, colour: '#7c665c' }],
      pilasters: { at: [0.18, 2.78, 5.33], width: 0.35, out: 0.08, colour: '#8a5046', from: 4.55 },
      cornice: { colour: '#6a4138', height: 0.5, out: 0.3, brackets: 11 },
    },
    shop: { height: 4.4, frame: BLACK, riser: { height: 0.62, colour: BLACK } },
    shops: [{ from: 0.05, to: 5.45, signHeight: 0.95, sign: { text: 'SEOUL GRILL BUFFET', colour: BLACK, textColour: '#e03a34', weight: 'bold' }, mullions: { count: 3, colour: BLACK }, door: { at: 1.95, width: 1.0 } }],
    parts: [
      ...shopDoor(F431, 2.0, 1.0, BLACK), flats(F431, 0.65, 0.8, BLACK),
      ...tiles(F431, [1.55, 4.05], '#76675a'), cap(F431, 0, '#7c463d'), cap(F431, 5.16, '#7c463d'),
      wallFrame([-15.69, 7.19], [16.7, -1.9], [0, 0]).slab(0, 16, 0, 0.1, 7.7, 3.75, '#a8857c'),
      wallFrame([-15.69, 7.19], [16.7, -1.9], [0, 0]).slab(1.5, 9.5, 0.1, 0.13, 8.1, 2.3, '#d2ccc8'),
    ],
  },
  {
    osm: 'w1017584894', archetype: 'shop-row', front: [-13.8, 3.9], note: '429 Spadina Avenue',
    wall: '#955643', roof: '#b4b8b6', trim: '#80483a', glass: '#343a40',
    bands: brick(4.25, '#7e4738', 'painted-brick'), roofShape: { shape: 'flat' },
    floors: [{ height: 3.0, sill: 0.35, frame: '#2a2a2c', lintel: 'none', windows: row([1.75, 3.7], 0.78, 1.8, { panes: [1, 2] }) }],
    mouldings: { cornice: { colour: '#7e5244', height: 0.45, out: 0.3 } },
    shop: { height: 4.25, frame: BLACK, riser: { height: 0.62, colour: BLACK } },
    shops: [{ from: 0.05, to: 5.28, signHeight: 0.95, fascia: BLACK, mullions: { count: 4, colour: BLACK }, door: { at: 1.5, width: 0.95 } }],
    parts: [
      ...shopDoor(F429, 1.55, 0.95, BLACK),
      F429.slab(0, 0.32, 0, 0.34, 6.7, 1.25, '#7a5548'), F429.slab(5.0, 5.32, 0, 0.34, 6.7, 1.25, '#7a5548'),
    ],
  },
  {
    osm: 'w1017584893', archetype: 'shop-row', front: [-14.85, 4.0], note: '425-427 Spadina Avenue',
    wall: '#865850', roof: '#5c5e60', trim: '#6e463f', glass: '#3a4248',
    bands: brick(3.7, '#6e4640', 'painted-brick'), roofShape: { shape: 'flat' },
    floors: [{
      height: 3.3, sill: 0.8, frame: '#dedcd6', lintel: 'none',
      windows: [...row([1.15, 3.0], 0.78, 1.85, { panes: [1, 2] }), { at: 6.4, width: 2.5, height: 2.0, sill: 0.45, panes: [3, 2] }],
    }],
    mouldings: { pilasters: { at: [4.2, 8.52], width: 0.34, out: 0.12, colour: '#6e463f', from: 3.7 }, cornice: { colour: '#553832', height: 0.45, out: 0.25, brackets: 15 } },
    shop: { height: 3.65, frame: '#8d7d74', riser: { height: 0.95, colour: '#8d7d74', material: 'stone' } },
    shops: [
      { from: 0.05, to: 6.75, signHeight: 0.92, sign: { text: 'LUCKY GOOSE TRADING CO.', colour: '#b8262c', textColour: '#e8c860', font: 'serif', weight: 'bold' }, awning: '#d5d0c6', mullions: { count: 4, colour: '#6a625c' } },
      { from: 6.8, to: 8.65, signHeight: 0.92, sign: { text: 'SOUVENIRS', colour: '#a82428', textColour: '#f0e6c8', weight: 'bold' }, awning: '#d5d0c6', door: { at: 0.9, width: 1.3 } },
    ],
    parts: [
      ...shopDoor(F425, 7.7, 1.3, '#8d7d74'),
      F425.slab(2.05, 4.35, 0, 0.12, 0, 2.7, '#8d7d74'), F425.slab(0, 4.05, 0, 0.12, 3.7, 0.6, '#463832'), F425.slab(4.35, 8.74, 0, 0.1, 3.7, 0.36, '#665248'),
      F425.slab(4.0, 4.4, -0.2, 0.3, 7.8, 0.4, '#4a3029'), F425.slab(8.35, 8.72, -0.2, 0.3, 7.8, 0.4, '#4a3029'),
    ],
  },
  {
    osm: 'w1017584891', archetype: 'shop-row', front: [-19.46, 5.34], note: '421-423 Spadina Avenue',
    wall: '#a0a3a6', roof: '#5c5e60', trim: '#43362e', glass: '#3a4248',
    bands: [
      { to: 3.7, material: 'stucco', window: 'none' },
      { to: 7.15, material: 'stucco', window: { width: 0.9, height: 1.6 }, floor: 3.3, spacing: 2.6, firstSill: 0.9 },
      { material: 'brick', colour: '#5c4a42', mortar: '#4c3d36', window: 'none' },
    ],
    roofShape: { shape: 'flat' },
    floors: [{ height: 3.3, sill: 0.4, frame: '#43362e', lintel: 'none', windows: [{ at: 1.95, width: 2.15, height: 1.8, panes: [2, 2] }, { at: 5.4, width: 2.25, height: 1.8, panes: [2, 2] }] }],
    doors: [{ at: 0.68, width: 0.8, height: 2.2, colour: '#35281f', glazed: true, recess: 0.15 }],
    mouldings: { courses: [{ at: 7.12, height: 0.08, colour: '#7a7c7e' }], cornice: { colour: '#3e3632', height: 0.15, out: 0.12 } },
    shop: { height: 3.7, frame: '#d2d0ca', riser: { height: 0.65, colour: '#c6c4be' } },
    shops: [{ from: 1.2, to: 7.22, signHeight: 1.0, sign: { text: 'MAMA BAO DUMPLINGS', colour: '#b02a2c', textColour: '#ecc850', font: 'serif', weight: 'bold' }, mullions: { count: 2, colour: '#4a4846' }, door: { at: 1.05, width: 1.25 } }],
    parts: [
      ...shopDoor(F421, 2.25, 1.25, '#d2d0ca'),
      F421.slab(0.02, 1.15, 0, 0.1, 2.5, 1.15, '#4c3a2e'),
      F421.slab(1.2, 7.22, 0, 0.12, 3.68, 0.07, '#2e6a48'), F421.slab(1.2, 7.22, 0, 0.12, 2.64, 0.07, '#2e6a48'),
      F421.slab(3.56, 3.76, 0.2, 1.1, 4.4, 2.6, '#b02a2c'), F421.slab(3.53, 3.79, 0.42, 0.88, 4.75, 1.9, '#d8ac48'), F421.slab(3.62, 3.7, 0, 0.2, 5.6, 0.08, '#3a3a3a'),
    ],
  },
  {
    osm: 'w1017584892', archetype: 'shop-row', front: [-7.4, 2.6], note: '417-419 Spadina Avenue',
    wall: '#a3a5a8', roof: '#4c5054', trim: '#8c8e90', glass: '#343a40',
    bands: brick(3.7, '#84868a', 'painted-brick'), roofShape: { shape: 'flat' },
    floors: [{
      height: 2.9, sill: 0.35, lintel: 'none',
      windows: [
        { at: 1.7, width: 0.7, height: 1.9, frame: '#e2e0da', panes: [1, 2] }, { at: 3.45, width: 0.56, height: 1.9, frame: '#e2e0da', panes: [1, 2] },
        { at: 5.1, width: 0.56, height: 1.9, frame: '#3a332e', panes: [1, 2] }, { at: 6.95, width: 0.76, height: 1.9, frame: '#3a332e', panes: [1, 2] },
      ],
    }],
    mouldings: { cornice: { colour: '#b5a98f', height: 0.6, out: 0.28 } },
    shop: { height: 3.7, frame: '#1d1b1b' },
    shops: [
      { from: 0.05, to: 4.15, signHeight: 1.0, sign: { text: 'IRON FIST DUCK', colour: '#191718', textColour: '#c42e2c', font: 'serif', weight: 'bold' }, riser: { height: 0.8, colour: '#1d1b1b' }, door: { at: 3.35, width: 0.9 } },
      { from: 4.32, to: 8.4, height: 3.2, signHeight: 0.62, frame: '#40322a', sign: { text: 'JADE CRANE ARTS & CRAFTS', colour: '#2b478f', textColour: '#eceff2', font: 'serif', weight: 'bold' }, riser: { height: 0.62, colour: '#40322a' }, mullions: { count: 6, colour: '#40322a' }, door: { at: 0.8, width: 0.9 } },
    ],
    parts: [
      ...shopDoor(F417, 3.4, 0.9, '#1d1b1b'), ...shopDoor(F417, 5.12, 0.9, '#40322a'),
      ...([[0, 4.23, 3.7, 3.99], [0, 4.23, 6.02, 6.9], [0, 1.28, 3.99, 6.02], [2.12, 3.1, 3.99, 6.02], [3.8, 4.23, 3.99, 6.02]] as const).map(([a, b, y0, y1]) => F417.slab(a, b, 0, 0.1, y0, y1 - y0, '#a85549')),
      ...[0, 4.08, 8.14].map((s) => F417.slab(s, s + 0.32, 0, 0.36, 6.25, 1.27, '#b5a98f')),
      F417.slab(4.3, 8.42, 0, 0.2, 3.24, 0.46, '#4c3e35'),
    ],
  },
  {
    osm: 'w1017585402', archetype: 'shop-row', front: [-8.41, 2.28], note: '415 Spadina Avenue',
    wall: '#90564c', roof: '#6a6e72', trim: '#5a4636', glass: '#343a40',
    bands: brick(3.8, '#7a463d', 'painted-brick'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.1, sill: 0.25, frame: '#38302c', lintel: 'none', windows: row([1.42, 3.4], 1.08, 1.85, { panes: [1, 2] }) },
      { height: 3.1, sill: 0.3, frame: '#38302c', lintel: 'none', windows: row([1.3, 3.55], 0.75, 1.75, { panes: [1, 2] }) },
    ],
    doors: [{ at: 3.9, width: 0.7, height: 2.3, colour: '#5a4636', panels: 2, recess: 0.15 }],
    mouldings: {
      courses: [{ at: 6.12, height: 0.14, out: 0.1, colour: '#7a433a' }, { at: 6.75, height: 0.1, colour: '#7a433a' }, { at: 9.25, height: 0.14, out: 0.1, colour: '#7a433a' }],
      pilasters: { at: [0.2, 4.65], width: 0.4, out: 0.1, colour: '#874e45', from: 3.8 },
      cornice: { colour: '#7a433a', height: 0.4, out: 0.18, brackets: 12 },
    },
    shop: { height: 3.75, frame: '#c4c0b8', riser: { height: 0.2 } },
    shops: [{ from: 0.42, to: 4.4, signHeight: 0.85, sign: { text: 'SCARLET LEAF TEA', colour: '#63503f', textColour: '#f0ece2' }, mullions: { count: 2, colour: '#c4c0b8' }, door: { at: 2.4, width: 0.9 } }],
    parts: [
      ...shopDoor(F415, 2.82, 0.9, '#c4c0b8'), flats(F415, 3.9, 0.7, '#5a4636'), F415.slab(0.56, 2.35, 0, 0.1, 0.2, 0.43, '#2c3238'),
      F415.slab(0, 0.4, 0, 0.16, 0, 2.9, '#66362f'), F415.slab(4.45, 4.9, 0, 0.16, 0, 2.9, '#66362f'),
      F415.slab(1.95, 2.9, 0, 0.1, 7.2, 1.75, '#997b6c'),
      F415.slab(0.85, 2.0, 0.02, 0.26, 3.82, 0.2, '#7a5a40'), F415.slab(2.85, 3.95, 0.02, 0.26, 3.82, 0.2, '#7a5a40'),
      wallFrame([4.9, -4.1], [-9.09, -0.08], [0, 0]).slab(0.3, 14.5, 0, 0.1, 7.3, 3.5, '#7e5148'),
      wallFrame([4.9, -4.1], [-9.09, -0.08], [0, 0]).slab(6.5, 13, 0.1, 0.13, 7.6, 1.7, '#5a86a6'),
    ],
  },
  {
    osm: 'w1017585401', archetype: 'shop-row', front: [-8.88, 2.55], note: '413 Spadina Avenue',
    wall: '#89564a', roof: '#6a6e72', trim: '#75423a', glass: '#39424a',
    bands: [{ to: 7.0, material: 'painted-brick', mortar: '#74463d', window: 'none' }, { material: 'brick', mortar: '#8f7568', window: { width: 0.9, height: 1.6 }, floor: 3.3, spacing: 2.6, firstSill: 0.4 }],
    roofShape: { shape: 'flat' },
    floorsFrom: 7.0,
    floors: [{ height: 3.1, sill: 0.25, frame: '#dcdad4', lintel: '#75423a', windows: [...row([1.02, 3.85], 0.8, 1.75, { panes: [1, 2] }), { at: 2.44, width: 0.8, height: 2.35, head: 'round', panes: [1, 2] }] }],
    mouldings: {
      courses: [{ at: 6.98, height: 0.14, out: 0.08, colour: '#7e483f' }],
      pilasters: { at: [0.17, 4.63], width: 0.34, out: 0.12, colour: '#7e483f' },
      cornice: { colour: '#7a4a3f', height: 0.16, out: 0.08 },
    },
    shop: { height: 3.45, frame: '#b9b5ae', riser: { height: 0.62, colour: '#9a968f' } },
    shops: [{ from: 0.38, to: 4.42, signHeight: 0.8, sign: { text: 'CREPE EXPECTATIONS', colour: '#e6e3de', textColour: '#c0302e', weight: 'bold' }, mullions: { count: 3, colour: '#b9b5ae' }, door: { at: 1.0, width: 1.6 } }],
    parts: [
      ...shopDoor(F413, 1.38, 1.6, '#b9b5ae'),
      F413.slab(0.05, 4.75, 0, 0.3, 3.5, 0.42, '#1f4a3c'), ...oriel(F413), ...archRing(F413, 2.45, 4.0, 2.85, 2.2, 0.38, '#6e3d35'),
    ],
  },
  {
    osm: 'w1017585403', archetype: 'shop-row', front: [-8.69, 2.28], note: '411 Spadina Avenue',
    wall: '#955248', roof: '#55585a', trim: '#2c2422', glass: '#343a40',
    bands: brick(3.85, '#7c443b', 'painted-brick'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.2, sill: 0.25, frame: '#4a3229', lintel: '#b3ada2', windows: row([1.75, 3.85], 1.35, 1.85, { panes: [2, 2] }) },
      { height: 3.0, sill: 0.25, frame: '#4a3229', lintel: 'none', windows: row([1.42, 2.78, 4.14], 0.85, 1.65, { panes: [1, 2] }) },
    ],
    doors: [{ at: 4.6, width: 0.75, height: 2.3, colour: '#2c2422', panels: 2, recess: 0.15 }],
    mouldings: {
      courses: [{ at: 3.86, height: 0.14, out: 0.08, colour: '#a59f95' }, { at: 7.08, height: 0.16, out: 0.08, colour: '#a59f95' }, { at: 9.75, height: 0.12, out: 0.08, colour: '#7c433a' }],
      pilasters: { at: [0.24, 5.26], width: 0.46, out: 0.12, colour: '#8c4c43' },
      cornice: { colour: '#7c433a', height: 0.4, out: 0.18, brackets: 13 },
    },
    shop: { height: 3.85, frame: '#2a2624', riser: { height: 0.6, colour: '#1f1d1d' } },
    shops: [{ from: 0.5, to: 5.02, signHeight: 1.1, sign: { text: 'REWIND RECORDS', colour: '#c02a2e', textColour: '#f4f0ea', weight: 'bold' }, mullions: { count: 4, colour: '#2a2624' }, door: { at: 3.05, width: 0.95 } }],
    parts: [
      ...shopDoor(F411, 3.55, 0.95, '#2a2624'), flats(F411, 4.6, 0.75, '#2c2422'),
      F411.slab(0.8, 4.76, 0, 0.1, 9.02, 0.28, '#b3ada2'),
    ],
  },
  {
    osm: 'w1017585404', archetype: 'shop-row', front: [-9.47, 2.69], note: '409 Spadina Avenue',
    wall: '#9b5047', roof: '#8c8880', trim: '#31363c', glass: '#3a4248',
    bands: brick(3.85, '#80423a', 'painted-brick'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.2, sill: 0.25, frame: '#d2d0ca', lintel: '#8d908c', windows: row([1.65, 3.6], 1.25, 1.85, { panes: [1, 2] }) },
      { height: 3.0, sill: 0.25, frame: '#d2d0ca', lintel: '#8d908c', windows: row([1.65, 3.6], 1.25, 1.65, { panes: [1, 2] }) },
    ],
    doors: [{ at: 1.05, width: 0.8, height: 2.3, colour: '#31363c', panels: 3, recess: 0.15 }],
    mouldings: {
      courses: [{ at: 3.86, height: 0.14, out: 0.08, colour: '#8d908c' }, { at: 7.08, height: 0.16, out: 0.08, colour: '#8d908c' }],
      pilasters: { at: [0.22, 4.8], width: 0.36, out: 0.1, colour: '#8e4840', from: 3.85 },
      cornice: { colour: '#7b7771', height: 0.38, out: 0.12 },
    },
    shop: { height: 3.85, frame: '#31363c', riser: { height: 0.8, colour: '#31363c' } },
    shops: [{ from: 0.45, to: 5.0, signHeight: 1.1, fascia: '#202124', mullions: { count: 3, colour: '#31363c' }, door: { at: 1.7, width: 0.85 } }],
    parts: [
      ...shopDoor(F409, 2.15, 0.85, '#31363c'), flats(F409, 1.05, 0.8, '#31363c'),
      F409.slab(0, 0.42, 0, 0.15, 0, 3.85, '#3b4047'),
    ],
  },
  {
    osm: 'w1017585405', archetype: 'shop-row', front: [-8.59, 2.28], note: '407 Spadina Avenue',
    wall: '#a1928a', roof: '#77736c', trim: '#2a2b2c', glass: '#3a4248',
    bands: brick(3.85, '#8d6a60', 'painted-brick'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.2, sill: 0.25, frame: '#dddbd6', lintel: '#aaa59c', windows: row([1.5, 3.72], 1.3, 1.85, { panes: [2, 2] }) },
      { height: 3.0, sill: 0.25, frame: '#dddbd6', lintel: '#aaa59c', windows: row([1.5, 3.72], 1.3, 1.7, { panes: [2, 2] }) },
    ],
    doors: [{ at: 4.4, width: 0.75, height: 2.3, colour: '#2f3a33', panels: 2, recess: 0.15 }],
    mouldings: {
      courses: [{ at: 7.02, height: 0.16, out: 0.08, colour: '#948880' }],
      cornice: { colour: '#7d7670', height: 0.2, out: 0.1 },
    },
    shop: { height: 3.85, frame: '#1f2022', riser: { height: 0.62, colour: '#1f2022' } },
    shops: [{ from: 0.25, to: 4.85, signHeight: 1.05, sign: { text: 'SMOULDER BOWL', colour: '#19191b', textColour: '#d23a2e', weight: 'bold' }, mullions: { count: 3, colour: '#1f2022' }, door: { at: 2.75, width: 0.9 } }],
    parts: [
      ...shopDoor(F407, 3.0, 0.9, '#1f2022'), flats(F407, 4.4, 0.75, '#2a2b2c'),
      ...hood(F407, 0.65, 4.6, 9.45, '#7b665e'), ...hood(F407, 0.65, 4.6, 6.45, '#7b665e'),
      F407.slab(4.94, 5.36, 0, 0.14, 0, 10.9, '#a59e95'), F407.slab(4.94, 5.36, -0.3, 0.14, 10.9, 0.35, '#a59e95'),
    ],
  },
  {
    osm: 'w1017585406', archetype: 'shop-row', front: [-8.69, 2.61], note: '405 Spadina Avenue',
    wall: '#814a40', roof: '#6b6864', trim: '#2c2627', glass: '#39424a',
    bands: [{ to: 7.0, material: 'brick', mortar: '#6b4038', window: 'none' }, { to: 9.75, material: 'brick', mortar: '#6b4038', window: { width: 0.9, height: 1.6 }, spacing: 2.6, firstSill: 0.4 }, { material: 'stucco', colour: '#8d625b', window: 'none' }],
    roofShape: { shape: 'flat' },
    floorsFrom: 7.0,
    floors: [{ height: 2.75, sill: 0.35, frame: '#33292a', lintel: 'none', windows: row([1.15, 2.42, 3.72], 0.82, 1.6, { head: 'segment', panes: [1, 2] }) }],
    doors: [{ at: 0.95, width: 0.75, height: 2.3, colour: '#222123', panels: 2, recess: 0.15 }],
    mouldings: { courses: [{ at: 7.02, height: 0.16, out: 0.09, colour: '#6f3c34' }], pilasters: { at: [4.9], width: 0.4, out: 0.14, colour: '#a24d45' }, cornice: { colour: '#5f5a5a', height: 0.12, out: 0.08 } },
    shop: { height: 3.9, frame: '#242325', riser: { height: 0.62, colour: '#242325' } },
    shops: [{ from: 0.42, to: 4.6, signHeight: 0.95, sign: { text: 'ISLAND HEARTH KITCHEN', colour: '#19191b', textColour: '#eceae4', font: 'serif', weight: 'bold' }, mullions: { count: 2, colour: '#242325' }, door: { at: 1.7, width: 0.9 } }],
    parts: [
      ...shopDoor(F405, 2.12, 0.9, '#242325'), flats(F405, 0.95, 0.75, '#222123'),
      F405.slab(0, 0.36, 0, 0.14, 4.0, 7.1, '#a24d45'), F405.slab(4.7, 5.1, -0.3, 0.14, 11.1, 0.32, '#a24d45'),
      ...oriel(F405, '#4a382f', '#554037', '#4c4745'), ...archRing(F405, 2.45, 4.0, 2.85, 2.2, 0.38, '#8f5548', 8, 0.13),
      ...[1.15, 2.42, 3.72].flatMap((s) => archRing(F405, s, 8.42, 0.8, 0.62, 0.24, '#6f3c34', 4, 0.14)),
    ],
  },
  {
    osm: 'w1017585407', archetype: 'shop-row', front: [-14.78, 4.12], note: '403 Spadina Avenue',
    wall: '#40464e', roof: '#5b5d5f', trim: '#24262a', glass: '#4a5761',
    bands: brick(3.85, '#363b43', 'painted-brick'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.2, sill: 0.25, frame: '#2b2927', lintel: '#4a5058', windows: row([1.42, 3.68], 1.35, 1.9, { panes: [1, 1] }) },
      { height: 3.0, sill: 0.25, frame: '#2b2927', lintel: '#4a5058', windows: row([1.42, 3.68], 1.35, 1.75, { panes: [1, 1] }) },
    ],
    doors: [{ at: 4.45, width: 0.8, height: 2.3, colour: '#2a2523', glazed: true, recess: 0.15 }],
    mouldings: {
      courses: [{ at: 7.02, height: 0.18, out: 0.1, colour: '#4a5058' }],
      pilasters: { at: [5.09], width: 0.38, out: 0.14, colour: '#444a52' },
      cornice: { colour: '#33383f', height: 0.16, out: 0.08 },
    },
    shop: { height: 3.85, frame: '#202124', riser: { height: 0.2, colour: '#202124' } },
    shops: [{ from: 0.2, to: 4.85, signHeight: 0.85, sign: { text: 'B. LOAFWELL', colour: '#1b1b1d', textColour: '#e9e2cc' }, mullions: { count: 4, colour: '#202124' }, door: { at: 2.85, width: 0.9 } }],
    parts: [
      ...shopDoor(F403, 3.05, 0.9, '#202124'), flats(F403, 4.45, 0.8, '#202124'),
      ...hood(F403, 0.45, 4.7, 9.5, '#353a42'), ...hood(F403, 0.45, 4.7, 6.5, '#353a42'),
      disc(F403, 3.45, 10.25, 0.32, '#6fb86a'), disc(F403, 4.22, 10.25, 0.32, '#6fb86a'),
      ...[0.99, 1.78].map((y) => F403.slab(0.3, 2.55, 0.02, 0.1, y, 0.05, '#202124')), F403.slab(0.3, 2.5, 0.02, 0.2, 2.35, 0.5, '#2f5f9e'),
      F403.slab(4.9, 5.28, -0.3, 0.14, 10.8, 0.3, '#444a52'),
    ],
  },
  {
    osm: 'w1017585408', archetype: 'shop-row', front: [-15.27, 4.4], note: '401 Spadina Avenue',
    wall: '#3a4150', roof: '#817d74', trim: '#1c1d20', glass: '#4a5761',
    bands: brick(3.85, '#313744', 'painted-brick'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.2, sill: 0.25, frame: '#23262a', lintel: '#444c5b', windows: row([1.42, 3.62], 1.35, 1.9, { panes: [1, 2] }) },
      { height: 3.0, sill: 0.25, frame: '#23262a', lintel: '#444c5b', windows: row([1.42, 3.62], 1.35, 1.75, { panes: [1, 2] }) },
    ],
    doors: [{ at: 0.7, width: 0.7, height: 2.3, colour: '#26282b', panels: 2, recess: 0.15 }],
    mouldings: {
      courses: [{ at: 7.02, height: 0.18, out: 0.1, colour: '#444c5b' }],
      pilasters: { at: [4.91], width: 0.38, out: 0.14, colour: '#3e4555' },
      cornice: { colour: '#2f3542', height: 0.16, out: 0.08 },
    },
    shop: { height: 3.85, frame: '#1c1d20', riser: { height: 0.62, colour: '#1c1d20' } },
    shops: [{ from: 0.15, to: 4.7, signHeight: 0.85, sign: { text: 'IRON LOTUS TATTOO', colour: '#19191a', textColour: '#c6a968', weight: 'bold' }, mullions: { count: 4, colour: '#1c1d20' }, door: { at: 2.55, width: 1.4 } }],
    parts: [
      ...shopDoor(F401, 2.7, 1.4, '#1c1d20'), flats(F401, 0.7, 0.7, '#1c1d20'),
      ...hood(F401, 0.45, 4.6, 9.5, '#303643'), ...hood(F401, 0.45, 4.6, 6.5, '#303643'),
      F401.slab(4.72, 5.1, -0.3, 0.14, 10.6, 0.3, '#3e4555'),
      { type: 'crystal', colour: '#232326', corners: [0.15, 4.7].flatMap((s): CrystalPoint[] => [F401.at3(s, 0, 3.85), F401.at3(s, 0.36, 3.85), F401.at3(s, 0.2, 4.2), F401.at3(s, 0, 4.3)]) },
    ],
  },
  {
    osm: 'w1017585409', archetype: 'shop-row', front: [-15.09, 4.35], note: '399 Spadina Avenue',
    wall: '#394152', roof: '#817d74', trim: '#c9c5bc', glass: '#4a5761',
    bands: brick(3.85, '#303745', 'painted-brick'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.2, sill: 0.25, frame: '#23262a', lintel: '#434c5c', windows: row([1.4, 3.55], 1.35, 1.9, { panes: [1, 2] }) },
      { height: 3.0, sill: 0.25, frame: '#23262a', lintel: '#434c5c', windows: row([1.18, 2.46, 3.76], 0.92, 1.75, { panes: [1, 2] }) },
    ],
    doors: [{ at: 4.25, width: 0.75, height: 2.3, colour: '#c9c5bc', glazed: true, recess: 0.15 }],
    mouldings: {
      courses: [{ at: 7.02, height: 0.18, out: 0.1, colour: '#434c5c' }],
      pilasters: { at: [4.89], width: 0.38, out: 0.14, colour: '#3d4556' },
      cornice: { colour: '#2f3542', height: 0.16, out: 0.08 },
    },
    shop: { height: 3.85, frame: '#c9c5bc', riser: { height: 0.62, colour: '#c2beb5' } },
    shops: [{ from: 0.35, to: 4.7, signHeight: 1.1, fascia: '#8f7355', mullions: { count: 1, colour: '#c9c5bc' }, door: { at: 2.85, width: 0.9 } }],
    parts: [
      ...shopDoor(F399, 3.2, 0.9, '#c9c5bc'), flats(F399, 4.25, 0.75, '#c9c5bc'),
      ...hood(F399, 0.5, 4.5, 9.5, '#2f3643'), F399.slab(0.45, 4.6, 0, 0.16, 6.62, 0.08, '#d0cdc6'),
      ...[3.02, 3.38].map((y) => F399.slab(0.35, 4.7, 0, 0.27, y, 0.03, '#6d563e')),
      F399.slab(0, 0.33, 0, 0.15, 0, 2.75, '#836849'), F399.slab(0.6, 2.45, 0, 0.1, 0.9, 1.5, '#b3a48a'),
      F399.slab(4.7, 5.08, -0.3, 0.14, 10.6, 0.3, '#3d4556'),
    ],
  },
  {
    osm: 'w1017585410', archetype: 'shop-row', front: [-15.09, 4.35], note: '397 Spadina Avenue',
    wall: '#8e4a42', roof: '#55585a', trim: '#2a2b2d', glass: '#39424a',
    bands: brick(3.85, '#743b35', 'painted-brick'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.2, sill: 0.4, frame: '#e2e0da', lintel: 'none', windows: row([1.68, 2.76, 3.84], 0.72, 1.7, { panes: [1, 2] }) },
      { height: 3.0, sill: 0.25, frame: '#e2e0da', lintel: 'none', windows: [...row([1.35, 4.17], 0.95, 1.75, { panes: [1, 2] }), { at: 2.76, width: 0.85, height: 1.7, panes: [1, 2] }] },
    ],
    doors: [{ at: 0.85, width: 0.8, height: 2.3, colour: '#2a2b2d', panels: 2, recess: 0.15 }],
    mouldings: {
      courses: [{ at: 7.02, height: 0.18, out: 0.09, colour: '#7b3f38' }],
      pilasters: { at: [0.2, 5.08], width: 0.36, out: 0.12, colour: '#86463e', from: 3.85 },
      cornice: { colour: '#6f3a34', height: 0.2, out: 0.1 },
    },
    shop: { height: 3.75, frame: '#3a3b3d', riser: { height: 0.75, colour: '#6d6e6e' } },
    shops: [{ from: 0.3, to: 5.05, signHeight: 0.75, fascia: '#d5d2ca', fill: '#6d6e6e', mullions: { count: 1, colour: '#3a3b3d' }, door: { at: 1.55, width: 0.85 } }],
    parts: [
      ...shopDoor(F397, 1.85, 0.85, '#3a3b3d'), flats(F397, 0.85, 0.8, '#2a2b2d'),
      ...([[1.14, 1.31], [2.05, 2.39], [3.13, 3.47], [4.21, 4.38]] as const).map(([a, b]) => F397.slab(a, b, 0, 0.12, 4.12, 1.9, '#dfddd7')),
      F397.slab(1.1, 4.42, 0, 0.16, 4.08, 0.12, '#dfddd7'), halfDisc(F397, 2.76, 5.96, 1.62, 0, 0.12, '#dfddd7', 0.46),
      ...archRing(F397, 2.76, 3.62, 3.2, 2.08, 0.34, '#6f3a34', 8, 0.14),
      halfDisc(F397, 2.76, 8.98, 0.46, 0, 0.12, '#dfddd7', 0.5), ...archRing(F397, 2.76, 8.98, 0.76, 0.75, 0.2, '#6f3a34', 6, 0.14),
      F397.slab(0.65, 2.0, 0, 0.1, 9.2, 0.14, '#6f3a34'), F397.slab(3.52, 4.87, 0, 0.1, 9.2, 0.14, '#6f3a34'),
      F397.slab(3.3, 4.65, 0.02, 0.1, 0.85, 0.7, '#cf8a4c'),
    ],
  },
  {
    osm: 'w1017585411', archetype: 'shop-row', front: [-13.19, 3.8], note: '395 Spadina Avenue',
    wall: '#865245', roof: '#85837e', trim: '#4b322b', glass: '#4a5258',
    bands: brick(3.85, '#74493e'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.2, sill: 0.25, frame: '#41302a', lintel: '#8f8478', windows: row([1.3, 3.35], 1.2, 1.9, { panes: [1, 1] }) },
      { height: 3.0, sill: 0.25, frame: '#41302a', lintel: 'none', windows: row([1.15, 2.33, 3.51], 0.82, 1.65, { panes: [1, 2] }) },
    ],
    mouldings: {
      courses: [{ at: 7.02, height: 0.16, out: 0.08, colour: '#8f8478' }, { at: 9.95, height: 0.12, out: 0.08, colour: '#6b4036' }],
      pilasters: { at: [0.18, 4.55], width: 0.32, out: 0.12, colour: '#7f4d41' },
      cornice: { colour: '#6b4036', height: 0.42, out: 0.2, brackets: 14 },
    },
    shop: { height: 3.9, frame: '#4b3d36', riser: { height: 0.85, colour: '#4b3d36' } },
    shops: [{ from: 0.38, to: 4.35, signHeight: 1.15, sign: { text: 'HATS & HEMLINES', colour: '#e8e6e1', textColour: '#b3282f', weight: 'bold' }, mullions: { count: 2, colour: '#4b3d36' }, door: { at: 2.95, width: 1.5 } }],
    parts: [...shopDoor(F395, 3.33, 1.5, '#4b3d36'), F395.slab(0.6, 4.06, 0, 0.1, 9.0, 0.28, '#8f8478'), F395.slab(0.35, 4.38, 0, 0.42, 3.92, 0.1, '#b9b6af')],
  },
  {
    osm: 'w1017585412', archetype: 'shop-row', front: [-13.31, 3.86], note: '393 Spadina Avenue',
    wall: '#955d4a', roof: '#b3b1aa', trim: '#5a4a38', glass: '#3a4650',
    bands: brick(3.85, '#7f5040'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.2, sill: 0.3, frame: '#3b2a26', lintel: 'none', windows: row([1.4, 3.15], 1.1, 1.85, { head: 'segment', panes: [1, 2] }) },
      { height: 3.0, sill: 0.2, frame: '#3b2a26', lintel: '#c4bcab', windows: row([1.4, 3.15], 0.95, 1.75, { panes: [1, 2] }) },
    ],
    mouldings: {
      courses: [{ at: 7.0, height: 0.14, out: 0.1, colour: '#8f8478' }, { at: 9.85, height: 0.14, out: 0.12, colour: '#84503f' }],
      pilasters: { at: [0.17, 4.42], width: 0.32, out: 0.12, colour: '#8c5645', from: 3.85 },
      cornice: { colour: '#71403a', height: 0.55, out: 0.36, brackets: 9 },
    },
    shop: { height: 3.85, frame: '#6a553c', riser: { height: 0.3, colour: '#b5afa3' } },
    shops: [{ from: 0.4, to: 4.2, signHeight: 0.95, sign: { text: 'FOX & THIMBLE', colour: '#1f2d55', textColour: '#e8923a', weight: 'bold' }, mullions: { count: 1, colour: '#6a553c' }, door: { at: 2.75, width: 1.3 } }],
    parts: [
      ...shopDoor(F393, 3.15, 1.3, '#6a553c'), F393.slab(0, 0.4, 0, 0.16, 0, 3.85, '#b5afa3'), F393.slab(4.2, 4.59, 0, 0.16, 0, 3.85, '#b5afa3'),
      ...[1.4, 3.15].flatMap((s) => archRing(F393, s, 5.42, 0.86, 0.74, 0.2, '#7c4a3b', 5, 0.14)),
      F393.slab(0.08, 0.5, -1.1, -0.35, 11.1, 0.75, '#7a5145'),
    ],
  },
  {
    osm: 'w1017585413', archetype: 'shop-row', front: [-9.08, 2.57], note: '389-391 Spadina Avenue',
    wall: '#8f594d', roof: '#54575a', trim: '#232325', glass: '#46525c',
    bands: brick(3.85, '#7a4c42'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.2, sill: 0.3, frame: '#d9d7d1', lintel: 'none', windows: [...row([1.25, 3.1], 1.05, 1.85, { head: 'segment', panes: [1, 2] }), ...row([5.55, 7.4], 1.05, 1.85, { panes: [1, 2] })] },
      { height: 3.0, sill: 0.2, frame: '#d9d7d1', lintel: 'none', windows: [...row([1.25, 3.1], 0.9, 1.7, { panes: [1, 2] }), ...row([5.55, 7.4], 0.9, 1.75, { head: 'segment', panes: [1, 2] })] },
    ],
    doors: [{ at: 4.85, width: 0.75, height: 2.3, colour: '#2b2a2c', panels: 2, recess: 0.15 }],
    mouldings: {
      courses: [{ at: 7.0, height: 0.14, out: 0.1, colour: '#84786d' }, { at: 9.85, height: 0.14, out: 0.12, colour: '#7f4d42' }],
      pilasters: { at: [4.33, 8.47], width: 0.34, out: 0.12, colour: '#87544a', from: 3.85 },
    },
    shop: { height: 3.95, frame: '#232325', riser: { height: 0.62, colour: '#5d5450' } },
    shops: [
      { from: 0.12, to: 8.55, signHeight: 1.0, sign: { text: 'COVETED', colour: '#19191b', textColour: '#eceae4', weight: 'bold' }, mullions: { count: 6, colour: '#232325' }, door: { at: 2.0, width: 1.5 } },
    ],
    parts: [
      ...shopDoor(F389, 2.12, 1.5, '#232325'), flats(F389, 4.85, 0.75, '#232325'),
      F389.slab(0.04, 8.62, 0, 0.34, 3.92, 0.09, '#d9d7d1'), F389.slab(0.04, 8.62, 0, 0.34, 2.84, 0.09, '#d9d7d1'), F389.slab(0.04, 0.14, 0, 0.34, 2.9, 1.05, '#d9d7d1'), F389.slab(8.52, 8.62, 0, 0.34, 2.9, 1.05, '#d9d7d1'),
      ...[0.02, 4.02, 8.36].flatMap((s) => [F389.slab(s, s + 0.28, 0, 0.14, 0, 2.88, '#e2e0da'), ...[0.05, 0.65, 1.25, 1.85, 2.45].map((y) => F389.slab(s, s + 0.28, 0, 0.24, y, 0.3, '#232325'))]),
      F389.slab(5.4, 8.36, 0, 0.14, 0, 0.62, '#e2e0da'), ...[5.45, 6.05, 6.65, 7.25, 7.85].map((s) => F389.slab(s, s + 0.3, 0, 0.24, 0.02, 0.3, '#232325')), ...[5.75, 6.35, 6.95, 7.55].map((s) => F389.slab(s, s + 0.3, 0, 0.24, 0.32, 0.28, '#232325')),
      ...[1.25, 3.1].flatMap((s) => archRing(F389, s, 5.42, 0.84, 0.72, 0.2, '#774539', 5, 0.14)), ...[5.55, 7.4].flatMap((s) => archRing(F389, s, 8.42, 0.86, 0.64, 0.2, '#774539', 4, 0.14)),
      F389.slab(-0.1, 4.5, 0, 0.3, 10.55, 0.55, '#5f4540'), F389.slab(-0.1, 4.55, -0.2, 0.42, 11.05, 0.14, '#5f4540'), F389.slab(4.5, 8.67, -0.3, 0.14, 10.9, 0.24, '#6f655d'),
      { type: 'crystal', colour: '#4b3835', corners: [F389.at3(-0.25, 0.4, 11.15), F389.at3(0.25, 0.4, 11.15), F389.at3(0.25, -0.1, 11.15), F389.at3(-0.25, -0.1, 11.15), F389.at3(0, 0.15, 11.6)] },
    ],
  },
  {
    osm: 'w1017585414', archetype: 'shop-row', front: [-12.46, 3.83], note: '383-387 Spadina Avenue',
    wall: '#a9a89f', roof: '#4b4c4e', trim: '#3a332f', glass: '#3a444c',
    bands: brick(3.85, '#8e8c84', 'painted-brick'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.2, sill: 0.5, frame: '#39342f', lintel: 'none', windows: [...row([1.15, 3.1], 0.98, 1.65, { panes: [1, 2] }), ...row([5.4, 7.35], 0.9, 1.7, { panes: [1, 2], head: 'round' }), ...row([9.75, 11.45], 0.9, 1.75, { panes: [1, 2], head: 'round', frame: '#2f2622' })] },
      { height: 3.0, sill: 0.25, frame: '#39342f', lintel: 'none', windows: [...row([1.15, 3.1], 0.88, 1.7, { head: 'segment', panes: [1, 2] }), ...row([5.4, 7.35], 0.88, 1.75, { panes: [1, 2] }), ...row([9.75, 11.45], 0.95, 1.65, { panes: [1, 2], frame: '#d5d3cd' })] },
    ],
    doors: [{ at: 0.75, width: 0.75, height: 2.3, colour: '#3c4a5c', panels: 2, recess: 0.15 }, { at: 9.35, width: 0.8, height: 2.3, colour: '#c9c8c4', panels: 3, recess: 0.15 }],
    mouldings: { courses: [{ at: 7.0, height: 0.14, out: 0.13, colour: '#868981' }], pilasters: { at: [0.18, 4.27], width: 0.34, out: 0.12, colour: '#918d82', from: 3.85 } },
    shop: { height: 3.85, frame: '#3a332f', riser: { height: 0.62, colour: '#bdb7a9' } },
    shops: [
      { from: 1.3, to: 4.1, signHeight: 1.05, sign: { text: 'MISTER CHA', colour: '#2d6fa8', textColour: '#f0f0ec', weight: 'bold' }, frame: '#b59a70', riser: { height: 0.62, colour: '#c9bfa6' }, door: { at: 2.05, width: 0.9 } },
      { from: 4.45, to: 8.4, signHeight: 0.85, fascia: '#c39a35', frame: '#c39a35', riser: { height: 0.62, colour: '#c39a35' }, mullions: { count: 2, colour: '#3a332f' }, door: { at: 0.9, width: 0.9 } },
      { from: 9.95, to: 12.6, signHeight: 0.95, sign: { text: 'SAIGON BLOSSOM', colour: '#1f4a33', textColour: '#e79ab4', weight: 'bold' }, frame: '#a9a8a4', riser: { height: 0.7, colour: '#d4d2cb' }, door: { at: 0.8, width: 0.85 } },
    ],
    parts: [
      ...shopDoor(F383, 3.35, 0.9, '#b59a70'), ...shopDoor(F383, 5.35, 0.9, '#c39a35'), ...shopDoor(F383, 10.75, 0.85, '#a9a8a4'),
      flats(F383, 0.75, 0.75, '#3a332f'), flats(F383, 9.35, 0.8, '#a9a8a4'), F383.slab(0.3, 1.3, 0, 0.12, 2.8, 1.05, '#c4b48f'),
      F383.slab(0, 8.5, -0.2, 0.14, 10.1, 0.98, '#4d4540'), ...Array.from({ length: 14 }, (_, k) => F383.slab(0.25 + k * 0.6, 0.33 + k * 0.6, 0.14, 0.18, 10.1, 0.98, '#3d3632')),
      F383.slab(8.5, 13.06, -0.2, 0.22, 10.6, 0.3, '#53433d'), F383.slab(8.45, 13.06, -0.2, 0.34, 10.9, 0.24, '#463a36'),
      ...([[8.54, 13.0, 3.85, 4.35], [8.54, 9.3, 4.35, 6.12], [10.2, 11.0, 4.35, 6.12], [11.9, 13.0, 4.35, 6.12], [8.54, 13.0, 6.12, 7.28],
        [8.54, 9.27, 7.28, 9.02], [10.23, 10.97, 7.28, 9.02], [11.93, 13.0, 7.28, 9.02], [8.54, 13.0, 9.02, 10.6]] as const).map(([a, b, y0, y1]) => F383.slab(a, b, 0, 0.1, y0, y1 - y0, '#95493f')),
      ...[9.75, 11.45].flatMap((s) => [F383.slab(s - 0.62, s + 0.62, 0, 0.14, 9.04, 0.26, '#77828c'), ...archRing(F383, s, 5.65, 0.72, 0.64, 0.16, '#6f352d', 5, 0.17), halfDisc(F383, s, 5.62, 0.44, 0, 0.14, '#5d3a30')]),
      F383.slab(8.54, 13.0, 0, 0.15, 7.06, 0.14, '#77828c'), F383.slab(8.54, 13.0, 0, 0.14, 3.86, 0.3, '#6e352e'),
      ...[5.4, 7.35].flatMap((s) => [...archRing(F383, s, 5.6, 0.72, 0.64, 0.16, '#b7b5ab', 5, 0.14), halfDisc(F383, s, 5.62, 0.42, 0, 0.12, '#6b4a3e')]),
      ...[1.15, 3.1].flatMap((s) => [...archRing(F383, s, 8.3, 0.85, 0.6, 0.16, '#b7b5ab', 4, 0.14), F383.slab(s - 0.65, s + 0.65, 0, 0.1, 6.03, 0.24, '#77736b')]),
      ...[5.4, 7.35].map((s) => F383.slab(s - 0.62, s + 0.62, 0, 0.1, 9.08, 0.22, '#77736b')),
      F383.slab(8.54, 8.9, 0, 0.14, 0, 2.9, '#cfcdc6'), F383.slab(12.62, 13.04, 0, 0.14, 0, 2.9, '#cfcdc6'), F383.slab(8.55, 9.95, 0, 0.12, 2.9, 0.95, '#1f4a33'),
      F383.slab(8.36, 8.52, 0.15, 1.3, 3.35, 0.95, '#1f4a33'),
    ],
  },
  {
    osm: 'w1017585415', archetype: 'shop-row', front: [-13.28, 3.82], note: '381 Spadina Avenue (Cecil Street corner)',
    wall: '#b2a48e', roof: '#4c4a48', trim: '#5b4a3c', glass: '#3a434c', material: 'stucco',
    bands: [{ material: 'stucco', window: 'none' }],
    roofShape: { shape: 'flat' },
    floorsFrom: 3.95,
    floors: [{ height: 3.4, sill: 0.35, frame: '#dedcd6', lintel: 'none', windows: row([1.72, 4.84], 1.65, 1.95, { panes: [1, 2] }) }],
    doors: [{ at: 0.75, width: 0.8, height: 2.4, colour: '#b89a34', panels: 2, recess: 0.15 }],
    shop: { height: 3.6, frame: '#a99c88', riser: { height: 0.7, colour: '#b3a48c' } },
    shops: [
      { from: 1.3, to: 6.35, signHeight: 0.95, sign: { text: 'SULTAN OF SKEWER', colour: '#1a1a1c', textColour: '#eceae4', font: 'serif', weight: 'bold' }, mullions: { count: 2, colour: '#a99c88' }, door: { at: 4.35, width: 0.85 } },
      { wall: [-11.2, 6.64], from: 0.35, to: 2.7, signHeight: 0.95, sign: { text: 'SULTAN OF SKEWER', colour: '#1a1a1c', textColour: '#eceae4', font: 'serif', weight: 'bold' }, mullions: { count: 1, colour: '#a99c88' } },
    ],
    parts: [
      ...shopDoor(F381, 5.65, 0.85, '#a99c88'), flats(F381, 0.75, 0.8, '#5b4a3c'),
      F381.slab(1.3, 6.35, 0.02, 0.32, 2.62, 0.2, '#b5322c'), S381.slab(0.35, 2.7, 0.02, 0.32, 2.62, 0.2, '#b5322c'),
      F381.slab(0, 7.0, 0, 0.42, 3.68, 0.14, '#b9ae98'), F381.slab(0, 6.85, 0, 0.26, 3.82, 0.16, '#c5bba5'), S381.slab(-0.42, 3.15, 0, 0.42, 3.68, 0.14, '#b9ae98'), S381.slab(-0.26, 3.1, 0, 0.26, 3.82, 0.16, '#c5bba5'),
      ...[2.2, 3.8, 5.5].map((s) => F381.slab(s - 0.1, s + 0.1, 0.4, 0.62, 3.5, 0.16, '#26272a')),
      ...[0, 3.13, 6.26].map((s) => F381.slab(s, s + 0.3, 0, 0.06, 4.05, 3.35, '#b9ab95')),
      ...[1.72, 4.84].flatMap((s) => surround(F381, s, 4.2, 6.28, 1.65)), F381.slab(0, 6.56, 0, 0.12, 4.08, 0.12, '#c0b59d'),
      S381.slab(3.1, 19.9, 0, 0.1, 4.12, 0.12, '#b9ab95'),
      ...([[2.7, 0.92], [6.4, 0.92], [14.0, 0.92], [17.7, 0.92]] as const).flatMap(([s, w]) => [...surround(S381, s, 4.24, 6.2, w), sash(S381, s, 4.3, w, 1.9)]),
      ...surround(S381, 10.1, 4.24, 6.2, 1.7), sash(S381, 9.67, 4.3, 0.84, 1.9), sash(S381, 10.53, 4.3, 0.84, 1.9), sash(S381, 7.85, 4.95, 0.6, 1.25),
      ...paint([[3.1, 9.7, 0, 4.12], [10.4, 12.05, 0, 4.12], [9.7, 10.4, 0, 1.4], [9.7, 10.4, 2.8, 4.12], [12.05, 12.75, 0, 1.4], [12.05, 12.75, 3.1, 4.12], [12.75, 13.3, 0, 4.12]], '#cbcac5'),
      ...paint([[13.3, 13.55, 0, 4.12], [13.55, 14.45, 3.2, 4.12], [14.45, 17.1, 0, 4.12], [17.1, 18.2, 0, 1.1], [17.1, 18.2, 3.4, 4.12], [18.2, 19.9, 0, 4.12]], '#c5baa0'),
      ...barred(S381, 10.05, 1.4, 0.66, 1.4, '#b8a98c'), ...barred(S381, 12.4, 1.4, 0.66, 1.7, '#b8a98c'), ...barred(S381, 17.65, 1.1, 1.06, 2.3, '#3f6a94'),
      S381.slab(13.55, 14.45, 0, 0.08, 0.1, 2.25, '#5a3428'), ...barred(S381, 14.0, 2.4, 0.86, 0.75, '#b8a98c'), S381.slab(13.4, 14.6, 0, 0.3, 0, 0.12, '#8f8b84'),
      S381.slab(9.0, 9.1, 0, 0.13, 0.8, 2.7, '#b7b6b1'), S381.slab(11.0, 11.1, 0, 0.13, 0.8, 2.7, '#b7b6b1'), S381.slab(9.0, 11.1, 0, 0.16, 3.5, 0.12, '#b7b6b1'),
      S381.slab(5.3, 6.0, 0.05, 0.5, 2.3, 0.5, '#a9a8a3'), S381.slab(6.15, 7.05, 0.05, 0.42, 2.35, 0.8, '#b9b8b2'), S381.slab(15.6, 16.6, 0.05, 0.55, 2.3, 0.55, '#a9a8a3'),
      ...[4.75, 9.0, 14.95].map((s) => S381.slab(s, s + 0.1, 0.05, 0.16, 0.3, 7.1, '#59413a')),
      F381.slab(-0.05, 6.76, -0.3, 0.2, 7.34, 0.2, EAVE), S381.slab(-0.2, 19.95, -0.3, 0.2, 7.34, 0.2, EAVE),
      slope([0, 6.56, -19.9, 0], [0, 5.8, -19.9, -0.75], 11.3, SLATE), slope([0, 5.9, -19.9, -0.65], [0, 6.0, -19.9, -0.55], 11.45, '#673a34', 11.25), slope([0, 5.8, -19.85, -0.8], [0, 5.75, -19.8, -0.85], 11.6, '#4c4a48', 11.4),
      ...pavilion([0.02, 3.26, -4, 0.02], [0.4, 2.75, -3.6, -0.72], 11.9), ...pavilion([3.3, 6.58, -4.9, 0.02], [3.7, 5.82, -4.4, -0.72], 12.1), ...pavilion([2.3, 6.58, -19.9, -15.1], [2.7, 5.82, -19.85, -15.6], 12.0),
      ...dormer(F381, 1.68), ...dormer(F381, 4.82), ...[2.7, 6.55, 14.1, 17.7].flatMap((s) => dormer(S381, s)),
      S381.slab(7.75, 11.35, -1.0, 0.04, 7.62, 1.65, CREAM), S381.slab(7.6, 11.5, -1.0, 0.18, 9.27, 0.14, CREAM), halfDisc(S381, 9.55, 9.35, 0.85, -1.2, 0.12, CREAM, 0.75),
      ...[8.3, 9.55, 10.8].map((s) => sash(S381, s, 7.84, 0.76, 1.3, 0.04)),
      S381.slab(11.6, 12.5, -0.7, 0.05, 7.5, 5.0, '#8a4f41'), S381.slab(11.55, 12.55, -0.75, 0.1, 12.5, 0.15, '#6f4438'),
      { type: 'crystal', colour: '#87493d', corners: [0.02, 0.1].flatMap((t): CrystalPoint[] => [E381.at3(0.05, t, 0), E381.at3(6.5, t, 0), E381.at3(6.5, t, 11.2), E381.at3(0.78, t, 11.2), E381.at3(0.05, t, 7.4)]) },
      sash(E381, 1.9, 8.2, 0.9, 1.5, 0.1),
      S381.slab(21.65, 24.65, 0, 0.08, 0, 3.0, '#d2d1cc'), S381.slab(24.65, 27.8, 0, 0.08, 0, 5.7, '#d2d1cc'),
      ...([[21.8, 0.3], [22.8, 0.3], [23.8, 0.3], [22.3, 1.1], [23.9, 1.1], [21.8, 1.9], [22.8, 1.9], [23.8, 1.9], [24.9, 2.9], [25.9, 2.9], [26.9, 2.9], [26.95, 3.7], [24.8, 4.2]] as const).map(([s, y]): RoofPart => ({
        type: 'crystal', colour: '#29292b', corners: [0, 0.18].flatMap((t): CrystalPoint[] => [S381.at3(s, t, y + 0.2), S381.at3(s + 0.5, t, y), S381.at3(s + 0.7, t, y + 0.45), S381.at3(s + 0.2, t, y + 0.65)]),
      })),
      S381.slab(25.3, 26.2, 0, 0.16, 0.1, 2.2, '#8a6a45'), S381.window(26.1, 3.75, 0.8, 1.3, '#dedcd6', PANE, { depth: 0.16 }),
    ],
  },
];

export default entries;
