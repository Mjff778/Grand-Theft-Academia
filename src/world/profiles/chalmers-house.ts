import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { wallFrame } from './kit/wall-frame.ts';


const BRICK = '#a0533c';
const STONE = '#7c5b4d';
const TILE = '#87452f';
const FRAME = '#2f3b35';
const TRIM = '#33403b';
const GLASS = '#283034';
const r2 = (n: number) => +n.toFixed(2);

const g = (e: number, s: number): LocalXZ => [r2(e * 0.958 + s * 0.287), r2(-e * 0.287 + s * 0.958)];
const box = (e0: number, e1: number, s0: number, s1: number): LocalXZ[] => [g(e0, s0), g(e1, s0), g(e1, s1), g(e0, s1)];

const BAY = wallFrame([3.6, 10.5], [10.1, 8.5], [0, 0]);
const ENTRY = wallFrame([-1.5, 10.9], [3.2, 9.3], [0, 0]);
const BL = BAY.length;

const C: LocalXZ = [-1.4, 8.4];
const ring = (r: number, n = 16): LocalXZ[] => Array.from({ length: n }, (_, i) => {
  const a = (2 * Math.PI * i) / n;
  return [r2(C[0] + r * Math.cos(a)), r2(C[1] + r * Math.sin(a))];
});
const towerWindow = (phi: number, r: number, y: number, w: number, h: number, depth = 0.08): RoofPart => {
  const a = (phi * Math.PI) / 180;
  const d: [number, number] = [-Math.sin(a), Math.cos(a)];
  const tan: [number, number] = [d[1], -d[0]];
  const p = (k: number): LocalXZ => [r2(C[0] + d[0] * r + tan[0] * k), r2(C[1] + d[1] * r + tan[1] * k)];
  return wallFrame(p(-0.6), p(0.6), C).window(0.6, y, w, h, FRAME, GLASS, { depth });
};

const tower: RoofPart[] = [
  { type: 'block', outline: ring(2.55), y: 0, height: 4.4, colour: STONE },
  { type: 'turret', at: [C], radius: 2.45, height: 5.3, cap: 5.2, y: 4.4, capColour: TILE },
  { type: 'block', outline: ring(2.75), y: 7.1, height: 0.55, colour: TILE },
  ...[13, 50].flatMap((phi) => [
    towerWindow(phi, 2.55, 1.9, 0.8, 1.9, 0.12),
    towerWindow(phi, 2.45, 5.2, 0.8, 1.6),
    towerWindow(phi, 2.45, 8.1, 0.65, 1.0),
  ]),
];

const bay: RoofPart[] = [
  BAY.slab(-0.05, BL + 0.05, -0.02, 0.12, 0, 4.4, STONE),
  BAY.window(1.7, 2.4, 1.3, 0.8, FRAME, GLASS, { depth: 0.2, bar: 0.1 }),
  ...[3.6, 5.4].map((s) => BAY.window(s, 1.9, 0.85, 2.0, FRAME, GLASS, { depth: 0.2 })),
  BAY.window(1.65, 5.6, 0.65, 0.85, FRAME, GLASS),
  ...[3.5, 5.3].map((s) => BAY.window(s, 5.0, 0.8, 1.8, FRAME, GLASS)),
  ...[1.65, 3.5, 5.3].map((s) => BAY.slab(s - 0.5, s + 0.5, -0.02, 0.12, 4.85, 0.12, STONE)),
];

const gable: RoofPart[] = [
  { type: 'gableRoof', outline: BAY.rect(-0.2, BL + 0.3, -8.5, 0), height: 4.6, ridge: 'long', overhang: 0.5, gable: TILE, y: 7.8 },
  BAY.slab(-0.4, BL + 0.5, -0.02, 0.7, 7.55, 0.3, TILE),
  BAY.slab(-0.35, BL + 0.45, -0.02, 0.65, 7.35, 0.2, TRIM),
  ...[2.75, 3.95].map((s) => BAY.window(s, 8.55, 0.95, 1.2, FRAME, GLASS)),
];

const entrance: RoofPart[] = [
  ENTRY.slab(3.7, 4.7, -0.03, 0.06, 1.6, 2.3, '#2d3638'),
  ...ENTRY.steps(4.2, 1.5, 1.6, 8, 2.2, '#5f6466'),
  ENTRY.slab(2.9, 5.0, -0.02, 1.2, 4.4, 0.2, TRIM),
  ENTRY.slab(2.9, 5.0, 1.1, 1.2, 4.6, 0.9, TRIM),
  ENTRY.window(4.0, 4.7, 1.2, 2.2, FRAME, GLASS),
  ENTRY.slab(2.8, 5.1, -0.02, 1.3, 7.2, 0.18, TRIM),
];

export default {
  osm: 'w103954356',
  name: 'Chalmers House',
  wall: BRICK,
  roof: TILE,
  trim: FRAME,
  glass: GLASS,
  style: 'blank',
  surface: 'brick',
  mortar: '#b99a88',
  facades: [
    { sides: ['e', 'w', 'n'], window: { shape: 'rect', width: 1.0, height: 1.8, spacing: 2.8, margin: 1.0 }, firstSill: 1.6, floorHeight: 3.3, rows: 2 },
  ],
  roofParts: [
    ...tower, ...bay, ...gable, ...entrance,
    { type: 'gableRoof', outline: box(-5.6, 7.0, -2.0, 9.9), height: 5.0, shape: 'hipped', ridge: 'long', overhang: 0.5, y: 7.8 },
    { type: 'chimney', at: [g(0.6, 6.5)], width: 0.9, depth: 0.9, height: 6.0, colour: '#8f4a36' },
    { type: 'block', outline: box(-2, 1, -9, -6), y: 7.8, height: 1.5, colour: '#d8d4cc' },
  ],
} satisfies BuildingProfile;
