import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, FacadeRule, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { columnCentres } from '../appearance/windows.ts';
import { nearOnly } from './kit/near-only.ts';
import { rotatedPlan } from './kit/rotated-plan.ts';
import { wallFrame, type WallFrame } from './kit/wall-frame.ts';
import { arch } from './kit/wall-panel.ts';


const BRICK = '#7e6341';
const BANDED = '#73593a';
const STRING = '#5f5138';
const KEY = '#a5987b';
const SASH = '#e2e0d8';
const GLASS = '#4a5157';
const CORNICE = '#2d2c2a';
const COPPER = '#6d9284';
const PORCH = '#b3a687';
const PORCH_TRIM = '#a39677';
const AWNING = '#24272e';

const at = rotatedPlan(16.19);
const mid = (p: LocalXZ, q: LocalXZ): LocalXZ => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const CENTRE = at(8, 7), EAST = at(18, 2), NORTH = at(5, -15), NORTH_END = at(5, -21), SOUTH = at(10, 20), SOUTH_END = at(6, 28);
const WEST = at(-12, 4), WEST_END = at(-25, 4), SERVICE = at(-8, -17), COURT = at(-10, -5), ENTRY = at(26.5, 2);
const LIFT_HOUSE = at(2.4, 3), BOX_S = at(5.4, 14), BOX_N = at(5, -7);

interface Face { wall: WallFrame; mid: LocalXZ; part: LocalXZ }
const face = (part: LocalXZ, a0: number, b0: number, a1: number, b1: number): Face =>
  ({ wall: wallFrame(at(a0, b0), at(a1, b1), part), mid: mid(at(a0, b0), at(a1, b1)), part });

interface Row { sill: number; height: number; arched?: boolean }
const TALL: Row[] = [{ sill: 1.1, height: 1.9 }, { sill: 4.75, height: 1.75, arched: true }, { sill: 8.3, height: 1.85 }, { sill: 11.65, height: 1.45 }];
const LOW: Row[] = [{ sill: 0.6, height: 1.9 }, { sill: 4.15, height: 1.85, arched: true }, { sill: 7.65, height: 1.85 }];
const ATTIC = { sill: 15.4, height: 1.45 };
const W = 0.98;

const PAIRS = [1.5, 4.0, 5.9, 8.4, 10.3, 12.8, 14.7];
const SOUTH_E = face(SOUTH, 12, 25.8, 12, 8.75);
const NORTH_E = face(NORTH, 11.5, -3.75, 11.5, -19.2);
const SOUTH_END_E = face(SOUTH_END, 12.15, 30.3, 12.15, 25.8), NORTH_END_E = face(NORTH_END, 11.65, -19.2, 11.65, -23.6);
const SOUTH_E_COLS = PAIRS.map((s) => SOUTH_E.wall.length - s), NORTH_E_COLS = [1.3, 3.5, 5.3, 7.6, 9.4, 11.7, 13.5];
const EAST_E = face(EAST, 24.3, 8.75, 24.3, -3.75), EAST_N = face(EAST, 24.3, -3.75, 11.5, -3.75), EAST_S = face(EAST, 11.5, 8.75, 24.3, 8.75);
const WEST_S = face(WEST, -23.4, 9.15, -0.3, 9.15), WEST_END_S = face(WEST_END, -27, 9.3, -23.4, 9.3);
const WEST_S_COLS = [0.95, 2.65, 4.35, 6.05, 8.3, 10.0, 11.75, 13.5, 15.7, 17.4, 19.1, 20.8];
const BACKS: [Face, number, Row[]][] = [
  [face(SOUTH_END, -0.45, 30.3, 12.15, 30.3), 2.4, TALL], [face(SOUTH, -0.3, 9.15, -0.3, 25.8), 2.3, TALL], [face(SOUTH_END, -0.45, 25.8, -0.45, 30.3), 2.3, TALL],
  [face(NORTH_END, 11.65, -23.6, -0.75, -23.6), 2.4, TALL], [face(NORTH, -0.6, -19.2, -0.6, -3.75), 2.4, TALL], [face(NORTH_END, -0.75, -23.6, -0.75, -19.2), 4, TALL.slice(2)],
  [face(WEST_END, -27, -2, -27, 9.3), 2.6, LOW], [face(WEST, -3.5, -2, -17.6, -2), 2.2, LOW], [face(WEST, -17.6, -5.3, -22.9, -5.3), 2.2, LOW],
];
const EASTS: [Face, number, Row[]][] = [[EAST_E, 3.7, TALL], [EAST_N, 2.35, TALL], [EAST_S, 2.35, TALL]];

const facades: FacadeRule[] = [...EASTS, ...BACKS].flatMap(([f, spacing, rows]) => rows.map((r, i): FacadeRule => ({
  parts: [f.part], walls: [f.mid], window: { shape: 'rect', width: W, height: r.height, spacing, margin: 0.7 }, firstSill: r.sill, floorHeight: 40, rows: 1, add: i > 0,
})));
facades.push(
  ...EASTS.map(([f, spacing]): FacadeRule => ({ parts: [f.part], walls: [f.mid], window: { shape: 'arch', width: 1.0, height: ATTIC.height, spacing, margin: 0.7 }, firstSill: ATTIC.sill, floorHeight: 40, rows: 1, add: true })),
  { parts: [CENTRE], window: { shape: 'arch', width: 1.0, height: ATTIC.height, spacing: 2.9, margin: 0.8 }, firstSill: ATTIC.sill, floorHeight: 40, rows: 1 },
  { parts: [ENTRY], walls: [at(28.6, 2.65)], window: { shape: 'arch', width: 1.75, height: 2.7, spacing: 3.2, margin: 0.8 }, firstSill: 0.85, floorHeight: 40, rows: 1 },
);

const dressings = (F: WallFrame, s: number, r: Row): RoofPart[] => nearOnly([
  F.slab(s - W / 2 - 0.14, s + W / 2 + 0.14, -0.05, 0.1, r.sill - 0.17, 0.15, STRING),
  ...(r.arched
    ? [...arch(F, s, W + 0.1, r.sill + r.height + 0.08, 0.5, '#8d7656', '#74603f', { deep: 0.24, out: 0.05, k: 5 }), F.slab(s - 0.13, s + 0.13, -0.05, 0.1, r.sill + r.height + 0.55, 0.42, KEY)]
    : [F.slab(s - 0.15, s + 0.15, -0.05, 0.09, r.sill + r.height + 0.04, 0.46, KEY)]),
]);
const sash = (F: WallFrame, s: number, r: Row): RoofPart[] => [
  F.window(s, r.sill, W, r.height, SASH, GLASS, { depth: 0.05, bar: 0.09 }),
  ...nearOnly([F.slab(s - W / 2 + 0.02, s + W / 2 - 0.02, 0, 0.08, r.sill + r.height / 2 - 0.04, 0.08, SASH)]),
];
const placed: [Face, number[], Row[]][] = [
  [SOUTH_E, SOUTH_E_COLS, TALL], [NORTH_E, NORTH_E_COLS, TALL], [WEST_S, WEST_S_COLS, LOW],
  [SOUTH_END_E, [SOUTH_END_E.wall.length / 2], TALL], [NORTH_END_E, [NORTH_END_E.wall.length / 2], TALL], [WEST_END_S, [WEST_END_S.wall.length / 2], LOW],
];
const windows: RoofPart[] = [
  ...placed.flatMap(([f, cols, rows]) => cols.flatMap((s) => rows.flatMap((r) => [...sash(f.wall, s, r), ...dressings(f.wall, s, r)]))),
  ...EASTS.flatMap(([f, spacing, rows]) => columnCentres(f.wall.length, W, spacing, 0.7).flatMap((s) => rows.flatMap((r) => [
    ...dressings(f.wall, s, r),
    ...nearOnly([f.wall.slab(s - W / 2, s + W / 2, -0.29, -0.2, r.sill + r.height / 2 - 0.04, 0.08, SASH)]),
  ]))),
  ...nearOnly(EASTS.flatMap(([f, spacing]) => columnCentres(f.wall.length, 1.0, spacing, 0.7).map((s) => f.wall.slab(s - 0.14, s + 0.14, -0.05, 0.09, ATTIC.sill + ATTIC.height - 0.02, 0.36, KEY)))),
];

const bandSpans = (F: WallFrame, cols: number[], rows: Row[], top: number): RoofPart[] => {
  const g = rows[0]!, hw = W / 2 + 0.16, edges = [0, ...[...cols].sort((p, q) => p - q).flatMap((s) => [s - hw, s + hw]), F.length];
  const out: RoofPart[] = [];
  const pitch = 0.56;
  for (let y = 0.35; y + 0.4 <= top; y += pitch) {
    const open = y + 0.44 > g.sill - 0.2 && y < g.sill + g.height + 0.5;
    if (!open) { out.push(F.slab(0, F.length, -0.05, 0.06, y, 0.44, BANDED)); continue; }
    for (let i = 0; i < edges.length; i += 2) if (edges[i + 1]! - edges[i]! > 0.15) out.push(F.slab(edges[i]!, edges[i + 1]!, -0.05, 0.06, y, 0.44, BANDED));
  }
  return out;
};
const banded: RoofPart[] = nearOnly([
  ...placed.flatMap(([f, cols, rows]) => bandSpans(f.wall, cols, rows, rows === LOW ? 3.9 : 4.4)),
  ...EASTS.slice(1).flatMap(([f, spacing, rows]) => bandSpans(f.wall, columnCentres(f.wall.length, W, spacing, 0.7), rows, 4.4)),
]);

const FRONT = wallFrame(at(28.6, 7.9), at(28.6, -2.6), ENTRY), SIDE_S = wallFrame(at(24.3, 7.9), at(28.6, 7.9), ENTRY), SIDE_N = wallFrame(at(28.6, -2.6), at(24.3, -2.6), ENTRY);
const ARCHES = columnCentres(FRONT.length, 1.75, 3.2, 0.8);
const balusters = (F: WallFrame, solid: [number, number][]): RoofPart[] => [
  F.slab(0, F.length, -0.35, -0.05, 4.7, 0.14, PORCH_TRIM), F.slab(0, F.length, -0.38, -0.02, 5.42, 0.16, PORCH_TRIM),
  ...solid.map(([p, q]) => F.slab(p, q, -0.36, -0.03, 4.8, 0.65, PORCH)),
  ...nearOnly(columnCentres(F.length, 0.14, 0.27, 0.1).filter((s) => !solid.some(([p, q]) => s > p - 0.08 && s < q + 0.08)).map((s) => F.slab(s - 0.07, s + 0.07, -0.27, -0.13, 4.82, 0.62, PORCH))),
];
const awning = (): RoofPart => {
  const s = 1.75, n = 8, r = 1.45, out = 1.9, y = 2.75;
  const corners: CrystalPoint[] = [];
  for (const e of [0, 25, 50, 75]) for (let i = 0; i <= n; i++) {
    const a = (Math.PI * i) / n, c = Math.cos((e * Math.PI) / 180), h = Math.sin((e * Math.PI) / 180);
    corners.push(SIDE_S.at3(s + r * c * Math.cos(a), out * c * Math.sin(a), y + 0.45 + 1.0 * h));
  }
  for (let i = 0; i <= n; i++) { const a = (Math.PI * i) / n; corners.push(SIDE_S.at3(s + r * Math.cos(a), out * Math.sin(a), y)); }
  return { type: 'crystal', corners, colour: AWNING };
};
const porch: RoofPart[] = [
  ...ARCHES.flatMap((s) => [...arch(FRONT, s, 1.75, 0.85 + 2.7 - 0.875, 0.875, PORCH_TRIM, undefined, { deep: 0.3, out: 0.07, k: 7 }), FRONT.slab(s - 0.16, s + 0.16, -0.05, 0.2, 3.55, 0.6, KEY)]),
  { type: 'wallCladding', parts: [ENTRY], walls: [at(28.6, 2.65)], from: 0, depth: 0.04, colour: PORCH, windows: { width: 1.75, height: 2.7, spacing: 3.2, margin: 0.8, firstSill: 0.85, floorHeight: 40 } },
  { type: 'wallCladding', parts: [ENTRY], walls: [at(26.4, 7.9), at(26.4, -2.6)], from: 0, depth: 0.04, colour: PORCH },
  { type: 'wallBands', parts: [ENTRY], bands: [[0, 0.5]], depth: 0.08, colour: PORCH_TRIM },
  { type: 'wallBands', parts: [ENTRY], bands: [[4.3, 4.48]], depth: 0.16, colour: PORCH_TRIM },
  { type: 'wallBands', parts: [ENTRY], bands: [[4.48, 4.7]], depth: 0.32, colour: PORCH_TRIM },
  ...balusters(FRONT, [[0, 1.0], [3.1, 4.2], [6.3, 7.4], [9.5, FRONT.length]]),
  ...balusters(SIDE_S, [[0, 0.5], [SIDE_S.length - 1.2, SIDE_S.length]]), ...balusters(SIDE_N, [[0, 1.2], [SIDE_N.length - 0.5, SIDE_N.length]]),
  ...arch(SIDE_N, 2.15, 3.2, 2.6, 0.9, PORCH_TRIM, '#c9c0a8', { deep: 0.28, out: 0.06, k: 8 }), SIDE_N.slab(0.55, 3.75, -0.02, 0.05, 0, 2.6, '#c9c0a8'),
  SIDE_S.window(1.75, 0.1, 2.0, 2.5, '#c8cbca', '#39424a', { depth: 0.06, bar: 0.1 }), SIDE_S.slab(1.71, 1.79, 0, 0.1, 0.1, 2.4, '#c8cbca'),
  awning(),
  FRONT.slab(-0.5, FRONT.length, 2.3, 2.6, 0, 0.55, '#8b8072'), FRONT.slab(FRONT.length - 0.3, FRONT.length, 0.1, 2.3, 0, 0.55, '#8b8072'), FRONT.slab(-0.5, -0.2, 0.1, 2.3, 0, 0.55, '#8b8072'),
  FRONT.slab(-1.5, -0.6, 1.5, 2.4, 0, 1.0, '#1b1d22'), FRONT.slab(-1.45, -0.65, 1.55, 2.35, 1.0, 1.9, '#e4e6e6'), FRONT.slab(-1.5, -0.6, 1.5, 2.4, 2.9, 0.1, '#1b1d22'),
];

const WINGS = [NORTH, NORTH_END, SOUTH, SOUTH_END], LOWS = [WEST, WEST_END], HIGHS = [CENTRE, EAST];
const bands = (parts: LocalXZ[], from: number, to: number, depth: number, colour: string): RoofPart => ({ type: 'wallBands', parts, bands: [[from, to]], depth, colour });
const cornices: RoofPart[] = [
  bands([...WINGS, ...HIGHS], 4.46, 4.66, 0.14, STRING), bands(LOWS, 3.9, 4.08, 0.14, STRING),
  bands([...WINGS, ...HIGHS], 13.85, 14.1, 0.18, CORNICE), bands([...WINGS, ...HIGHS], 14.1, 14.45, 0.42, CORNICE), bands([...WINGS, ...HIGHS], 14.45, 14.7, 0.68, CORNICE),
  bands(LOWS, 10.5, 10.75, 0.18, CORNICE), bands(LOWS, 10.75, 11.05, 0.4, CORNICE), bands(LOWS, 11.05, 11.35, 0.6, CORNICE),
  bands(WINGS, 14.7, 14.9, 0.5, COPPER), bands(LOWS, 11.35, 11.6, 0.45, COPPER),
  bands(HIGHS, 17.35, 17.55, 0.16, '#4c5a55'), bands(HIGHS, 17.55, 17.75, 0.3, COPPER), bands(HIGHS, 18.72, 18.9, 0.12, COPPER),
  bands([LIFT_HOUSE], 20.5, 20.8, 0.2, '#55625d'), bands([BOX_S], 17.4, 17.8, 0.25, '#3a3b3a'), bands([BOX_N], 16.7, 17, 0.2, '#55625d'),
  bands([SERVICE], 3.9, 4.2, 0.1, '#6e6a60'),
];

export default {
  osm: 'w34122117',
  name: 'Surrey Place Centre',
  wall: BRICK,
  roof: '#6d6b64',
  trim: SASH,
  glass: GLASS,
  style: 'blank',
  surface: 'brick',
  mortar: '#877350',
  wallColours: [
    { parts: [ENTRY], colour: PORCH },
    { parts: [LIFT_HOUSE], colour: '#4c4d4b' },
    { parts: [BOX_S], colour: '#cfccc2' },
    { parts: [BOX_N], colour: '#8c7a5c' },
    { parts: [COURT], colour: '#8f8a7e' },
  ],
  facades,
  roofParts: [
    ...windows, ...banded, ...porch, ...cornices,
    { type: 'block', outline: [at(-2.9, -22.6), at(-0.7, -22.6), at(-0.7, -20.4), at(-2.9, -20.4)], y: 0, height: 19.6, colour: BRICK },
    { type: 'block', outline: [at(-3.05, -22.75), at(-0.55, -22.75), at(-0.55, -20.25), at(-3.05, -20.25)], y: 18.7, height: 0.35, colour: KEY },
  ],
} satisfies BuildingProfile;
