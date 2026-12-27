import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';


const r2 = (n: number): number => Math.round(n * 100) / 100;
const add = (a: LocalXZ, b: LocalXZ, k = 1): LocalXZ => [r2(a[0] + b[0] * k), r2(a[1] + b[1] * k)];
const unit = (a: LocalXZ, b: LocalXZ): LocalXZ => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
const outward = (a: LocalXZ, b: LocalXZ): LocalXZ => { const t = unit(a, b); return [t[1], -t[0]]; };

const TOWER: LocalXZ[] = [[-19.1, -14.3], [6.3, -21.9], [13.5, 2.1], [-12.0, 9.7]];
const WING: LocalXZ[] = [[-10.8, 9.4], [12.5, 2.9], [19.9, 27.3], [-3.8, 34.3]];

const SLAB = '#ebe9e2';
const RAIL = '#a6b4b8';
const GLASS_WALL = '#2c333c';
const NAVY = '#262c3a';
const BRONZE = '#4a4338';

const SLAB_T = 0.35;
const RAIL_H = 1.05;
const STOREY = 3.1;
const GLASS_SILL = 0.15;
const GLASS_H = STOREY - SLAB_T - GLASS_SILL - 0.25;
const WING_FROM = 12.5;

function floorSlab(outline: LocalXZ[], depth: number[], y: number, open: boolean[] = []): RoofPart[] {
  const n = outline.length;
  const normals = outline.map((a, i) => outward(a, outline[(i + 1) % n]!));
  const d = (side: number, corner: number): number => (open[side] ? 0 : depth[corner]!);
  const corners = outline.map((c, i) => {
    const prev = (i + n - 1) % n;
    return add(add(c, normals[prev]!, d(prev, i)), normals[i]!, d(i, i));
  });
  const parts: RoofPart[] = [{ type: 'block', outline: corners, height: SLAB_T, y: r2(y - SLAB_T), colour: SLAB }];
  for (let i = 0; i < n; i++) {
    if (open[i]) continue;
    const a = corners[i]!, b = corners[(i + 1) % n]!, nIn = normals[i]!;
    const t = unit(a, b);
    const a0 = add(add(a, nIn, -0.1), t, 0.1), b0 = add(add(b, nIn, -0.1), t, -0.1);
    parts.push({ type: 'block', outline: [a0, b0, add(b0, nIn, -0.06), add(a0, nIn, -0.06)], height: RAIL_H, y: r2(y + 0.01), colour: RAIL });
  }
  return parts;
}

function cornerDepths(floor: number, lo = 0.4, hi = 2.0): number[] {
  const k = floor % 4, up = lo + ((hi - lo) * k) / 3, down = hi - ((hi - lo) * k) / 3;
  return Math.floor(floor / 4) % 2 === 0 ? [down, up, down, up] : [up, down, up, down];
}

const towerSlabs: RoofPart[] = [];
for (let f = 0; 7.0 + f * STOREY <= 99.5 + 0.01; f++) towerSlabs.push(...floorSlab(TOWER, cornerDepths(f), 7.0 + f * STOREY));
towerSlabs.push(...floorSlab(TOWER, cornerDepths(30), 99.4));
const wingSlabs: RoofPart[] = [];
for (let f = 0; WING_FROM + f * STOREY < 45.1 - 0.5; f++) wingSlabs.push(...floorSlab(WING, cornerDepths(f + 2, 0.3, 1.4), WING_FROM + f * STOREY, [true]));
wingSlabs.push(...floorSlab(WING, cornerDepths(13, 0.3, 1.4), 45.0, [true]));

const SJ_MID: LocalXZ = [-6.4, -18.1];
const SJ_ALONG = unit(TOWER[0]!, TOWER[1]!);
const SJ_OUT = outward(TOWER[0]!, TOWER[1]!);
const ENTRANCE = add(SJ_MID, SJ_ALONG, 3.0);
const at = (along: number, out: number): LocalXZ => add(add(ENTRANCE, SJ_ALONG, along), SJ_OUT, out);

const TOWER_PART: LocalXZ = [5, -8];
const CROWN_PART: LocalXZ = [-6, -5];
const WING_PART: LocalXZ = [5, 20];
const WING_BOX: LocalXZ = [12.5, 12.4];
const PODIUM_PARTS: LocalXZ[] = [[15, 1], [18.3, 7.2], [21.5, 23.5]];
const SLIVERS: LocalXZ[] = [[-10.4, 12.0], [9.8, 30.8]];

export default {
  osm: 'w34117654',
  name: '1 Thousand Bay',
  wall: GLASS_WALL,
  roof: '#55585a',
  trim: '#1e2228',
  glass: '#5a6c7c',
  style: 'blank',
  wallColours: [
    { parts: [...PODIUM_PARTS, ...SLIVERS], colour: NAVY },
    { parts: [CROWN_PART, WING_BOX], colour: '#3a3e44' },
  ],
  facades: [
    { parts: [TOWER_PART], window: { shape: 'rect', width: 4.15, height: GLASS_H, spacing: 4.4, margin: 0.4 }, firstSill: 7.0 + GLASS_SILL, floorHeight: STOREY },
    { parts: [TOWER_PART], sides: ['n', 'e', 'w'], window: { shape: 'rect', width: 1.35, height: 6.0, spacing: 1.6, margin: 0.3 }, firstSill: 0.3, floorHeight: 7, rows: 1, add: true },
    { parts: [WING_PART], window: { shape: 'rect', width: 4.15, height: GLASS_H, spacing: 4.4, margin: 0.4 }, firstSill: WING_FROM + GLASS_SILL, floorHeight: STOREY },
    { parts: [WING_PART], window: { shape: 'rect', width: 2.1, height: 2.6, spacing: 2.4 }, firstSill: 0.6, floorHeight: 3.8, rows: 3, add: true },
    { parts: PODIUM_PARTS, window: { shape: 'rect', width: 1.8, height: 3.6, spacing: 2.05, margin: 0.3 }, firstSill: 0.3, floorHeight: 4.5, rows: 1 },
    { parts: PODIUM_PARTS, window: { shape: 'rect', width: 1.4, height: 2.7, spacing: 1.65, margin: 0.3 }, firstSill: 5.1, floorHeight: 3.4, rows: 2, add: true },
  ],
  doors: [
    { wall: ENTRANCE, width: 2.6, height: 3.0, shape: 'rect' },
  ],
  roofParts: [
    ...towerSlabs,
    ...wingSlabs,
    { type: 'block', outline: [at(-2.6, 0), at(2.6, 0), at(2.6, 2.6), at(-2.6, 2.6)], height: 0.6, y: 3.6, colour: BRONZE },
    { type: 'wallBands', parts: PODIUM_PARTS, sides: ['e'], bands: [[4.4, 4.7]], depth: 1.6, colour: '#c8ccce' },
  ],
} satisfies BuildingProfile;
