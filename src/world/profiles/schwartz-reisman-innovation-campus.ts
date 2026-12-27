import type { BuildingProfile, FacadeRule, LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { CrystalPoint } from '../appearance/parts/crystal.ts';


const at = (a: number, b: number): LocalXZ => [+(-24.6 + 0.958 * a - 0.286 * b).toFixed(2), +(27.1 - 0.286 * a - 0.958 * b).toFixed(2)];

const NORTH: LocalXZ = [0, -14];
const WEST: LocalXZ = at(1.8, 6);
const COLLEGE: LocalXZ = [16, 13.2];
const EAST: LocalXZ = [25.3, -3];
const INNER: LocalXZ = [-15, 8];
const UNDER_VOID: LocalXZ = at(4.5, 22);
const CORE_N: LocalXZ = [8, -14.4];
const CORE_E: LocalXZ = [22.9, -3];
const CORE_S: LocalXZ = [17, 10.9];
const CORE: LocalXZ = [10, 0];
const RING = [NORTH, WEST, COLLEGE, EAST, INNER];
const RAISED = [CORE_N, CORE_E, CORE_S, CORE];

const WHITE = '#e3e0d8';
const GLASS = '#7a8c9a';
const GREEN = '#6e7a4c';

const FLOOR = 4.09;
const UPPER = 9;
const storey = (k: number): number => +(UPPER + k * FLOOR).toFixed(2);
const BAND = storey(9);

const FRAMES = {
  type: 'windowHoods', width: 1.6, height: FLOOR, depth: 0.5, bottomDepth: 0.35, opening: 1.15, sill: 0.3,
  spacing: 1.6, margin: 0.3, floorHeight: FLOOR, glass: GLASS, colour: WHITE,
} as const;

type Pane = { from: CrystalPoint; to: CrystalPoint; width: number };
const bandPanes = (from: LocalXZ, to: LocalXZ): Pane[] => {
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const n = Math.floor((len - 0.6) / 1.6);
  const start = (len - n * 1.6) / 2 + 0.8;
  const out: Pane[] = [];
  for (let i = 0; i < n; i++) {
    const t = (start + i * 1.6) / len;
    const x = +(from[0] + (to[0] - from[0]) * t).toFixed(2), z = +(from[1] + (to[1] - from[1]) * t).toFixed(2);
    for (const y of [BAND, storey(10)]) out.push({ from: [x, +(y + 0.3).toFixed(2), z], to: [x, +(y + FLOOR - 0.34).toFixed(2), z], width: 1.15 });
  }
  return out;
};
const BAND_FOOT: LocalXZ[] = [at(0, 14), at(9, 14), [-25.1, -6.06], [-33.5, -2.4]];
const voidBand: RoofPart = {
  type: 'crystal',
  corners: [...BAND_FOOT.map(([x, z]): CrystalPoint => [x, BAND, z]), ...BAND_FOOT.map(([x, z]): CrystalPoint => [x, 54, z])],
  bands: [...bandPanes(BAND_FOOT[0]!, BAND_FOOT[3]!), ...bandPanes(BAND_FOOT[3]!, BAND_FOOT[2]!)],
  colour: WHITE,
  glass: GLASS,
};

const lobby: FacadeRule = {
  parts: [INNER, CORE_S, EAST], sides: ['s'],
  window: { shape: 'rect', width: 2.75, height: 8.2, spacing: 3, margin: 0.3 }, firstSill: 0.3, floorHeight: 9, rows: 1,
};
const underBox: FacadeRule[] = [
  { parts: [CORE_E, NORTH], sides: ['e'], window: { shape: 'rect', width: 1.15, height: 3.7, spacing: 1.6, margin: 0.3 }, firstSill: 0.5, floorHeight: 4.5, rows: 2, add: true },
  { parts: [CORE_E, NORTH], sides: ['e'], window: { shape: 'rect', width: 1.15, height: 3.45, spacing: 1.6, margin: 0.3 }, firstSill: UPPER + 0.3, floorHeight: FLOOR, rows: 4, add: true },
];
const eastBand: FacadeRule = {
  parts: [CORE_E, NORTH], sides: ['e'],
  window: { shape: 'rect', width: 1.7, height: 3.5, spacing: 1.95, margin: 0.3 }, firstSill: storey(4) + 0.3, floorHeight: FLOOR, rows: 1, add: true,
};

export default {
  osm: 'w1461363247',
  name: 'Schwartz Reisman Innovation Campus',
  wall: WHITE,
  roof: '#6f6d68',
  trim: '#cfccc4',
  glass: GLASS,
  style: 'blank',
  facades: [lobby, ...underBox, eastBand],
  roofParts: [
    { ...FRAMES, parts: [NORTH, WEST, INNER, UNDER_VOID], sides: ['n', 'w'], height: 4.5, floorHeight: 4.5, firstSill: 0, rows: 2 },
    { ...FRAMES, parts: [WEST, INNER], firstSill: UPPER, rows: 11 },
    { ...FRAMES, parts: [NORTH], sides: ['n', 's', 'w'], firstSill: UPPER, rows: 11 },
    { ...FRAMES, parts: [UNDER_VOID], firstSill: UPPER, rows: 7 },
    { ...FRAMES, parts: [COLLEGE], firstSill: 0, rows: 11, datum: 'base' },
    { ...FRAMES, parts: [EAST], firstSill: 0, rows: 6, height: 4, floorHeight: 4, datum: 'base' },
    { ...FRAMES, parts: RAISED, firstSill: 54.05, rows: 2, datum: 'base' },
    voidBand,
    { type: 'parapet', parts: RING, height: 1, depth: 0.3, colour: WHITE },
    { type: 'parapet', parts: RAISED, height: 1, depth: 0.3, colour: WHITE },
    { type: 'parapet', parts: [UNDER_VOID], height: 1.1, depth: 0.2, colour: WHITE },
    { type: 'block', outline: [at(10, 5), at(28, 5), at(28, 24), at(10, 24)], height: 0.3, colour: GREEN },
    { type: 'block', outline: [[-2.5, -7.5], [16, -15.5], [23.5, 6.5], [8.5, 11]], height: 0.3, colour: GREEN },
    { type: 'block', outline: [[8, -9], [17, -13], [20.5, -2.5], [11.5, 1]], height: 3, colour: '#d2d0ca' },
  ],
} satisfies BuildingProfile;
