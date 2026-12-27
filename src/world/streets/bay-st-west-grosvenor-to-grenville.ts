import type { LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';
import { at, FRONT, GLASS, TOP, TOWER } from '../profiles/kit/burano-plan.ts';
import { fineNear, shade } from '../profiles/kit/facade-pieces.ts';
import { glazing, quad, segmentHead, segmentWindow } from '../profiles/kit/glass-walls.ts';
import { wallFrame, type WallFrame } from '../profiles/kit/wall-frame.ts';
import { arch } from '../profiles/kit/wall-panel.ts';

const BRICK = '#7d6d52';
const STONE = '#a99c86';
const COPING = '#8d8270';
const GRANITE = '#77746f';
const SASH = '#7f9388';
const OLD_GLASS = '#58666b';
const DARK = '#4a4f52';
const SHOP_GLASS = '#2f383c';
const CLEAR = '#7c9397';
const TOWER_GLASS = '#6f8592';
const RAIL = '#9fb1b3';
const SLAB = '#a9aeb0';
const WOOD = '#7a4a2e';
const OAK = '#b59d74';
const VERDIGRIS = '#86a394';

const INSIDE = at(0, 10);
const wall = (from: readonly [number, number], to: readonly [number, number]): WallFrame => wallFrame(at(from[0], from[1]), at(to[0], to[1]), INSIDE);

const BAY = wall(FRONT.bend, FRONT.north), BEND = wall(FRONT.corner, FRONT.bend), DOOR = wall(FRONT.door, FRONT.corner), GRENVILLE = wall(FRONT.lane, FRONT.door);
const PIERS_BAY = [0.25, 7.75, 15.5, 23.25, 31, 38.75, 46.65], PIERS_BEND = [0.65, 5.9, 14.0, 21.95], PIERS_GRENVILLE = [0.65, 7.0, 13.6, 19.5];
const SHOP = 3.65, SILL = 5.45, SPRING = 7.55, RISE = 0.3, PIER = 0.62, HEAD = 0.24;

const pier = (F: WallFrame, s: number): RoofPart[] => {
  const p0 = Math.max(s - PIER, 0), p1 = Math.min(s + PIER, F.length);
  return [
    F.slab(p0, p1, -0.1, 0.32, 0, 9.75, STONE), F.slab(Math.max(p0 - 0.08, 0), Math.min(p1 + 0.08, F.length), -0.5, 0.4, 9.75, 0.28, COPING),
    F.slab(p0, p1, 0, 0.38, 0, 0.45, GRANITE),
    F.slab(s - 0.14, s + 0.14, 0.32, 0.6, 2.5, 0.5, VERDIGRIS), F.slab(s - 0.2, s + 0.2, 0.32, 0.66, 3.0, 0.12, VERDIGRIS),
  ];
};
const upper = (F: WallFrame, s: number, w: number, cols: number): RoofPart[] => [
  segmentWindow(F, s, w, SILL, SPRING, RISE, SASH, OLD_GLASS),
  ...segmentHead(F, s, w, SPRING, RISE, HEAD, STONE),
  ...Array.from({ length: cols - 1 }, (_, i) => s - w / 2 + ((i + 1) * w) / cols).map((x) => F.slab(x - 0.025, x + 0.025, 0, 0.14, SILL, SPRING + RISE * 0.8 - SILL, SASH)),
  ...[1, 2, 3].map((r) => F.slab(s - w / 2, s + w / 2, 0, 0.14, SILL + (r * (SPRING - SILL)) / 3.5 - 0.025, 0.05, SASH)),
];
const courses = (F: WallFrame, p: number, q: number): RoofPart[] => [
  F.slab(p, q, -0.1, 0.16, SHOP, 0.3, STONE), F.slab(p, q, -0.05, 0.18, SILL - 0.2, 0.2, STONE), F.slab(p, q, -0.4, 0.14, 9.35, 0.18, COPING),
];
const strip = (F: WallFrame, s: number, half = 0.18): RoofPart[] => [F.slab(s - half, s + half, -0.05, 0.22, SHOP - 0.15, 9.65 - SHOP + 0.15, STONE), F.slab(s - half * 0.6, s + half * 0.6, 0, 0.2, 9.65, 0.2, COPING)];
const three = (F: WallFrame, a: number, b: number): RoofPart[] => {
  const p = Math.max(a + PIER, 0), q = b - PIER, cell = (q - p) / 3, w = cell - 0.36;
  return [...courses(F, p, q), ...[0, 1, 2].flatMap((i) => upper(F, p + (i + 0.5) * cell, w, 4)), ...[1, 2].flatMap((i) => strip(F, p + i * cell))];
};
const wide = (F: WallFrame, a: number, b: number): RoofPart[] => {
  const p = a + PIER, q = b - PIER, c = (p + q) / 2, w = (q - p) * 0.52, light = (q - p - w) / 2 - 0.42;
  return [
    ...courses(F, p, q), ...upper(F, c, w, 5), ...[-1, 1].flatMap((d) => strip(F, c + d * (w / 2 + 0.2), 0.16)),
    ...[p + light / 2 + 0.04, q - light / 2 - 0.04].map((s) => F.window(s, SILL, light, SPRING + 0.15 - SILL, SASH, OLD_GLASS, { bar: 0.05 })),
  ];
};
const pairs = (ps: number[]): [number, number][] => ps.slice(1).map((q, i) => [ps[i]!, q]);

const groundWindows = (): RoofPart[] => {
  const lights = (a: number, b: number, which: number[]): RoofPart[] => {
    const p = a + PIER, cell = (b - PIER - p) / 3;
    return [
      BAY.slab(p, p + cell * which.length, 0, 0.12, 1.3, 0.14, STONE),
      ...which.flatMap((i) => {
        const s = p + (i + 0.5) * cell, w = cell - 0.34;
        return [
          BAY.window(s, 1.45, w, 2.15, SASH, '#36425a', { bar: 0.06 }),
          ...[1, 2, 3].map((k) => BAY.slab(s - w / 2 + (k * w) / 4 - 0.025, s - w / 2 + (k * w) / 4 + 0.025, 0, 0.14, 1.45, 2.15, SASH)),
          ...[1, 2, 3].map((k) => BAY.slab(s - w / 2, s + w / 2, 0, 0.14, 1.45 + k * 0.54 - 0.025, 0.05, SASH)),
        ];
      }),
    ];
  };
  const [a, b] = [PIERS_BAY[5]!, PIERS_BAY[6]!], cell = (b - a - 2 * PIER) / 3, s = b - PIER - cell / 2;
  return [
    ...lights(PIERS_BAY[4]!, a, [0, 1, 2]), ...lights(a, b, [0, 1]),
    shade(BAY, s - 0.6, s + 0.6, 0.1, 3.4, '#34383a'), BAY.window(s, 0.15, 1.0, 2.5, DARK, SHOP_GLASS, { depth: 0.1 }),
    ...[0, 1, 2].map((k) => BAY.slab(s - 0.5, s + 0.5, 0, 0.12, 2.8 + k * 0.2, 0.08, '#5b6062')),
  ];
};

const C = DOOR.length / 2;
const corner: RoofPart[] = [
  ...[[0, 0.95], [DOOR.length - 0.95, DOOR.length]].flatMap(([p, q]) => [
    DOOR.slab(p!, q!, -0.1, 0.45, 0, 10.1, STONE), DOOR.slab(p!, q!, -0.5, 0.52, 10.1, 0.3, COPING), DOOR.slab(p!, q!, 0, 0.5, 0, 0.45, GRANITE),
  ]),
  ...courses(DOOR, 0.95, DOOR.length - 0.95).slice(1),
  ...upper(DOOR, C, 2.0, 5), ...[-1, 1].flatMap((d) => [...strip(DOOR, C + d * 1.2, 0.15), DOOR.window(C + d * 1.6, SILL, 0.42, SPRING + 0.2 - SILL, SASH, OLD_GLASS, { bar: 0.05 })]),
  DOOR.slab(C - 1.25, C + 1.25, -0.3, 0.1, 9.5, 0.75, BRICK), DOOR.slab(C - 1.35, C + 1.35, -0.4, 0.18, 10.25, 0.2, COPING),
  DOOR.slab(C - 0.35, C + 0.35, 0.05, 0.2, 8.85, 1.05, STONE),
  DOOR.slab(0.95, C - 1.0, 0, 0.6, 0, 4.1, STONE), DOOR.slab(C + 1.0, DOOR.length - 0.95, 0, 0.6, 0, 4.1, STONE), DOOR.slab(0.95, C - 1.0, 0, 0.66, 0, 0.45, GRANITE), DOOR.slab(C + 1.0, DOOR.length - 0.95, 0, 0.66, 0, 0.45, GRANITE),
  DOOR.slab(C - 1.0, C + 1.0, 0, 0.6, 3.35, 0.75, STONE), DOOR.slab(C - 1.0, C + 1.0, 0, 0.45, 2.5, 0.85, STONE),
  { type: 'crystal', colour: STONE, corners: [0, 0.6].flatMap((t) => [DOOR.at3(1.0, t, 4.1), DOOR.at3(DOOR.length - 1.0, t, 4.1), DOOR.at3(DOOR.length - 1.0, t, 4.35), DOOR.at3(C, t, 5.2), DOOR.at3(1.0, t, 4.35)]) },
  ...arch(DOOR, C, 2.0, 2.45, 0.7, COPING, '#2c2a28', { deep: 0.2, out: 0.66, k: 6 }),
  DOOR.slab(C - 0.95, C + 0.95, 0, 0.12, 0.05, 2.4, WOOD), ...[-0.48, 0.48].map((d) => DOOR.window(C + d, 0.75, 0.72, 1.5, '#8a5a3a', SHOP_GLASS, { depth: 0.17, bar: 0.06 })),
  ...[0.48, DOOR.length - 0.48].flatMap((s) => [DOOR.slab(s - 0.14, s + 0.14, 0.45, 0.73, 2.3, 0.5, VERDIGRIS), DOOR.slab(s - 0.2, s + 0.2, 0.45, 0.79, 2.8, 0.12, VERDIGRIS)]),
];
const banner = (F: WallFrame, s: number): RoofPart[] => [F.slab(s - 0.06, s + 0.06, 0.45, 1.25, 4.9, 3.0, '#1d1b1c'), F.slab(s - 0.075, s + 0.075, 0.65, 1.0, 5.6, 1.9, '#b3382c'), F.slab(s - 0.04, s + 0.04, 0.3, 1.25, 7.95, 0.08, DARK)];

const showroom: RoofPart[] = [
  ...PIERS_BAY.slice(1).flatMap((s) => pier(BAY, s)), ...PIERS_BEND.flatMap((s) => pier(BEND, s)), ...PIERS_GRENVILLE.flatMap((s) => pier(GRENVILLE, s)),
  ...pairs(PIERS_BAY).flatMap(([a, b]) => three(BAY, a, b)),
  ...wide(BEND, PIERS_BEND[0]!, PIERS_BEND[1]!), ...pairs(PIERS_BEND.slice(1)).flatMap(([a, b]) => three(BEND, a, b)),
  ...pairs(PIERS_GRENVILLE.slice(0, 3)).flatMap(([a, b]) => three(GRENVILLE, a, b)), ...wide(GRENVILLE, PIERS_GRENVILLE[2]!, PIERS_GRENVILLE[3]!),
  ...groundWindows(), ...corner,
  ...banner(GRENVILLE, 0.65), ...banner(GRENVILLE, 13.6), ...banner(BEND, 5.9),
];

const LOBBY_E = wall([GLASS.east, FRONT.north[1]], [GLASS.east, GLASS.north]), LOBBY_N = wall([GLASS.east, GLASS.north], [GLASS.west, GLASS.north]), LOBBY_W = wall([GLASS.west, GLASS.north], [GLASS.west, -31]);
const STOREY = wall([GLASS.back, GLASS.south], [GLASS.back, FRONT.north[1]]), STOREY_S = wall([GLASS.west, GLASS.south], [GLASS.back, GLASS.south]);
const LANE = wall([-13.2, -31], [-13.2, 33.9]), BACK = wall([-16.6, 33.9], [-16.6, 40.6]);
const glassParts: RoofPart[] = [
  ...glazing(LOBBY_E, { s0: 0.05, s1: LOBBY_E.length, y0: 0.4, y1: 12.45 }, 4, 3, DARK, CLEAR), ...glazing(LOBBY_N, { s0: 0, s1: LOBBY_N.length, y0: 0.15, y1: 12.45 }, 15, 3, DARK, CLEAR), ...glazing(LOBBY_W, { s0: 0, s1: LOBBY_W.length, y0: 0.15, y1: 12.45 }, 4, 3, DARK, CLEAR),
  LOBBY_N.slab(11.3, 13.4, 0, 0.3, 0.05, 2.75, DARK), LOBBY_N.slab(11.45, 13.25, 0.2, 0.36, 0.1, 2.5, OAK), LOBBY_N.slab(12.33, 12.37, 0.3, 0.42, 0.1, 2.5, DARK),
  ...glazing(STOREY, { s0: 0, s1: STOREY.length, y0: 9.5, y1: 12.4 }, 16, 1, DARK, CLEAR),
  ...glazing(STOREY_S, { s0: 18.5, s1: STOREY_S.length, y0: 9.5, y1: 12.4 }, 2, 1, DARK, CLEAR),
  ...[LOBBY_E, LOBBY_N, LOBBY_W, STOREY, STOREY_S].map((F) => F.slab(0, F.length, -0.35, 0.17, 12.4, 0.5, DARK)),
  LANE.slab(0, 0.5, 0, 1.6, 0, 9.3, '#b1a995'), ...glazing(LANE, { s0: 0.8, s1: 30, y0: 5.3, y1: 8.6 }, 14, 1, DARK, CLEAR), LANE.slab(0.5, 44, -0.1, 0.1, 3.7, 1.4, '#a79f8c'),
  shade(LANE, 2, 9.5, 0.05, 3.6), shade(LANE, 12, 18, 0.05, 3.2), shade(LANE, 24, 29, 0.05, 3.2), shade(BACK, 1.2, 5.2, 0.8, 5.2, '#6d624e'),
  { type: 'block', outline: [at(-12.6, 16), at(12.9, 3), at(12.9, 15), at(7.4, 36.2), at(3.2, 39.9), at(-12.6, 39.9)], y: 9.35, height: 0.12, colour: '#c9c1b3' },
  { type: 'block', outline: quad(at, -7.2, -2.8, 17.5, 28.8), y: 9.4, height: 0.12, colour: '#3c68a6' },
  ...([[1.5, 16], [6.5, 18], [2, 22], [5, 27], [-3.5, 34.5], [2, 35.5], [9, 12]] as const).map(([a, b]): RoofPart => ({ type: 'block', outline: quad(at, a - 0.9, a + 0.9, b - 0.9, b + 0.9), y: 9.4, height: 0.5, colour: '#8b7b63' })),
];

const FLOOR = 2.9, EAST = wall(TOWER.se, TOWER.ne), WEST = wall(TOWER.nw, TOWER.sw);
const level = (k: number): number => TOP.glass + k * FLOOR;
const balconies = (F: WallFrame, s0: number, s1: number, from: number, to: number): RoofPart[] => Array.from({ length: to - from }, (_, i) => from + i).flatMap((k) => [
  F.slab(s0, s1, -0.05, 1.5, level(k) - 0.2, 1.2, RAIL), ...(k < 5 ? [F.slab(s0 - 0.04, s1 + 0.04, 0, 1.56, level(k) - 0.24, 0.26, SLAB)] : []),
]);
const FLOORS = 49;
const tower: RoofPart[] = [
  ...balconies(EAST, 1.6, 14.9, 0, FLOORS + 1), ...balconies(EAST, 17.6, 34.4, 2, FLOORS + 1),
  ...balconies(WEST, 1.0, 9.4, 0, FLOORS + 1), ...balconies(WEST, 13.0, 34.8, 0, FLOORS - 1),
  EAST.slab(15.6, 15.8, 0, 0.25, TOP.glass, TOP.roof - TOP.glass, DARK), WEST.slab(9.8, 10.0, 0, 0.25, TOP.podium, TOP.westRoof - TOP.podium, DARK), WEST.slab(12.4, 12.6, 0, 0.25, TOP.podium, TOP.westRoof - TOP.podium, DARK),
  { type: 'block', outline: [at(-9, -14), at(8, -22), at(8, 2), at(-6, 8.5)], y: TOP.roof, height: 1.6, colour: '#8c9193' },
];

const unit = (ps: number[], i: number): { from: number; to: number } => ({ from: +(ps[i]! + PIER).toFixed(2), to: +(ps[i + 1]! - PIER).toFixed(2) });
const BEND_WALL: LocalXZ = at(10.8, 26), GRENVILLE_WALL: LocalXZ = at(-6, 40.6);
const CHICKEN = { text: "NAN-DOH'S", colour: '#25272a', textColour: '#c9402f', weight: 'bold' } as const;

const entries: StreetEntry[] = [
  {
    osm: 'w61760234', archetype: 'shop-row', front: at(13.6, -10), note: '832 Bay Street, Burano',
    wall: BRICK, roof: '#b9b6ae', trim: STONE, glass: SHOP_GLASS, material: 'brick',
    bands: [
      { to: TOP.podium, material: 'brick', colour: BRICK, mortar: '#a89d86', window: 'none' },
      { material: 'glass', colour: TOWER_GLASS, floor: FLOOR },
    ],
    roofShape: { shape: 'flat' },
    shop: {
      height: SHOP, frame: DARK, mullions: { count: 2, colour: DARK }, riser: { height: 0.4, colour: GRANITE },
      blade: { ...CHICKEN, colour: '#1d1b1c', at: 'left', width: 0.8, height: 2.6, y: 5.1 },
    },
    shops: [
      { ...unit(PIERS_BAY, 0), signHeight: 0.8, fascia: '#30373a' },
      { ...unit(PIERS_BAY, 1), signHeight: 0.8, sign: { text: 'SUGAR RUSH HOUR', colour: '#2b3235', textColour: '#8fd6d2', weight: 'bold' }, door: { at: 1.2, width: 1.7, height: 2.5, colour: DARK } },
      { ...unit(PIERS_BAY, 2), signHeight: 0.8, fascia: '#30373a' },
      { ...unit(PIERS_BAY, 3), signHeight: 0.6, sign: { text: '832', colour: '#3a4143', textColour: '#d9d5ca' }, door: { at: 3.0, width: 1.9, height: 2.6, colour: '#9a9d9c' }, mullions: { count: 3, colour: '#6d7374' } },
      { wall: BEND_WALL, ...unit(PIERS_BEND, 0), signHeight: 0.8, sign: CHICKEN, mullions: { count: 1, colour: DARK } },
      { wall: BEND_WALL, ...unit(PIERS_BEND, 1), signHeight: 0.8, fascia: '#30373a' },
      { wall: BEND_WALL, ...unit(PIERS_BEND, 2), signHeight: 0.8, fascia: '#30373a' },
      { wall: GRENVILLE_WALL, ...unit(PIERS_GRENVILLE, 0), signHeight: 0.8, fascia: '#30373a' },
      { wall: GRENVILLE_WALL, ...unit(PIERS_GRENVILLE, 1), signHeight: 0.8, fascia: '#30373a' },
      { wall: GRENVILLE_WALL, ...unit(PIERS_GRENVILLE, 2), signHeight: 0.8, sign: CHICKEN, mullions: { count: 1, colour: DARK } },
    ],
    parts: [...fineNear(showroom), ...fineNear(glassParts), ...tower],
  },
];

export default entries;
