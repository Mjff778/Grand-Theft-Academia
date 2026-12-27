import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { BandSpec } from '../../appearance/street-profile.ts';
import { nearOnly } from './near-only.ts';
import type { PackGrid } from './pack-grid.ts';
import { archOutline, type Face } from './stonework.ts';

export const STONE = '#b7ae9f', PRECAST = '#b4b6b4', GRANITE = '#33302f', SASH = '#59605f', GLASS = '#4b5a64', RECESS = '#4a5258', RAIL = '#8d989c', CANOPY = '#9db0ad', CAP = '#cfcdc4';
export const PODIUM = 12;
export const FLOOR = 2.87;
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const rect = (s0: number, s1: number, y0: number, y1: number): [number, number][] => [[s0, y0], [s1, y0], [s1, y1], [s0, y1]];

export const towerBands = (crown: number): BandSpec[] => [
  { to: PODIUM, material: 'stone', colour: STONE, mortar: '#a29a8c', window: 'none' },
  { to: crown, material: 'plain', colour: PRECAST, window: { width: 1.9, height: 2.3 }, floor: FLOOR, spacing: 2.35, firstSill: 0.35 },
  { material: 'glass', colour: '#8496a0', window: { width: 1.3, height: 2.5 }, floor: FLOOR, spacing: 1.5, firstSill: 0.2 },
];

export const buttress = (F: Face, s: number, y0 = 0): RoofPart[] => [
  F.slab(s - 0.16, s + 0.16, -0.1, 0.42, y0, 12.3 - y0, GRANITE),
  ...[-0.48, 0.48].map((d) => F.slab(s + d - 0.32, s + d + 0.32, -0.1, 0.58, y0, 12.5 - y0, STONE)),
  ...nearOnly([...(y0 ? [] : [F.slab(s - 0.86, s + 0.86, -0.1, 0.72, 0, 1.7, GRANITE)]), F.slab(s - 0.86, s + 0.86, -0.1, 0.66, 12.3, 0.25, CAP), F.slab(s - 0.86, s + 0.86, -0.1, 0.66, 8.9, 0.2, CAP)]),
];
export const upperWindow = (F: Face, s: number, w: number): RoofPart[] => {
  const out = 0.07, n = 3, p = w / n;
  return [
    { ...F.solid(archOutline(s, 6.5, w, 9.6, 0.75, 6), -0.08, out, SASH), glass: GLASS, bands: range(n).map((k) => ({ from: F.at3(s - w / 2 + (k + 0.5) * p, out, 6.6), to: F.at3(s - w / 2 + (k + 0.5) * p, out, 10.2), width: p - 0.13 })) },
    ...nearOnly([F.solid(rect(s - w / 2, s + w / 2, 7.5, 7.6), out, 0.16, SASH), F.solid(rect(s - w / 2, s + w / 2, 9.05, 9.15), out, 0.16, SASH), F.solid(rect(s - w / 2, s + w / 2, 6.25, 6.5), -0.05, 0.2, CAP)]),
  ];
};
export const glassCanopy = (F: Face, s0: number, s1: number, out = 1.9, y = 5.3, colour = CANOPY): RoofPart[] => [
  { type: 'crystal', colour, corners: [s0, s1].flatMap((s) => [F.at3(s, 0.1, y), F.at3(s, 0.1, y - 0.08), F.at3(s, out, y + 0.62), F.at3(s, out, y + 0.54)]) },
  ...nearOnly(range(Math.round((s1 - s0) / 2.6) + 1).map((i, _, all) => { const s = s0 + (i * (s1 - s0)) / (all.length - 1); return { type: 'crystal' as const, colour: '#80898a', corners: [s - 0.05, s + 0.05].flatMap((q) => [F.at3(q, 0.1, y - 0.1), F.at3(q, 0.1, y - 0.36), F.at3(q, out, y + 0.54), F.at3(q, out, y + 0.44)]) }; })),
];
export const podiumCap = (F: Face): RoofPart[] => [F.slab(-0.2, F.length + 0.2, -0.1, 0.3, PODIUM - 0.5, 0.62, CAP), F.slab(-0.1, F.length + 0.1, -0.1, 0.12, 4.95, 0.9, STONE)];
export const podiumFront = (F: Face, piers: number[], y0 = 0, gap = 1.75): RoofPart[] => [
  ...podiumCap(F).slice(0, y0 ? 1 : 2), ...piers.flatMap((s) => buttress(F, s, y0)),
  ...piers.slice(1).flatMap((s, i) => { const a = piers[i]!, w = s - a - gap; return w > 1 ? upperWindow(F, (a + s) / 2, w) : []; }),
];

export function towerFront(F: Face, y0: number, y1: number, piers: [number, number][], stacks: [number, number][]): RoofPart[] {
  const floors = Math.floor((y1 - y0 - 0.5) / FLOOR);
  return [
    ...piers.map(([s, w]) => F.slab(Math.max(-0.1, s - w / 2), Math.min(F.length + 0.1, s + w / 2), -0.1, 0.3, y0, y1 - y0, PRECAST)),
    ...stacks.map(([s, w]) => F.slab(s - w / 2, s + w / 2, -0.1, 0.06, y0, y1 - y0 - 0.6, RECESS)),
    ...nearOnly(stacks.flatMap(([s, w]) => range(floors).map((k) => F.slab(s - w / 2, s + w / 2, 0, 1.25, y0 + k * FLOOR + (k ? -0.1 : 0.05), k < 4 ? 0.22 : 0.95, k < 4 ? CAP : RAIL)))),
    ...nearOnly(stacks.flatMap(([s, w]) => range(Math.min(4, floors)).flatMap((k) => [F.slab(s - w / 2 + 0.05, s + w / 2 - 0.05, 1.14, 1.2, y0 + k * FLOOR + 0.25, 0.75, RAIL), F.slab(s - w / 2, s + w / 2, 1.1, 1.24, y0 + k * FLOOR + 1.0, 0.07, SASH)]))),
  ];
}
export const hood = (G: PackGrid, a0: number, b0: number, a1: number, b1: number, y: number): RoofPart => {
  const outline: LocalXZ[] = [G.at(a0, b0), G.at(a1, b0), G.at(a1, b1), G.at(a0, b1)];
  return { type: 'block', outline, y, height: 0.6, colour: CAP };
};
