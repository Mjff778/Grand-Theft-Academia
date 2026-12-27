import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, FacadeRule, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { nearOnly } from './kit/near-only.ts';
import { wallFrame } from './kit/wall-frame.ts';


const r2 = (n: number): number => Math.round(n * 100) / 100;

const NW: LocalXZ = [-22.7, -22.5];
const U: LocalXZ = [0.9595, -0.2815];
const S: LocalXZ = [0.2815, 0.9595];
const ab = (a: number, b: number): LocalXZ => [r2(NW[0] + a * U[0] + b * S[0]), r2(NW[1] + a * U[1] + b * S[1])];
const A = 30.7;
const B = 30.75;
const C = 7.0;
const W = 2.0;
const R = 2.5;

interface Face { L: number; at: (s: number, t: number) => readonly [number, number]; from: number }
const FACES: Face[] = [
  { L: A, at: (s, t) => [s, -t], from: 0 },
  { L: B, at: (s, t) => [A + t, s], from: 0 },
  { L: A, at: (s, t) => [A - s, B + t], from: 31 },
  { L: B, at: (s, t) => [-t, B - s], from: 42 },
];
const P = (f: Face, s: number, t: number): LocalXZ => ab(...f.at(s, t));
const P3 = (f: Face, s: number, t: number, y: number): CrystalPoint => { const p = P(f, s, t); return [p[0], r2(y), p[1]]; };
const quad = (f: Face, s0: number, s1: number, t0: number, t1: number): LocalXZ[] => [P(f, s0, t0), P(f, s1, t0), P(f, s1, t1), P(f, s0, t1)];
const slab = (f: Face, s0: number, s1: number, t0: number, t1: number, y: number, height: number, colour: string): RoofPart =>
  ({ type: 'block', outline: quad(f, s0, s1, t0, t1), y: r2(y), height: r2(height), colour });
const box = (f: Face, s0: number, s1: number, t0: number, t1: number, y0: number, y1: number, colour: string, bands: { from: CrystalPoint; to: CrystalPoint; width: number }[] = []): RoofPart => ({
  type: 'crystal', colour, glass: GLASS,
  corners: [y0, y1].flatMap((y) => [P3(f, s0, t0, y), P3(f, s1, t0, y), P3(f, s1, t1, y), P3(f, s0, t1, y)]),
  ...(bands.length > 0 ? { bands } : {}),
});

const EXO = '#d8d0bf';
const SPANDREL = '#36332e';
const GLASS = '#2f2c28';
const LOUVRE = '#4a4c4f';
const SLAT = '#5f6266';
const PODIUM = '#2d2f31';
const COPING = '#cdc8bc';
const SERVICE = '#b9bbbc';
const RED_BRICK = '#9a4a37';
const ITAL_BRICK = '#a8573b';
const ITAL_TRIM = '#d9c9a1';

const BASE = 12.5;
const MODULE = 20.8;
const NOTCH = 9.1;
const ROOF = 298.5;
const FIN_TOP = 308.5;
const FLOORS = 6;
const MODULES: [number, number][] = [];
const NOTCHES: [number, number][] = [];
{
  let y = BASE;
  for (let k = 0; k < 12; k++) {
    MODULES.push([r2(y), r2(y + MODULE)]);
    y += MODULE;
    if (k === 1 || k === 4 || k === 7 || k === 10) { NOTCHES.push([r2(y), r2(y + NOTCH)]); y += NOTCH; }
  }
}

const tower: RoofPart[] = [];
const panes = (width: number, n: number): { at: number; w: number }[] => {
  const w = (width - 0.12 * (n + 1)) / n;
  return Array.from({ length: n }, (_, i) => ({ at: 0.12 + w / 2 + i * (w + 0.12), w: r2(w) }));
};
const storeys = (y0: number, y1: number, from = 0): [number, number][] => {
  const h = (y1 - y0) / FLOORS;
  return Array.from({ length: FLOORS }, (_, k): [number, number] => [Math.max(y0 + k * h + 0.45, y0 + 0.45), Math.min(y0 + (k + 1) * h - 0.15, y1 - 0.45)])
    .filter(([b]) => b >= from);
};
const CORNER_PANES = panes(C, 3);

FACES.forEach((f, i) => {
  const g = FACES[(i + 3) % 4]!;
  const mid0 = C + W, mid1 = f.L - C - W;
  const midPanes = panes(mid1 - mid0, 5);

  for (const [y0, y1] of MODULES) {
    const bands = storeys(y0, y1).flatMap(([b, t]) => [
      ...CORNER_PANES.map((p) => ({ from: P3(f, p.at, 0, b), to: P3(f, p.at, 0, t), width: p.w })),
      ...CORNER_PANES.map((p) => ({ from: P3(g, g.L - p.at, 0, b), to: P3(g, g.L - p.at, 0, t), width: p.w })),
    ]);
    tower.push(box(f, 0, C, -C, 0, y0, y1, SPANDREL, bands));
  }
  for (const [y0, y1] of MODULES) {
    if (y1 <= f.from + 1) continue;
    const from = Math.max(y0, f.from);
    const bands = storeys(y0, y1, from).flatMap(([b, t]) => midPanes.map((p) => ({ from: P3(f, mid0 + p.at, 0.1, b), to: P3(f, mid0 + p.at, 0.1, t), width: p.w })));
    if (bands.length > 0) tower.push(box(f, mid0, mid1, 0, 0.1, from, y1, SPANDREL, bands));
  }

  for (const s0 of [C, f.L - C - W]) tower.push(slab(f, s0, s0 + W, -0.3, 0.8, f.from, FIN_TOP - f.from, EXO));

  const brace = (sTop: number, sBot: number, yTop: number, yBot: number): RoofPart => ({
    type: 'crystal', colour: EXO,
    corners: [[sTop, yTop], [sBot, yBot]].flatMap(([s, y]) => [P3(f, s! - 0.55, 0.05, y!), P3(f, s! + 0.55, 0.05, y!), P3(f, s! + 0.55, 0.45, y!), P3(f, s! - 0.55, 0.45, y!)]),
  });
  for (const [y0, y1] of MODULES) {
    tower.push(brace(C - 0.55, 0.55, y1 - 0.45, y0 + 0.45));
    tower.push(brace(f.L - C + 0.55, f.L - 0.55, y1 - 0.45, y0 + 0.45));
  }

  const levels = [...new Set(MODULES.flatMap(([y0, y1]) => [y0, y1]))];
  for (const y of levels) {
    tower.push(slab(f, 0, C, 0, 0.4, y - 0.45, 0.9, EXO));
    tower.push(slab(f, f.L - C, f.L + 0.4, 0, 0.4, y - 0.45, 0.9, EXO));
  }

  for (const [nb, nt] of NOTCHES) {
    tower.push(slab(f, 0, C, -C, 0, nb, 0.5, EXO));
    tower.push(slab(f, R, C, -C, -R, nb + 0.5, nt - nb - 1.25, LOUVRE));
    tower.push(slab(f, 0, C, -C, 0, nt - 0.75, 0.75, EXO));
    tower.push(slab(f, mid0, mid1, 0, 0.08, nb + 0.5, nt - nb - 1.25, LOUVRE));
    tower.push(slab(f, mid0, mid1, 0, 0.25, nb, 0.5, EXO));
    tower.push(slab(f, mid0, mid1, 0, 0.25, nt - 0.75, 0.75, EXO));
    for (let k = 1; k <= 4; k++) {
      const y = nb + 0.5 + (k * (nt - nb - 1.25)) / 5;
      tower.push(...nearOnly([
        slab(f, R, C, -R, -R + 0.1, y, 0.12, SLAT), slab(f, R - 0.1, R, -C, -R - 0.1, y, 0.12, SLAT), slab(f, mid0, mid1, 0.08, 0.16, y, 0.12, SLAT),
      ]));
    }
  }

  tower.push(slab(f, 0, C, -C, 0, BASE - 0.75, 0.75, EXO));
  if (f.from === 0) tower.push(slab(f, mid0, mid1, 0, 0.4, BASE - 1.5, 1.95, EXO));
  tower.push(slab(f, mid0, mid1, 0, 0.4, ROOF - 0.45, 0.9, EXO));
});

const SHOP = { width: 2.8, height: 10.4, spacing: 3.1, margin: 2.05 } as const;
const SHOP_WALLS = [ab(A / 2, 0), ab(A, B / 2)];
const CORNER_SHOP = { width: 2.8, height: 10.4, spacing: 3.1, margin: 0.35 } as const;
const CORNER_SHOP_WALLS = FACES.flatMap((f) => [P(f, C / 2, 0), P(f, f.L - C / 2, 0)]);

const H = wallFrame([26.8, 21.2], [20.2, -0.1], [10, 10]);
const PILASTERED: LocalXZ = [23.5, 15.5];
const ITALIANATE: LocalXZ = [19.5, 4.5];
const PIL_WALL: LocalXZ = [24.88, 14.99];
const ITAL_WALL: LocalXZ = [21.58, 4.34];
const heritageRules: FacadeRule[] = [
  { walls: [PIL_WALL], window: { shape: 'rect', width: 1.5, height: 4.0, spacing: 2.05, margin: 0.6 }, firstSill: 0.6, floorHeight: 5, rows: 1 },
  { walls: [PIL_WALL], window: { shape: 'rect', width: 1.1, height: 2.2, spacing: 2.05, margin: 0.6 }, firstSill: 6.0, floorHeight: 5, rows: 1, add: true },
  { walls: [PIL_WALL], window: { shape: 'rect', width: 1.1, height: 2.0, spacing: 2.05, margin: 0.6 }, firstSill: 9.9, floorHeight: 5, rows: 1, add: true },
  { walls: [ITAL_WALL], window: { shape: 'rect', width: 3.6, height: 3.9, spacing: 4.1, margin: 0.5 }, firstSill: 0.6, floorHeight: 5, rows: 1 },
  ...([[6.0, 2.3, 'rect'], [9.8, 2.1, 'arch']] as const).flatMap(([sill, height, shape]): FacadeRule[] => [
    { walls: [ITAL_WALL], window: { shape, width: 0.95, height, spacing: 4.6, margin: 1.0 }, firstSill: sill, floorHeight: 5, rows: 1, add: true },
    { walls: [ITAL_WALL], window: { shape, width: 0.95, height, spacing: 2.2, margin: 2.5 }, firstSill: sill, floorHeight: 5, rows: 1, add: true },
  ]),
];
const heritage: RoofPart[] = [
  ...[0.35, 2.4, 4.45, 6.5, 8.55, 10.6, 12.65].map((s) => H.slab(s - 0.275, s + 0.275, -0.04, 0.14, 0, 13.1, '#8e4433')),
  H.slab(0, 22.3, -0.04, 0.12, 5.2, 0.3, '#c8bca4'),
  H.slab(13.15, 13.55, -0.04, 0.22, 5.3, 7.6, ITAL_TRIM),
  H.slab(21.75, 22.15, -0.04, 0.22, 5.3, 7.6, ITAL_TRIM),
  ...[15.9, 19.3].map((s) => H.slab(s - 1.35, s + 1.35, -0.04, 0.15, 8.45, 0.25, ITAL_TRIM)),
  ...[15.9, 19.3].map((s) => H.slab(s - 1.35, s + 1.35, -0.04, 0.15, 12.0, 0.2, ITAL_TRIM)),
  H.slab(13.0, 22.3, -0.04, 0.3, 12.2, 0.7, '#c9b68a'),
];

const CORE: LocalXZ = [-3, -12];
const SERVICE_BOX: LocalXZ = [-20.5, -6];
const PODIUM_PART: LocalXZ = [5, 18];

export default {
  osm: 'w1384489351',
  name: 'One Bloor West',
  wall: SPANDREL,
  roof: '#4b4b4b',
  trim: '#e6e0d4',
  glass: '#2a2c2e',
  style: 'blank',
  facades: [
    { walls: SHOP_WALLS, window: { shape: 'rect', ...SHOP }, firstSill: 0.3, floorHeight: 20, rows: 1 },
    { walls: CORNER_SHOP_WALLS, window: { shape: 'rect', ...CORNER_SHOP }, firstSill: 0.3, floorHeight: 20, rows: 1 },
    ...heritageRules,
  ],
  wallColours: [
    { parts: [PILASTERED], colour: RED_BRICK },
    { parts: [ITALIANATE], colour: ITAL_BRICK },
    { parts: [PODIUM_PART], colour: PODIUM },
    { parts: [SERVICE_BOX], colour: SERVICE },
  ],
  roofParts: [
    { type: 'wallCladding', walls: SHOP_WALLS, from: 0, to: BASE - 1.5, depth: 0.06, colour: EXO, windows: { ...SHOP, firstSill: 0.3, floorHeight: 20 } },
    { type: 'wallCladding', walls: CORNER_SHOP_WALLS, from: 0, depth: 0.06, colour: EXO, windows: { ...CORNER_SHOP, firstSill: 0.3, floorHeight: 20 } },
    ...tower,
    { type: 'parapet', parts: [CORE], height: 0.9, depth: 0.25, colour: EXO },
    { type: 'wallBands', parts: [PODIUM_PART], bands: Array.from({ length: 36 }, (_, k): [number, number] => [r2(0.5 + k * 0.8), r2(0.62 + k * 0.8)]), depth: 0.07, colour: '#3c3f42' },
    { type: 'cornice', parts: [PODIUM_PART], height: 1.2, overhang: 0.1, colour: COPING },
    { type: 'parapet', parts: [SERVICE_BOX], height: 0.6, depth: 0.2, colour: '#a9acad' },
    ...heritage,
    { type: 'cornice', parts: [PILASTERED], height: 0.9, overhang: 0.18, colour: '#8a4030' },
    { type: 'cornice', parts: [ITALIANATE], height: 0.5, overhang: 0.6, colour: ITAL_TRIM },
  ],
} satisfies BuildingProfile;
