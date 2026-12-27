import type { BuildingProfile, LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { wallFrame, type WallFrame } from './wall-frame.ts';

export interface TerraceHouse {
  osm: string;
  name: string;
  west: LocalXZ;
  east: LocalXZ;
  back: LocalXZ;
  westColumn: { doors: 2 | 3 } | 'plain' | 'end';
  side?: LocalXZ;
}

export const BRICK = '#93503a';
const STONE = '#cfc6b3';
const FRAME = '#8a887b';
const WHITE = '#ecebe6';
const DOOR = '#1e2226';
const SHINGLE = '#3d3e42';
const GLASS = '#2c3338';
const EAVE = 8.7;
const FLOOR = 0.55;
const SILL = { ground: 1.1, first: 3.95, top: 6.45 };
const r2 = (n: number) => +n.toFixed(2);

function win(F: WallFrame, s: number, y: number, w: number, h: number): RoofPart[] {
  return [
    F.window(s, y, w, h, FRAME, GLASS, { bar: 0.08 }),
    F.slab(s - w / 2 - 0.08, s + w / 2 + 0.08, -0.02, 0.09, y - 0.1, 0.1, STONE),
    F.slab(s - w / 2 - 0.15, s + w / 2 + 0.15, -0.02, 0.05, y + h + 0.05, 0.2, STONE),
  ];
}

const door = (F: WallFrame, s: number): RoofPart[] => [
  F.slab(s - 0.45, s + 0.45, -0.03, 0.03, FLOOR, 2.5, FRAME),
  F.slab(s - 0.38, s + 0.38, -0.03, 0.06, FLOOR, 2.05, DOOR),
  F.window(s, FLOOR + 2.1, 0.76, 0.34, FRAME, GLASS, { bar: 0.05 }),
];

const canopy = (F: WallFrame, a: number, b: number, out: number): RoofPart[] => [
  F.slab(a, b, 0, out, 3.0, 0.3, WHITE),
  { type: 'crystal', colour: SHINGLE, corners: [F.at3(a, 0, 3.3), F.at3(b, 0, 3.3), F.at3(b, out, 3.3), F.at3(a, out, 3.3), F.at3(a + 0.4, 0, 3.6), F.at3(b - 0.4, 0, 3.6), F.at3(b - 0.4, 0.3, 3.6), F.at3(a + 0.4, 0.3, 3.6)] },
];
const column = (F: WallFrame, s: number, t: number): RoofPart[] => [
  F.slab(s - 0.22, s + 0.22, t - 0.22, t + 0.22, 0, FLOOR + 0.2, BRICK),
  { type: 'crystal', colour: WHITE, corners: [FLOOR + 0.2, 3.0].flatMap((y, k) => { const r = k === 0 ? 0.15 : 0.12; return [F.at3(s - r, t - r, y), F.at3(s + r, t - r, y), F.at3(s + r, t + r, y), F.at3(s - r, t + r, y)]; }) },
];

function bay(F: WallFrame, s: number): RoofPart[] {
  const outer = 1.1, front = 0.72, out = 0.55, y0 = 3.55, y1 = 5.45;
  const ring = (y: number, grow = 0): CrystalPoint[] =>
    [F.at3(s - outer - grow, 0, y), F.at3(s + outer + grow, 0, y), F.at3(s + front + grow, out + grow, y), F.at3(s - front - grow, out + grow, y)];
  const side = (outer - front) / 2, mid = (outer + front) / 2;
  return [
    {
      type: 'crystal', colour: BRICK, glass: GLASS, corners: [...ring(y0), ...ring(y1)],
      bands: [
        { from: F.at3(s, out, y0 + 0.4), to: F.at3(s, out, y1 - 0.2), width: r2(2 * front - 0.2) },
        ...[-1, 1].map((d) => ({ from: F.at3(s + d * mid, out / 2, y0 + 0.4), to: F.at3(s + d * mid, out / 2, y1 - 0.2), width: r2(Math.max(0.3, Math.hypot(side, out) - 0.18)) })),
      ],
    },
    { type: 'crystal', colour: STONE, corners: [...ring(y0 + 0.25, 0.04), ...ring(y0 + 0.37, 0.04)] },
    { type: 'crystal', colour: BRICK, corners: [...ring(y0), F.at3(s - outer + 0.2, 0, y0 - 0.35), F.at3(s + outer - 0.2, 0, y0 - 0.35), F.at3(s + front - 0.2, 0.1, y0 - 0.35), F.at3(s - front + 0.2, 0.1, y0 - 0.35)] },
    { type: 'crystal', colour: WHITE, corners: [...ring(y1, 0.12), ...ring(y1 + 0.45, 0.12), F.at3(s - outer - 0.12, 0, y1 + 0.75), F.at3(s + outer + 0.12, 0, y1 + 0.75)] },
  ];
}

export function irwinTerraceHouse(h: TerraceHouse): BuildingProfile {
  const F = wallFrame(h.west, h.east, h.back);
  const L = F.length;
  const o = F.at(0, 0), n1 = F.at(0, 1);
  const depth = r2(Math.abs((h.back[0] - o[0]) * (n1[0] - o[0]) + (h.back[1] - o[1]) * (n1[1] - o[1])));
  const sBay = L - 1.3;
  const sWest = r2(Math.min(1.35, (sBay - 1.2) / 2 + 0.2));
  const parts: RoofPart[] = [];

  if (h.westColumn === 'end') {
    parts.push(...door(F, sBay - 0.3), ...win(F, sBay + 0.55, SILL.ground + 0.2, 0.45, 1.5));
  } else {
    parts.push(...win(F, sBay, SILL.ground, 1.6, 1.7));
  }
  parts.push(...bay(F, sBay), ...win(F, sBay, SILL.top, 1.55, 1.3));

  parts.push(...win(F, sWest, SILL.first, 0.75, 1.45), ...win(F, sWest, SILL.top, 0.75, 1.3));
  if (h.westColumn === 'plain' || h.westColumn === 'end') {
    parts.push(...win(F, sWest, SILL.ground, 0.8, 1.7));
  }
  if (typeof h.westColumn === 'object') {
    const n = h.westColumn.doors, span = sBay - 1.2;
    const at = Array.from({ length: n }, (_, k) => r2((span * (k + 0.5)) / n + 0.05));
    for (const s of at) parts.push(...door(F, s));
    parts.push(...canopy(F, -0.15, span + 0.15, 1.55), ...column(F, 0.1, 1.35), ...F.steps(span / 2 + 0.2, span - 0.3, FLOOR, 3, 1.0, STONE));
  } else if (h.westColumn === 'end') {
    parts.push(...canopy(F, -0.15, L + 0.1, 1.55), ...column(F, 0.1, 1.35), ...F.steps(sBay - 0.3, 1.3, FLOOR, 3, 1.0, STONE));
  } else {
    parts.push(F.slab(0.2, sBay - 1.3, 0.02, 1.2, 0, 0.75, BRICK), F.slab(0.15, sBay - 1.25, 0, 1.25, 0.75, 0.1, STONE));
  }

  parts.push(
    F.slab(-0.05, L + 0.05, 0, 0.55, EAVE - 0.3, 0.3, WHITE),
    { type: 'gableRoof', outline: F.rect(0, L, -depth, 0), height: 3.8, ridge: 'short', overhang: 0.55, gable: BRICK, y: EAVE, colour: SHINGLE },
  );

  return {
    osm: h.osm,
    name: h.name,
    wall: BRICK,
    roof: SHINGLE,
    trim: WHITE,
    glass: GLASS,
    style: 'blank',
    surface: 'brick',
    mortar: '#c2b6a6',
    facades: [
      { walls: [h.back], window: { shape: 'rect', width: 0.9, height: 1.4, spacing: 2.4, margin: 0.8 }, firstSill: 1.1, floorHeight: 2.75, rows: 3 },
      ...(h.side ? [{ walls: [h.side], window: { shape: 'rect' as const, width: 0.8, height: 1.4, spacing: 3.0, margin: 1.5 }, firstSill: 1.1, floorHeight: 2.75, rows: 3 }] : []),
    ],
    roofParts: parts,
  };
}
