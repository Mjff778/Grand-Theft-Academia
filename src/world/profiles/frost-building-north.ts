import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, FacadeRule, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { columnCentres } from '../appearance/windows.ts';
import { rotatedPlan } from './kit/rotated-plan.ts';
import { wallFrame, type WallFrame } from './kit/wall-frame.ts';


const STONE = '#b0a899';
const COURSE = '#b9b2a4';
const PANEL = '#85745d';
const GRANITE = '#85868a';
const EDGE = '#2f302e';
const BRONZE = '#3b2e27';
const ALU = '#aeb2b1';

const at = rotatedPlan(16.19);
const MAIN: LocalXZ = at(-35, -6), LIFT: LocalXZ = at(15, 24), PLANT: LocalXZ = at(-20, -6);
const INSIDE: LocalXZ = at(15, -5);
const CLEAR = 5;

const FLOOR = 3.716, SILL = 7.09, WIN = { width: 2.07, height: 2.29 };
const GROUND = { sill: 1.75, height: 3.6 };
interface Run { wall: WallFrame; mid: LocalXZ; spacing: number; margin: number; street: boolean; lifted?: boolean; plant?: boolean; ground?: boolean }
const run = (a0: number, b0: number, a1: number, b1: number, spacing: number, o: Partial<Run> = {}): Run => ({
  wall: wallFrame(at(a0, b0), at(a1, b1), o.lifted ? at(15, 24) : b0 === 27.25 ? at(15, 24) : INSIDE), mid: at((a0 + a1) / 2, (b0 + b1) / 2), spacing, margin: 0.5, street: false, ground: true, ...o,
});
const NORTH = run(25.1, -12.7, -38.1, -12.7, 3.33, { street: true, margin: 1.5 });
const WEST = run(-38.1, -12.7, -38.1, 1, 3.78, { street: true });
const PAVILION = run(25.1, 2.3, 25.1, -12.7, 8.4, { street: true });
const WING = run(22.7, 20.1, 22.7, 2.3, 3.5, { street: true });
const WING_END = run(22.7, 27.25, 22.7, 20.1, 3.5, { street: true, lifted: true, ground: false });
const SOUTH_END = run(0.8, 27.25, 22.7, 27.25, 100, { lifted: true, ground: false });
const YARD: Run[] = [
  run(0.8, 20.1, 0.8, 27.25, 3.5, { lifted: true, ground: false }), run(0.8, 16.1, 0.8, 20.1, 3.33), run(7.8, 16.1, 0.8, 16.1, 3.33),
  run(7.8, 2, 7.8, 16.1, 3.33), run(0.4, 2, 7.8, 2, 3.33), run(-13.4, 2, 0.4, 2, 3.33, { plant: true }), run(-38.1, 1, -13.4, 1, 3.33),
];
const STREET = [NORTH, WEST, PAVILION, WING, WING_END];

const partOf = (r: Run): LocalXZ => (r.lifted ? LIFT : r.plant ? PLANT : MAIN);
const facades: FacadeRule[] = [...STREET, ...YARD].flatMap((r): FacadeRule[] => {
  const window = { shape: 'rect' as const, spacing: r.spacing, margin: r.margin };
  return [
    { parts: [partOf(r)], walls: [r.mid], window: { ...window, ...WIN }, firstSill: r.lifted ? SILL - CLEAR : SILL, floorHeight: FLOOR, rows: 5, datum: 'base' },
    ...(r.ground ? [{ parts: [partOf(r)], walls: [r.mid], window: { ...window, width: WIN.width, height: GROUND.height }, firstSill: GROUND.sill, floorHeight: 30, rows: 1, add: true } as FacadeRule] : []),
  ];
});

const inOpening = (F: WallFrame, s: number, y: number, height: number, panel: number): RoofPart[] => [
  F.slab(s - WIN.width / 2, s + WIN.width / 2, -0.29, -0.14, y + height - panel, panel, PANEL),
  F.slab(s - 0.04, s + 0.04, -0.29, -0.2, y, height - panel, ALU),
];
const openings: RoofPart[] = STREET.flatMap((r) => columnCentres(r.wall.length, WIN.width, r.spacing, r.margin).flatMap((s, i) => [
  ...Array.from({ length: 5 }, (_, k) => SILL + k * FLOOR).flatMap((y) => [
    ...inOpening(r.wall, s, y, WIN.height, 0.85),
    r.wall.slab(s - WIN.width / 2 - 0.16, s + WIN.width / 2 + 0.16, -0.05, 0.14, y - 0.24, 0.22, COURSE),
  ]),
  ...(r.ground && !(r === NORTH && i > 6 && i < 11) ? inOpening(r.wall, s, GROUND.sill, GROUND.height, 1.45) : []),
]));

const N = NORTH.wall, MID = N.length / 2, STEP = 1.15;
const roundel = (s: number, y: number): RoofPart => {
  const rim = (t: number): CrystalPoint[] => Array.from({ length: 8 }, (_, k) => N.at3(s + 0.34 * Math.cos((k * Math.PI) / 4), t, y + 0.34 * Math.sin((k * Math.PI) / 4)));
  return { type: 'crystal', corners: [...rim(-0.02), ...rim(0.07)], colour: '#9c937f' };
};
const blankBay = (s: number): RoofPart[] => [
  N.slab(s - 1.2, s + 1.2, -0.29, 0.02, GROUND.sill - 0.1, GROUND.height + 0.15, STONE),
  N.window(s, 1.8, 1.05, 1.6, ALU, '#2c363c', { depth: 0.06 }),
  roundel(s, 4.65),
];
const entrance: RoofPart[] = [
  ...blankBay(MID - 5), ...blankBay(MID + 5),
  N.slab(MID - 3.35, MID - 1.9, -0.05, 0.32, 0, 5.75, GRANITE), N.slab(MID + 1.9, MID + 3.35, -0.05, 0.32, 0, 5.75, GRANITE),
  N.slab(MID - 1.9, MID + 1.9, -0.05, 0.32, 5.05, 0.7, GRANITE),
  N.slab(MID - 3.5, MID + 3.5, -0.05, 0.6, 5.75, 0.16, '#5c5e5c'),
  N.slab(MID - 1.9, MID + 1.9, -0.29, -0.16, 3.2, 0.22, BRONZE),
  ...[-1.85, -0.95, 0, 0.95, 1.85].map((s) => N.slab(MID + s - 0.06, MID + s + 0.06, -0.29, -0.14, STEP, 3.9, BRONZE)),
  ...[-1.4, -0.47, 0.47, 1.4].map((s) => N.slab(MID + s - 0.42, MID + s + 0.42, -0.29, -0.2, STEP, 0.5, BRONZE)),
  N.slab(MID - 3.6, MID + 3.6, -0.05, 1.5, 0, STEP, '#8f8d88'),
  ...[0, 1, 2, 3].map((k) => N.slab(MID - 3.6, MID + 3.6, 1.5 + k * 0.33, 1.83 + k * 0.33, 0, STEP * (1 - (k + 1) / 5), '#9a9893')),
];

const E = PAVILION.wall, C = E.length / 2;
const stair: RoofPart[] = [
  ...Array.from({ length: 4 }, (_, k) => 8.85 + k * FLOOR).flatMap((y): RoofPart[] => [
    E.window(C, y, 2.0, 1.5, ALU, '#3c4653', { depth: 0.05 }),
    E.slab(C - 1, C + 1, -0.02, 0.03, y + 1.5, k4(y), '#9a8a70'),
  ]),
  E.window(C, 6.25, 2.0, 0.9, ALU, '#3c4653', { depth: 0.05 }),
  E.slab(C - 1, C + 1, -0.02, 0.03, 7.15, 1.7, '#9a8a70'),
  E.slab(C - 0.35, C + 0.35, -0.02, 0.1, 3.9, 0.95, '#9c937f'),
  E.window(C, 0.6, 1.9, 2.5, ALU, '#39434a', { depth: 0.06, bar: 0.12 }),
  E.slab(C - 0.05, C + 0.05, 0.02, 0.09, 0.6, 2.4, ALU),
  E.slab(C - 1.6, C + 1.6, -0.05, 1.2, 0, 0.58, '#9a9893'), E.slab(C - 1.6, C + 1.6, 1.2, 1.6, 0, 0.29, '#9a9893'),
];
function k4(y: number): number {
  return Math.min(FLOOR - 1.5, 24.24 - (y + 1.5));
}

const S = SOUTH_END.wall;
const glassBlock: RoofPart[] = [8.7, 12.3].flatMap((s) => Array.from({ length: 5 }, (_, k) =>
  S.window(s, r2(SILL + k * FLOOR), 2.0, 2.3, '#9d9a90', '#7f8a85', { depth: 0.05, bar: 0.06 })));
function r2(n: number): number { return Math.round(n * 100) / 100; }

export default {
  osm: 'w23437199',
  name: 'Frost Building North',
  wall: STONE,
  roof: '#807d75',
  trim: ALU,
  glass: '#3c4653',
  style: 'blank',
  surface: 'stone',
  mortar: '#cbc5b8',
  facades,
  doors: [{ wall: NORTH.mid, width: 3.8, height: 5.05, shape: 'rect' }],
  roofParts: [
    ...openings, ...entrance, ...stair, ...glassBlock,
    { type: 'wallBands', parts: [MAIN], bands: [[5.48, 5.72]], depth: 0.12, colour: COURSE },
    { type: 'wallBands', parts: [LIFT], walls: [WING_END.mid, SOUTH_END.mid, YARD[0]!.mid], bands: [[0.48, 0.72]], depth: 0.12, colour: COURSE, datum: 'base' },
    { type: 'wallBands', parts: [MAIN], walls: [NORTH, WEST, PAVILION, WING, ...YARD.slice(1)].filter((r) => !r.plant).map((r) => r.mid), bands: [[26.5, 26.9]], depth: 0.16, colour: EDGE },
    { type: 'wallBands', parts: [MAIN], walls: [at(23.9, 2.3)], bands: [[26.5, 26.9]], depth: 0.16, colour: EDGE },
    { type: 'wallBands', parts: [LIFT], walls: [WING_END.mid, SOUTH_END.mid, YARD[0]!.mid], bands: [[21.5, 21.9]], depth: 0.16, colour: EDGE, datum: 'base' },
    { type: 'wallBands', parts: [PLANT], bands: [[30.6, 30.9]], depth: 0.1, colour: EDGE },
    { type: 'colonnade', from: at(21.9, 26.5), to: at(2, 26.5), count: 4, radius: 0.55, height: CLEAR, y: 0, beam: 0.05, colour: '#b4aea0' },
    wallFrame(at(3.7, -9), at(-30.3, -9), at(-20, -5)).slab(18.7, 33.9, -0.1, 0.07, 27, 3.6, '#94989a'),
    { type: 'block', outline: [at(9.7, -5.8), at(15.9, -5.8), at(15.9, 6.9), at(9.7, 6.9)], y: 27.3, height: 1.8, colour: '#b9bfbe' },
    { type: 'block', outline: [at(10.4, -5), at(15.2, -5), at(15.2, 6.1), at(10.4, 6.1)], y: 26.8, height: 0.6, colour: '#5d605f' },
    { type: 'block', outline: [at(14, 19), at(17.2, 19), at(17.2, 22.5), at(14, 22.5)], y: 26.8, height: 1.7, colour: '#8f9290' },
    ...[-1.6, 0.2].map((b): RoofPart => ({ type: 'block', outline: [at(-37.8, b - 3.2), at(-37.4, b - 3.2), at(-37.4, b - 2.85), at(-37.8, b - 2.85)], y: 26.8, height: 2.2, colour: '#dfe0df' })),
  ],
} satisfies BuildingProfile;
