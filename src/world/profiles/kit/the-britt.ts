import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { FloorSpec, StreetEntry, WindowAt } from '../../appearance/street-profile.ts';
import { BRITT, packPoint } from './the-britt-plan.ts';
import { wallFrame, type WallFrame } from './wall-frame.ts';
import { arch } from './wall-panel.ts';

export const BRITT_COLOURS = {
  stone: '#bab1a4', joint: '#9c9488', granite: '#5b5e60', frame: '#2f3539', glass: '#34424a',
  panel: '#3f484d', rail: '#8b999e', canopy: '#6f9f96', steel: '#4a5358',
} as const;
const C = BRITT_COLOURS;
const { front, arcade, stoneTop, tower, block, wing, northModules, southModules, east } = BRITT;
const SOFFIT = 4.4, COURSE = 9.1;
export const STONE_FLOOR = 2.87, TOWER_FLOOR = 2.9;

const INSIDE = packPoint(25, 15);
const frame = (left: [u: number, v: number], right: [u: number, v: number]): WallFrame => wallFrame(packPoint(...left), packPoint(...right), INSIDE);
const bay = frame([0, 0], [front, 0]);
const bayBack = frame([0, arcade], [front, arcade]);
const wellesley = frame([block.south, 0], [block.south, east]);
const southWing = frame([wing.south, 0], [wing.south, east]);
const southBack = frame([front, 0], [front, east]);
const phipps = frame([block.north, east], [block.north, 0]);
const northWing = frame([wing.north, east], [wing.north, 0]);
const northBack = frame([wing.northBack, east], [wing.northBack, 0]);
const northEnd = frame([0, east], [0, 0]);
const lane = frame([block.south, east], [wing.north, east]);

const BAYS = 6, BAY = front / BAYS;
const centres = Array.from({ length: BAYS }, (_, k) => (k + 0.5) * BAY);
const LOBBY = 2;
const groups = (c: number, width: number): number[] => [c - width / 4, c + width / 4];

const secondFloor: WindowAt[] = centres.flatMap((c, k) => {
  const small = (at: number): WindowAt => ({ at, width: 1.03, height: 2.35, panes: [2, 1] });
  return k === LOBBY ? [small(c - 2.9), { at: c, width: 2.95, height: 2.35, panes: [5, 1] }, small(c + 2.9)] : [-2.95, -1, 1, 2.95].map((d) => small(c + d));
});
export const brittFloors: FloorSpec[] = [{ height: COURSE - SOFFIT, sill: 1.3, windows: secondFloor, frame: C.frame, lintel: 'none' }];

type Span = [from: number, to: number];
const pier = (F: WallFrame, [a, b]: Span): RoofPart[] => [
  F.slab(a, b, -1.05, 0, 0, SOFFIT + 0.02, C.stone), F.slab(a - 0.03, b + 0.03, -1.08, 0.03, 0, 0.6, C.granite),
];
const sconce = (F: WallFrame, s: number): RoofPart => F.slab(s - 0.08, s + 0.08, 0, 0.12, 1.9, 1.3, '#b39c63');
const column = (F: WallFrame, s: number, width: number, n: number, colour: string, bar: number, out: number): RoofPart => {
  const y0 = COURSE + 0.12, y1 = COURSE + n * STONE_FLOOR - 0.15, w = width / 2;
  return {
    type: 'crystal', colour, glass: C.glass,
    corners: [y0, y1].flatMap((y) => [F.at3(s - w, -0.04, y), F.at3(s + w, -0.04, y), F.at3(s + w, out, y), F.at3(s - w, out, y)]),
    bands: Array.from({ length: n }, (_, i) => ({
      from: F.at3(s, out, COURSE + i * STONE_FLOOR + 0.2), to: F.at3(s, out, COURSE + (i + 1) * STONE_FLOOR - 0.4), width: +(width - 2 * bar).toFixed(2),
    })),
  };
};
const group = (F: WallFrame, s: number, n: number, wide: number, narrow: number, apart: number): RoofPart[] => {
  const gap = (apart - narrow / 2 - wide / 2), rib = (d: number) => F.slab(s + d - (gap - 0.06) / 2, s + d + (gap - 0.06) / 2, -0.04, 0.2, COURSE, n * STONE_FLOOR, C.stone);
  const middle = wide / 2 + gap / 2;
  return [
    column(F, s, wide, n, C.frame, 0.07, 0.04), rib(-middle), rib(middle),
    column(F, s - apart, narrow, n, C.stone, 0.03, 0.02), column(F, s + apart, narrow, n, C.stone, 0.03, 0.02),
  ];
};
const kick = (F: WallFrame, a: number, b: number): RoofPart => F.slab(a, b, -0.04, 0.06, 0, 0.62, C.frame);
const glazing = (F: WallFrame, [a, b]: Span, y0: number, y1: number, cols: number, rows: number, opts: { out?: number; glass?: string; colour?: string } = {}): RoofPart => {
  const { out = 0.1, glass = C.glass, colour = C.panel } = opts, w = (b - a) / cols, h = (y1 - y0) / rows;
  return {
    type: 'crystal', colour, glass,
    corners: [y0, y1].flatMap((y) => [F.at3(a, -0.06, y), F.at3(b, -0.06, y), F.at3(b, out, y), F.at3(a, out, y)]),
    bands: Array.from({ length: cols * rows }, (_, n) => {
      const s = a + ((n % cols) + 0.5) * w, y = y0 + Math.floor(n / cols) * h;
      return { from: F.at3(s, out, y + 0.1), to: F.at3(s, out, y + h - 0.2), width: +(w - 0.12).toFixed(2) };
    }),
  };
};
const balcony = (F: WallFrame, [a, b]: Span, out: number, y: number): RoofPart => F.slab(a, b, -0.1, out, y, 1.15, C.rail);
const canopy = (F: WallFrame, [a, b]: Span, out: number, y: number): RoofPart[] => [
  F.slab(a, b, 0, out, y, 0.06, C.canopy), F.slab(a, b, out - 0.16, out, y + 0.06, 0.22, C.steel),
];

const bayPiers: Span[] = [
  [0, 1], [front - 1, front],
  ...centres.slice(1).map((_, k): Span => [(k + 1) * BAY - 0.85, (k + 1) * BAY + 0.85]),
  ...centres.flatMap((c, k): Span[] => (k === LOBBY ? [] : [[c - 2.45, c - 1.45], [c + 1.45, c + 2.45]])),
];
const lobby = centres[LOBBY]!;
const bow = (grow: number): LocalXZ[] => Array.from({ length: 11 }, (_, i) => {
  const a = (Math.PI * i) / 10;
  return bay.at(lobby - (5.6 + grow) * Math.cos(a), (2.5 + grow) * Math.sin(a) + 0.02);
});
const onBay: RoofPart[] = [
  ...bayPiers.flatMap((p) => pier(bay, p)),
  ...[1, 2, 3, 4, 5].map((k) => sconce(bay, k * BAY)),
  bay.slab(lobby - 1.5, lobby + 1.5, -0.04, 0.085, SOFFIT, 0.59, C.stone),
  { type: 'block', outline: bow(0), y: 3.4, height: 0.08, colour: C.canopy },
  ...Array.from({ length: 10 }, (_, i): RoofPart => ({ type: 'block', outline: [bow(-0.18)[i]!, bow(-0.18)[i + 1]!, bow(0.06)[i + 1]!, bow(0.06)[i]!], y: 3.46, height: 0.24, colour: C.steel })),
  kick(bayBack, 3.35, 5.25), kick(bayBack, lobby - 1.1, lobby + 1.1), kick(bayBack, 29.8, 31.6), kick(bayBack, 37.55, 39.45),
  ...centres.flatMap((c) => groups(c, BAY).flatMap((g) => group(bay, g, 6, 1.4, 0.55, 1.3))),
];

const recess: Span = [block.v1, wing.v0];
const low: Span = [southModules[5], east];
const blockWindows = (c: number, spacing: number): number[] => [-1.5, -0.5, 0.5, 1.5].map((k) => c + k * spacing);
const blockMiddle = (block.v0 + block.v1) / 2;
const small = (F: WallFrame, s: number, width: number): RoofPart => F.window(s, 5.7, width, 2.35, C.frame, C.glass, { depth: 0.06, bar: 0.09 });
const southBays = southModules.slice(1).map((v1, i) => ({ from: southModules[i]!, to: v1, middle: (southModules[i]! + v1) / 2 }));
const recessFloors = Array.from({ length: 8 }, (_, k) => 4.65 + k * 2.87);
const onWellesley: RoofPart[] = [
  ...([[block.v0, 3.2], [4.5, 5.6], [7.9, 9.4]] as Span[]).flatMap((p) => pier(wellesley, p)),
  sconce(wellesley, 5.05), sconce(wellesley, 8.65),
  ...blockWindows(blockMiddle, 1.65).map((s) => small(wellesley, s, 0.8)),
  ...groups(blockMiddle, 8.2).flatMap((s) => group(wellesley, s, 6, 1.2, 0.5, 1.25)),
  glazing(southBack, recess, SOFFIT, stoneTop + 0.4, 8, 8),
  ...recessFloors.map((y) => balcony(southBack, [12.3, 19.6], 1.7, y)),
  ...southModules.slice(0, 5).map((v, i): Span => (i === 0 ? [v, v + 1.4] : [v - 0.75, v + 0.75])).concat([[southModules[5] - 1.4, southModules[5]]]).flatMap((p) => pier(southWing, p)),
  ...southModules.slice(1, 5).map((v) => sconce(southWing, v)),
  ...southBays.flatMap((b) => [
    ...[-2.25, -0.75, 0.75, 2.25].map((d) => small(southWing, b.middle + d, 0.78)),
    ...groups(b.middle, 6.1).flatMap((m) => group(southWing, m, 4, 1.0, 0.45, 1.02)),
  ]),
  kick(southBack, 34.9, 35.9), kick(southWing, 60.3, 61.9),
  glazing(southBack, [tower.v1, southModules[3]], wing.stoneTop, 28, 12, 2),
  glazing(southBack, [southModules[3], southModules[4]], wing.stoneTop, 31, 4, 3),
  southBack.slab(tower.v1, southModules[3], -2, 1.1, 28, 0.3, '#d2d3cf'),
  southWing.window(low[0] + 2.3, 5.6, 3.7, 2.5, C.panel, C.glass, { depth: 0.06, bar: 0.12 }),
  southWing.slab(low[0] + 0.5, low[0] + 4.1, 0, 0.2, 5.5, 1.1, C.rail),
  glazing(southWing, low, 8.8, 11.4, 4, 1),
];

const northBays = northModules.slice(1).map((v1, i) => ({ from: northModules[i]!, to: v1, middle: (northModules[i]! + v1) / 2 }));
const s = (v: number): number => east - v;
const span = (v0: number, v1: number): Span => [s(v1), s(v0)];
const onPhipps: RoofPart[] = [
  ...blockWindows(blockMiddle, 2.08).map((v) => small(phipps, s(v), 1.15)),
  ...groups(blockMiddle, 8.2).flatMap((v) => group(phipps, s(v), 6, 1.35, 0.55, 1.28)),
  glazing(northEnd, span(...recess), SOFFIT, stoneTop + 0.4, 8, 8),
  ...recessFloors.map((y) => balcony(northEnd, span(17, 22.6), 1.7, y)),
  ...canopy(northEnd, span(block.v1 - 0.6, wing.v0 - 0.2), 3.2, 3.3),
  ...northBays.flatMap((b) => [
    ...[-3.1, -1.03, 1.03, 3.1].map((d) => small(northWing, s(b.middle + d), 1.0)),
    ...groups(b.middle, 8.2).flatMap((v) => group(northWing, s(v), 4, 1.35, 0.55, 1.28)),
  ]),
  ...([[24.7, 26.2], [32.2, 33.7], [40.4, 42.2], [49, 50.7]] as Span[]).flatMap(([v0, v1]) => [
    northBack.slab(...span(v0, v1), 0, 0.5, 0, SOFFIT, C.stone), northBack.slab(...span(v0 - 0.03, v1 + 0.03), 0, 0.53, 0, 0.6, C.granite),
  ]),
  ...canopy(northBack, span(25.6, 40.6), 3.0, 3.3),
  ...arch(northBack, s(45.6), 5.6, 2.3, 0.55, C.canopy, undefined, { deep: 0.12, out: 2.8, k: 6 }),
  northBack.slab(...span(51.6, 56.6), 0, 0.06, 0, 3.0, '#1f2224'), northBack.slab(...span(51.6, 56.6), 0, 0.1, 3.0, 1.3, '#33383a'),
  northWing.slab(...span(57.9, 62.5), 0, 0.06, 0, 4.7, '#8c9294'),
  kick(northBack, 63.3 - 46.6, 63.3 - 44.7), kick(northBack, 63.3 - 38.4, 63.3 - 36.6), kick(northEnd, 63.3 - 19.4, 63.3 - 18.4),
  glazing(northBack, span(wing.v0, northModules[2]), wing.stoneTop, 27.6, 10, 2),
  glazing(northBack, span(northModules[2], northModules[3]), wing.stoneTop, 31, 5, 3),
  northBack.slab(...span(wing.v0, northModules[2]), -2, 0.7, 27.6, 0.3, '#d2d3cf'),
  glazing(northWing, span(northModules[4], east), COURSE, 18, 4, 3),
  glazing(lane, [block.south - 17.5, block.south - wing.north], COURSE, 18, 8, 3, { glass: '#252d32', colour: '#2b3135' }),
  ...Array.from({ length: 11 }, (_, i) => lane.window(block.south - (0.6 + i * 2.3), 5.9, 1.3, 1.9, C.frame, C.glass, { depth: 0.04, bar: 0.1 })),
  ...[0, 1, 2, 3].map((i) => lane.slab(block.south - (4.9 + i * 6), block.south - (0.1 + i * 6), -0.04, 0.05, 0.6, 4, '#9fa4a6')),
];

const OUT = 1.35;
const sides = {
  bay: frame([0, tower.v0], [front, tower.v0]), south: frame([front, tower.v0], [front, tower.v1]),
  east: frame([front, tower.v1], [0, tower.v1]), north: frame([0, tower.v1], [0, tower.v0]),
};
const depth = tower.v1 - tower.v0;
const towerFloors = (top: number): number[] => Array.from({ length: Math.floor((top - 1.4 - 29.85) / TOWER_FLOOR) + 1 }, (_, k) => 29.85 + k * TOWER_FLOOR);
const towerParts: RoofPart[] = [
  ...towerFloors(tower.tops[1]).flatMap((y): RoofPart[] => {
    const north = y + 1.4 < tower.tops[0], narrow = y > 105;
    return [
      balcony(sides.bay, [narrow ? 22 : -OUT, 47.4], OUT, y),
      balcony(sides.south, [2.4, depth + OUT], OUT, y),
      balcony(sides.east, [-OUT + 0.01, north ? front + OUT : front - tower.steps[1]], OUT - 0.01, y),
      ...(north ? [balcony(sides.north, [0, 11], OUT - 0.02, y)] : []),
    ];
  }),
  { type: 'wallCladding', parts: [packPoint(33, 15)], from: tower.tops[1] + 0.1, depth: 0.06, colour: '#646d71' },
];

const trims: RoofPart[] = [
  { type: 'cornice', parts: [packPoint(25, 1.5), packPoint(block.north + 0.5, 6), packPoint(front + 1.2, 6)], height: 0.3, overhang: 0.45, colour: C.frame },
  {
    type: 'wallBands', depth: 0.1, datum: 'base', bands: [[COURSE - 0.25 - SOFFIT, COURSE - SOFFIT]], colour: '#cbc3b5',
    walls: [packPoint(block.north, 6), packPoint(block.south, 6), ...northBays.slice(0, 1).map((b) => packPoint(wing.north, b.middle)), ...southBays.map((b) => packPoint(wing.south, b.middle))],
  },
];

export const brittParts: RoofPart[] = [...onBay, ...onWellesley, ...onPhipps, ...towerParts, ...trims];

const onBayBack = packPoint(25, arcade), onSouthBack = packPoint(front, 15), onNorthBack = packPoint(wing.northBack, 30);
type Shop = NonNullable<Extract<StreetEntry, { archetype: 'shop-row' }>['shops']>[number];
const south = (v0: number, v1: number, rest: Partial<Shop>): Shop => ({ wall: onSouthBack, from: v0, to: v1, ...rest });
const north = (v0: number, v1: number, rest: Partial<Shop>): Shop => ({ wall: onNorthBack, from: +(northModules[4] - v1).toFixed(2), to: +(northModules[4] - v0).toFixed(2), ...rest });
const RED = '#c8322b';
const bars = (count: number) => ({ count, colour: C.frame });
export const brittShops: Shop[] = [
  { from: lobby - 1.5, to: lobby + 1.5, height: 1.2, signHeight: 0.62, frame: C.stone, fill: C.stone, riser: { height: 0.2, colour: C.stone }, sign: { text: '955 BAY ST', colour: C.stone, textColour: '#3c3f40', weight: 'bold' } },
  { wall: onBayBack, from: 0.9, to: 7.8, height: 4.1, signHeight: 0.6, sign: { text: 'SUMMIT TUTORS', colour: '#23282b', textColour: '#e9e6de' }, mullions: bars(4), door: { at: 3.4, width: 1.9, height: 2.5 } },
  { wall: onBayBack, from: 9.4, to: 16.3, height: 4.1, fascia: '#23282b', signHeight: 0.5, mullions: bars(4) },
  { wall: onBayBack, from: lobby - 2.2, to: lobby + 2.2, height: 3.3, mullions: bars(3), door: { at: 2.2, width: 2.2, height: 2.6 } },
  { wall: onBayBack, from: 26.6, to: 33.4, height: 4.1, fascia: '#23282b', signHeight: 0.5, mullions: bars(4), door: { at: 4.1, width: 1.8, height: 2.5 } },
  { wall: onBayBack, from: 35.1, to: 42, height: 4.1, sign: { text: 'HOPPERS DRUG MART', colour: RED, textColour: '#ffffff', weight: 'bold' }, mullions: bars(4), door: { at: 3.4, width: 1.9, height: 2.5 } },
  { wall: onBayBack, from: 43.7, to: 50.5, height: 4.1, signHeight: 0.8, sign: { text: 'beauty BOOTIQUE', colour: '#2c5f93', textColour: '#1b2730', weight: 'bold' }, mullions: bars(4) },
  south(5, 11.4, { height: 4.2, mullions: bars(4) }),
  south(11.7, 19.6, { height: 4.2, sign: { text: 'HOPPERS DRUG MART', colour: RED, textColour: '#ffffff', weight: 'bold' }, mullions: bars(4) }),
  south(19.7, 23.6, { height: 4.2, fill: '#565e61', mullions: bars(2) }),
  south(26.6, 31, { height: 4.2, mullions: bars(4) }),
  south(32.5, 37.5, { height: 4.2, mullions: bars(5), door: { at: 2.9 } }),
  south(39.1, 41.6, { height: 4.2, mullions: bars(1), fill: '#c9c4ba' }),
  south(41.7, 44, { height: 4.2, mullions: bars(2), fill: RED }),
  south(45.6, 48, { height: 4.2, mullions: bars(2) }),
  south(48.1, 50.6, { height: 4.2, mullions: bars(2), fill: '#d9bb3f' }),
  south(52.2, 57, { height: 4.2, mullions: bars(4) }),
  { wall: packPoint(wing.south, 61), from: +(low[0] + 0.4 - wing.v0).toFixed(2), to: +(low[0] + 4.2 - wing.v0).toFixed(2), height: 4.2, mullions: bars(2), door: { at: 2.7, width: 1.6, height: 2.5 } },
  north(42.6, 48.7, { height: 4.15, signHeight: 0.6, sign: { text: '31 PHIPPS ST', colour: '#33393c', textColour: '#c9cdcc', weight: 'bold' }, mullions: bars(4), door: { at: 3.05, width: 1.9, height: 2.5 } }),
  north(34, 40.1, { height: 3.2, mullions: bars(4), door: { at: 2.6, width: 1.8, height: 2.4 } }),
  north(26.5, 31.9, { height: 3.2, mullions: bars(5) }),
  { wall: packPoint(0, 18), from: +(tower.v1 - 24.5).toFixed(2), to: +(tower.v1 - 11.8).toFixed(2), height: 4.3, fill: C.panel, mullions: bars(9), door: { at: 5.6, height: 2.3 } },
  north(9.6, 10.8, { height: 4.1 }),
  north(5.2, 8.3, { height: 4.1, mullions: bars(1) }),
  north(2.8, 4, { height: 4.1 }),
];
