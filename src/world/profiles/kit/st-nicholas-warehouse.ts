import type { RoofPart } from '../../appearance/profile.ts';
import type { WallFrame } from './wall-frame.ts';
import { arch } from './wall-panel.ts';


export const RUBBLE = '#8d8677';
export const FRIEZE = '#9c8755';
export const CORNICE = '#262b2b';
export const GLASS = '#2c353a';
export const DEEP = '#191818';
export const ROOF_Y = 7.5;
export const TOP = 8.5;

export function frontTrim(F: WallFrame, brick: string, ring: string): RoofPart[] {
  const L = F.length, n = Math.round(L / 0.72);
  return [
    F.slab(0, L, -0.03, 0.08, 0, 0.7, RUBBLE),
    F.slab(0, L, -0.03, 0.06, 1.05, 0.1, ring), F.slab(0, L, -0.03, 0.05, 2.95, 0.1, ring),
    F.slab(0, L, -0.35, 0.04, ROOF_Y - 0.05, TOP - ROOF_Y, brick),
    F.slab(0, L, -0.03, 0.12, 6.95, 0.14, CORNICE),
    ...[0, 1].flatMap((r) => Array.from({ length: n }, (_, i) => F.slab((i + 0.12 + r * 0.4) * (L / n), Math.min(L, (i + 0.6 + r * 0.4) * (L / n)), -0.03, 0.07, 7.2 + r * 0.3, 0.16, FRIEZE))),
    ...Array.from({ length: n }, (_, i) => F.slab((i + 0.25) * (L / n), (i + 0.7) * (L / n), 0, 0.28, 7.85, 0.2, CORNICE)),
    F.slab(0, L, -0.35, 0.38, 8.05, 0.2, CORNICE), F.slab(0, L, -0.35, 0.5, 8.25, TOP - 8.25, CORNICE),
  ];
}

export const upperWindow = (F: WallFrame, s: number, frame: string, ring: string): RoofPart[] => [
  F.window(s, 4.98, 0.95, 1.1, frame, GLASS),
  ...arch(F, s, 0.95, 6.08, 0.475, ring, GLASS, { deep: 0.28, k: 5 }),
  F.slab(s - 0.475, s + 0.475, 0, 0.09, 6.04, 0.07, frame), F.slab(s - 0.025, s + 0.025, 0, 0.08, 6.1, 0.42, frame),
];

export const groundWindow = (F: WallFrame, s: number, w: number, y: number, frame: string, ring: string): RoofPart[] => [
  F.window(s, y, w, 2.75 - y, frame, GLASS),
  ...arch(F, s, w, 2.75, w / 2.4, ring, GLASS, { deep: 0.4, out: 0.08 }),
  F.slab(s - w / 2, s + w / 2, 0, 0.09, 2.7, 0.09, frame),
  F.slab(s - w / 2 - 0.2, s + w / 2 + 0.2, -0.02, 0.16, y - 0.22, 0.22, RUBBLE),
  F.slab(s - 0.1, s + 0.1, 0, 0.14, 2.75 + w / 2.4 - 0.02, 0.45, ring),
];

export const entry = (F: WallFrame, s: number, w: number, ring: string, bars: string): RoofPart[] => [
  F.slab(s - w / 2, s + w / 2, -0.02, 0.04, 0.35, 2.3, DEEP),
  ...arch(F, s, w, 2.65, 1.15, ring, DEEP, { deep: 0.42, out: 0.08, k: 8 }),
  F.slab(s - 0.12, s + 0.12, 0, 0.14, 3.78, 0.45, ring),
  F.slab(s - w / 2, s + w / 2, -0.02, 0.45, 0, 0.18, RUBBLE), F.slab(s - w / 2, s + w / 2, -0.02, 0.2, 0.18, 0.17, RUBBLE),
  ...Array.from({ length: 8 }, (_, i) => { const x = s - w / 2 + ((i + 0.5) * w) / 8; return F.slab(x - 0.025, x + 0.025, 0.02, 0.09, 0.35, 2.65, bars); }),
  ...[0.45, 1.6, 2.9].map((y) => F.slab(s - w / 2, s + w / 2, 0.02, 0.09, y, 0.05, bars)),
];
