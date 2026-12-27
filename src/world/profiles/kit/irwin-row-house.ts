import type { BuildingProfile, LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';

export interface RowHouse {
  osm: string;
  name: string;
  west: LocalXZ;
  east: LocalXZ;
  back: LocalXZ;
  garage: 'east' | 'west';
  columns?: number;
  door?: string;
  extra?: RoofPart[];
}

export const BRICK = '#9a4f39';
const HOOD = '#d6cab0';
const WHITE = '#ebe8e0';
const GARAGE = '#4f677a';
const COPPER = '#5d7d74';
const STEP = '#b9b1a3';
const GLASS = '#2c3338';
const WALL_TOP = 8.6;
const r2 = (n: number) => +n.toFixed(2);

export function rowHouse(h: RowHouse): BuildingProfile {
  const L = Math.hypot(h.east[0] - h.west[0], h.east[1] - h.west[1]);
  const u: [number, number] = [(h.east[0] - h.west[0]) / L, (h.east[1] - h.west[1]) / L];
  let n: [number, number] = [u[1], -u[0]];
  const mid: [number, number] = [(h.west[0] + h.east[0]) / 2, (h.west[1] + h.east[1]) / 2];
  if ((mid[0] - h.back[0]) * n[0] + (mid[1] - h.back[1]) * n[1] < 0) n = [-n[0], -n[1]];
  const at = (s: number, t: number): LocalXZ => [r2(h.west[0] + u[0] * s + n[0] * t), r2(h.west[1] + u[1] * s + n[1] * t)];
  const at3 = (s: number, t: number, y: number): CrystalPoint => { const p = at(s, t); return [p[0], y, p[1]]; };
  const rect = (s0: number, s1: number, t0: number, t1: number): LocalXZ[] => [at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)];
  const slab = (s0: number, s1: number, t0: number, t1: number, y: number, height: number, colour: string): RoofPart =>
    ({ type: 'block', outline: rect(s0, s1, t0, t1), y: r2(y), height: r2(height), colour });

  const half = (h.columns ?? 2.2) / 2;
  const sGarage = h.garage === 'east' ? L / 2 + half : L / 2 - half;
  const sDoor = h.garage === 'east' ? L / 2 - half : L / 2 + half;
  const front: LocalXZ = at(L / 2, 0);

  const bay: RoofPart[] = [
    {
      type: 'crystal', colour: WHITE, glass: GLASS,
      corners: [2.45, 5.1].flatMap((y) => [at3(sGarage - 1.2, 0, y), at3(sGarage + 1.2, 0, y), at3(sGarage + 0.75, 0.65, y), at3(sGarage - 0.75, 0.65, y)]),
      bands: [
        { from: at3(sGarage, 0.65, 3.3), to: at3(sGarage, 0.65, 4.85), width: 1.3 },
        { from: at3(sGarage - 0.975, 0.33, 3.3), to: at3(sGarage - 0.975, 0.33, 4.85), width: 0.55 },
        { from: at3(sGarage + 0.975, 0.33, 3.3), to: at3(sGarage + 0.975, 0.33, 4.85), width: 0.55 },
      ],
    },
    {
      type: 'crystal', colour: COPPER,
      corners: [at3(sGarage - 1.3, 0, 5.1), at3(sGarage + 1.3, 0, 5.1), at3(sGarage + 0.82, 0.75, 5.1), at3(sGarage - 0.82, 0.75, 5.1),
        at3(sGarage - 0.9, 0, 5.75), at3(sGarage + 0.9, 0, 5.75), at3(sGarage + 0.6, 0.12, 5.75), at3(sGarage - 0.6, 0.12, 5.75)],
    },
  ];

  const steps: RoofPart[] = Array.from({ length: 6 }, (_, k) => slab(sDoor - 0.55, sDoor + 0.55, 0.05 + k * 0.28, 0.05 + (k + 1) * 0.28, 0, 1.2 - k * 0.2, STEP));
  const door: RoofPart[] = [
    slab(sDoor - 0.45, sDoor + 0.45, -0.03, 0.06, 1.2, 2.0, h.door ?? '#4a2e24'),
    slab(sDoor - 0.4, sDoor + 0.4, -0.03, 0.065, 3.2, 0.3, GLASS),
    slab(sDoor - 0.6, sDoor + 0.6, -0.03, 0.12, 3.55, 0.25, HOOD),
  ];

  const FIRST = { width: 0.7, height: 1.1, sill: 4.15 };
  const TOP = { width: 0.75, height: 1.45, sill: 6.1, spacing: 1.2 };
  const hood = (s: number, w: number, top: number): RoofPart => slab(s - w / 2 - 0.12, s + w / 2 + 0.12, -0.03, 0.1, top, 0.22, HOOD);
  const hoods: RoofPart[] = [
    hood(sDoor, FIRST.width, FIRST.sill + FIRST.height),
    ...[-1, 0, 1].map((k) => hood(L / 2 + k * TOP.spacing, TOP.width, TOP.sill + TOP.height)),
  ];

  const gable: RoofPart = { type: 'gableRoof', outline: rect(0, L, -6, 0), height: 3.6, ridge: 'long', overhang: 0.35, y: WALL_TOP };
  const attic: RoofPart[] = [
    slab(L / 2 - 0.32, L / 2 + 0.32, -0.03, 0.06, 9.0, 1.1, GLASS),
    slab(L / 2 - 0.4, L / 2 + 0.4, -0.03, 0.065, 8.95, 0.06, WHITE),
    hood(L / 2, 0.64, 10.1),
  ];

  return {
    osm: h.osm,
    name: h.name,
    wall: BRICK,
    roof: '#3d3e41',
    trim: WHITE,
    glass: GLASS,
    style: 'blank',
    surface: 'brick',
    mortar: '#c7bdae',
    facades: [
      { walls: [front], window: { shape: 'arch', width: FIRST.width, height: FIRST.height, spacing: 2 * half, margin: 0.3 }, firstSill: FIRST.sill, floorHeight: 10, rows: 1 },
      { walls: [front], window: { shape: 'arch', width: TOP.width, height: TOP.height, spacing: TOP.spacing, margin: r2(Math.max(0.2, (L - TOP.width - 3 * TOP.spacing) / 2 + 0.05)) }, firstSill: TOP.sill, floorHeight: 10, rows: 1, add: true },
      { walls: [h.back], window: { shape: 'rect', width: 0.9, height: 1.5, spacing: 2.2, margin: 0.5 }, firstSill: 0.9, floorHeight: 2.6, rows: 3 },
    ],
    roofParts: [
      slab(sGarage - 1.15, sGarage + 1.15, -0.03, 0.07, 0, 2.3, GARAGE),
      ...bay, ...steps, ...door, ...hoods, gable, ...attic,
      ...(h.extra ?? []),
    ],
  };
}
