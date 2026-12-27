import type { BuildingProfile, LocalXZ, RoofPart } from '../../appearance/profile.ts';
import { wallFrame, type WallFrame } from './wall-frame.ts';

export interface Cottage {
  paint?: string;
  barge: string;
  bay: 'box' | 'canted';
  bayTrim: string;
  bayRoof: string;
  door: string | false;
  awning?: string;
}
export interface CottagePair {
  osm: string;
  name: string;
  north: LocalXZ;
  south: LocalXZ;
  back: LocalXZ;
  houses: [Cottage, Cottage];
  extra?: RoofPart[];
}

export const BRICK = '#9a5038';
const STONE = '#bdb6a8';
const WHITE = '#ecebe6';
const ROOF = '#3e3c3b';
const GLASS = '#2c3338';
const EAVE = 6.0;
const GABLE = { half: 1.6, rise: 3.0, depth: 4.5, overhang: 0.35 };
const MAIN = { depth: 8.0, rise: 2.6 };
const FLOOR = 0.7;

interface Hole { at: number; width: number; y0: number; y1: number }
function paint(F: WallFrame, from: number, to: number, y0: number, y1: number, colour: string, open: Hole[]): RoofPart[] {
  const cuts = [...new Set([y0, y1, ...open.flatMap((h) => [h.y0, h.y1])])].filter((y) => y >= y0 && y <= y1).sort((m, n) => m - n);
  const pieces: RoofPart[] = [];
  for (let k = 0; k + 1 < cuts.length; k++) {
    const v0 = cuts[k]!, v1 = cuts[k + 1]!;
    const inBand = open.filter((h) => h.y0 < v1 - 1e-6 && h.y1 > v0 + 1e-6).sort((m, n) => m.at - n.at);
    let u = from;
    for (const h of inBand) {
      if (h.at - h.width / 2 > u) pieces.push(F.slab(u, h.at - h.width / 2, -0.04, 0.025, v0, v1 - v0, colour));
      u = Math.max(u, h.at + h.width / 2);
    }
    if (to > u) pieces.push(F.slab(u, to, -0.04, 0.025, v0, v1 - v0, colour));
  }
  return pieces;
}

function bargeboard(F: WallFrame, g: number, side: -1 | 1, colour: string): RoofPart {
  const slope = GABLE.rise / GABLE.half;
  const foot = g + side * (GABLE.half + 0.25), footY = EAVE - 0.25 * slope;
  const apexY = EAVE + GABLE.rise + 0.1;
  const pts = (t: number) => [
    F.at3(foot, t, footY - 0.05), F.at3(g, t, apexY), F.at3(g, t, apexY - 0.4), F.at3(foot, t, footY - 0.45),
  ];
  return { type: 'crystal', colour, corners: [...pts(0.22), ...pts(0.3)] };
}

function bayWindow(F: WallFrame, g: number, h: Cottage): RoofPart[] {
  const y0 = 0.45, y1 = 3.2, out = h.bay === 'box' ? 0.5 : 0.75;
  const outer = h.bay === 'box' ? 1.35 : 1.4, front = h.bay === 'box' ? 1.35 : 0.85;
  const ring = (y: number, grow = 0) => [F.at3(g - outer - grow, 0, y), F.at3(g + outer + grow, 0, y), F.at3(g + front + grow, out + grow, y), F.at3(g - front - grow, out + grow, y)];
  const bands = h.bay === 'box'
    ? [-0.6, 0.6].map((d) => ({ from: F.at3(g + d, out, 1.2), to: F.at3(g + d, out, 2.9), width: 0.85 }))
    : [
      { from: F.at3(g, out, 1.2), to: F.at3(g, out, 2.9), width: 1.3 },
      ...[-1, 1].map((k) => ({ from: F.at3(g + k * 1.12, out / 2, 1.2), to: F.at3(g + k * 1.12, out / 2, 2.9), width: 0.45 })),
    ];
  return [
    { type: 'crystal', colour: h.bayTrim, glass: GLASS, corners: [...ring(y0), ...ring(y1)], bands },
    { type: 'crystal', colour: h.bayRoof, corners: [...ring(y1, 0.12), ...ring(y1 + 0.2, 0.12)] },
    { type: 'crystal', colour: h.bayRoof, corners: [...ring(y1 + 0.2, 0.12), F.at3(g - outer + 0.4, 0, y1 + 0.7), F.at3(g + outer - 0.4, 0, y1 + 0.7), F.at3(g + outer - 0.45, 0.08, y1 + 0.7), F.at3(g - outer + 0.45, 0.08, y1 + 0.7)] },
  ];
}

export function cottagePair(p: CottagePair): BuildingProfile {
  const F = wallFrame(p.north, p.south, p.back);
  const L = F.length;
  const gables = [2.0, L - 2.0];
  const doors = [4.3, L - 4.3];
  const parts: RoofPart[] = [];

  p.houses.forEach((h, i) => {
    const g = gables[i]!, d = doors[i]!;
    const from = i === 0 ? 0 : L / 2, to = i === 0 ? L / 2 : L;
    if (h.paint) {
      parts.push(...paint(F, from, to, 0.6, EAVE, h.paint, [
        { at: g, width: 3.0, y0: 0.4, y1: 3.3 },
        { at: g, width: 1.05, y0: 3.9, y1: 5.8 },
        { at: d, width: 1.05, y0: h.door === false ? 1.05 : FLOOR - 0.05, y1: h.door === false ? 3.25 : 3.4 },
        { at: d, width: 1.0, y0: 3.9, y1: 5.8 },
      ]));
    }
    parts.push(...bayWindow(F, g, h));
    for (const s of [g, d]) {
      parts.push(F.window(s, 4.05, s === g ? 0.9 : 0.85, 1.65, WHITE, GLASS), F.slab(s - 0.55, s + 0.55, -0.02, 0.1, 3.93, 0.12, STONE));
    }
    if (h.door === false) {
      parts.push(F.window(d, 1.2, 0.9, 1.95, WHITE, GLASS), F.slab(d - 0.55, d + 0.55, -0.02, 0.1, 1.08, 0.12, STONE));
    } else {
      parts.push(
        F.slab(d - 0.45, d + 0.45, -0.03, 0.06, FLOOR, 2.15, h.door),
        F.window(d, FLOOR + 2.2, 0.9, 0.4, WHITE, GLASS),
        ...F.steps(d, 1.1, FLOOR, 4, 1.0, STONE),
      );
      if (h.awning) parts.push(F.slab(d - 0.6, d + 0.6, 0, 0.9, 3.35, 0.3, h.awning));
    }
    parts.push(
      { type: 'gableRoof', outline: F.rect(g - GABLE.half, g + GABLE.half, -GABLE.depth, 0), height: GABLE.rise, ridge: 'long', overhang: GABLE.overhang, gable: h.paint ?? BRICK, y: EAVE },
      bargeboard(F, g, -1, h.barge), bargeboard(F, g, 1, h.barge),
      F.slab(g - 0.3, g + 0.3, -0.02, 0.05, EAVE + 0.9, 0.3, '#d8d2c2'),
    );
  });

  parts.push(
    F.slab(0, L, -0.02, 0.06, 0, 0.6, STONE),
    { type: 'gableRoof', outline: F.rect(0, L, -MAIN.depth, 0), height: MAIN.rise, ridge: 'long', overhang: 0.3, y: EAVE },
    F.slab(0.3, 0.95, -4.4, -3.6, EAVE, 3.5, BRICK),
    ...(p.extra ?? []),
  );

  return {
    osm: p.osm,
    name: p.name,
    wall: BRICK,
    roof: ROOF,
    trim: WHITE,
    glass: GLASS,
    style: 'blank',
    surface: 'brick',
    mortar: '#c8bcae',
    facades: [
      { walls: [p.back], window: { shape: 'rect', width: 0.85, height: 1.5, spacing: 2.6, margin: 1.2 }, firstSill: 1.2, floorHeight: 2.9, rows: 2 },
    ],
    roofParts: parts,
  };
}
