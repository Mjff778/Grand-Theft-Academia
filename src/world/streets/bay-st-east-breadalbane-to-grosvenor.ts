import type { LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { FloorSpec, StreetEntry, WindowAt } from '../appearance/street-profile.ts';
import { rotatedPlan } from '../profiles/kit/rotated-plan.ts';
import { packWall } from '../profiles/kit/pack-wall.ts';
import type { WallFrame } from '../profiles/kit/wall-frame.ts';
import { panel, type Hole } from '../profiles/kit/wall-panel.ts';

const BRICK = '#a66b50';
const GRANITE = '#85776e';
const PIER = '#978880';
const BEAM = '#6f645e';
const BEIGE = '#cbc1ad';
const TEAL = '#7c9f96';
const TEAL_GLASS = '#4f7577';
const GLASS = '#4a565c';
const RECESS = '#3b312c';
const SLAB = '#96604a';
const CANOPY = '#8daaa4';
const IRON = '#2c3835';

const at = rotatedPlan(16.6);
const INSIDE = at(0, 0);
const wall = (a0: number, b0: number, a1: number, b1: number, left = 0, right = 0): WallFrame => packWall(at(a0, b0), at(a1, b1), INSIDE, left, right);

const PODIUM = 9.4, FLOOR = 2.72, SILL = 0.6, ARCADE = 8.16, SHOP = 4.9;
const WIN = { width: 2.0, height: 1.75 };
const FINE = 3;
const line = (floor: number): number => PODIUM + floor * FLOOR;

const RECESS_N = wall(-11.6, -24.4, -11.6, -5.3, 3, -1), RECESS_S = wall(-11.6, 8.1, -11.6, 26.4, 1, 5);
const MIDDLE = wall(-13, -5.3, -13, 8.1, 5, -3), CURTAIN = wall(-11, -5.3, -11, 8.1, -5, 0);
const END_N = wall(-16.2, -41.2, -16.2, -24.4, 1, 1), END_S = wall(-16.2, 26.4, -16.2, 43.2, 4, 4);
const SHOPS_N = wall(-12.4, -39.6, -12.4, -24.4, 0, -4), SHOPS_S = wall(-12.4, 26.4, -12.4, 41.6, -2, 2);
const BREADALBANE = wall(13.6, -41.2, -7.2, -41.2, -2, 4), BREADALBANE_OVER = wall(-7.2, -41.2, -16.2, -41.2, 4, 2), BREADALBANE_SHOP = wall(-7.2, -39.6, -12.4, -39.6, -3, 5);
const GROSVENOR = wall(-7.2, 43.2, 13.6, 43.2, -1, 3), GROSVENOR_OVER = wall(-16.2, 43.2, -7.2, 43.2, 0, -1), GROSVENOR_SHOP = wall(-12.4, 41.6, -7.2, 41.6, 2, 2);
const DRIVE = wall(13.4, 39, 13.4, -39, 4, -3);
const TOP_N = wall(-9.6, -39, -9.6, -24.4, -3, 4), TOP_S = wall(-9.6, 26.4, -9.6, 41, -4, 3);

const BAY = 2.98;
const cols = (F: WallFrame): number[] => {
  const n = Math.floor(F.length / BAY + 1e-6);
  return Array.from({ length: n }, (_, i) => (F.length - n * BAY) / 2 + (i + 0.5) * BAY);
};

const windows = (F: WallFrame, which: number[]): RoofPart[] => which.flatMap((c) => Array.from({ length: FINE }, (_, k) => {
  const s = cols(F)[c]!;
  return F.window(s, line(k) + SILL - 0.05, WIN.width + 0.15, WIN.height + 0.1, TEAL, GLASS, { depth: 0.07, bar: 0.09 });
}).concat(Array.from({ length: FINE }, (_, k) => F.slab(cols(F)[c]! - WIN.width / 2, cols(F)[c]! + WIN.width / 2, 0, 0.13, line(k) + SILL + 0.55, 0.07, TEAL))));
const inset = (F: WallFrame, c: number, floors: number): RoofPart[] => {
  const s = cols(F)[c]!, w = 1.25;
  return [
    F.slab(s - w, s + w, -0.04, 0.04, PODIUM, floors * FLOOR - 0.35, RECESS),
    ...Array.from({ length: floors }, (_, k) => F.slab(s - w, s + w, -0.04, 0.1, line(k) - (k ? 0.35 : 0), k ? 0.65 : 0.3, BRICK)),
    ...Array.from({ length: Math.min(FINE, floors) }, (_, k) => F.slab(s - w, s + w, 0.02, 0.1, line(k) + 0.42, 0.6, TEAL)),
  ];
};
const balconies = (F: WallFrame, s: number, from: number, to: number, out = 1.5, half = 1.35): RoofPart[] => Array.from({ length: to - from }, (_, i) => from + i).flatMap((k) => [
  F.slab(s - half, s + half, -0.05, out, line(k) - 0.2, 0.75, SLAB),
  ...(k < FINE ? [F.slab(s - half + 0.06, s + half - 0.06, out - 0.12, out - 0.04, line(k) + 0.55, 0.4, TEAL)] : []),
]);
const behind = (F: WallFrame, s: number, floors: number): RoofPart => F.slab(s - 1.1, s + 1.1, -0.04, 0.05, PODIUM + 0.3, floors * FLOOR - 0.6, RECESS);
const curtain = (F: WallFrame, y0: number, y1: number, columns: number): RoofPart => {
  const t = 0.1, w = F.length / columns, n = Math.round((y1 - y0) / FLOOR);
  return {
    type: 'crystal', colour: TEAL, glass: TEAL_GLASS,
    corners: [y0, y1].flatMap((y) => [F.at3(0.02, -0.05, y), F.at3(F.length - 0.02, -0.05, y), F.at3(F.length - 0.02, t, y), F.at3(0.02, t, y)]),
    bands: Array.from({ length: n * columns }, (_, i) => {
      const s = (i % columns + 0.5) * w, y = y0 + Math.floor(i / columns) * FLOOR;
      return { from: F.at3(s, t, y + 0.5), to: F.at3(s, t, y + FLOOR - 0.1), width: w - 0.22 };
    }),
  };
};
const CURTAIN_TOP = 47.5;
const hole = (s0: number, s1: number, y0: number, y1: number): Hole => ({ at: (s0 + s1) / 2, width: s1 - s0, y0, y1 });
const granite = (F: WallFrame, shops: [number, number][], upper: number[] = []): RoofPart[] => [
  ...panel(F, 0, F.length, 0, PODIUM - 0.6, GRANITE, [...shops.map(([p, q]) => hole(p, q, 0, SHOP)), ...upper.map((s) => hole(s - 1.15, s + 1.15, 5.95, 8.05))]),
  ...shops.map(([p, q]) => F.slab(p, q, -0.05, 0.01, 0, SHOP, IRON)),
  ...panel(F, 0, F.length, 0, 0.62, GRANITE, shops.map(([p, q]) => hole(p, q, 0, 0.62)), 0.06), ...shops.map(([p, q]) => F.slab(p, q, -0.05, 0.055, 0, 0.62, IRON)),
  ...upper.flatMap((s) => [F.window(s, 5.95, 2.3, 2.1, TEAL, GLASS, { depth: 0.07, bar: 0.1 }), F.slab(s - 0.04, s + 0.04, 0, 0.12, 6.6, 1.4, TEAL), F.slab(s - 1.1, s + 1.1, 0, 0.12, 6.55, 0.08, TEAL)]),
];
const pier = (a: number, b: number, half = 0.55): RoofPart[] => [
  { type: 'block', outline: [at(a - half, b - half), at(a + half, b - half), at(a + half, b + half), at(a - half, b + half)], y: 0, height: ARCADE, colour: PIER },
  { type: 'block', outline: [at(a - half - 0.07, b - half - 0.07), at(a + half + 0.07, b - half - 0.07), at(a + half + 0.07, b + half + 0.07), at(a - half - 0.07, b + half + 0.07)], y: 0, height: 1.1, colour: GRANITE },
];
const canopy = (F: WallFrame, s0: number, s1: number, out: number, colour: string): RoofPart[] => [
  { type: 'crystal', colour, corners: [s0, s1].flatMap((s) => [F.at3(s, 0, 6.35), F.at3(s, 0, 6.25), F.at3(s, out, 5.72), F.at3(s, out, 5.62)]) },
  F.slab(s0, s1, out - 0.06, out + 0.06, 5.52, 0.22, TEAL),
  ...Array.from({ length: Math.round((s1 - s0) / 1.5) + 1 }, (_, i) => s0 + (i * (s1 - s0)) / Math.round((s1 - s0) / 1.5)).map((s): RoofPart => ({
    type: 'crystal', colour: IRON, corners: [s - 0.04, s + 0.04].flatMap((q) => [F.at3(q, 0, 6.4), F.at3(q, 0, 6.0), F.at3(q, out - 0.1, 5.78), F.at3(q, out - 0.1, 5.58)]),
  })),
];
const loggia = (F: WallFrame, s0: number, s1: number): RoofPart[] => [F.slab(s0, s1, -0.04, 0.05, 6.4, 2.25, RECESS), F.slab(s0, s1, 0.02, 0.12, 6.4, 0.8, TEAL)];

const UNITS_N: [number, number][] = [[0.7, 5.9], [6.9, 12.1], [13.1, 18.3]], UNITS_S: [number, number][] = [[0.8, 5.9], [6.8, 11.8], [12.7, 17.6]];
const bayFace: RoofPart[] = ([[RECESS_N, UNITS_N], [RECESS_S, UNITS_S]] as const).flatMap(([F, units]) => [
  ...granite(F, units), ...units.flatMap(([p, q]) => loggia(F, p, q)), ...canopy(F, 0.1, F.length - 0.1, 2.6, CANOPY),
  ...[0, ...units.map(([, q]) => q)].map((s) => F.slab(s, Math.min(s + 0.9, F.length), -0.05, 0.22, 0, PODIUM - 0.6, PIER)),
]);
const SLAB_FLOORS = 14, MIDDLE_FLOORS = 5, END_FLOORS = 7;
const bayBalconies: RoofPart[] = [
  ...inset(RECESS_N, 3, SLAB_FLOORS), ...inset(RECESS_S, 2, SLAB_FLOORS),
  ...[[RECESS_N, 0, END_FLOORS], [RECESS_N, 5, SLAB_FLOORS - 1], [RECESS_S, 0, SLAB_FLOORS - 1], [RECESS_S, 5, END_FLOORS]].flatMap(([F, c, n]) => {
    const f = F as WallFrame, s = cols(f)[c as number]!;
    return [behind(f, s, n as number), ...balconies(f, s, 0, n as number)];
  }),
];

const LOBBY: [number, number][] = [[3.4, 10.0]];
const middle: RoofPart[] = [
  ...granite(MIDDLE, LOBBY, [1.7, 11.7]),
  ...windows(MIDDLE, [0, 3]), ...inset(MIDDLE, 1, MIDDLE_FLOORS), ...inset(MIDDLE, 2, MIDDLE_FLOORS),
  curtain(CURTAIN, CURTAIN_TOP - 9 * FLOOR, CURTAIN_TOP, 4),
  ...[-4.9, -2.3, 5.1, 7.7].flatMap((b) => pier(-15.8, b)),
  {
    type: 'crystal', colour: CANOPY,
    corners: [...[5.0, 5.25].flatMap((y) => Array.from({ length: 9 }, (_, i) => {
      const t = (Math.PI * i) / 8, [x, z] = at(-16.2 - 2.4 * Math.sin(t), 1.4 - 2.4 * Math.cos(t));
      return [x, y, z] as const;
    })), [at(-16.2, 1.4)[0], 6.7, at(-16.2, 1.4)[1]] as const],
  },
  { type: 'block', outline: [at(-16.35, -5.5), at(-16.25, -5.5), at(-16.25, 8.3), at(-16.35, 8.3)], y: PODIUM, height: 0.95, colour: TEAL },
  ...[-1.2, 4.0].map((b): RoofPart => ({ type: 'block', outline: [at(-15.6, b - 0.4), at(-14.8, b - 0.4), at(-14.8, b + 0.4), at(-15.6, b + 0.4)], y: 0, height: 0.75, colour: '#8d857a' })),
];

const corner = (b: number, side: 1 | -1): RoofPart[] => [
  ...[b, b - side * 3.7, b - side * 11.3, b - side * 15.6].flatMap((p) => pier(-15.6, p, 0.55)),
  ...[-11.9, -7.75].flatMap((a) => pier(a, b, 0.5)),
];
const ends: RoofPart[] = [
  ...corner(-40.55, -1), ...corner(42.55, 1),
  ...granite(SHOPS_N, [[0.4, 7.2], [8.0, 14.7]], [2.6, 7.6, 12.6]), ...granite(SHOPS_S, [[0.4, 7.2], [8.0, 14.7]], [2.6, 7.6, 12.6]),
  ...granite(BREADALBANE_SHOP, [[0.3, 4.9]], [1.4, 3.9]), ...granite(GROSVENOR_SHOP, [[0.3, 4.9]], [1.3, 3.8]),
  ...[SHOPS_N, SHOPS_S].flatMap((F) => canopy(F, 0.1, F.length - 0.1, 1.4, '#4f5f5b')),
  ...windows(END_N, [1, 2, 3]), ...inset(END_N, 4, END_FLOORS), ...windows(END_S, [1, 2, 3]), ...inset(END_S, 0, END_FLOORS),
  ...[[END_N, 0], [END_S, 4], [BREADALBANE_OVER, 2], [GROSVENOR_OVER, 0], [BREADALBANE, 0], [GROSVENOR, 5]].flatMap(([F, c]) => {
    const f = F as WallFrame, s = cols(f)[c as number]!;
    return [behind(f, s, END_FLOORS), ...balconies(f, s, 0, END_FLOORS, 1.1, 1.2)];
  }),
  curtain(TOP_N, CURTAIN_TOP - 7 * FLOOR, CURTAIN_TOP, 4), curtain(TOP_S, CURTAIN_TOP - 7 * FLOOR, CURTAIN_TOP, 4),
  ...granite(GROSVENOR, [[1.0, 4.2], [5.4, 11.4]], [2.6, 6.9, 9.9]), ...windows(GROSVENOR_OVER, [1, 2]), ...windows(GROSVENOR, [0, 2, 3]), ...inset(GROSVENOR, 1, END_FLOORS),
  GROSVENOR.slab(13.2, 15.6, 0, 0.08, 0, 2.7, '#3d5650'), GROSVENOR.slab(14.36, 14.44, 0.05, 0.11, 0.1, 2.5, IRON),
  ...granite(BREADALBANE, [[9.4, 15.4], [16.6, 19.8]], [10.9, 13.9, 18.2]), ...windows(BREADALBANE_OVER, [0, 1]), ...windows(BREADALBANE, [2, 3, 5]), ...inset(BREADALBANE, 4, END_FLOORS),
  BREADALBANE.slab(5.2, 7.6, 0, 0.08, 0, 2.7, '#3d5650'), BREADALBANE.slab(6.36, 6.44, 0.05, 0.11, 0.1, 2.5, IRON),
];

const b = (v: number): number => 39 - v;
const drive: RoofPart[] = [
  ...panel(DRIVE, -0.5, DRIVE.length + 0.5, 0, PODIUM - 0.6, GRANITE),
  ...[33, 27, -12, -19, -27].map((p) => DRIVE.slab(b(p) - 2.4, b(p) + 2.4, 0, 0.06, 0.3, 3.0, IRON)),
  ...[33, 27, 21, 14, -8, -15, -21, -27, -33].flatMap((p) => [DRIVE.slab(b(p) - 2.3, b(p) + 2.3, 0, 0.06, 5.9, 2.5, RECESS), DRIVE.slab(b(p) - 2.3, b(p) + 2.3, 0.02, 0.12, 5.9, 0.9, TEAL)]),
  DRIVE.window(b(1.4), 0.1, 5.4, 3.2, TEAL, GLASS, { depth: 0.1, bar: 0.12 }), DRIVE.slab(b(1.4) - 3.4, b(1.4) + 3.4, 0, 4.6, 3.7, 0.25, '#4f5f5b'),
  ...[-1.8, 4.5].flatMap((p) => pier(15.6, p, 0.5)),
  ...[14.5, -12.5].flatMap((p) => balconies(DRIVE, b(p), 0, 6)),
];

const fins: RoofPart[] = [RECESS_N, RECESS_S].flatMap((F) => [5, 8.5, 12].map((s) => F.slab(s - 0.35, s + 0.35, -2.4, -0.1, 48, 2.2, BRICK)));

const GROUNDED = [at(0, 0), at(0, -40.4), at(0, 42.4), at(-11, -30), at(-11, 30)], LIFTED = [at(-14.3, -30), at(-14.3, 32)];
const course = (parts: LocalXZ[], from: number, to: number, depth: number, colour: string): RoofPart => ({ type: 'wallBands', parts, minLength: 1, bands: [[from, to]], depth, colour });
const courses: RoofPart[] = [
  { type: 'wallCladding', walls: [at(-12, -5.3), at(-12, 8.1), at(-12, 26.4), at(-12, -24.4), at(-7.2, 42.4), at(-7.2, -40.4)], minLength: 0.5, from: 0, to: 8.8, depth: 0.05, colour: GRANITE },
  course([...GROUNDED, at(-12, 1)], 8.8, PODIUM, 0.14, BEIGE), course(LIFTED, 0.64, 1.24, 0.14, BEIGE), course(LIFTED, 0, 0.64, 0.08, BEAM),
  course([at(-14.7, 1)], 0, 0.64, 0.08, BEAM), course([at(-14.7, 1)], 0.64, 1.24, 0.14, BEIGE), course([at(14.8, 1)], 1.6, 2.4, 0.14, BEIGE), course([at(14.8, 1)], 0, 1.6, 0.06, BEAM),
  course(GROUNDED, 22.75, 23.15, 0.12, BEIGE), course(LIFTED, 14.59, 14.99, 0.12, BEIGE), course([at(-12, 1)], 22.4, 23, 0.12, BEIGE),
  course(GROUNDED.slice(1), 28, 28.5, 0.12, BEIGE), course(LIFTED, 19.84, 20.34, 0.12, BEIGE),
  course([at(0, 0)], 41.8, 42.2, 0.12, BEIGE), course([at(0, 0)], 47.5, 48, 0.12, BEIGE),
];

const OFFSET_S = 32.5;
const glazed: number[] = [...[1, 2, 4].map((c) => cols(RECESS_N)[c]!), ...[1, 3, 4].map((c) => OFFSET_S + cols(RECESS_S)[c]!)];
const floors: FloorSpec[] = [
  { height: PODIUM, windows: [] },
  ...Array.from({ length: FINE }, (): FloorSpec => ({
    height: FLOOR, sill: SILL, frame: TEAL, lintel: 'none', windows: glazed.map((s): WindowAt => ({ at: Math.round(s * 100) / 100, ...WIN, panes: [2, 1] })),
  })),
];
const ARCADE_S = 66, GROSVENOR_E = 9;
const unit = ([p, q]: [number, number], south = false): { from: number; to: number } => ({ from: p + (south ? OFFSET_S : 0), to: q + (south ? OFFSET_S : 0) });

const entries: StreetEntry[] = [
  {
    osm: 'w33822368', archetype: 'shop-row', front: at(-11.6, -15), note: '889 Bay Street, Opera Place',
    wall: BRICK, roof: '#8a857c', trim: TEAL, glass: GLASS, material: 'brick',
    bands: [{ material: 'brick', mortar: '#bb9784', window: WIN, floor: FLOOR, spacing: BAY, firstSill: PODIUM - ARCADE + SILL }],
    roofShape: { shape: 'flat' },
    floorsFrom: 0,
    floors,
    shop: { height: SHOP, frame: TEAL, mullions: { count: 2, colour: TEAL }, riser: { height: 0.45, colour: TEAL } },
    shops: [
      { ...unit(UNITS_N[0]!), sign: { text: 'NOODLE SPRING', colour: '#f1efe8', textColour: '#c2372e', weight: 'bold' }, door: { at: 3.9, colour: TEAL } },
      { ...unit(UNITS_N[1]!), sign: { text: 'PIXEL PRINT & COPY', colour: '#e38a2c', textColour: '#f6f3ea', weight: 'bold' }, door: { at: 3.9, colour: TEAL } },
      { ...unit(UNITS_N[2]!), sign: { text: 'FUJI ROLL', colour: '#17181a', textColour: '#f1efe8', weight: 'bold' }, door: { at: 1.0 } },
      { ...unit(UNITS_S[0]!, true), sign: { text: 'POLISH HOUSE', colour: '#1f2a2a', textColour: '#dfe3df', font: 'serif' }, door: { at: 4.3 } },
      { ...unit(UNITS_S[1]!, true), sign: { text: 'SMILES ON BAY', colour: '#23409a', textColour: '#f4f4f2', weight: 'bold' }, door: { at: 0.9 } },
      { ...unit(UNITS_S[2]!, true), sign: { text: 'SAIGON BAGUETTE', colour: '#d8433a', textColour: '#f7efe2', weight: 'bold' }, door: { at: 1.0 } },
      { wall: at(-13, 1.4), from: 3.4, to: 10.0, height: 4.6, signHeight: 0.7, sign: { text: '889 BAY', colour: '#5b5750', textColour: '#e6dfcf', font: 'serif' }, mullions: { count: 3, colour: TEAL }, door: { at: 3.3, width: 2.2, height: 2.6 } },
      { wall: at(-12.4, -32), from: 0.4, to: 7.2, sign: { text: 'GOOD DOSE PHARMACY', colour: '#eef1ee', textColour: '#2f8f5b', weight: 'bold' }, door: { at: 5.6 } },
      { wall: at(-12.4, -32), from: 8.0, to: 14.7, sign: { text: 'BAY WALK-IN CLINIC', colour: '#e9edf1', textColour: '#2b4b8e', weight: 'bold' }, door: { at: 1.2 } },
      { wall: at(-10, -39.6), from: 0.3, to: 4.9, sign: { text: 'GOOD DOSE', colour: '#eef1ee', textColour: '#2f8f5b', weight: 'bold' }, door: { at: 1.0 } },
      { wall: at(3, -41.2), from: 9.4, to: 15.4, sign: { text: 'GOOD DOSE PHARMACY', colour: '#eef1ee', textColour: '#2f8f5b', weight: 'bold' }, riser: { height: 1.1, colour: '#6fae45' }, mullions: { count: 3, colour: TEAL } },
      { wall: at(3, -41.2), from: 16.6, to: 19.8, fascia: '#53605c', mullions: { count: 1, colour: TEAL } },
      { wall: at(-12.4, 34), from: ARCADE_S + 0.4, to: ARCADE_S + 7.2, sign: { text: 'AU PAIN PERDU', colour: '#1c1c1e', textColour: '#ecebe6', weight: 'bold' }, door: { at: 1.4 } },
      { wall: at(-12.4, 34), from: ARCADE_S + 8.0, to: ARCADE_S + 14.7, fascia: '#1c1c1e' },
      { wall: at(-10, 41.6), from: 0.3, to: 4.9, sign: { text: 'AU PAIN PERDU', colour: '#1c1c1e', textColour: '#ecebe6', weight: 'bold' }, door: { at: 3.7 } },
      { wall: at(3, 43.2), from: GROSVENOR_E + 1.0, to: GROSVENOR_E + 4.2, fascia: '#d9dbd9', mullions: { count: 1, colour: TEAL } },
      { wall: at(3, 43.2), from: GROSVENOR_E + 5.4, to: GROSVENOR_E + 11.4, sign: { text: 'SIGN-O-DRAMA', colour: '#4a4a4e', textColour: '#f2f2f0', weight: 'bold' }, mullions: { count: 3, colour: TEAL } },
    ],
    parts: [...bayFace, ...bayBalconies, ...middle, ...ends, ...drive, ...fins, ...courses],
  },
];

export default entries;
