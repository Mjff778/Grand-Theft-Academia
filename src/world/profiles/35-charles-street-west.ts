import type { BuildingProfile, FacadeRule, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { columnCentres } from '../appearance/windows.ts';


const BRICK = '#714c38';
const CONCRETE = '#cfc9bc';
const FASCIA = '#aaa49a';
const PLANT = '#b9b5ad';
const WING = '#b8a68c';
const WALLS = '#a19c92';

const FLOOR0 = 5.15;
const STOREY = 2.63;
const FLOORS = 20;

type Wall = { a: LocalXZ; b: LocalXZ; mid: LocalXZ };
const wall = (a: LocalXZ, b: LocalXZ): Wall => ({ a, b, mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] });
const LONG: Wall[] = [
  wall([-37, 3.4], [-13, -3.5]),
  wall([-8.1, 13.4], [-32.1, 20.4]),
  wall([-13, -3.5], [-0.8, -7.1]),
  wall([2.1, 2.2], [31.9, -6.4]),
  wall([36.8, 10.5], [0.5, 21]),
];
const ENDS: Wall[] = [
  wall([-32.1, 20.4], [-37, 3.4]),
  wall([31.9, -6.4], [36.8, 10.5]),
  wall([-0.4, -6], [4.2, 10]),
  wall([0.5, 21], [-2.2, 11.7]),
];

const STEP = 6.4;
const WIN_W = 2.0, WIN_H = 1.45, WIN_SILL = FLOOR0 + 0.8;
const BAL_W = 2.6, BAL_H = 2.25, BAL_SILL = FLOOR0 + 0.1;
const WIN_MARGIN = 0.8, BAL_MARGIN = WIN_MARGIN + STEP / 2;

const r2 = (n: number): number => Math.round(n * 100) / 100;
const along = (w: Wall, u: number, out: number): LocalXZ => {
  const len = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]);
  const tx = (w.b[0] - w.a[0]) / len, tz = (w.b[1] - w.a[1]) / len;
  return [r2(w.a[0] + tx * u + tz * out), r2(w.a[1] + tz * u - tx * out)];
};

const balconyFronts: RoofPart[] = [];
for (const w of LONG) {
  const len = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]);
  for (const u of columnCentres(len, BAL_W, STEP, BAL_MARGIN)) {
    const h = BAL_W / 2 - 0.02;
    const outline: LocalXZ[] = [along(w, u - h, 0.06), along(w, u + h, 0.06), along(w, u + h, -0.18), along(w, u - h, -0.18)];
    for (let f = 0; f < FLOORS; f++) balconyFronts.push({ type: 'block', outline, height: 1.0, y: r2(BAL_SILL + f * STOREY), colour: CONCRETE });
  }
}

const floorBands: [number, number][] = [];
for (let f = 0; f <= FLOORS; f++) floorBands.push([r2(FLOOR0 + f * STOREY - 0.2), r2(FLOOR0 + f * STOREY)]);

const W1 = wall([-47.8, -11.7], [-4.6, -24.3]);
const W2 = wall([-4.6, -24.3], [-1.1, -12.4]);
const W3 = wall([-1.1, -12.4], [35.3, -23]);
const W4 = wall([35.3, -23], [39, -10]);
const SIGN_Y = 3.45, FASCIA_Y = 4.3;

const sign = (w: Wall, u0: number, u1: number, colour: string): RoofPart => ({
  type: 'block', outline: [along(w, u0, 0.55), along(w, u1, 0.55), along(w, u1, 0.35), along(w, u0, 0.35)],
  height: FASCIA_Y - SIGN_Y, y: SIGN_Y, colour,
});
const column = (w: Wall, u: number): RoofPart => ({
  type: 'block', outline: [along(w, u - 0.25, 0.55), along(w, u + 0.25, 0.55), along(w, u + 0.25, 0.05), along(w, u - 0.25, 0.05)],
  height: SIGN_Y, y: 0, colour: '#b8b2a6',
});

const WEST = [-25, 10] as LocalXZ, CORE = [-6, 4] as LocalXZ, EAST = [18, 8] as LocalXZ;
const PODIUM: LocalXZ = [-20, -12];
const WING_PART: LocalXZ = [30, 20];
const TERRACE: LocalXZ = [42.6, 1.6];
const RAMP: LocalXZ = [-39.4, 14.5];

const TOWERS: LocalXZ[] = [WEST, CORE, EAST];
const towerRows = { firstSill: WIN_SILL, floorHeight: STOREY, rows: FLOORS };
const facades: FacadeRule[] = [
  { parts: TOWERS, walls: LONG.map((w) => w.mid), window: { shape: 'rect', width: WIN_W, height: WIN_H, spacing: STEP, margin: WIN_MARGIN }, ...towerRows },
  { parts: TOWERS, walls: LONG.map((w) => w.mid), window: { shape: 'rect', width: BAL_W, height: BAL_H, spacing: STEP, margin: BAL_MARGIN }, firstSill: BAL_SILL, floorHeight: STOREY, rows: FLOORS, add: true },
  { parts: [CORE], walls: [[-5.2, 12.6]], window: { shape: 'rect', width: WIN_W, height: WIN_H, spacing: 3.2, margin: 0.6 }, ...towerRows },
  { parts: TOWERS, walls: ENDS.map((w) => w.mid), window: { shape: 'rect', width: 1.4, height: WIN_H, spacing: 100, margin: 1 }, ...towerRows },
  { parts: TOWERS, walls: [LONG[1]!.mid, ENDS[0]!.mid, LONG[4]!.mid], window: { shape: 'rect', width: 2.8, height: 3.4, spacing: 3.6, margin: 1 }, firstSill: 0.3, floorHeight: 5, rows: 1, add: true },
  { parts: [PODIUM], walls: [W1.mid, W2.mid, W3.mid, W4.mid], window: { shape: 'rect', width: 2.7, height: 2.85, spacing: 3.0, margin: 0.6 }, firstSill: 0.3, floorHeight: 5, rows: 1 },
  { parts: [WING_PART], sides: ['s', 'e'], window: { shape: 'rect', width: 1.8, height: 1.6, spacing: 3.6, margin: 1.2 }, firstSill: 1.0, floorHeight: 4, rows: 1 },
];

export default {
  osm: 'w991682203',
  name: 'Student Family Housing, 35 Charles Street West',
  wall: BRICK,
  roof: '#66625c',
  trim: '#3a332c',
  glass: '#46515c',
  style: 'blank',
  surface: 'brick',
  mortar: '#8e8476',
  wallColours: [
    { parts: [PODIUM], colour: FASCIA },
    { parts: [WING_PART], colour: WING },
    { parts: [TERRACE, RAMP], colour: WALLS },
  ],
  facades,
  doors: [
    { wall: along(W3, 3.0, 0), width: 3.6, height: 3.3, shape: 'rect' },
    { wall: [-5.2, 12.6], width: 2.4, height: 2.7, shape: 'rect' },
  ],
  roofParts: [
    ...balconyFronts,
    { type: 'wallBands', parts: TOWERS, walls: ENDS.map((w) => w.mid), bands: floorBands, depth: 0.05, colour: CONCRETE },
    { type: 'wallBands', parts: [WEST, CORE, EAST], bands: [[4.5, FLOOR0]], depth: 0.08, colour: CONCRETE },
    { type: 'wallCladding', parts: [CORE], from: 58.3, depth: 0.06, colour: PLANT },
    { type: 'cornice', parts: [WEST, EAST], height: 0.45, overhang: 0.12, colour: CONCRETE },
    { type: 'cornice', parts: [CORE], height: 0.4, overhang: 0.1, colour: PLANT },
    { type: 'wallBands', parts: [PODIUM], walls: [W1.mid, W2.mid, W3.mid, W4.mid], bands: [[FASCIA_Y, 5.2]], depth: 0.55, colour: FASCIA },
    sign(W1, 0.6, 8.0, '#b8352c'), sign(W1, 8.3, 16.0, '#1f2a44'), sign(W1, 16.3, 21.0, '#1c1c1e'), sign(W1, 21.3, 44.4, '#c8402f'),
    sign(W2, 0.6, 11.8, '#c8402f'),
    sign(W3, 13.0, 25.0, '#e2b933'), sign(W3, 25.3, 37.3, '#c64b45'),
    ...[1.2, 8.15, 15.1, 22.05, 29.0, 35.95, 42.9].map((u) => column(W1, u)),
    ...[7.0, 13.0, 19.0, 25.0, 31.0, 36.9].map((u) => column(W3, u)),
    { type: 'parapet', parts: [PODIUM, WING_PART], height: 0.9, depth: 0.25, colour: FASCIA },
  ],
} satisfies BuildingProfile;
